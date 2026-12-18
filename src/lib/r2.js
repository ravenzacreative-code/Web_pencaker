import { getSupabaseConfig, supabaseFetch } from './supabase.js';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_APK_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

const IMAGE_MIME_MAP = {
    jpg: ['image/jpeg', 'image/jpg'],
    jpeg: ['image/jpeg', 'image/jpg'],
    png: ['image/png'],
    webp: ['image/webp']
};

const DOCUMENT_MIME_MAP = {
    pdf: ['application/pdf'],
    doc: ['application/msword'],
    docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

const APK_MIME_MAP = {
    apk: ['application/vnd.android.package-archive', 'application/octet-stream', 'application/zip', 'application/x-zip-compressed']
};

const ALL_ALLOWED_MIME_MAP = {
    ...IMAGE_MIME_MAP,
    ...DOCUMENT_MIME_MAP
};

function getExtension(filename = '') {
    const clean = String(filename).split('?')[0].split('#')[0];
    const lastDot = clean.lastIndexOf('.');
    if (lastDot === -1) return '';
    return clean.slice(lastDot + 1).toLowerCase();
}

function getFallbackContentType(key) {
    const ext = getExtension(key);
    const fallbackMap = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
        pdf: 'application/pdf',
        doc: 'application/msword',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        apk: 'application/vnd.android.package-archive'
    };
    return fallbackMap[ext] || 'application/octet-stream';
}

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

