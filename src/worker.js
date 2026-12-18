import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { SecureEnvVault } from './lib/security-vault.js';
import {
    verifyAdminPassword,
    createAdminToken,
    verifyAdminToken,
    extractBearerToken,
    requireAdminAuth
} from './lib/auth.js';
import {
    uploadFileToR2,
    createSignedApkUpload,
    getUploadResponseFromR2,
    deleteUploadFromR2,
    sanitizeR2Key,
    persistJobImagesToStaticStorage,
    persistBioImagesToStaticStorage,
    persistKarirTrackImagesToStaticStorage
} from './lib/r2.js';
import {
    getSupabaseConfig,
    getJobs,
    getBootstrapBundle,
    getJobsVersion,
    getSupabaseChangeStamp,
    getJobImageValue,
    getJobById,
    addJob,
    updateJob,
    deleteJob,
    toggleStatus,
    getStats,
    getSettings,
    saveSettings,
    getBioLinks,
    saveBioLinks,
    incrementBioLinkClick,
    trackJobClick,
    getPortalAnalytics,
    getCompanyImages,
    saveCompanyImage,
    getMasterData,
    addMasterDataItem,
    deleteMasterDataItem,
    resetMasterData,
    getFlyerThemes,
    addFlyerTheme,
    deleteFlyerTheme,
    checkAndPublishScheduledJobs,
    getKarirTrackConfig,
    saveKarirTrackConfig,
    recordKarirTrackDownload,
    getKarirTrackDownloadStats
} from './lib/supabase.js';
import {
    generateGoogleDorkQuery,
    fetchLivePortalJobs,
    fetchRealSocialJobs
} from './lib/scout.js';

const app = new Hono();

// ==========================================
// 0. EDGE WAF: HOST ALLOWLIST, METHOD FIREWALL & SCANNER BLOCKER
//    Runs at t=0ms BEFORE routing, CORS, ASSETS, or Supabase!
// ==========================================
const ALLOWED_HOSTNAMES = new Set([
    'kitakerja.biz.id',
    'www.kitakerja.biz.id',
    'web-pencaker.ravenzacreative.workers.dev',
    'localhost',
    '127.0.0.1'
]);

const ALLOWED_HTTP_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE']);
const SAFE_READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Matches automated backup/dump/CMS/config scanner probes (e.g. /backup-december-2026.zip, /mysql.bak, /april.sql, /api.zip, /.env, /wp-login.php)
const BLOCKED_SCANNER_EXT_RE = /\.(?:sql|zip|tar|gz|tgz|bz2|rar|7z|bak|backup|old|orig|save|swp|swo|env|ini|cfg|conf|log|db|sqlite|sqlite3|mdb|dump|php|phtml|phar|asp|aspx|jsp|jspx|cgi|pl|py|sh|bat|cmd|yml|yaml|toml|pem|key|crt|p12|pfx)$/i;
const BLOCKED_SCANNER_PATH_RE = /^\/(?:\.git|\.env|\.htaccess|\.htpasswd|\.svn|\.hg|\.aws|\.docker|\.vscode|\.idea|wp-admin|wp-login|wp-content|wp-includes|xmlrpc|phpmyadmin|pma|myadmin|adminer|mysql|backup|backups|dbbackup|dump|dumps|database|cgi-bin|server-status|server-info|vendor\/phpunit|actuator|console|config\.|settings\.php|phpinfo|info\.php|shell|eval-stdin)/i;

app.use('*', async (c, next) => {
    const reqUrl = new URL(c.req.url);
    const rawHost = (c.req.header('host') || reqUrl.hostname || '').split(':')[0].trim().toLowerCase();

    // 1. Strict Host Header Allowlist (blocks domain fronting / cache poisoning e.g. Host: www.bing.com / news.google.com)
    if (!rawHost || (!ALLOWED_HOSTNAMES.has(rawHost) && !rawHost.endsWith('.workers.dev'))) {
        return new Response('Misdirected Request', {
            status: 421,
            headers: {
                'Content-Type': 'text/plain; charset=UTF-8',
                'Cache-Control': 'no-store'
            }
        });
    }

    const method = (c.req.method || 'GET').toUpperCase();
    const pathname = reqUrl.pathname || '/';
    const isApiRoute = pathname.startsWith('/api/') || pathname.startsWith('/public/api/') || pathname.startsWith('/job_portal/api/');

    // 2. Strict HTTP Method Firewall (blocks PURGE, TRACE, PROPFIND, etc. + blocks non-API PUT/POST/PATCH/DELETE)
    if (!ALLOWED_HTTP_METHODS.has(method) || (!isApiRoute && !SAFE_READ_METHODS.has(method))) {
        return new Response('Method Not Allowed', {
            status: 405,
            headers: {
                'Content-Type': 'text/plain; charset=UTF-8',
                'Allow': isApiRoute ? 'GET, POST, PUT, PATCH, DELETE, OPTIONS' : 'GET, HEAD, OPTIONS',
                'Cache-Control': 'public, max-age=3600'
            }
        });
    }

    // 3. Automated Backup / Dump / CMS Scanner Blocker (0ms Edge 403, never touches ASSETS or Supabase)
    if (BLOCKED_SCANNER_PATH_RE.test(pathname) || (BLOCKED_SCANNER_EXT_RE.test(pathname) && !pathname.startsWith('/uploads/'))) {
        return new Response('Forbidden', {
            status: 403,
            headers: {
                'Content-Type': 'text/plain; charset=UTF-8',
                'Cache-Control': 'public, max-age=3600'
            }
        });
    }

    // 4. Early Auth + Rate-Limit Gate for destructive API write methods (PUT/PATCH/DELETE)
    //    Rejects unauthenticated bot floods BEFORE parsing body or touching Supabase!
    if (isApiRoute && (method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
        const authHeader = (c.req.header('authorization') || '').trim();
        if (!authHeader.startsWith('Bearer ') || authHeader.length < 24) {
            const clientIp = SecureEnvVault.getClientIp(c);
            const rl = SecureEnvVault.checkRateLimit(`unauth_write:${clientIp}`, 15, 5 * 60 * 1000);
            if (!rl.allowed) {
                return c.json({ error: 'Too Many Requests' }, 429, { 'Retry-After': String(rl.retryAfterSec) });
            }
            return c.json({ error: 'Unauthorized: Bearer token required.' }, 401);
        }
    }

    // 5. General /api/* Rate Limit: 100 req/minute per IP (exempts CORS preflight & authenticated Admin Bearer requests)
    if (isApiRoute && method !== 'OPTIONS') {
        const authHeader = (c.req.header('authorization') || '').trim();
        const isAuthAdmin = authHeader.startsWith('Bearer ') && authHeader.length >= 24;
        if (!isAuthAdmin) {
            const clientIp = SecureEnvVault.getClientIp(c);
            const apiRl = SecureEnvVault.checkRateLimit(`api_rl:${clientIp}`, 100, 60 * 1000);
            if (!apiRl.allowed) {
                return c.json(
                    { success: false, error: 'Terlalu banyak permintaan. Coba lagi sebentar.' },
                    429,
                    { 'Retry-After': String(apiRl.retryAfterSec) }
                );
            }
        }
    }

    await next();
});

// Global safe error boundary so unhandled/upstream timeout exceptions return clean 503/500 instead of 100s 504
app.onError((err, c) => {
    const msg = SecureEnvVault.sanitizeErrorMessage(err);
    const status = (err && Number(err.status) >= 400 && Number(err.status) < 600) ? Number(err.status) : 500;
    const headers = status === 503 ? { 'Retry-After': '5', 'Cache-Control': 'no-store' } : { 'Cache-Control': 'no-store' };
    return c.json({
        success: false,
        error: status === 503 ? 'Server database sedang sibuk, silakan muat ulang beberapa detik lagi.' : msg
    }, status, headers);
});

// Security headers & URL normalization via SecureEnvVault
app.use('*', async (c, next) => {
    await next();
    try {
        SecureEnvVault.applySecurityHeaders(c.res.headers);
    } catch {
        const mutableHeaders = new Headers(c.res.headers);
        SecureEnvVault.applySecurityHeaders(mutableHeaders);
        c.res = new Response(c.res.body, {
            status: c.res.status,
            statusText: c.res.statusText,
            headers: mutableHeaders
        });
    }
});

app.use('/api/*', cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization']
}));

// Rewrite legacy prefixes (/public/api/*, /job_portal/api/*) transparently
app.use('*', async (c, next) => {
    const url = new URL(c.req.url);
    if (url.pathname.startsWith('/public/api/')) {
        url.pathname = url.pathname.replace(/^\/public/, '');
        return app.fetch(new Request(url.toString(), c.req.raw), c.env, c.executionCtx);
    }
    if (url.pathname.startsWith('/job_portal/api/')) {
        url.pathname = url.pathname.replace(/^\/job_portal/, '');
        return app.fetch(new Request(url.toString(), c.req.raw), c.env, c.executionCtx);
    }
    await next();
});

async function parseJobRequestBody(c) {
    const contentType = (c.req.header('content-type') || '').toLowerCase();

    if (contentType.includes('multipart/form-data')) {
        const formData = await c.req.formData();
        const body = {};
        const uploadedFlyers = [];

        for (const [key, value] of formData.entries()) {
            if (value && typeof value === 'object' && typeof value.arrayBuffer === 'function') {
                if (value.size === 0) continue;
                if (key === 'cover_image') {
                    const uploaded = await uploadFileToR2(c.env, value, { mode: 'image', prefix: 'cover' });
                    body.cover_image = uploaded.url;
                } else if (key === 'poster_image') {
                    const uploaded = await uploadFileToR2(c.env, value, { mode: 'image', prefix: 'poster' });
                    body.poster_image = uploaded.url;
                } else if (key === 'flyer_images') {
                    const uploaded = await uploadFileToR2(c.env, value, { mode: 'image', prefix: 'flyer' });
                    uploadedFlyers.push(uploaded.url);
                }
            } else if (typeof value === 'string') {
                if (key === 'flyer_images') {
                    try {
                        const parsed = JSON.parse(value);
                        if (Array.isArray(parsed)) {
                            body.flyer_images = parsed;
                        }
                    } catch {
                        if (value.trim()) uploadedFlyers.push(value.trim());
                    }
                } else {
                    body[key] = value;
                }
            }
        }

        if (uploadedFlyers.length > 0) {
            const existing = Array.isArray(body.flyer_images) ? body.flyer_images : [];
            body.flyer_images = [...existing, ...uploadedFlyers];
        }
        return body;
    }

    return await c.req.json();
}

function parseStructuredListField(val) {
    if (val === undefined) return undefined;
    if (val === null || val === '') return [];

    const splitSingleString = (str, fromArray = false) => {
        const raw = String(str || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
        if (!raw) return [];

        const cleanLine = (line) => line
            .replace(/^[\s•▪▫◦●○■□✓✔➤➢►▶\-–—*]+/, '')
            .replace(/^\d{1,2}[\.\)]\s+/, '')
            .trim();

        const leadingBulletRe = /^(?:[-–—•▪▫◦●○■□✓✔➤➢►▶*]|\d{1,2}[\.\)])(?:\s+\S|(?=[A-Za-zÀ-ÿ]))|^[•▪▫◦●○■□✓✔➤➢►▶*](?=\S)/;
        const inlineDashMatches = raw.match(/(?:^|\s)-(?=[A-Za-zÀ-ÿ])/g) || [];
        let hasExplicitBullets = false;
        let parts = [];

        if (raw.includes('\n')) {
            const rawLines = raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
            hasExplicitBullets = rawLines.some(l => leadingBulletRe.test(l));
            if (hasExplicitBullets) {
                for (const line of rawLines) {
                    const isBullet = leadingBulletRe.test(line);
                    const cleaned = cleanLine(line).replace(/\s+/g, ' ');
                    if (!cleaned) continue;
                    if (isBullet || parts.length === 0) {
                        parts.push(cleaned);
                    } else {
                        parts[parts.length - 1] += ' ' + cleaned;
                    }
                }
            } else {
                parts = rawLines.map(cleanLine).filter(Boolean);
            }
        } else if (/[•▪▫◦●■□✓✔➤➢►▶]/.test(raw)) {
            hasExplicitBullets = true;
            parts = raw.split(/\s*[•▪▫◦●■□✓✔➤➢►▶]+\s*/).map(cleanLine).filter(Boolean);
        } else if (inlineDashMatches.length >= 2) {
            hasExplicitBullets = true;
            parts = raw.split(/(?:^|\s)+-(?=[A-Za-zÀ-ÿ])/).map(cleanLine).filter(Boolean);
        } else if (raw.replace(/(&[a-zA-Z0-9#]{2,8});/g, '$1\x00').includes(';')) {
            parts = raw.replace(/(&[a-zA-Z0-9#]{2,8});/g, '$1\x00').split(/\s*;\s*/).map(s => cleanLine(s.replace(/\x00/g, ';'))).filter(Boolean);
        } else if (/(?:^|\s)\d{1,2}[\.\)]\s+\S/.test(raw) && (raw.match(/(?:^|\s)\d{1,2}[\.\)]\s+/g) || []).length >= 2) {
            hasExplicitBullets = true;
            parts = raw.split(/\s+(?=\d{1,2}[\.\)]\s+)/).map(cleanLine).filter(Boolean);
        } else {
            parts = [cleanLine(raw)].filter(Boolean);
        }

        if (hasExplicitBullets) {
            return parts;
        }

        const out = [];
        const gluedRe = /(?<=[a-z0-9\)%]|SMA|SMK|WNI|S1|D3|TAHUN|AKTIF|ROHANI|JASMANI|MENIKAH|SEDERAJAT|WANITA|PRIA)(?=(?:Pendidikan|Lulusan|Usia|Umur|Tinggi|Berat|Sehat|Tidak|Belum|Bukan|Bersedia|Memiliki|Warga|WNI|Minimal|Maksimal|Berpenampilan|Siap|Mampu|Menguasai|Pengalaman|Diutamakan|Fresh|Domisili|Penempatan|Pria|Wanita|Laki|Perempuan|MEMILIKI|TIDAK|BERSEDIA|SEHAT|USIA|TINGGI|PENDIDIKAN|MINIMAL|MAKSIMAL)\b)/g;
        const collapsedRe = /(?<=[a-zA-Z0-9\)%])\s+(?=(?:Pendidikan\s+(?:min|Min|SMA|SMK|D3|S1)|Lulusan\s+(?:SMA|SMK|D3|S1|min)|Usia\s+(?:min|max|Min|Max|\d)|Umur\s+(?:min|max|\d)|Tinggi\s+[bB]adan|Berat\s+[bB]adan|Sehat\s+(?:[Jj]asmani|[Ff]isik|[Rr]ohani)|Tidak\s+(?:[Bb]uta|[Bb]erkacamata|[Bb]ertato|[Ss]edang|[Pp]ernah|[Mm]erokok|[Mm]emiliki)|Bersedia\s+(?:[Bb]ekerja|[Dd]itempatkan|[Ss]hift|[Ll]embur|[Mm]engikuti)|Memiliki\s+(?:[Pp]engalaman|SIM|KTP|SKCK|NPWP|[Ss]ertifikat|[Kk]emampuan)|Menguasai\s+(?:Microsoft|Ms\.|Excel|Word|[Bb]ahasa|[Kk]omputer)|Diutamakan\s+(?:[Yy]ang|[Mm]emiliki|[Bb]erpengalaman|[Dd]omisili)|Berpenampilan\s+[Mm]enarik|Fresh\s+[Gg]raduate))/g;

        for (const p of parts) {
            const gluedSplit = p.replace(gluedRe, '\n').split('\n');
            for (const seg of gluedSplit) {
                const expanded = (!fromArray && seg.length > 48) ? seg.replace(collapsedRe, '\n') : seg;
                expanded.split('\n').map(cleanLine).filter(Boolean).forEach(item => out.push(item));
            }
        }
        return out;
    };

    let arr = val;
    if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed.startsWith('[')) {
            try {
                arr = JSON.parse(trimmed);
            } catch {
                return splitSingleString(trimmed, false);
            }
        } else {
            return splitSingleString(trimmed, false);
        }
    }

    if (Array.isArray(arr)) {
        const result = [];
        for (const item of arr) {
            if (item === null || item === undefined) continue;
            splitSingleString(item, true).forEach(s => result.push(s));
        }
        return result;
    }

    return splitSingleString(arr, false);
}

function normalizeJobPayload(body, isCreate = true) {
    let status = body.status || (isCreate ? 'published' : undefined);
    let scheduled_at = body.scheduled_at || null;
    if (status === 'scheduled' && scheduled_at) {
        const schedDate = new Date(scheduled_at);
        if (schedDate <= new Date()) {
            status = 'published';
            scheduled_at = null;
        }
    }

    let flyerImages = body.flyer_images;
    if (typeof flyerImages === 'string') {
        try {
            flyerImages = JSON.parse(flyerImages);
        } catch {
            flyerImages = [];
        }
    }
    if (!Array.isArray(flyerImages)) {
        flyerImages = flyerImages === undefined && !isCreate ? undefined : [];
    }

    let coverImage = body.cover_image;
    let posterImage = body.poster_image;
    const clearCover = body.clear_cover === '1' || body.clear_cover === true;
    if (!clearCover && !coverImage && Array.isArray(flyerImages) && flyerImages.length > 0) {
        coverImage = flyerImages[0];
    }
    if (!posterImage && Array.isArray(flyerImages) && flyerImages.length > 0) {
        posterImage = flyerImages[0];
    }

    const companyName = body.company_name !== undefined
        ? String(body.company_name).trim()
        : (body.company !== undefined ? String(body.company).trim() : undefined);

    const reqList = body.requirements !== undefined ? parseStructuredListField(body.requirements) : (isCreate ? [] : undefined);
    const respList = body.responsibilities !== undefined ? parseStructuredListField(body.responsibilities) : (isCreate ? [] : undefined);
    const benList = body.benefits !== undefined ? parseStructuredListField(body.benefits) : (isCreate ? [] : undefined);

    const payload = {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        company_name: companyName,
        location: body.location !== undefined ? String(body.location).trim() : undefined,
        salary_display: body.salary_display !== undefined ? body.salary_display : body.salary,
        job_type: body.job_type,
        experience_level: body.experience_level !== undefined ? body.experience_level : body.experience,
        category: body.category,
        description: body.description,
        requirements: reqList,
        responsibilities: respList,
        benefits: benList,
        contact_type: body.contact_type,
        contact_value: body.contact_value,
        deadline: body.deadline,
        is_featured: body.is_featured !== undefined ? (body.is_featured === true || body.is_featured === 'true' || body.is_featured === '1') : undefined,
        whatsapp: body.whatsapp,
        email: body.email,
        website_url: body.website_url !== undefined ? body.website_url : (body.apply_url && body.apply_url !== '#' ? body.apply_url : undefined),
        source_platform: body.source_platform,
        source_label: body.source_label,
        apply_info: body.apply_info,
        cover_image: coverImage,
        poster_image: posterImage,
        flyer_images: flyerImages,
        status,
        scheduled_at
    };

    if (isCreate) {
        payload.location = payload.location || 'Indonesia';
        payload.salary_display = payload.salary_display || 'Kompetitif';
        payload.job_type = payload.job_type || 'Full-Time';
        payload.experience_level = payload.experience_level || 'Fresh Graduate';
        payload.category = payload.category || 'Manufaktur & Pabrik';
        payload.description = payload.description || '';
        payload.requirements = Array.isArray(payload.requirements) ? payload.requirements : [];
        payload.responsibilities = Array.isArray(payload.responsibilities) ? payload.responsibilities : [];
        payload.benefits = Array.isArray(payload.benefits) ? payload.benefits : [];
        payload.cover_image = payload.cover_image || '';
        payload.poster_image = payload.poster_image || '';
        payload.flyer_images = payload.flyer_images || [];
    }

    return payload;
}