function base64ToUint8Array(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

function getSupabaseCreds(env) {
    const { url, key, candidateKeys } = getSupabaseConfig(env);
    return { url, key, candidateKeys };
}

export function sanitizeR2Key(rawKey) {
    const cleaned = String(rawKey || '')
        .replace(/^\/+/, '')
        .replace(/^uploads\//i, '')
        .trim();
    if (!cleaned || cleaned.includes('..') || cleaned.includes('/') || cleaned.includes('\\')) {
        return null;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(cleaned)) {
        return null;
    }
    return cleaned;
}

/**
 * Validate a Web File/Blob against allowed extensions, MIME types, and size.
 */
export function validateUploadedFile(file, mode = 'image') {
    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
        return { ok: false, error: 'File tidak valid atau kosong.' };
    }
    if (file.size <= 0) {
        return { ok: false, error: 'File kosong (0 byte).' };
    }
    const maxBytes = mode === 'apk' ? MAX_APK_SIZE_BYTES : MAX_FILE_SIZE_BYTES;
    if (file.size > maxBytes) {
        return { ok: false, error: `Ukuran file maksimal adalah ${mode === 'apk' ? '50MB' : '10MB'}.` };
    }

    const ext = getExtension(file.name || '');
    const allowedMap = mode === 'apk' ? APK_MIME_MAP : (mode === 'any' ? ALL_ALLOWED_MIME_MAP : IMAGE_MIME_MAP);
    const allowedMimes = allowedMap[ext];

    if (!allowedMimes) {
        const expectedExts = Object.keys(allowedMap).map(e => `.${e}`).join(', ');
        return { ok: false, error: `Ekstensi file tidak didukung. Gunakan: ${expectedExts}` };
    }

    const mime = String(file.type || '').toLowerCase();
    if (mime && !allowedMimes.includes(mime)) {
        return { ok: false, error: `MIME type "${mime}" tidak sesuai dengan ekstensi .${ext}.` };
    }

    return {
        ok: true,
        ext,
        contentType: mime || allowedMimes[0]
    };
}

/**
 * Upload a validated File object to R2 (if bound), or Supabase Storage / Supabase DB (100% Free Tier).
 */
export async function uploadFileToR2(env, file, options = {}) {
    const mode = options.mode || 'image';
    const prefix = (options.prefix || 'job').replace(/[^a-zA-Z0-9_-]/g, '');
    const validation = validateUploadedFile(file, mode);
    if (!validation.ok) {
        const err = new Error(validation.error);
        err.status = 400;
        throw err;
    }

    const uniqueSuffix = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    const key = `${prefix}_${uniqueSuffix}.${validation.ext}`;
    const buffer = await file.arrayBuffer();

    // 1. Cloudflare R2 (if bound)
    if (env?.R2_BUCKET) {
        await env.R2_BUCKET.put(key, buffer, {
            httpMetadata: {
                contentType: validation.contentType
            },
            customMetadata: {
                originalName: String(file.name || key).slice(0, 180),
                uploadedAt: new Date().toISOString()
            }
        });

        return {
            key,
            url: `/uploads/${key}`,
            size: file.size,
            contentType: validation.contentType,
            originalName: file.name || key,
            storage: 'r2'
        };
    }

    const { url: sbUrl, key: sbKey } = getSupabaseCreds(env);
    if (!sbUrl || !sbKey) {
        throw new Error('Storage belum dikonfigurasi (R2_BUCKET atau SUPABASE_URL/SUPABASE_KEY diperlukan).');
    }

    // 2. Supabase Storage bucket "uploads" (with strict timeout so Worker never hangs 504)
    let sbUploadError = '';
    try {
        const upCtrl = new AbortController();
        const upTimer = setTimeout(() => upCtrl.abort(), mode === 'apk' ? 25000 : 10000);
        try {
            const bytes = new Uint8Array(buffer);
            const tryUpload = async (ct) => fetch(`${sbUrl}/storage/v1/object/uploads/${encodeURIComponent(key)}`, {
                method: 'POST',
                signal: upCtrl.signal,
                headers: {
                    'apikey': sbKey,
                    'Authorization': `Bearer ${sbKey}`,
                    'Content-Type': ct,
                    'x-upsert': 'true'
                },
                body: bytes.slice()
            });
            let uploadRes = await tryUpload(validation.contentType);
            if (!uploadRes.ok && mode === 'apk' && validation.contentType !== 'application/octet-stream') {
                const firstErr = await uploadRes.text().catch(() => `HTTP ${uploadRes.status}`);
                uploadRes = await tryUpload('application/octet-stream');
                if (!uploadRes.ok) {
                    const secondErr = await uploadRes.text().catch(() => `HTTP ${uploadRes.status}`);
                    sbUploadError = `${firstErr} | retry: ${secondErr}`;
                }
            }
            if (uploadRes.ok) {
                return {
                    key,
                    url: `/uploads/${key}`,
                    size: file.size,
                    contentType: validation.contentType,
                    originalName: file.name || key,
                    storage: 'supabase-storage'
                };
            }
            if (!sbUploadError) {
                sbUploadError = await uploadRes.text().catch(() => `HTTP ${uploadRes.status}`);
            }
        } finally {
            clearTimeout(upTimer);
        }
    } catch (e) {
        sbUploadError = e?.message || 'Timeout/network error';
    }

    // 3. 100% Free Zero-Setup Fallback: Supabase DB blob row (not suitable for large APKs)
    if (mode === 'apk') {
        const err = new Error(`Upload APK ke Supabase Storage gagal (${sbUploadError || 'bucket uploads belum siap'}). Pastikan bucket "uploads" ada di Supabase Storage, ATAU taruh file APK di folder public/downloads/ lalu jalankan "npx wrangler deploy".`);
        err.status = 507;
        throw err;
    }
    const base64 = arrayBufferToBase64(buffer);
    try {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            headers: { 'Prefer': 'return=minimal' },
            body: JSON.stringify({
                title: key,
                company_name: validation.contentType,
                location: 'UPLOAD',
                status: 'system_uploaded_file',
                description: base64
            })
        });
    } catch (err) {
        throw new Error(`Gagal menyimpan file upload: ${err.message}`);
    }

    return {
        key,
        url: `/uploads/${key}`,
        size: file.size,
        contentType: validation.contentType,
        originalName: file.name || key,
        storage: 'supabase-db'
    };
}

/**
 * Issue a one-time Supabase Storage Signed Upload URL for fast, zero-lag direct browser APK upload
 * (1 hop Browser -> Supabase Storage, completely bypassing Cloudflare Worker RAM & 25s body limits).
 */