const EDGE_CACHE_PATHS = [
    '/api/bootstrap',
    '/api/jobs',
    '/api/jobs?status=published',
    '/api/jobs?status=active',
    '/api/jobs?status=all',
    '/api/master-data',
    '/api/company-images',
    '/api/flyer-themes',
    '/api/settings',
    '/api/bio-links',
    '/api/karirtrack/config',
    '/api/config'
];

const _workerApiStaleCache = new Map();
const _inflightEdgeFetches = new Map();
const _inflightImageFetches = new Map();
let _karirTrackApkCache = { url: '', version: '', savedAt: 0 };

function saveStaleFallback(key, payload) {
    if (_workerApiStaleCache.size > 30) {
        const firstKey = _workerApiStaleCache.keys().next().value;
        if (firstKey) _workerApiStaleCache.delete(firstKey);
    }
    _workerApiStaleCache.set(key, { payload, savedAt: Date.now() });
}

function computeApiEtag(text) {
    const str = String(text || '');
    let h1 = 2166136261;
    let h2 = 0x9e3779b9;
    const len = str.length;
    const step = Math.max(1, Math.floor(len / 512));
    for (let i = 0; i < len; i += step) {
        const ch = str.charCodeAt(i);
        h1 ^= ch;
        h1 = Math.imul(h1, 16777619);
        h2 ^= (ch + (i & 255));
        h2 = Math.imul(h2, 2246822519);
    }
    return `"api-${len}-${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}"`;
}

function etagMatches(ifNoneMatchHeader, etag) {
    if (!ifNoneMatchHeader || !etag) return false;
    const norm = (v) => String(v || '').trim().replace(/^W\//i, '').replace(/^"|"$/g, '');
    const target = norm(etag);
    if (!target) return false;
    return String(ifNoneMatchHeader)
        .split(',')
        .some(part => {
            const p = part.trim();
            return p === '*' || norm(p) === target;
        });
}

function constantTimeSecretEqual(a, b) {
    const sa = String(a || '');
    const sb = String(b || '');
    if (!sa || !sb) return false;
    const maxLen = Math.max(sa.length, sb.length);
    let diff = sa.length ^ sb.length;
    for (let i = 0; i < maxLen; i++) {
        diff |= (i < sa.length ? sa.charCodeAt(i) : 0) ^ (i < sb.length ? sb.charCodeAt(i) : 0);
    }
    return diff === 0;
}

/**
 * Change-Driven Edge Cache with ETag / 304 Not Modified & Lightweight Stamp Revalidation:
 * - Stores payload in Cloudflare Edge Cache up to ttlSeconds (e.g. 24h)
 * - Instantly invalidated on any Admin write OR Supabase Database Webhook (/api/webhook/supabase)
 * - After softTtlSeconds (default 30m), runs 1 tiny Supabase stamp query; if nothing changed in
 *   Supabase, skips the full fetcher completely and returns 304 / cached response!
 */
async function withEdgeCache(c, ttlSeconds, fetcher, options = {}) {
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const reqUrl = new URL(c.req.url);
    const bypass = reqUrl.searchParams.has('_t') || reqUrl.searchParams.get('fresh') === '1';
    const ifNoneMatch = (c.req.header('if-none-match') || '').trim();
    const stableKey = reqUrl.pathname + (reqUrl.searchParams.toString() ? '?' + reqUrl.searchParams.toString() : '');
    const cacheKey = new Request(reqUrl.toString(), { method: 'GET' });
    const softTtlMs = (Number(options.softTtl) > 0 ? Number(options.softTtl) : Math.min(ttlSeconds, 1800)) * 1000;
    const checkStamp = options.checkStamp === true;

    const buildClientHeaders = (etag, cacheState) => ({
        'Content-Type': 'application/json; charset=UTF-8',
        'Cache-Control': 'no-cache, must-revalidate',
        'ETag': etag,
        'Vary': 'Accept-Encoding',
        'X-Worker-Cache': cacheState
    });

    if (cache && !bypass) {
        const hit = await cache.match(cacheKey);
        if (hit) {
            const cachedEtag = hit.headers.get('etag') || '';
            const cachedAt = Number(hit.headers.get('x-cached-at') || 0);
            const cachedStamp = hit.headers.get('x-data-stamp') || '';
            const ageMs = cachedAt > 0 ? (Date.now() - cachedAt) : 0;

            let stillFresh = !checkStamp || ageMs <= softTtlMs;

            // Only after softTtl expires: check 1 tiny stamp query to see if Supabase actually changed
            if (!stillFresh && checkStamp) {
                const liveStamp = await getSupabaseChangeStamp(c.env);
                if (liveStamp && cachedStamp && liveStamp === cachedStamp) {
                    stillFresh = true;
                    // Refresh X-Cached-At in Edge Cache without re-fetching heavy Supabase data
                    const bodyClone = await hit.clone().text();
                    const refreshedCacheRes = new Response(bodyClone, {
                        status: 200,
                        headers: {
                            'Content-Type': 'application/json; charset=UTF-8',
                            'Cache-Control': `public, max-age=${ttlSeconds}, s-maxage=${ttlSeconds}`,
                            'ETag': cachedEtag,
                            'X-Cached-At': String(Date.now()),
                            'X-Data-Stamp': cachedStamp
                        }
                    });
                    c.executionCtx?.waitUntil(cache.put(cacheKey, refreshedCacheRes));

                    if (etagMatches(ifNoneMatch, cachedEtag)) {
                        return new Response(null, { status: 304, headers: buildClientHeaders(cachedEtag, 'REVALIDATED-304') });
                    }
                    return new Response(bodyClone, { status: 200, headers: buildClientHeaders(cachedEtag, 'REVALIDATED-HIT') });
                }
            }

            if (stillFresh) {
                if (etagMatches(ifNoneMatch, cachedEtag)) {
                    return new Response(null, { status: 304, headers: buildClientHeaders(cachedEtag, 'HIT-304') });
                }
                return new Response(hit.body, { status: hit.status, headers: buildClientHeaders(cachedEtag, 'HIT') });
            }
        }
    }

    try {
        // Singleflight request coalescing: if N concurrent requests hit a cache miss for the same key,
        // ONLY 1 upstream Supabase fetch runs — eliminates Cache Stampede & 504 timeouts!
        const flightKey = bypass ? '' : stableKey;
        let flight = flightKey ? _inflightEdgeFetches.get(flightKey) : null;
        if (!flight) {
            flight = (async () => {
                const [payload, dataStamp] = await Promise.all([
                    fetcher(),
                    checkStamp ? getSupabaseChangeStamp(c.env) : Promise.resolve('')
                ]);
                const jsonBody = JSON.stringify(payload);
                const etag = computeApiEtag(jsonBody);
                saveStaleFallback(stableKey, payload);
                return { jsonBody, etag, dataStamp };
            })();
            if (flightKey) {
                _inflightEdgeFetches.set(flightKey, flight);
                flight.finally(() => {
                    if (_inflightEdgeFetches.get(flightKey) === flight) {
                        _inflightEdgeFetches.delete(flightKey);
                    }
                });
            }
        }

        const { jsonBody, etag, dataStamp } = await flight;

        if (cache && !bypass) {
            const cacheRes = new Response(jsonBody, {
                status: 200,
                headers: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    'Cache-Control': `public, max-age=${ttlSeconds}, s-maxage=${ttlSeconds}`,
                    'ETag': etag,
                    'X-Cached-At': String(Date.now()),
                    'X-Data-Stamp': dataStamp || ''
                }
            });
            c.executionCtx?.waitUntil(cache.put(cacheKey, cacheRes));
        }

        if (etagMatches(ifNoneMatch, etag)) {
            return new Response(null, { status: 304, headers: buildClientHeaders(etag, 'MISS-304') });
        }

        return new Response(jsonBody, {
            status: 200,
            headers: buildClientHeaders(etag, 'MISS')
        });
    } catch (err) {
        const stale = _workerApiStaleCache.get(stableKey);
        if (stale && stale.payload) {
            const staleBody = JSON.stringify(stale.payload);
            const staleEtag = computeApiEtag(staleBody);
            if (etagMatches(ifNoneMatch, staleEtag)) {
                return new Response(null, { status: 304, headers: buildClientHeaders(staleEtag, 'STALE-304') });
            }
            return new Response(staleBody, {
                status: 200,
                headers: {
                    ...buildClientHeaders(staleEtag, 'STALE-FALLBACK'),
                    'X-Worker-Stale-Fallback': '1'
                }
            });
        }
        throw err;
    }
}

function purgeEdgeCachesForOrigin(origin, jobId = null, customPaths = null) {
    _workerApiStaleCache.clear();
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    if (!cache || !origin) return Promise.resolve();
    const paths = Array.isArray(customPaths) && customPaths.length > 0 ? [...customPaths] : [...EDGE_CACHE_PATHS];
    if (jobId !== null && jobId !== undefined && String(jobId).trim()) {
        const cleanId = encodeURIComponent(String(jobId).trim());
        paths.push(
            `/share/${cleanId}`,
            `/api/jobs/${cleanId}/image/cover`,
            `/api/jobs/${cleanId}/image/poster`,
            `/api/jobs/${cleanId}/image/flyer_0`,
            `/api/jobs/${cleanId}/image/flyer_1`,
            `/api/jobs/${cleanId}/image/flyer_2`,
            `/api/jobs/${cleanId}/image/flyer_3`
        );
    }
    return Promise.all(paths.map(p => cache.delete(new Request(origin + p, { method: 'GET' })).catch(() => false)));
}

function purgeEdgeCaches(c, jobId = null, customPaths = null) {
    const origin = new URL(c.req.url).origin;
    c.executionCtx?.waitUntil(purgeEdgeCachesForOrigin(origin, jobId, customPaths));
}

// ==========================================
// 1. HEALTH, BOOTSTRAP, CONFIG & WEBHOOK
// ==========================================
app.get('/api/health', (c) => {
    return c.json({
        status: 'ok',
        runtime: 'cloudflare-workers',
        cacheMode: 'change-driven-etag',
        timestamp: new Date().toISOString()
    });
});