export async function createSignedApkUpload(env, options = {}) {
    const filename = String(options.filename || 'karirtrack.apk').trim();
    const size = Number(options.size || 0);
    const prefix = String(options.prefix || 'karirtrack').replace(/[^a-zA-Z0-9_-]/g, '') || 'karirtrack';

    if (getExtension(filename) !== 'apk') {
        const err = new Error('Ekstensi file tidak didukung. Gunakan file .apk.');
        err.status = 400;
        throw err;
    }
    if (!Number.isFinite(size) || size <= 0) {
        const err = new Error('File APK kosong (0 byte).');
        err.status = 400;
        throw err;
    }
    if (size > MAX_APK_SIZE_BYTES) {
        const err = new Error('Ukuran file maksimal adalah 50MB.');
        err.status = 400;
        throw err;
    }

    const { url: sbUrl, key: sbKey } = getSupabaseCreds(env);
    if (!sbUrl || !sbKey) {
        const err = new Error('Supabase Storage belum dikonfigurasi.');
        err.status = 500;
        throw err;
    }

    const uniqueSuffix = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    const key = `${prefix}_${uniqueSuffix}.apk`;
    const contentType = 'application/vnd.android.package-archive';

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
        const res = await fetch(`${sbUrl}/storage/v1/object/upload/sign/uploads/${encodeURIComponent(key)}`, {
            method: 'POST',
            signal: ctrl.signal,
            headers: {
                'apikey': sbKey,
                'Authorization': `Bearer ${sbKey}`,
                'Content-Type': 'application/json',
                'x-upsert': 'true'
            },
            body: '{}'
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.url) {
            const err = new Error(data?.message || data?.error || `Gagal membuat Signed Upload URL (${res.status})`);
            err.status = res.status >= 400 ? res.status : 502;
            throw err;
        }

        const signedUrl = data.url.startsWith('http')
            ? data.url
            : `${sbUrl}/storage/v1${data.url.startsWith('/') ? '' : '/'}${data.url}`;

        return {
            key,
            signedUrl,
            contentType,
            publicUrl: `${sbUrl}/storage/v1/object/public/uploads/${encodeURIComponent(key)}`,
            proxyPath: `/uploads/${key}`,
            storage: 'supabase-storage-direct'
        };
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Fetch an uploaded object from R2, Supabase Storage, or Supabase DB fallback.
 */
export async function getUploadResponseFromR2(env, rawKey) {
    const key = sanitizeR2Key(rawKey);
    if (!key) return null;

    // 1. R2
    if (env?.R2_BUCKET) {
        const object = await env.R2_BUCKET.get(key);
        if (object) {
            const headers = new Headers();
            object.writeHttpMetadata(headers);
            if (!headers.has('Content-Type')) {
                headers.set('Content-Type', getFallbackContentType(key));
            }
            headers.set('ETag', object.httpEtag);
            headers.set('Cache-Control', 'public, max-age=31536000, immutable');
            headers.set('X-Content-Type-Options', 'nosniff');
            return new Response(object.body, { headers });
        }
    }

    const { url: sbUrl, key: sbKey } = getSupabaseCreds(env);
    if (!sbUrl || !sbKey) return null;

    // 2. Supabase Storage (with strict timeout)
    try {
        const getCtrl = new AbortController();
        const getTimer = setTimeout(() => getCtrl.abort(), 6000);
        try {
            const sbRes = await fetch(`${sbUrl}/storage/v1/object/public/uploads/${encodeURIComponent(key)}`, {
                signal: getCtrl.signal
            });
            if (sbRes.ok) {
                const headers = new Headers();
                const isApk = key.toLowerCase().endsWith('.apk');
                headers.set('Content-Type', isApk ? 'application/vnd.android.package-archive' : (sbRes.headers.get('Content-Type') || getFallbackContentType(key)));
                headers.set('Cache-Control', 'public, max-age=31536000, immutable');
                headers.set('X-Content-Type-Options', 'nosniff');
                if (isApk) {
                    headers.set('Content-Disposition', `attachment; filename="${key}"`);
                }
                return new Response(sbRes.body, { headers });
            }
        } finally {
            clearTimeout(getTimer);
        }
    } catch { /* check DB fallback */ }

    // 3. Supabase DB blob fallback
    try {
        const rows = await supabaseFetch(
            env,
            `jobs?status=eq.system_uploaded_file&title=eq.${encodeURIComponent(key)}&limit=1&select=company_name,description`
        );
        if (Array.isArray(rows) && rows.length > 0 && rows[0].description) {
            const bytes = base64ToUint8Array(rows[0].description);
            const headers = new Headers();
            headers.set('Content-Type', rows[0].company_name || getFallbackContentType(key));
            headers.set('Cache-Control', 'public, max-age=31536000, immutable');
            headers.set('X-Content-Type-Options', 'nosniff');
            return new Response(bytes, { headers });
        }
    } catch { /* ignore */ }

    return null;
}

/**
 * Delete a file from R2, Supabase Storage, and/or Supabase DB fallback.
 */
export async function deleteUploadFromR2(env, keyOrUrl) {
    const key = sanitizeR2Key(keyOrUrl);
    if (!key) return false;

    if (env?.R2_BUCKET) {
        await env.R2_BUCKET.delete(key);
    }

    const { url: sbUrl, key: sbKey } = getSupabaseCreds(env);
    if (sbUrl && sbKey) {
        await fetch(`${sbUrl}/storage/v1/object/uploads/${encodeURIComponent(key)}`, {
            method: 'DELETE',
            headers: { 'apikey': sbKey, 'Authorization': `Bearer ${sbKey}` }
        }).catch(() => null);

        await supabaseFetch(env, `jobs?status=eq.system_uploaded_file&title=eq.${encodeURIComponent(key)}`, {
            method: 'DELETE',
            headers: { 'Prefer': 'return=minimal' }
        }).catch(() => null);
    }

    return true;
}

function quickDataUrlHash(str) {
    let h = 2166136261;
    const len = str.length;
    const step = Math.max(1, Math.floor(len / 256));
    for (let i = 0; i < len; i += step) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return `${len.toString(36)}_${(h >>> 0).toString(36)}`;
}

/**
 * Upload a base64 data:image/... URI ONCE to Supabase Storage public bucket `uploads`
 * as an immutable static file so images NEVER need on-the-fly Worker CPU decoding.
 * Falls back to original dataUrl if Storage is unreachable.
 */
export async function uploadDataUrlToPublicStorage(env, dataUrl, prefix = 'job') {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        return dataUrl;
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
    if (!match) return dataUrl;

    const contentType = match[1].toLowerCase();
    const extMap = {
        'image/webp': 'webp',
        'image/png': 'png',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/gif': 'gif',
        'image/avif': 'avif'
    };
    const ext = extMap[contentType] || 'webp';

    const { url: sbUrl, key: sbKey } = getSupabaseCreds(env);
    if (!sbUrl || !sbKey) return dataUrl;

    try {
        const bytes = base64ToUint8Array(match[2].replace(/\s+/g, ''));
        if (!bytes || bytes.byteLength === 0 || bytes.byteLength > MAX_FILE_SIZE_BYTES) {
            return dataUrl;
        }

        const safePrefix = String(prefix || 'job').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'job';
        const objectPath = `jobs/${safePrefix}_${quickDataUrlHash(dataUrl)}.${ext}`;

        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 10000);
        try {
            const upRes = await fetch(`${sbUrl}/storage/v1/object/uploads/${objectPath}`, {
                method: 'POST',
                signal: ctrl.signal,
                headers: {
                    'apikey': sbKey,
                    'Authorization': `Bearer ${sbKey}`,
                    'Content-Type': contentType,
                    'Cache-Control': 'public, max-age=31536000, immutable',
                    'x-upsert': 'true'
                },
                body: bytes
            });
            if (upRes.ok) {
                return `${sbUrl}/storage/v1/object/public/uploads/${objectPath}`;
            }
        } finally {
            clearTimeout(timer);
        }
    } catch {
        // Non-fatal fallback: keep original dataUrl so admin save never fails
    }

    return dataUrl;
}

/**
 * Convert all base64 data:image/* fields in a job payload into static immutable Storage URLs once at save time.
 * Deduplicates identical data URLs (e.g. when cover_image === flyer_images[0]).
 */
export async function persistJobImagesToStaticStorage(env, payload, jobIdHint = 'new') {
    if (!payload || typeof payload !== 'object') return payload;
    const dedupe = new Map();
    const prefixBase = `j${String(jobIdHint || 'new').replace(/[^a-zA-Z0-9]/g, '')}`;

    const resolveOne = async (val, slotLabel) => {
        if (typeof val !== 'string' || !val.startsWith('data:image/')) return val;
        if (dedupe.has(val)) return dedupe.get(val);
        const promise = uploadDataUrlToPublicStorage(env, val, `${prefixBase}_${slotLabel}`);
        dedupe.set(val, promise);
        return promise;
    };

    const tasks = [];
    if (typeof payload.cover_image === 'string' && payload.cover_image.startsWith('data:image/')) {
        tasks.push(resolveOne(payload.cover_image, 'cover').then(u => { payload.cover_image = u; }));
    }
    if (typeof payload.poster_image === 'string' && payload.poster_image.startsWith('data:image/')) {
        tasks.push(resolveOne(payload.poster_image, 'poster').then(u => { payload.poster_image = u; }));
    }
    if (Array.isArray(payload.flyer_images) && payload.flyer_images.some(f => typeof f === 'string' && f.startsWith('data:image/'))) {
        tasks.push(
            Promise.all(payload.flyer_images.map((f, idx) => resolveOne(f, `flyer${idx}`)))
                .then(urls => { payload.flyer_images = urls; })
        );
    }

    if (tasks.length > 0) {
        await Promise.all(tasks);
    }
    return payload;
}

/**
 * Convert base64 data:image/* fields in Link Bio payload (profile.avatar & links[*].thumbnail)
 * into static immutable Supabase Storage CDN URLs once at save time.
 * Keeps /api/bio-links payload tiny (~1.5 KB instead of 100+ KB base64) and eliminates localStorage bloat.
 */
export async function persistBioImagesToStaticStorage(env, payload) {
    if (!payload || typeof payload !== 'object') return payload;
    const dedupe = new Map();

    const resolveOne = async (val, slotLabel) => {
        if (typeof val !== 'string' || !val.startsWith('data:image/')) return val;
        if (dedupe.has(val)) return dedupe.get(val);
        const promise = uploadDataUrlToPublicStorage(env, val, `bio_${slotLabel}`);
        dedupe.set(val, promise);
        return promise;
    };

    const tasks = [];
    if (payload.profile && typeof payload.profile.avatar === 'string' && payload.profile.avatar.startsWith('data:image/')) {
        tasks.push(resolveOne(payload.profile.avatar, 'avatar').then(u => { payload.profile.avatar = u; }));
    }
    if (Array.isArray(payload.links)) {
        payload.links.forEach((item, idx) => {
            if (item && typeof item.thumbnail === 'string' && item.thumbnail.startsWith('data:image/')) {
                const safeId = String(item.id || idx).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || String(idx);
                tasks.push(resolveOne(item.thumbnail, `thumb_${safeId}`).then(u => { item.thumbnail = u; }));
            }
        });
    }

    if (tasks.length > 0) {
        await Promise.all(tasks);
    }
    return payload;
}

/**
 * Convert base64 data:image/* fields in KarirTrack config (branding logos & promo images)
 * into static immutable Supabase Storage CDN URLs once at save time.
 */
export async function persistKarirTrackImagesToStaticStorage(env, payload) {
    if (!payload || typeof payload !== 'object') return payload;
    const dedupe = new Map();

    const resolveOne = async (val, slotLabel) => {
        if (typeof val !== 'string' || !val.startsWith('data:image/')) return val;
        if (dedupe.has(val)) return dedupe.get(val);
        const promise = uploadDataUrlToPublicStorage(env, val, `kt_${slotLabel}`);
        dedupe.set(val, promise);
        return promise;
    };

    const tasks = [];
    if (payload.branding && typeof payload.branding === 'object') {
        if (typeof payload.branding.splash_logo_url === 'string' && payload.branding.splash_logo_url.startsWith('data:image/')) {
            tasks.push(resolveOne(payload.branding.splash_logo_url, 'splash').then(u => { payload.branding.splash_logo_url = u; }));
        }
        if (typeof payload.branding.launcher_logo_url === 'string' && payload.branding.launcher_logo_url.startsWith('data:image/')) {
            tasks.push(resolveOne(payload.branding.launcher_logo_url, 'launcher').then(u => { payload.branding.launcher_logo_url = u; }));
        }
    }
    if (Array.isArray(payload.promos)) {
        payload.promos.forEach((promo, idx) => {
            if (promo && typeof promo.image_url === 'string' && promo.image_url.startsWith('data:image/')) {
                const safeId = String(promo.id || idx).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || String(idx);
                tasks.push(resolveOne(promo.image_url, `promo_${safeId}`).then(u => { promo.image_url = u; }));
            }
        });
    }

    if (tasks.length > 0) {
        await Promise.all(tasks);
    }
    return payload;
}