/**
 * Consolidated single-request portal bootstrap (3 indexed Supabase queries total, down from 11!):
 * Edge-Cached 24h + Singleflight coalescing + ETag/304 + instant purge on Admin edit / Supabase Webhook.
 */
app.get('/api/bootstrap', async (c) => {
    try {
        return await withEdgeCache(c, 86400, () => getBootstrapBundle(c.env), { softTtl: 30, checkStamp: true });
    } catch (err) {
        const status = err?.status === 503 ? 503 : 500;
        return c.json(
            { success: false, error: status === 503 ? 'Database sedang sibuk, coba lagi sebentar.' : err.message },
            status,
            status === 503 ? { 'Retry-After': '5' } : {}
        );
    }
});

/**
 * Supabase Database Webhook Receiver (True Push-Based Change Invalidation):
 * Configure in Supabase Dashboard -> Database -> Webhooks -> POST https://kitakerja.biz.id/api/webhook/supabase
 * Header: x-webhook-secret: <WEBHOOK_SECRET or SESSION_SECRET>
 * Immediately invalidates Cloudflare Edge Cache whenever any row changes directly in Supabase!
 */
app.post('/api/webhook/supabase', async (c) => {
    try {
        const vault = SecureEnvVault.from(c.env);
        const expectedSecret = vault.getWebhookSecret();
        const providedSecret = (
            c.req.header('x-webhook-secret') ||
            c.req.header('x-supabase-webhook-secret') ||
            c.req.query('secret') ||
            ''
        ).trim();

        if (!expectedSecret || !constantTimeSecretEqual(providedSecret, expectedSecret)) {
            return c.json({ success: false, error: 'Unauthorized webhook signature' }, 401);
        }

        const payload = await c.req.json().catch(() => ({}));
        const record = payload?.record || payload?.old_record || {};
        // Ignore high-churn analytics row updates so visitor clicks don't wipe job cache
        if (record?.status === 'system_analytics') {
            return c.json({ success: true, purged: false, reason: 'analytics-ignored' });
        }

        const changedId = record?.id || null;
        await purgeEdgeCachesForOrigin(new URL(c.req.url).origin, changedId);
        return c.json({
            success: true,
            purged: true,
            event: payload?.type || 'CHANGE',
            table: payload?.table || 'jobs',
            recordId: changedId
        });
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.post('/api/admin/purge-cache', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json().catch(() => ({}));
        await purgeEdgeCachesForOrigin(new URL(c.req.url).origin, body?.jobId || null);
        return c.json({ success: true, purged: true, message: 'Cache Cloudflare Edge berhasil diperbarui.' });
    } catch (err) {
        return c.json({ success: false, error: err.message }, 500);
    }
});

app.get('/api/config', async (c) => {
    try {
        return await withEdgeCache(c, 86400, async () => {
            const { url, publicKey } = getSupabaseConfig(c.env);
            const settings = await getSettings(c.env);
            return {
                supabaseUrl: url,
                supabaseKey: publicKey,
                whatsappNumber: settings.whatsapp_number || '6281234567890',
                cv_whatsapp: settings.cv_whatsapp || settings.whatsapp_number || '',
                cv_order_message: settings.cv_order_message || '',
                instagram_url: settings.instagram_url || '',
                tiktok_url: settings.tiktok_url || ''
            };
        }, { softTtl: 1800, checkStamp: true });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

// ==========================================
// 2. SETTINGS
// ==========================================
app.get('/api/settings', async (c) => {
    try {
        return await withEdgeCache(c, 86400, () => getSettings(c.env), { softTtl: 30, checkStamp: true });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.post('/api/settings', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json();
        await saveSettings(c.env, body);
        await purgeEdgeCachesForOrigin(new URL(c.req.url).origin);
        return c.json({ success: true, message: 'Pengaturan berhasil disimpan!' });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

// ==========================================
// 2B. BIO LINKS (LINKTREE-STYLE PAGE)
// ==========================================
app.get('/api/bio-links', async (c) => {
    try {
        return await withEdgeCache(c, 86400, async () => {
            const data = await getBioLinks(c.env);
            return { success: true, data };
        }, { softTtl: 5, checkStamp: true });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.put('/api/bio-links', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json();
        await persistBioImagesToStaticStorage(c.env, body);
        const saved = await saveBioLinks(c.env, body);
        await purgeEdgeCachesForOrigin(new URL(c.req.url).origin);
        return c.json({ success: true, data: saved, message: 'Link Bio berhasil disimpan!' });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.post('/api/bio-links/:id/click', async (c) => {
    try {
        const linkId = c.req.param('id');
        const body = await c.req.json().catch(() => ({}));
        const vault = SecureEnvVault.from(c.env);
        const clientIp = SecureEnvVault.getClientIp(c);
        const userAgent = c.req.header('user-agent') || '';
        const visitorHash = await vault.hashVisitorIdentity(body?.visitor_id || '', clientIp, userAgent);
        const result = await incrementBioLinkClick(c.env, linkId, visitorHash);
        purgeEdgeCaches(c, null, ['/api/bio-links']);
        if (!result) return c.json({ success: false, error: 'Link tidak ditemukan' }, 404);
        return c.json({ success: true, data: result });
    } catch (err) {
        return c.json({ error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

// ==========================================
// 2C. JOB CLICK TRACKING & ADMIN ANALYTICS (ORANG UNIK vs TOTAL KLIK)
// ==========================================
app.post('/api/jobs/:id/track', async (c) => {
    try {
        const jobId = c.req.param('id');
        const clientIp = SecureEnvVault.getClientIp(c);
        const rl = SecureEnvVault.checkRateLimit(`job_track:${clientIp}`, 120, 60 * 1000);
        if (!rl.allowed) {
            return c.json({ success: false, error: 'Terlalu banyak permintaan.' }, 429);
        }
        const body = await c.req.json().catch(() => ({}));
        const vault = SecureEnvVault.from(c.env);
        const userAgent = c.req.header('user-agent') || '';
        const visitorHash = await vault.hashVisitorIdentity(body?.visitor_id || '', clientIp, userAgent);
        const result = await trackJobClick(c.env, jobId, visitorHash, body?.action || 'view');
        if (!result) return c.json({ success: false, error: 'ID lowongan tidak valid' }, 400);
        return c.json({ success: true, data: result });
    } catch (err) {
        return c.json({ error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.get('/api/admin/analytics', requireAdminAuth, async (c) => {
    try {
        const analytics = await getPortalAnalytics(c.env);
        return c.json({ success: true, data: analytics }, 200, {
            'Cache-Control': 'no-store, max-age=0'
        });
    } catch (err) {
        return c.json({ error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

// ==========================================
// 3. ADMIN AUTHENTICATION
// ==========================================
app.post('/api/admin/login', async (c) => {
    try {
        const clientIp = SecureEnvVault.getClientIp(c);
        const rl = SecureEnvVault.checkRateLimit(`admin_login:${clientIp}`, 12, 5 * 60 * 1000);
        if (!rl.allowed) {
            return c.json({
                error: `Terlalu banyak percobaan login. Coba lagi dalam ${rl.retryAfterSec} detik.`
            }, 429);
        }

        const body = await c.req.json().catch(() => ({}));
        const check = verifyAdminPassword(body?.password, c.env);

        if (check.misconfigured) {
            return c.json({ error: 'Konfigurasi ADMIN_PASSWORD di server belum diatur.' }, 500);
        }
        if (!check.ok) {
            return c.json({ error: 'Password Admin salah!' }, 401);
        }

        const token = await createAdminToken(c.env);
        return c.json({ success: true, token });
    } catch (err) {
        return c.json({ error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.post('/api/admin/verify', async (c) => {
    const token = extractBearerToken(c);
    const payload = await verifyAdminToken(token, c.env);
    if (payload) {
        return c.json({ success: true, valid: true, expiresAt: payload.exp });
    }
    return c.json({ success: false, valid: false }, 401);
});

app.post('/api/admin/logout', (c) => {
    return c.json({ success: true });
});

// ==========================================
// 4. COMPANY IMAGES (Supabase-backed, no fs)
// ==========================================
app.get('/api/company-images', async (c) => {
    try {
        return await withEdgeCache(c, 86400, async () => {
            const images = await getCompanyImages(c.env);
            return { success: true, data: images };
        }, { softTtl: 1800, checkStamp: true });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.get('/api/company-image', async (c) => {
    const companyName = (c.req.query('name') || '').trim();
    if (!companyName) return c.json({ imageUrl: '' });

    try {
        const images = await getCompanyImages(c.env);
        if (images[companyName]) {
            return c.json({ imageUrl: images[companyName] });
        }

        // Fallback: Wikimedia Wikipedia thumbnail lookup
        const cleanName = companyName
            .replace(/^(PT\.?\s+|CV\.?\s+|Perum\s+|Yayasan\s+)/i, '')
            .replace(/\s+(Tbk|Persero|Indonesia|Manufacturing|Motor|Mfg)\.?/gi, '')
            .trim();

        const wikiUrl = `https://id.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanName)}&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=800&format=json`;
        const wikiCtrl = new AbortController();
        const wikiTimer = setTimeout(() => wikiCtrl.abort(), 4500);
        const wikiRes = await fetch(wikiUrl, {
            signal: wikiCtrl.signal,
            headers: { 'User-Agent': 'JobPortalApp/1.0' }
        }).catch(() => null).finally(() => clearTimeout(wikiTimer));

        if (wikiRes && wikiRes.ok) {
            const data = await wikiRes.json();
            const pages = data?.query?.pages;
            if (pages) {
                const firstPage = Object.values(pages)[0];
                if (firstPage?.thumbnail?.source) {
                    const foundUrl = firstPage.thumbnail.source;
                    await saveCompanyImage(c.env, companyName, foundUrl);
                    return c.json({ imageUrl: foundUrl });
                }
            }
        }

        const slug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (slug) {
            return c.json({ imageUrl: `https://logo.clearbit.com/${slug}.co.id` });
        }

        return c.json({ imageUrl: '' });
    } catch {
        return c.json({ imageUrl: '' });
    }
});

// ==========================================
// 5. JOBS CRUD API
// ==========================================
app.get('/api/jobs', async (c) => {
    try {
        const status = c.req.query('status') || 'all';
        const category = c.req.query('category') || 'all';
        const location = c.req.query('location') || 'all';
        const education = c.req.query('education') || 'all';
        const search = c.req.query('search') || '';

        const isDefaultFeed = category === 'all' && location === 'all' && education === 'all' && !search;
        const ttl = isDefaultFeed ? 86400 : 300;
        return await withEdgeCache(c, ttl, async () => {
            const jobs = await getJobs(c.env, { status, category, location, education, search });
            return { success: true, data: jobs };
        }, { softTtl: isDefaultFeed ? 30 : 180, checkStamp: isDefaultFeed });
    } catch (err) {
        const status = err?.status === 503 ? 503 : 500;
        return c.json({ success: false, error: status === 503 ? 'Database sedang sibuk, coba lagi sebentar.' : err.message }, status, status === 503 ? { 'Retry-After': '5' } : {});
    }
});

app.get('/api/jobs/version', async (c) => {
    try {
        return await withEdgeCache(c, 3600, async () => {
            const version = await getJobsVersion(c.env);
            return { success: true, version };
        }, { softTtl: 600, checkStamp: true });
    } catch (err) {
        return c.json({ success: false, error: err.message }, 500);
    }
});

function decodeBase64DataUrl(dataUrl) {
    const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/s);
    if (!match) return null;
    const contentType = match[1];
    const binary = atob(match[2].replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return { contentType, bytes };
}

function computeQuickEtag(versionHint, bytesOrStr) {
    let hash = 2166136261;
    const len = typeof bytesOrStr === 'string' ? bytesOrStr.length : (bytesOrStr?.byteLength || 0);
    if (typeof bytesOrStr === 'string') {
        const step = Math.max(1, Math.floor(len / 96));
        for (let i = 0; i < len; i += step) {
            hash ^= bytesOrStr.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
    } else if (bytesOrStr && len > 0) {
        const step = Math.max(1, Math.floor(len / 96));
        for (let i = 0; i < len; i += step) {
            hash ^= bytesOrStr[i];
            hash = Math.imul(hash, 16777619);
        }
    }
    const cleanHint = String(versionHint || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
    return `"img-${cleanHint ? cleanHint + '-' : ''}${len}-${(hash >>> 0).toString(36)}"`;
}

app.get('/api/jobs/:id/image/:slot', async (c) => {
    try {
        const id = c.req.param('id');
        const slot = c.req.param('slot') || 'poster';
        const reqUrl = new URL(c.req.url);
        const versionParam = reqUrl.searchParams.get('v') || '';
        const bypass = reqUrl.searchParams.has('_t') || reqUrl.searchParams.get('fresh') === '1';
        const ifNoneMatch = (c.req.header('if-none-match') || '').trim();
        const cache = typeof caches !== 'undefined' ? caches.default : null;
        const cacheKey = new Request(reqUrl.toString(), { method: 'GET' });

        if (cache && !bypass) {
            const cachedRes = await cache.match(cacheKey);
            if (cachedRes) {
                const cachedEtag = cachedRes.headers.get('etag');
                if (etagMatches(ifNoneMatch, cachedEtag)) {
                    return new Response(null, { status: 304, headers: cachedRes.headers });
                }
                const hitHeaders = new Headers(cachedRes.headers);
                hitHeaders.set('X-Worker-Cache', 'HIT');
                return new Response(cachedRes.body, {
                    status: cachedRes.status,
                    headers: hitHeaders
                });
            }
        }

        // Singleflight coalescing for concurrent image reads (prevents DB stampede on job posters)
        const imgFlightKey = `${id}:${slot}`;
        let imgFlight = !bypass ? _inflightImageFetches.get(imgFlightKey) : null;
        if (!imgFlight) {
            imgFlight = getJobImageValue(c.env, id, slot);
            if (!bypass) {
                _inflightImageFetches.set(imgFlightKey, imgFlight);
                imgFlight.finally(() => {
                    if (_inflightImageFetches.get(imgFlightKey) === imgFlight) {
                        _inflightImageFetches.delete(imgFlightKey);
                    }
                });
            }
        }

        const val = await imgFlight;
        if (!val) {
            const notFoundRes = new Response(JSON.stringify({ error: 'Gambar tidak ditemukan' }), {
                status: 404,
                headers: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    'Cache-Control': 'public, max-age=300, s-maxage=600'
                }
            });
            if (cache && !bypass) {
                c.executionCtx?.waitUntil(cache.put(cacheKey, notFoundRes.clone()));
            }
            return notFoundRes;
        }

        const cacheControl = versionParam
            ? 'public, max-age=31536000, s-maxage=31536000, immutable'
            : 'public, max-age=2592000, s-maxage=2592000, immutable';

        if (val.startsWith('data:')) {
            const decoded = decodeBase64DataUrl(val);
            if (!decoded) return c.json({ error: 'Format gambar tidak valid' }, 400);

            const etag = computeQuickEtag(versionParam || slot, decoded.bytes);
            const headers = {
                'Content-Type': decoded.contentType,
                'Cache-Control': cacheControl,
                'ETag': etag,
                'X-Content-Type-Options': 'nosniff',
                'X-Worker-Cache': 'MISS'
            };

            if (etagMatches(ifNoneMatch, etag)) {
                return new Response(null, { status: 304, headers });
            }

            const res = new Response(decoded.bytes, { status: 200, headers });
            if (cache && !bypass) {
                c.executionCtx?.waitUntil(cache.put(cacheKey, res.clone()));
            }
            return res;
        }

        if (val.startsWith('/uploads/')) {
            const key = val.slice('/uploads/'.length).split('?')[0].trim();
            if (key) {
                let directRes = await getUploadResponseFromR2(c.env, key);
                if (!directRes && c.env?.ASSETS) {
                    const assetUrl = new URL(val, c.req.url).toString();
                    const assetCandidate = await c.env.ASSETS.fetch(new Request(assetUrl, { method: 'GET' }));
                    if (assetCandidate.status !== 404) {
                        directRes = assetCandidate;
                    }
                }
                if (directRes) {
                    const outHeaders = new Headers(directRes.headers);
                    outHeaders.set('Cache-Control', cacheControl);
                    outHeaders.set('X-Content-Type-Options', 'nosniff');
                    outHeaders.set('X-Worker-Cache', 'MISS');
                    if (!outHeaders.get('etag')) {
                        outHeaders.set('ETag', computeQuickEtag(versionParam || key, val));
                    }
                    const etag = outHeaders.get('etag');
                    if (ifNoneMatch && etag && ifNoneMatch === etag) {
                        return new Response(null, { status: 304, headers: outHeaders });
                    }
                    const res = new Response(directRes.body, {
                        status: directRes.status,
                        headers: outHeaders
                    });
                    if (cache && !bypass && res.status === 200) {
                        c.executionCtx?.waitUntil(cache.put(cacheKey, res.clone()));
                    }
                    return res;
                }
            }
        }

        if (val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://')) {
            const redirectRes = new Response(null, {
                status: 301,
                headers: {
                    'Location': val,
                    'Cache-Control': cacheControl
                }
            });
            if (cache && !bypass) {
                c.executionCtx?.waitUntil(cache.put(cacheKey, redirectRes.clone()));
            }
            return redirectRes;
        }

        return c.json({ error: 'Gambar tidak ditemukan' }, 404);
    } catch (err) {
        const status = err?.status === 503 ? 503 : 500;
        return c.json(
            { error: status === 503 ? 'Layanan gambar sedang sibuk, coba lagi sebentar.' : err.message },
            status,
            status === 503 ? { 'Retry-After': '5' } : {}
        );
    }
});

app.get('/api/jobs/:id', async (c) => {
    try {
        const job = await getJobById(c.env, c.req.param('id'));
        if (!job) return c.json({ error: 'Lowongan tidak ditemukan' }, 404);
        return c.json({ success: true, data: job, ...job });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.post('/api/jobs', requireAdminAuth, async (c) => {
    try {
        const body = await parseJobRequestBody(c);
        const payload = normalizeJobPayload(body, true);

        if (!payload.title || !payload.company_name) {
            return c.json({ error: 'Judul dan Nama Perusahaan wajib diisi!' }, 400);
        }

        // Upload any base64 images ONCE to static public Storage (never process per-request!)
        await persistJobImagesToStaticStorage(c.env, payload, Date.now());

        const created = await addJob(c.env, payload);
        purgeEdgeCaches(c);
        return c.json({
            success: true,
            id: created?.id,
            status: created?.status || payload.status,
            data: created,
            job: created,
            message: 'Lowongan berhasil ditambahkan!'
        }, 201);
    } catch (err) {
        return c.json({ error: err.message }, err.status || 500);
    }
});

app.post('/api/jobs/:id/publish-now', requireAdminAuth, async (c) => {
    try {
        const updated = await toggleStatus(c.env, c.req.param('id'), 'published');
        purgeEdgeCaches(c);
        return c.json({ success: true, job: updated, message: 'Lowongan berhasil dipublikasikan sekarang!' });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

function resolveExistingJobImageSlot(val, jobId, existing) {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    const proxyPrefix = `/api/jobs/${String(jobId)}/image/`;
    if (!trimmed.startsWith(proxyPrefix)) return trimmed;

    let existingFlyers = existing?.flyer_images;
    if (typeof existingFlyers === 'string') {
        try { existingFlyers = JSON.parse(existingFlyers); } catch { existingFlyers = []; }
    }
    if (!Array.isArray(existingFlyers)) existingFlyers = [];

    const readSlot = (slotName) => {
        if (slotName === 'cover') return existing?.cover_image || '';
        if (slotName === 'poster') return existing?.poster_image || '';
        if (slotName.startsWith('flyer_')) {
            const idx = parseInt(slotName.replace('flyer_', ''), 10) || 0;
            return existingFlyers[idx] || '';
        }
        return '';
    };

    const visited = new Set();
    let cur = trimmed;
    for (let hop = 0; hop < 4; hop++) {
        if (typeof cur !== 'string' || !cur.startsWith(proxyPrefix)) return cur || '';
        const slot = cur.slice(proxyPrefix.length).split('?')[0].trim();
        if (!slot || visited.has(slot)) return '';
        visited.add(slot);
        cur = readSlot(slot);
    }
    return (typeof cur === 'string' && !cur.startsWith(proxyPrefix)) ? cur : '';
}

app.put('/api/jobs/:id', requireAdminAuth, async (c) => {
    try {
        const id = c.req.param('id');
        const existing = await getJobById(c.env, id);
        if (!existing) return c.json({ error: 'Lowongan tidak ditemukan' }, 404);

        const body = await parseJobRequestBody(c);
        const payload = normalizeJobPayload(body, false);

        if (Array.isArray(payload.flyer_images)) {
            payload.flyer_images = payload.flyer_images
                .map(img => resolveExistingJobImageSlot(img, id, existing))
                .filter(Boolean);
        }

        const clearCover = body.clear_cover === '1' || body.clear_cover === true;
        const resolvedCover = clearCover ? '' : resolveExistingJobImageSlot(payload.cover_image, id, existing);
        if (clearCover) {
            payload.cover_image = '';
        } else if (resolvedCover) {
            payload.cover_image = resolvedCover;
        } else {
            delete payload.cover_image;
            if (existing.cover_image) {
                payload.cover_image = existing.cover_image;
            }
        }

        const resolvedPoster = resolveExistingJobImageSlot(payload.poster_image, id, existing);
        if (resolvedPoster) {
            payload.poster_image = resolvedPoster;
        } else if (Array.isArray(payload.flyer_images) && payload.flyer_images.length > 0) {
            payload.poster_image = payload.flyer_images[0];
        } else if (Array.isArray(payload.flyer_images) && payload.flyer_images.length === 0) {
            payload.poster_image = '';
        } else {
            delete payload.poster_image;
            if (existing.poster_image) {
                payload.poster_image = existing.poster_image;
            }
        }

        // Upload any new base64 images ONCE to static public Storage (never process per-request!)
        await persistJobImagesToStaticStorage(c.env, payload, id);

        const updated = await updateJob(c.env, id, payload);
        purgeEdgeCaches(c, id);
        return c.json({ success: true, data: updated, job: updated, message: 'Lowongan berhasil diperbarui!' });
    } catch (err) {
        return c.json({ error: err.message }, err.status || 500);
    }
});

app.delete('/api/jobs/:id', requireAdminAuth, async (c) => {
    try {
        const id = c.req.param('id');
        const existing = await getJobById(c.env, id);

        await deleteJob(c.env, id);
        purgeEdgeCaches(c, id);

        // Clean up R2 / Storage files attached to this job
        if (existing) {
            const urlsToDelete = [
                existing.cover_image,
                existing.poster_image,
                ...(Array.isArray(existing.flyer_images) ? existing.flyer_images : [])
            ].filter(u => typeof u === 'string' && u.startsWith('/uploads/'));

            await Promise.all(urlsToDelete.map(u => deleteUploadFromR2(c.env, u).catch(() => false)));
        }

        return c.json({ success: true, message: 'Lowongan berhasil dihapus!' });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.patch('/api/jobs/:id/status', requireAdminAuth, async (c) => {
    try {
        const id = c.req.param('id');
        const body = await c.req.json();
        const status = body?.status;
        if (!['published', 'active', 'expired', 'draft', 'scheduled', 'closed'].includes(status)) {
            return c.json({ error: 'Status tidak valid!' }, 400);
        }
        const updated = await toggleStatus(c.env, id, status);
        purgeEdgeCaches(c, id);
        return c.json({ success: true, job: updated, message: `Status diubah ke ${status}` });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.get('/api/admin/stats', requireAdminAuth, async (c) => {
    try {
        const stats = await getStats(c.env);
        return c.json(stats);
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

// ==========================================
// 6. MASTER DATA API
// ==========================================
app.get('/api/master-data', async (c) => {
    try {
        return await withEdgeCache(c, 86400, async () => {
            const data = await getMasterData(c.env);
            return { success: true, data };
        }, { softTtl: 1800, checkStamp: true });
    } catch (err) {
        const status = err?.status === 503 ? 503 : 500;
        return c.json({ error: status === 503 ? 'Database sedang sibuk, coba lagi sebentar.' : err.message }, status, status === 503 ? { 'Retry-After': '5' } : {});
    }
});

app.post('/api/master-data', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json();
        const type = String(body?.type || '').trim();
        const name = String(body?.name || '').trim();
        if (!type || !name) return c.json({ error: 'Type dan Name wajib diisi' }, 400);
        const updated = await addMasterDataItem(c.env, type, name);
        purgeEdgeCaches(c);
        return c.json({ success: true, data: updated });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.delete('/api/master-data', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json();
        const type = String(body?.type || '').trim();
        const name = String(body?.name || '').trim();
        if (!type || !name) return c.json({ error: 'Type dan Name wajib diisi' }, 400);
        const updated = await deleteMasterDataItem(c.env, type, name);
        purgeEdgeCaches(c);
        return c.json({ success: true, data: updated });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.post('/api/master-data/reset', requireAdminAuth, async (c) => {
    try {
        const data = await resetMasterData(c.env);
        purgeEdgeCaches(c);
        return c.json({ success: true, data });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

// ==========================================
// 7. FLYER THEMES API (R2 + Supabase)
// ==========================================
app.get('/api/flyer-themes', async (c) => {
    try {
        return await withEdgeCache(c, 86400, async () => {
            const themes = await getFlyerThemes(c.env);
            return { success: true, data: themes };
        }, { softTtl: 1800, checkStamp: true });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.post('/api/flyer-themes', requireAdminAuth, async (c) => {
    try {
        const contentType = (c.req.header('content-type') || '').toLowerCase();
        let name = '';
        let url = '';
        let imageData = '';
        let isDefault = false;

        if (contentType.includes('multipart/form-data')) {
            const formData = await c.req.formData();
            name = String(formData.get('name') || '').trim();
            isDefault = formData.get('is_default') === 'true' || formData.get('is_default') === '1';
            const file = formData.get('file') || formData.get('image') || formData.get('theme_image');
            if (file && typeof file === 'object' && typeof file.arrayBuffer === 'function' && file.size > 0) {
                const uploaded = await uploadFileToR2(c.env, file, { mode: 'image', prefix: 'theme' });
                url = uploaded.url;
                imageData = uploaded.url;
                if (!name) name = file.name || 'Tema Kustom';
            } else {
                url = String(formData.get('url') || formData.get('image_data') || '').trim();
                imageData = url;
            }
        } else {
            const body = await c.req.json();
            name = String(body?.name || '').trim();
            url = String(body?.url || body?.image_data || '').trim();
            imageData = String(body?.image_data || body?.url || '').trim();
            isDefault = !!body?.is_default;
        }

        if (!name || (!url && !imageData)) {
            return c.json({ error: 'Nama dan URL/file tema wajib diisi' }, 400);
        }

        const newTheme = {
            id: `theme_${Date.now()}`,
            name,
            url: url || imageData,
            image_data: imageData || url,
            is_default: isDefault,
            created_at: new Date().toISOString()
        };
        const themes = await addFlyerTheme(c.env, newTheme);
        purgeEdgeCaches(c);
        return c.json({ success: true, data: themes[0] || newTheme, themes });
    } catch (err) {
        return c.json({ error: err.message }, err.status || 500);
    }
});

app.delete('/api/flyer-themes/:id', requireAdminAuth, async (c) => {
    try {
        const id = c.req.param('id');
        const current = await getFlyerThemes(c.env);
        const target = current.find(t => String(t.id) === String(id));
        const themes = await deleteFlyerTheme(c.env, id);
        purgeEdgeCaches(c);

        if (target && typeof target.url === 'string' && target.url.startsWith('/uploads/')) {
            await deleteUploadFromR2(c.env, target.url).catch(() => false);
        }

        return c.json({ success: true, themes });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

// ==========================================
// 8. R2 FILE UPLOAD, PREVIEW & DELETE API
// ==========================================
app.post('/api/upload', requireAdminAuth, async (c) => {
    try {
        const contentType = (c.req.header('content-type') || '').toLowerCase();
        if (!contentType.includes('multipart/form-data')) {
            return c.json({ error: 'Gunakan multipart/form-data untuk upload file.' }, 400);
        }

        const formData = await c.req.formData();
        const file = formData.get('file') || formData.get('image') || formData.get('document');
        const rawMode = String(formData.get('mode') || '').trim();
        const mode = rawMode === 'apk' ? 'apk' : (rawMode === 'image' ? 'image' : 'any');
        const prefix = String(formData.get('prefix') || 'upload');

        if (!file) {
            return c.json({ error: 'Field file tidak ditemukan.' }, 400);
        }

        const uploaded = await uploadFileToR2(c.env, file, { mode, prefix });
        return c.json({ success: true, ...uploaded }, 201);
    } catch (err) {
        return c.json({ error: err.message }, err.status || 500);
    }
});

app.delete('/api/upload/:key', requireAdminAuth, async (c) => {
    const key = sanitizeR2Key(c.req.param('key'));
    if (!key) {
        return c.json({ error: 'Key file tidak valid.' }, 400);
    }
    try {
        await deleteUploadFromR2(c.env, key);
        return c.json({ success: true, deleted: key });
    } catch (err) {
        return c.json({ error: err.message }, 500);
    }
});

app.get('/uploads/:key', async (c) => {
    const key = c.req.param('key');

    // 1. Check bundled static assets FIRST (logos, favicons, mascots -> ~1ms, ZERO Supabase queries!)
    if (c.env?.ASSETS) {
        const assetRes = await c.env.ASSETS.fetch(c.req.raw);
        if (assetRes.status !== 404) {
            const outHeaders = new Headers(assetRes.headers);
            outHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
            return new Response(assetRes.body, {
                status: assetRes.status,
                headers: outHeaders
            });
        }
    }

    // 2. Dynamic uploaded objects (R2 / Supabase Storage / DB fallback)
    const r2Response = await getUploadResponseFromR2(c.env, key);
    if (r2Response) {
        return r2Response;
    }

    return c.json({ error: 'File tidak ditemukan' }, 404);
});

// ==========================================
// 9. LIVE JOBS & SCOUT API (STRICTLY ADMIN-ONLY!)
//    Prevents external bots from triggering outbound bing.com / news.google.com fetches.
// ==========================================
app.get('/api/live-jobs', requireAdminAuth, async (c) => {
    try {
        const keyword = c.req.query('keyword') || '';
        const location = c.req.query('location') || '';
        const jobs = await fetchLivePortalJobs(keyword, location);
        return c.json({
            success: true,
            count: jobs.length,
            jobs,
            synced_at: new Date().toISOString()
        });
    } catch (err) {
        return c.json({ error: err.message, jobs: [] }, 500);
    }
});

app.get('/api/admin/live-jobs', requireAdminAuth, async (c) => {
    try {
        const keyword = c.req.query('keyword') || '';
        const location = c.req.query('location') || '';
        const jobs = await fetchLivePortalJobs(keyword, location);
        return c.json({
            success: true,
            count: jobs.length,
            jobs,
            synced_at: new Date().toISOString()
        });
    } catch (err) {
        return c.json({ error: err.message, jobs: [] }, 500);
    }
});

app.get('/api/admin/scout-jobs', requireAdminAuth, async (c) => {
    try {
        const platform = c.req.query('platform') || 'all';
        const keyword = c.req.query('keyword') || '';
        const location = c.req.query('location') || '';
        const education = c.req.query('education') || '';
        const jobs = await fetchRealSocialJobs({ platform, keyword, location, education });
        return c.json({
            success: true,
            count: jobs.length,
            jobs,
            synced_at: new Date().toISOString()
        });
    } catch (err) {
        return c.json({ error: err.message, jobs: [] }, 500);
    }
});

async function handleGenerateDork(c) {
    let params = {};
    if (c.req.method === 'POST') {
        params = await c.req.json().catch(() => ({}));
    } else {
        params = {
            platform: c.req.query('platform'),
            keyword: c.req.query('keyword'),
            location: c.req.query('location'),
            education: c.req.query('education'),
            postedWithin: c.req.query('postedWithin')
        };
    }

    const result = generateGoogleDorkQuery(
        params.platform || 'all',
        params.keyword || '',
        params.location || '',
        params.education || '',
        params.postedWithin || '7d'
    );
    return c.json({ success: true, ...result });
}

app.all('/api/admin/generate-dork', requireAdminAuth, handleGenerateDork);
app.all('/api/generate-dork', requireAdminAuth, handleGenerateDork);

// ==========================================
// 2D. KARIRTRACK APP SYNC, PROMOS, BRANDING, APK OTA & DOWNLOAD TRACKING
// Strictly isolated from the main KitaKerja job portal:
// - 24h Edge Cache + 5m browser Cache-Control + ETag/304 (instant purge on Admin save)
// - Dedicated per-IP rate limit so mobile app spikes can never starve job portal quota
// - Non-blocking waitUntil() download tracking + cached APK redirect (<5ms)
// ==========================================
app.get('/api/karirtrack/config', async (c) => {
    try {
        const clientIp = SecureEnvVault.getClientIp(c);
        const rl = SecureEnvVault.checkRateLimit(`kt_cfg:${clientIp}`, 30, 60 * 1000);
        if (!rl.allowed) {
            return c.json({ success: false, error: 'Terlalu banyak permintaan.' }, 429, { 'Retry-After': '60' });
        }
        const res = await withEdgeCache(c, 86400, async () => {
            const config = await getKarirTrackConfig(c.env, { includeAllPromos: false });
            const origin = new URL(c.req.url).origin;
            const resolveOrigin = (u) => (u && u.startsWith('/')) ? `${origin}${u}` : (u || '');
            return {
                success: true,
                ...config,
                branding: {
                    ...config.branding,
                    splash_logo_url: resolveOrigin(config.branding.splash_logo_url),
                    launcher_logo_url: resolveOrigin(config.branding.launcher_logo_url)
                },
                apk: {
                    ...config.apk,
                    download_url: resolveOrigin(config.apk.download_url),
                    tracked_download_url: `${origin}/api/karirtrack/download`
                },
                promos: (config.promos || []).map(p => ({
                    ...p,
                    image_url: resolveOrigin(p.image_url)
                }))
            };
        }, { softTtl: 3600, checkStamp: false });

        // Allow mobile clients & Cloudflare CDN to reuse config for 5 min without hitting Supabase
        const headers = new Headers(res.headers);
        headers.set('Cache-Control', 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400');
        return new Response(res.body, { status: res.status, headers });
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

async function resolveCachedKarirTrackApk(env) {
    const now = Date.now();
    if (_karirTrackApkCache.url && (now - _karirTrackApkCache.savedAt) < 10 * 60 * 1000) {
        return _karirTrackApkCache;
    }
    const config = await getKarirTrackConfig(env, { includeAllPromos: true });
    const url = String(config?.apk?.download_url || '').trim();
    const version = String(config?.apk?.version_name || '').trim();
    if (url) {
        _karirTrackApkCache = { url, version, savedAt: now };
    }
    return { url, version };
}

async function handleKarirTrackApkDownload(c) {
    try {
        const clientIp = SecureEnvVault.getClientIp(c);
        const rl = SecureEnvVault.checkRateLimit(`kt_apk:${clientIp}`, 15, 60 * 1000);
        if (!rl.allowed) {
            return c.text('Terlalu banyak permintaan unduhan. Coba lagi sebentar.', 429, { 'Retry-After': '60' });
        }

        const cachedApk = await resolveCachedKarirTrackApk(c.env);
        const rawUrl = cachedApk.url;
        if (!rawUrl) {
            return c.html('<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>APK Belum Tersedia</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f3f6f1;color:#172e26;text-align:center;padding:24px"><div><h2>APK KarirTrack belum diatur</h2><p>Admin belum mengunggah atau menautkan file APK di panel KerjaHub / KitaKerja.</p></div></body></html>', 404);
        }
        const reqUrl = new URL(c.req.url);
        const deviceId = reqUrl.searchParams.get('device_id') || '';
        const source = reqUrl.searchParams.get('source') || 'web';
        const version = reqUrl.searchParams.get('version') || cachedApk.version || '';
        const vault = SecureEnvVault.from(c.env);
        const userAgent = c.req.header('user-agent') || '';

        // Non-blocking background analytics: redirect immediately (<5ms) without tying up DB/Worker!
        const trackTask = (async () => {
            const ipHash = await vault.hashVisitorIdentity(deviceId, clientIp, userAgent);
            await recordKarirTrackDownload(c.env, { deviceId, version, source, userAgent, ipHash });
        })().catch(() => null);
        if (c.executionCtx?.waitUntil) {
            c.executionCtx.waitUntil(trackTask);
        }

        // Stream directly in 1 hop if hosted on /uploads/<key>, otherwise 302 redirect to Storage CDN
        const uploadPathMatch = rawUrl.match(/\/uploads\/([a-zA-Z0-9._-]+)$/);
        if (uploadPathMatch && (rawUrl.startsWith('/') || rawUrl.startsWith(reqUrl.origin))) {
            const directRes = await getUploadResponseFromR2(c.env, uploadPathMatch[1]);
            if (directRes) return directRes;
        }

        const targetUrl = rawUrl.startsWith('/') ? `${reqUrl.origin}${rawUrl}` : rawUrl;
        return c.redirect(targetUrl, 302);
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
}

app.get('/api/karirtrack/download', handleKarirTrackApkDownload);

app.post('/api/karirtrack/download-track', async (c) => {
    try {
        const clientIp = SecureEnvVault.getClientIp(c);
        const rl = SecureEnvVault.checkRateLimit(`kt_dl:${clientIp}`, 20, 60 * 1000);
        if (!rl.allowed) {
            return c.json({ success: false, error: 'Terlalu banyak permintaan.' }, 429);
        }
        const body = await c.req.json().catch(() => ({}));
        const vault = SecureEnvVault.from(c.env);
        const userAgent = c.req.header('user-agent') || '';
        const trackTask = (async () => {
            const ipHash = await vault.hashVisitorIdentity(body?.device_id || '', clientIp, userAgent);
            await recordKarirTrackDownload(c.env, {
                deviceId: body?.device_id || '',
                version: body?.version || '',
                source: body?.source || 'app',
                userAgent,
                ipHash
            });
        })().catch(() => null);
        if (c.executionCtx?.waitUntil) {
            c.executionCtx.waitUntil(trackTask);
        }
        return c.json({ success: true, queued: true });
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.get('/api/admin/karirtrack', requireAdminAuth, async (c) => {
    try {
        const [config, stats] = await Promise.all([
            getKarirTrackConfig(c.env, { includeAllPromos: true }),
            getKarirTrackDownloadStats(c.env)
        ]);
        return c.json({ success: true, config, stats }, 200, {
            'Cache-Control': 'no-store, max-age=0'
        });
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.put('/api/admin/karirtrack', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json();
        await persistKarirTrackImagesToStaticStorage(c.env, body);
        const saved = await saveKarirTrackConfig(c.env, body);
        _karirTrackApkCache = { url: saved?.apk?.download_url || '', version: saved?.apk?.version_name || '', savedAt: Date.now() };
        // Purge ONLY KarirTrack config cache — NEVER invalidate job portal (/api/bootstrap, /api/jobs)!
        await purgeEdgeCachesForOrigin(new URL(c.req.url).origin, null, ['/api/karirtrack/config']);
        return c.json({ success: true, config: saved, message: 'Pengaturan KarirTrack berhasil disimpan!' });
    } catch (err) {
        return c.json({ success: false, error: SecureEnvVault.sanitizeErrorMessage(err) }, 500);
    }
});

app.post('/api/admin/karirtrack/apk-upload-url', requireAdminAuth, async (c) => {
    try {
        const body = await c.req.json().catch(() => ({}));
        const signed = await createSignedApkUpload(c.env, {
            filename: body?.filename || 'karirtrack.apk',
            size: body?.size || 0,
            prefix: 'karirtrack'
        });
        const origin = new URL(c.req.url).origin;
        return c.json({
            success: true,
            ...signed,
            full_url: signed.publicUrl,
            proxy_url: `${origin}${signed.proxyPath}`
        });
    } catch (err) {
        return c.json({ success: false, error: err.message }, err.status || 500);
    }
});

app.post('/api/admin/karirtrack/upload-apk', requireAdminAuth, async (c) => {
    try {
        const contentType = (c.req.header('content-type') || '').toLowerCase();
        if (!contentType.includes('multipart/form-data')) {
            return c.json({ success: false, error: 'Gunakan multipart/form-data untuk upload APK.' }, 400);
        }
        const formData = await c.req.formData();
        const file = formData.get('file') || formData.get('apk');
        if (!file) {
            return c.json({ success: false, error: 'File APK tidak ditemukan.' }, 400);
        }
        const uploaded = await uploadFileToR2(c.env, file, { mode: 'apk', prefix: 'karirtrack' });
        const origin = new URL(c.req.url).origin;
        return c.json({
            success: true,
            ...uploaded,
            full_url: uploaded.url.startsWith('/') ? `${origin}${uploaded.url}` : uploaded.url
        }, 201);
    } catch (err) {
        return c.json({ success: false, error: err.message }, err.status || 500);
    }
});

// ==========================================
// 10. FRONTEND ROUTES & STATIC ASSETS FALLBACK
// ==========================================
app.all('/api/*', (c) => {
    return c.json({ error: 'Endpoint API tidak ditemukan.' }, 404);
});

async function serveAssetPath(c, pathname) {
    if (!c.env?.ASSETS) {
        return c.text('ASSETS binding not configured', 500);
    }
    const url = new URL(c.req.url);
    url.pathname = pathname;
    return c.env.ASSETS.fetch(new Request(url.toString(), c.req.raw));
}

async function serveLinksPage(c) {
    const res = await serveAssetPath(c, '/links.html');
    if (res.status === 200) {
        const headers = new Headers(res.headers);
        headers.set('Content-Type', 'text/html; charset=UTF-8');
        headers.set('Cache-Control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=86400');
        return new Response(res.body, { status: 200, headers });
    }
    return res;
}

function applyStaticAssetCacheHeaders(pathname, res) {
    if (!res || res.status !== 200) return res;
    let cc = '';
    if (pathname.startsWith('/vendor/') || pathname.startsWith('/uploads/')) {
        cc = 'public, max-age=31536000, immutable';
    } else if (pathname.startsWith('/css/') || pathname.startsWith('/js/')) {
        cc = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000';
    } else if (pathname === '/' || pathname.endsWith('.html')) {
        cc = 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400';
    }
    if (!cc) return res;
    const headers = new Headers(res.headers);
    headers.set('Cache-Control', cc);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function escapeHtmlAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/**
 * Rich Open Graph Share Landing Page (/share/:id) for WhatsApp / Telegram / Social Previews.
 * Renders dynamic og:title, og:description (Penempatan + Kualifikasi), and og:image (Actual Job Poster),
 * then instantly redirects human visitors into /?job=:id while crawlers read the OG poster card!
 */
app.get('/share/:id', async (c) => {
    const rawId = String(c.req.param('id') || '').replace(/[^0-9]/g, '');
    const origin = new URL(c.req.url).origin;
    if (!rawId) {
        return c.redirect('/', 302);
    }

    const ua = (c.req.header('user-agent') || '').toLowerCase();
    const isSocialBot = /(whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|googlebot|bingbot|line)/i.test(ua);
    const targetUrl = `${origin}/?job=${encodeURIComponent(rawId)}`;

    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey = new Request(`${origin}/share/${rawId}?bot=${isSocialBot ? 1 : 0}`, { method: 'GET' });
    if (cache) {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
    }

    let job = null;
    try {
        job = await getJobById(c.env, rawId);
    } catch { /* fallback below */ }

    const title = job
        ? `Lowongan ${job.title} - ${job.company_name || 'KitaKerja'}`
        : 'Info Lowongan Kerja Resmi — KitaKerja';

    let reqPreview = '';
    if (job) {
        let reqs = job.requirements;
        if (typeof reqs === 'string') {
            try { reqs = JSON.parse(reqs); } catch { reqs = reqs.split(/\r?\n/).filter(Boolean); }
        }
        if (Array.isArray(reqs) && reqs.length > 0) {
            reqPreview = ` | Kualifikasi: ${reqs.slice(0, 3).join('; ')}`;
        }
    }

    const description = job
        ? `Penempatan: ${job.location || 'Indonesia'} | ${job.job_type || 'Full Time'}${job.experience_level ? ' | ' + job.experience_level : ''}${reqPreview}`.slice(0, 260)
        : 'Temukan poster rekrutmen resmi dan informasi lowongan kerja terkini di KitaKerja.';

    let posterUrl = `${origin}/uploads/kerjahub-logo-hd.png`;
    if (job) {
        let flyers = job.flyer_images;
        if (typeof flyers === 'string') {
            try { flyers = JSON.parse(flyers); } catch { flyers = []; }
        }
        const firstFlyer = Array.isArray(flyers) ? flyers.find(u => typeof u === 'string' && u.trim()) : '';
        const candidate = firstFlyer || job.poster_image || job.cover_image || '';
        if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
            posterUrl = candidate;
        } else if (candidate.startsWith('/')) {
            posterUrl = `${origin}${candidate}`;
        } else if (candidate.startsWith('data:')) {
            posterUrl = `${origin}/api/jobs/${rawId}/image/poster?v=${encodeURIComponent(job.updated_at || rawId)}`;
        }
    }

    const posterType = posterUrl.toLowerCase().endsWith('.png')
        ? 'image/png'
        : (posterUrl.toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg');

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtmlAttr(title)}</title>
  <meta name="description" content="${escapeHtmlAttr(description)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="KitaKerja · Portal Lowongan Kerja Resmi">
  <meta property="og:url" content="${escapeHtmlAttr(`${origin}/share/${rawId}`)}">
  <meta property="og:title" content="${escapeHtmlAttr(title)}">
  <meta property="og:description" content="${escapeHtmlAttr(description)}">
  <meta property="og:image" content="${escapeHtmlAttr(posterUrl)}">
  <meta property="og:image:secure_url" content="${escapeHtmlAttr(posterUrl)}">
  <meta property="og:image:type" content="${posterType}">
  <meta property="og:image:width" content="1080">
  <meta property="og:image:height" content="1350">
  <meta property="og:image:alt" content="${escapeHtmlAttr(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtmlAttr(title)}">
  <meta name="twitter:description" content="${escapeHtmlAttr(description)}">
  <meta name="twitter:image" content="${escapeHtmlAttr(posterUrl)}">
  ${isSocialBot ? '' : `<meta http-equiv="refresh" content="0;url=${escapeHtmlAttr(targetUrl)}">`}
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#0f172a;color:#f8fafc;text-align:center;padding:24px;">
  <div>
    <h2 style="margin:0 0 8px;">${escapeHtmlAttr(title)}</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;max-width:480px;">${escapeHtmlAttr(description)}</p>
    <a href="${escapeHtmlAttr(targetUrl)}" style="display:inline-block;padding:12px 22px;background:#22c55e;color:#fff;font-weight:700;border-radius:10px;text-decoration:none;">Buka Lowongan &amp; Poster Lengkap</a>
  </div>
  ${isSocialBot ? '' : `<script>window.location.replace(${JSON.stringify(targetUrl)});</script>`}
</body>
</html>`;

    const res = new Response(html, {
        status: 200,
        headers: {
            'Content-Type': 'text/html; charset=UTF-8',
            'Cache-Control': 'public, max-age=300, s-maxage=3600'
        }
    });
    if (cache) {
        c.executionCtx?.waitUntil(cache.put(cacheKey, res.clone()));
    }
    return res;
});

app.get('/admin', async (c) => applyStaticAssetCacheHeaders('/admin.html', await c.env.ASSETS.fetch(c.req.raw)));
app.get('/cek-cv', async (c) => applyStaticAssetCacheHeaders('/cek-cv.html', await c.env.ASSETS.fetch(c.req.raw)));
app.get('/links', serveLinksPage);
app.get('/bio', serveLinksPage);
app.get('/linktree', serveLinksPage);
app.get('/apk', handleKarirTrackApkDownload);

app.all('*', async (c) => {
    if (!c.env?.ASSETS) {
        return c.text('Not Found', 404);
    }
    const reqPath = new URL(c.req.url).pathname;
    const res = await c.env.ASSETS.fetch(c.req.raw);
    if (res.status !== 404 && reqPath.toLowerCase().endsWith('.apk')) {
        const outHeaders = new Headers(res.headers);
        outHeaders.set('Content-Type', 'application/vnd.android.package-archive');
        outHeaders.set('Content-Disposition', `attachment; filename="${reqPath.split('/').pop() || 'KarirTrack.apk'}"`);
        outHeaders.set('Cache-Control', 'public, max-age=3600');
        return new Response(res.body, { status: res.status, headers: outHeaders });
    }
    if (res.status === 404 && c.req.method === 'GET') {
        const accept = c.req.header('accept') || '';
        if (accept.includes('text/html')) {
            return applyStaticAssetCacheHeaders('/index.html', await serveAssetPath(c, '/index.html'));
        }
    }
    return applyStaticAssetCacheHeaders(reqPath, res);
});

export default {
    fetch: app.fetch,
    async scheduled(event, env, ctx) {
        ctx.waitUntil((async () => {
            const publishedCount = await checkAndPublishScheduledJobs(env);
            if (publishedCount > 0) {
                await purgeEdgeCachesForOrigin('https://kitakerja.biz.id');
            }
        })());
    }
};
