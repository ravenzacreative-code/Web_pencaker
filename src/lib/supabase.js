import { SecureEnvVault } from './security-vault.js';

const DEFAULT_MASTER_DATA = {
    category: ['Manufaktur & Pabrik', 'Teknik & Otomotif', 'Operator & Produksi', 'Gudang & Logistik', 'Quality Control (QC)', 'Administrasi & Umum', 'Keuangan & Akuntansi', 'Teknologi & IT', 'Pemasaran & Sales', 'Kesehatan & Farmasi'],
    location: ['Jakarta', 'Bekasi', 'Cikarang', 'Karawang', 'Tangerang', 'Bogor', 'Depok', 'Bandung', 'Surabaya', 'Semarang', 'Cilegon', 'Purwakarta', 'Subang', 'Remote / WFH'],
    education: ['SMP / Sederajat', 'SMA / SMK Sederajat', 'D3', 'S1 / D4', 'S2', 'Semua Jurusan'],
    job_type: ['Full-Time', 'Part-Time', 'Contract / Kontrak', 'Internship / Magang', 'Freelance', 'Shift / Operator'],
    experience: ['Fresh Graduate / Pemula', 'Pengalaman 1-2 Tahun', 'Pengalaman 3-5 Tahun', 'Pengalaman > 5 Tahun', 'Tanpa Pengalaman']
};

const SEEDED_COMPANY_IMAGES = {
    'PT Kobe Boga Utama': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    'PT Patra Drilling Contractor': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    'PT Bank Central Asia Tbk (BCA)': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    'Trinova Tech Solutions': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    'PT Indofood CBP Sukses Makmur Tbk': 'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=800&q=80',
    'PT TOYOTA MOTOR MANUFACTURING INDONESIA (TMMIN)': 'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80',
    'PT Kalbe Farma Tbk': 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=800&q=80',
    'PT Mayora Indah Tbk': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    'PT Kereta Api Indonesia (Persero)': 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=800&q=80',
    'PT Bank Rakyat Indonesia (Persero) Tbk': 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=800&q=80',
    'PT Telkom Indonesia (Persero) Tbk': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    'PT Astra Honda Motor': 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    'Tech Innovations Lab': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
    'Synergy Tech Global': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    'PT Yamaha Indonesia Motor Mfg': 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
    'PT Krakatau Blue Water': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
    'PT Sumco Indonesia': 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80',
    'PT Shopee International Indonesia': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80'
};

const SYSTEM_STATUSES = [
    'system_settings',
    'system_master_data',
    'system_flyer_themes',
    'system_company_images',
    'system_uploaded_file',
    'system_analytics'
];

const SYSTEM_STATUS_NOT_IN = `status=not.in.(${SYSTEM_STATUSES.join(',')})`;

let cachedWorkingKey = '';

export function getSupabaseConfig(env) {
    const vault = SecureEnvVault.from(env);
    const url = vault.getSupabaseUrl();
    const vaultKeys = vault.getSupabaseApiKeys();

    const rawCandidates = [
        cachedWorkingKey,
        ...vaultKeys
    ];

    const seen = new Set();
    const candidateKeys = [];
    for (const k of rawCandidates) {
        const clean = typeof k === 'string' ? k.trim() : '';
        if (clean && !seen.has(clean)) {
            seen.add(clean);
            candidateKeys.push(clean);
        }
    }

    const { publishableKey } = vault.getPublicSupabaseConfig();
    return {
        url,
        key: candidateKeys[0] || publishableKey,
        publicKey: publishableKey,
        candidateKeys
    };
}

export async function supabaseFetch(env, path, options = {}) {
    const vault = SecureEnvVault.from(env);
    const { url, candidateKeys } = getSupabaseConfig(vault);
    if (!url || candidateKeys.length === 0) {
        throw new Error('SUPABASE_URL atau SUPABASE_KEY belum dikonfigurasi pada environment.');
    }

    const endpoint = `${url}/rest/v1/${path}`;
    const serviceKey = vault.getSupabaseServiceKey();
    const method = String(options.method || 'GET').toUpperCase();
    const isReadOnly = method === 'GET' || method === 'HEAD';
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : (isReadOnly ? 7000 : 10000);
    const maxAttempts = isReadOnly ? 2 : 1;
    let lastError = null;

    for (const apiKey of candidateKeys) {
        const headers = {
            'apikey': apiKey,
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                const fetchOpts = { ...options, headers, signal: controller.signal };
                delete fetchOpts.timeoutMs;
                const res = await fetch(endpoint, fetchOpts);

                if (res.ok) {
                    if (!serviceKey || apiKey !== serviceKey) {
                        cachedWorkingKey = apiKey;
                    }
                    const text = await res.text();
                    if (!text) return null;
                    return JSON.parse(text);
                }

                const errText = await res.text();
                lastError = new Error(SecureEnvVault.sanitizeErrorMessage(`Supabase error (${res.status}): ${errText}`));
                if (res.status >= 500 || res.status === 429) {
                    lastError.status = 503;
                }

                const isKeyError = res.status === 401 || (res.status === 403 && errText.includes('Invalid API key'));
                if (isKeyError) {
                    break; // try next candidate key
                }

                const isTransientUpstream = res.status === 502 || res.status === 503 || res.status === 504 || res.status === 429;
                if (isTransientUpstream && attempt < maxAttempts) {
                    await new Promise(r => setTimeout(r, 200));
                    continue;
                }
                throw lastError;
            } catch (err) {
                const isAbort = err && (err.name === 'AbortError' || String(err.message || '').includes('aborted'));
                if (isAbort) {
                    const timeoutErr = new Error(`Database upstream timeout (${timeoutMs}ms)`);
                    timeoutErr.status = 503;
                    // Fail fast on timeout — never stack two full timeouts into a 504!
                    throw timeoutErr;
                }
                lastError = err;
                if (!lastError.status && !String(lastError?.message || '').includes('Supabase error (4')) {
                    lastError.status = 503;
                }
                if (attempt < maxAttempts && !String(lastError?.message || '').includes('Supabase error (4')) {
                    await new Promise(r => setTimeout(r, 200));
                    continue;
                }
                if (String(lastError?.message || '').includes('Supabase error (4')) {
                    throw lastError;
                }
            } finally {
                clearTimeout(timer);
            }
        }
    }

    throw lastError || Object.assign(new Error('Supabase authentication failed across all candidate keys.'), { status: 503 });
}

export function enrichJobPlatform(job) {
    if (!job) return job;
    const isSystem = job.status && SYSTEM_STATUSES.includes(job.status);
    if (isSystem) return job;

    if (!job.flyer_images || (Array.isArray(job.flyer_images) && job.flyer_images.length === 0)) {
        if (typeof job.description === 'string' && job.description.includes('__FLYERS__:')) {
            try {
                const match = job.description.match(/__FLYERS__:(\[.*?\])/);
                if (match && match[1]) {
                    const parsed = JSON.parse(match[1]);
                    if (Array.isArray(parsed)) job.flyer_images = parsed;
                }
            } catch { /* ignore */ }
        }
    }

    if (typeof job.description === 'string' && job.description.includes('__FLYERS__:')) {
        job.description = job.description.replace(/\n?\n?__FLYERS__:\[.*?\]/g, '').trim();
    }

    if (!job.source_platform && !job.platform) {
        const src = String(job.apply_url || '') + ' ' + String(job.source_url || '');
        if (src.includes('instagram.com')) job.source_platform = 'Instagram';
        else if (src.includes('linkedin.com')) job.source_platform = 'LinkedIn';
        else if (src.includes('facebook.com')) job.source_platform = 'Facebook';
        else if (src.includes('twitter.com') || src.includes('x.com')) job.source_platform = 'Twitter / X';
        else job.source_platform = 'Portal Web';
    }
    return job;
}

export function sanitizeJobPayload(jobData) {
    const mapped = { ...jobData };
    if (mapped.company !== undefined && mapped.company_name === undefined) {
        mapped.company_name = mapped.company;
    }
    if (mapped.salary !== undefined && mapped.salary_display === undefined) {
        mapped.salary_display = mapped.salary;
    }
    if (mapped.experience !== undefined && mapped.experience_level === undefined) {
        mapped.experience_level = mapped.experience;
    }
    if (mapped.apply_url !== undefined && mapped.website_url === undefined && mapped.apply_url !== '#') {
        mapped.website_url = mapped.apply_url;
    }

    const allowedCols = [
        'title', 'company_name', 'category', 'job_type', 'location',
        'salary_display', 'experience_level', 'poster_image', 'description',
        'requirements', 'responsibilities', 'benefits', 'contact_type',
        'contact_value', 'deadline', 'status', 'is_featured', 'flyer_images',
        'whatsapp', 'email', 'website_url', 'source_platform', 'source_label',
        'cover_image', 'scheduled_at', 'apply_info', 'updated_at'
    ];
    const clean = {};
    for (const col of allowedCols) {
        if (mapped[col] !== undefined) {
            clean[col] = mapped[col];
        }
    }
    if (clean.flyer_images !== undefined && !Array.isArray(clean.flyer_images)) {
        if (typeof clean.flyer_images === 'string') {
            try {
                clean.flyer_images = JSON.parse(clean.flyer_images);
            } catch {
                clean.flyer_images = [];
            }
        } else {
            clean.flyer_images = [];
        }
    }
    return clean;
}

export async function checkAndPublishScheduledJobs(env) {
    try {
        const now = new Date().toISOString();
        const scheduledJobs = await supabaseFetch(
            env,
            `jobs?status=eq.scheduled&scheduled_at=lte.${encodeURIComponent(now)}&select=id`
        );
        if (Array.isArray(scheduledJobs) && scheduledJobs.length > 0) {
            for (const job of scheduledJobs) {
                await supabaseFetch(env, `jobs?id=eq.${job.id}`, {
                    method: 'PATCH',
                    headers: { 'Prefer': 'return=minimal' },
                    body: JSON.stringify({ status: 'published', scheduled_at: null })
                });
            }
            return scheduledJobs.length;
        }
        return 0;
    } catch {
        return 0;
    }
}

export const LIGHT_JOB_COLS = [
    'id', 'title', 'company_name', 'category', 'job_type', 'location',
    'salary_display', 'experience_level', 'description', 'requirements',
    'responsibilities', 'benefits', 'contact_type', 'contact_value', 'deadline',
    'status', 'is_featured', 'views_count', 'created_at', 'updated_at',
    'whatsapp', 'email', 'website_url', 'source_platform', 'source_label',
    'scheduled_at', 'apply_info'
].join(',');

const FAST_JOB_COLS = `${LIGHT_JOB_COLS},poster_image,cover_image,flyer_images`;

function normalizeJobImagePointers(row) {
    const ver = encodeURIComponent(row.updated_at || row.id);
    if (typeof row.poster_image === 'string' && row.poster_image.startsWith('data:')) {
        row.poster_image = `/api/jobs/${row.id}/image/poster?v=${ver}`;
    }
    if (typeof row.cover_image === 'string' && row.cover_image.startsWith('data:')) {
        row.cover_image = `/api/jobs/${row.id}/image/cover?v=${ver}`;
    }
    let flyers = row.flyer_images;
    if (typeof flyers === 'string') {
        try { flyers = JSON.parse(flyers); } catch { flyers = []; }
    }
    if (Array.isArray(flyers) && flyers.length > 0) {
        row.flyer_images = flyers.map((item, idx) =>
            (typeof item === 'string' && item.startsWith('data:'))
                ? `/api/jobs/${row.id}/image/flyer_${idx}?v=${ver}`
                : item
        ).filter(Boolean);
    } else {
        row.flyer_images = [];
    }
    return enrichJobPlatform(row);
}

export async function getJobs(env, { status = 'all', category = 'all', location = 'all', education = 'all', search = '' } = {}) {
    const statusFilter = status && status !== 'all'
        ? `status=eq.${encodeURIComponent(status)}`
        : SYSTEM_STATUS_NOT_IN;

    const params = [statusFilter, 'order=id.desc'];
    if (category && category !== 'all') params.push(`category=eq.${encodeURIComponent(category)}`);
    if (location && location !== 'all') params.push(`location=ilike.*${encodeURIComponent(location)}*`);

    // 1 SINGLE fast indexed query (replaces 7 full-table LIKE 'data:*' scans -> 86% fewer DB connections!)
    // Any legacy/fallback data: URI is still safely converted to /api/jobs/:id/image/:slot?v=...
    const rows = await supabaseFetch(env, `jobs?${params.join('&')}&select=${FAST_JOB_COLS}`);
    let jobs = (Array.isArray(rows) ? rows : []).map(normalizeJobImagePointers);

    if (education && education !== 'all') {
        const eduQ = education.trim().toLowerCase();
        jobs = jobs.filter(j => {
            const reqText = Array.isArray(j.requirements)
                ? j.requirements.join(' ').toLowerCase()
                : String(j.requirements || '').toLowerCase();
            return reqText.includes(eduQ) ||
                (j.description && String(j.description).toLowerCase().includes(eduQ));
        });
    }

    if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        jobs = jobs.filter(j => {
            const reqText = Array.isArray(j.requirements)
                ? j.requirements.join(' ').toLowerCase()
                : String(j.requirements || '').toLowerCase();
            return (j.title && String(j.title).toLowerCase().includes(q)) ||
                (j.company_name && String(j.company_name).toLowerCase().includes(q)) ||
                (j.company && String(j.company).toLowerCase().includes(q)) ||
                (j.location && String(j.location).toLowerCase().includes(q)) ||
                (j.description && String(j.description).toLowerCase().includes(q)) ||
                reqText.includes(q);
        });
    }

    return jobs;
}

export async function getJobImageValue(env, id, slot = 'poster') {
    const cleanSlot = String(slot || 'poster').trim() || 'poster';
    const columnForSlot = (targetSlot) => {
        if (targetSlot === 'cover') return 'cover_image';
        if (targetSlot.startsWith('flyer_')) return 'flyer_images';
        return 'poster_image';
    };

    const rowCache = {};
    const queriedCols = new Set();
    const readSlotRaw = async (targetSlot) => {
        const col = columnForSlot(targetSlot);
        if (!queriedCols.has(col)) {
            queriedCols.add(col);
            const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}&select=${col}`);
            if (!Array.isArray(rows) || rows.length === 0) return '';
            Object.assign(rowCache, rows[0]);
        }

        if (targetSlot === 'cover') return rowCache.cover_image || '';
        if (targetSlot.startsWith('flyer_')) {
            let flyerArr = rowCache.flyer_images;
            if (typeof flyerArr === 'string') {
                try { flyerArr = JSON.parse(flyerArr); } catch { flyerArr = []; }
            }
            if (!Array.isArray(flyerArr)) flyerArr = [];
            const idx = parseInt(targetSlot.replace('flyer_', ''), 10) || 0;
            return flyerArr[idx] || '';
        }
        return rowCache.poster_image || '';
    };

    const proxyPrefix = `/api/jobs/${String(id)}/image/`;
    const visited = new Set();
    let currentSlot = cleanSlot;
    for (let hop = 0; hop < 4; hop++) {
        if (visited.has(currentSlot)) return '';
        visited.add(currentSlot);
        const val = await readSlotRaw(currentSlot);
        if (!val || typeof val !== 'string') return '';
        if (val.startsWith(proxyPrefix)) {
            const nextPart = val.slice(proxyPrefix.length).split('?')[0].trim();
            if (!nextPart) return '';
            currentSlot = nextPart;
            continue;
        }
        return val;
    }
    return '';
}

export async function getJobsVersion(env) {
    const rows = await supabaseFetch(
        env,
        `jobs?${SYSTEM_STATUS_NOT_IN}&select=id,status,is_featured,title,deadline,updated_at&order=id.desc&limit=120`
    );
    const list = Array.isArray(rows) ? rows : [];
    return `${list.length}:${list.map(r => `${r.id}-${r.status}-${r.is_featured ? 1 : 0}-${r.updated_at || ''}-${r.title || ''}-${r.deadline || ''}`).join('|')}`;
}

/**
 * Ultra-lightweight 1-query change stamp for change-driven Edge Cache validation.
 * Excludes high-churn system_analytics click rows so visitor clicks never bust the job cache.
 */
export async function getSupabaseChangeStamp(env) {
    const { url, key: apiKey } = getSupabaseConfig(env);
    if (!url || !apiKey) return '';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
        const res = await fetch(
            `${url}/rest/v1/jobs?status=neq.system_analytics&select=id,updated_at,status&order=updated_at.desc.nullslast,id.desc&limit=1`,
            {
                signal: controller.signal,
                headers: {
                    'apikey': apiKey,
                    'Authorization': `Bearer ${apiKey}`,
                    'Prefer': 'count=exact'
                }
            }
        );
        if (!res.ok) return '';
        const contentRange = res.headers.get('content-range') || '';
        const rows = await res.json().catch(() => []);
        const top = Array.isArray(rows) && rows[0] ? rows[0] : {};
        return `${contentRange}|${top.id || 0}|${top.updated_at || ''}|${top.status || ''}`;
    } catch {
        return '';
    } finally {
        clearTimeout(timer);
    }
}

export async function getJobById(env, id) {
    const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}&select=*`);
    if (Array.isArray(rows) && rows.length > 0) {
        return enrichJobPlatform(rows[0]);
    }
    return null;
}

export async function addJob(env, jobData) {
    const clean = sanitizeJobPayload(jobData);
    try {
        const rows = await supabaseFetch(env, 'jobs', {
            method: 'POST',
            headers: { 'Prefer': 'return=representation' },
            body: JSON.stringify(clean)
        });
        return enrichJobPlatform(Array.isArray(rows) ? rows[0] : rows);
    } catch (err) {
        if (err.message && (err.message.includes('flyer_images') || err.message.includes('poster_image'))) {
            const fallback = { ...clean };
            const flyerBackup = fallback.flyer_images;
            delete fallback.flyer_images;
            delete fallback.poster_image;
            if (Array.isArray(flyerBackup) && flyerBackup.length > 0) {
                fallback.description = `${fallback.description || ''}\n\n__FLYERS__:${JSON.stringify(flyerBackup)}`;
            }
            const rows = await supabaseFetch(env, 'jobs', {
                method: 'POST',
                headers: { 'Prefer': 'return=representation' },
                body: JSON.stringify(fallback)
            });
            return enrichJobPlatform(Array.isArray(rows) ? rows[0] : rows);
        }
        throw err;
    }
}

export async function updateJob(env, id, jobData) {
    const clean = sanitizeJobPayload(jobData);
    clean.updated_at = new Date().toISOString();
    try {
        const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Prefer': 'return=representation' },
            body: JSON.stringify(clean)
        });
        return enrichJobPlatform(Array.isArray(rows) ? rows[0] : rows);
    } catch (err) {
        if (err.message && (err.message.includes('flyer_images') || err.message.includes('poster_image'))) {
            const fallback = { ...clean };
            const flyerBackup = fallback.flyer_images;
            delete fallback.flyer_images;
            delete fallback.poster_image;
            if (Array.isArray(flyerBackup) && flyerBackup.length > 0) {
                const desc = (fallback.description || '').replace(/\n?\n?__FLYERS__:\[.*?\]/g, '').trim();
                fallback.description = `${desc}\n\n__FLYERS__:${JSON.stringify(flyerBackup)}`;
            }
            const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}`, {
                method: 'PATCH',
                headers: { 'Prefer': 'return=representation' },
                body: JSON.stringify(fallback)
            });
            return enrichJobPlatform(Array.isArray(rows) ? rows[0] : rows);
        }
        throw err;
    }
}

export async function deleteJob(env, id) {
    await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'Prefer': 'return=minimal' }
    });
    return true;
}

export async function toggleStatus(env, id, status) {
    const updatePayload = { status, updated_at: new Date().toISOString() };
    if (status === 'published') updatePayload.scheduled_at = null;
    const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Prefer': 'return=representation' },
        body: JSON.stringify(updatePayload)
    });
    return enrichJobPlatform(Array.isArray(rows) ? rows[0] : rows);
}

export async function getStats(env) {
    const rows = await supabaseFetch(
        env,
        `jobs?${SYSTEM_STATUS_NOT_IN}&select=status,category,location`
    );
    const jobs = Array.isArray(rows) ? rows : [];
    const total = jobs.length;
    const isLiveStatus = (s) => s === 'published' || s === 'active';
    const published = jobs.filter(j => isLiveStatus(j.status)).length;
    const drafts = jobs.filter(j => j.status === 'draft').length;
    const scheduled = jobs.filter(j => j.status === 'scheduled').length;

    const categoryMap = {};
    jobs.filter(j => isLiveStatus(j.status)).forEach(j => {
        if (j.category) categoryMap[j.category] = (categoryMap[j.category] || 0) + 1;
    });
    const categories = Object.entries(categoryMap)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);

    return { total, published, drafts, scheduled, categories };
}

export async function getSettings(env) {
    try {
        const rows = await supabaseFetch(env, 'jobs?status=eq.system_settings&limit=1&select=id,description');
        if (Array.isArray(rows) && rows.length > 0) {
            return JSON.parse(rows[0].description || '{}');
        }
    } catch { /* ignore */ }
    return {
        whatsapp_number: '6281234567890',
        whatsapp_message: 'Halo Admin Portal Kerja, saya ingin menggunakan layanan Pembuatan CV Profesional & Lamaran Kerja.'
    };
}

/**
 * Consolidated 3-query bootstrap bundle (replaces 11 simultaneous Supabase queries!):
 * 1. jobs (public rows + static image URLs)
 * 2. system rows (system_settings + system_company_images in 1 query)
 * 3. master_data (small lookup table)
 */
export async function getBootstrapBundle(env) {
    const [jobRows, systemRows, masterRows] = await Promise.all([
        supabaseFetch(env, `jobs?${SYSTEM_STATUS_NOT_IN}&select=${FAST_JOB_COLS}&order=id.desc`),
        supabaseFetch(env, 'jobs?status=in.(system_settings,system_company_images)&select=status,description').catch(() => []),
        supabaseFetch(env, 'master_data?order=id.asc&select=type,name').catch(() => [])
    ]);

    const jobs = (Array.isArray(jobRows) ? jobRows : []).map(normalizeJobImagePointers);

    let settings = {
        whatsapp_number: '6281234567890',
        whatsapp_message: 'Halo Admin Portal Kerja, saya ingin menggunakan layanan Pembuatan CV Profesional & Lamaran Kerja.'
    };
    let companyImages = { ...SEEDED_COMPANY_IMAGES };
    if (Array.isArray(systemRows)) {
        for (const r of systemRows) {
            if (!r?.description) continue;
            try {
                const parsed = JSON.parse(r.description);
                if (r.status === 'system_settings' && parsed && typeof parsed === 'object') {
                    settings = parsed;
                } else if (r.status === 'system_company_images' && parsed && typeof parsed === 'object') {
                    companyImages = { ...SEEDED_COMPANY_IMAGES, ...parsed };
                }
            } catch { /* ignore */ }
        }
    }

    const masterData = { category: [], location: [], education: [], job_type: [], experience: [] };
    if (Array.isArray(masterRows) && masterRows.length > 0) {
        masterRows.forEach(item => {
            if (masterData[item.type] && !masterData[item.type].includes(item.name)) {
                masterData[item.type].push(item.name);
            }
        });
    }
    for (const key of Object.keys(DEFAULT_MASTER_DATA)) {
        if (!Array.isArray(masterData[key]) || masterData[key].length === 0) {
            masterData[key] = [...DEFAULT_MASTER_DATA[key]];
        }
    }

    const { url, publicKey } = getSupabaseConfig(env);
    return {
        success: true,
        jobs,
        masterData,
        companyImages,
        config: {
            supabaseUrl: url,
            supabaseKey: publicKey,
            whatsappNumber: settings.whatsapp_number || '6281234567890',
            cv_whatsapp: settings.cv_whatsapp || settings.whatsapp_number || '',
            cv_order_message: settings.cv_order_message || '',
            instagram_url: settings.instagram_url || '',
            tiktok_url: settings.tiktok_url || ''
        }
    };
}

export async function saveSettings(env, settingsData) {
    const currentSettings = await getSettings(env);
    const nowIso = new Date().toISOString();
    const mergedSettings = {
        ...(currentSettings && typeof currentSettings === 'object' ? currentSettings : {}),
        ...(settingsData && typeof settingsData === 'object' ? settingsData : {}),
        updated_at: nowIso
    };
    const existing = await supabaseFetch(env, 'jobs?status=eq.system_settings&limit=1&select=id');
    const jsonStr = JSON.stringify(mergedSettings);
    if (Array.isArray(existing) && existing.length > 0) {
        await supabaseFetch(env, `jobs?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            body: JSON.stringify({ description: jsonStr, updated_at: nowIso })
        });
    } else {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            body: JSON.stringify({
                title: 'SYSTEM_SETTINGS_CONFIG',
                company_name: 'SYSTEM',
                location: 'SYSTEM',
                status: 'system_settings',
                description: jsonStr,
                updated_at: nowIso
            })
        });
    }
    return true;
}

export const DEFAULT_BIO_LINKS = {
    profile: {
        name: 'KitaKerja · LOKERSMASMK',
        subtitle: 'Portal Lowongan Kerja Resmi Terverifikasi, Grup Loker Aktif & Layanan CV ATS',
        avatar: '',
        theme: 'clean',
        badge: 'Terverifikasi',
        instagram_url: '',
        tiktok_url: ''
    },
    links: [
        {
            id: 'link_1',
            title: 'Lamar Cepat Tanpa Hoax',
            subtitle: 'Lowongan resmi terverifikasi langsung ke HRD',
            url: 'https://id.kitalulus.com',
            icon: 'briefcase',
            thumbnail: '',
            badge: 'Rekomendasi',
            active: true,
            clicks: 0
        },
        {
            id: 'link_2',
            title: 'Web Kita LOKERSMASMK',
            subtitle: 'Portal poster & info lowongan kerja terbaru setiap hari',
            url: 'https://kitakerja.biz.id',
            icon: 'globe',
            thumbnail: '',
            badge: 'Portal Resmi',
            active: true,
            clicks: 0
        },
        {
            id: 'link_3',
            title: 'KitaKerja2026 - Join Grup Loker',
            subtitle: 'Update info loker harian langsung di grup WhatsApp',
            url: 'https://whatsapp.com',
            icon: 'whatsapp',
            thumbnail: '',
            badge: 'Grup Aktif',
            active: true,
            clicks: 0
        },
        {
            id: 'link_4',
            title: 'Order CV ATS Friendly & Cek CV',
            subtitle: 'Buat CV profesional standar HRD & ATS cepat via WhatsApp',
            url: 'https://kitakerja.biz.id/cek-cv',
            icon: 'file-cv',
            thumbnail: '',
            badge: 'CV ATS',
            active: true,
            clicks: 0
        }
    ]
};

function sanitizeHexColor(val, fallback) {
    const clean = String(val || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : fallback;
}

const ALLOWED_BIO_THEMES = ['clean', 'ocean', 'emerald', 'sunset', 'midnight', 'royal', 'sakura', 'cyberpunk', 'custom'];
const ALLOWED_BIO_EFFECTS = ['auto', 'aurora', 'waves', 'stars', 'bubbles', 'grid'];
const ALLOWED_BIO_CARDS = ['glass', 'solid', 'outline', 'pill'];

function normalizeBioLinksPayload(raw, existing = null, { touchUpdatedAt = false } = {}) {
    const base = existing || DEFAULT_BIO_LINKS;
    const rawProfile = (raw && typeof raw.profile === 'object' && raw.profile) ? raw.profile : {};
    const profile = {
        name: String(rawProfile.name ?? base.profile.name ?? 'KitaKerja').trim().slice(0, 80) || 'KitaKerja',
        subtitle: String(rawProfile.subtitle ?? base.profile.subtitle ?? '').trim().slice(0, 220),
        avatar: String(rawProfile.avatar ?? base.profile.avatar ?? '').trim(),
        theme: ALLOWED_BIO_THEMES.includes(rawProfile.theme) ? rawProfile.theme : (base.profile.theme || 'clean'),
        bg_effect: ALLOWED_BIO_EFFECTS.includes(rawProfile.bg_effect) ? rawProfile.bg_effect : (base.profile.bg_effect || 'auto'),
        card_style: ALLOWED_BIO_CARDS.includes(rawProfile.card_style) ? rawProfile.card_style : (base.profile.card_style || 'glass'),
        custom_c1: sanitizeHexColor(rawProfile.custom_c1 ?? base.profile.custom_c1, '#2563eb'),
        custom_c2: sanitizeHexColor(rawProfile.custom_c2 ?? base.profile.custom_c2, '#7c3aed'),
        custom_c3: sanitizeHexColor(rawProfile.custom_c3 ?? base.profile.custom_c3, '#06b6d4'),
        custom_text_mode: ['auto', 'light', 'dark'].includes(rawProfile.custom_text_mode) ? rawProfile.custom_text_mode : (base.profile.custom_text_mode || 'auto'),
        badge: String(rawProfile.badge ?? base.profile.badge ?? 'Terverifikasi').trim().slice(0, 40),
        instagram_url: String(rawProfile.instagram_url ?? base.profile.instagram_url ?? '').trim(),
        tiktok_url: String(rawProfile.tiktok_url ?? base.profile.tiktok_url ?? '').trim()
    };

    const existingClicksMap = new Map();
    const existingUniqueMap = new Map();
    const existingVisitorsMap = new Map();
    if (existing && Array.isArray(existing.links)) {
        existing.links.forEach(item => {
            if (item && item.id) {
                const key = String(item.id);
                existingClicksMap.set(key, Number(item.clicks || 0));
                existingUniqueMap.set(key, Number(item.unique_clicks || 0));
                if (Array.isArray(item._v)) {
                    existingVisitorsMap.set(key, item._v.filter(Boolean).slice(-400));
                }
            }
        });
    }

    const rawLinks = Array.isArray(raw?.links) ? raw.links : (Array.isArray(base.links) ? base.links : []);
    const links = rawLinks
        .filter(item => item && typeof item === 'object')
        .slice(0, 24)
        .map((item, idx) => {
            const id = String(item.id || `link_${Date.now()}_${idx}`).trim().replace(/[^a-zA-Z0-9_-]/g, '') || `link_${idx + 1}`;
            const rawUrl = String(item.url || '').trim();
            const safeUrl = rawUrl && !/^(https?:\/\/|mailto:|tel:|\/)/i.test(rawUrl) ? `https://${rawUrl}` : rawUrl;
            const prevClicks = existingClicksMap.has(id) ? existingClicksMap.get(id) : 0;
            const prevUnique = existingUniqueMap.has(id) ? existingUniqueMap.get(id) : 0;
            const incomingClicks = Number(item.clicks);
            const incomingUnique = Number(item.unique_clicks);
            const finalClicks = Number.isFinite(incomingClicks) && incomingClicks >= prevClicks ? incomingClicks : prevClicks;
            const rawUnique = Number.isFinite(incomingUnique) && incomingUnique >= prevUnique ? incomingUnique : prevUnique;
            const finalUnique = Math.min(finalClicks, Math.max(0, rawUnique));
            const visitors = Array.isArray(item._v)
                ? item._v.filter(Boolean).slice(-400)
                : (existingVisitorsMap.get(id) || []);
            return {
                id,
                title: String(item.title || `Link ${idx + 1}`).trim().slice(0, 100),
                subtitle: String(item.subtitle || '').trim().slice(0, 140),
                url: safeUrl,
                icon: String(item.icon || 'link').trim().slice(0, 32),
                thumbnail: String(item.thumbnail || '').trim(),
                badge: String(item.badge || '').trim().slice(0, 30),
                active: item.active !== false,
                clicks: finalClicks,
                unique_clicks: finalUnique,
                _v: visitors
            };
        });

    return {
        profile,
        links,
        updated_at: touchUpdatedAt
            ? new Date().toISOString()
            : (raw?.updated_at || existing?.updated_at || '2026-01-01T00:00:00.000Z')
    };
}

function stripBioVisitorHashes(bioData) {
    if (!bioData || typeof bioData !== 'object') return bioData;
    return {
        ...bioData,
        links: Array.isArray(bioData.links)
            ? bioData.links.map(({ _v, ...pub }) => ({
                ...pub,
                clicks: Number(pub.clicks || 0),
                unique_clicks: Number(pub.unique_clicks || 0)
            }))
            : []
    };
}

export async function getBioLinks(env, { includeVisitorHashes = false } = {}) {
    const settings = await getSettings(env);
    const stored = settings && typeof settings.bio_links === 'object' && settings.bio_links
        ? settings.bio_links
        : null;
    const merged = normalizeBioLinksPayload(stored || DEFAULT_BIO_LINKS, DEFAULT_BIO_LINKS);
    if (!merged.profile.instagram_url && settings?.instagram_url) {
        merged.profile.instagram_url = settings.instagram_url;
    }
    if (!merged.profile.tiktok_url && settings?.tiktok_url) {
        merged.profile.tiktok_url = settings.tiktok_url;
    }
    return includeVisitorHashes ? merged : stripBioVisitorHashes(merged);
}

export async function saveBioLinks(env, payload) {
    const current = await getBioLinks(env, { includeVisitorHashes: true });
    const normalized = normalizeBioLinksPayload(payload, current, { touchUpdatedAt: true });
    await saveSettings(env, { bio_links: normalized });
    return stripBioVisitorHashes(normalized);
}

export async function incrementBioLinkClick(env, linkId, visitorHash = '') {
    const cleanId = String(linkId || '').trim();
    if (!cleanId) return null;
    const current = await getBioLinks(env, { includeVisitorHashes: true });
    const cleanHash = String(visitorHash || '').trim().slice(0, 32);
    let updatedClicks = null;
    let updatedUnique = null;
    let isUnique = false;

    const nextLinks = current.links.map(item => {
        if (String(item.id) === cleanId) {
            updatedClicks = Number(item.clicks || 0) + 1;
            const prevVisitors = Array.isArray(item._v) ? item._v : [];
            const prevUnique = Number(item.unique_clicks || 0);
            let nextVisitors = prevVisitors;
            if (cleanHash && !prevVisitors.includes(cleanHash)) {
                isUnique = true;
                updatedUnique = prevUnique + 1;
                nextVisitors = [...prevVisitors, cleanHash].slice(-400);
            } else if (!cleanHash) {
                isUnique = true;
                updatedUnique = prevUnique + 1;
            } else {
                updatedUnique = Math.max(prevUnique, 1);
            }
            return {
                ...item,
                clicks: updatedClicks,
                unique_clicks: Math.min(updatedClicks, updatedUnique),
                _v: nextVisitors
            };
        }
        return item;
    });
    if (updatedClicks === null) return null;
    const nextBio = { ...current, links: nextLinks, updated_at: new Date().toISOString() };
    await saveSettings(env, { bio_links: nextBio });
    return {
        id: cleanId,
        clicks: updatedClicks,
        unique_clicks: Math.min(updatedClicks, updatedUnique || 0),
        is_unique: isUnique
    };
}

// ==========================================
// JOB & PORTAL DUAL ANALYTICS (ORANG UNIK vs TOTAL KLIK)
// ==========================================
async function getRawAnalyticsRecord(env) {
    try {
        const rows = await supabaseFetch(env, 'jobs?status=eq.system_analytics&order=id.asc&limit=1&select=id,description');
        if (Array.isArray(rows) && rows.length > 0) {
            const parsed = rows[0].description ? JSON.parse(rows[0].description) : {};
            return {
                rowId: rows[0].id,
                failed: false,
                data: {
                    jobs: (parsed && typeof parsed.jobs === 'object' && parsed.jobs) ? parsed.jobs : {},
                    site_visitors: Array.isArray(parsed?.site_visitors) ? parsed.site_visitors : [],
                    total_unique_people: Number(parsed?.total_unique_people || 0),
                    karirtrack_downloads: (parsed && typeof parsed.karirtrack_downloads === 'object' && parsed.karirtrack_downloads)
                        ? parsed.karirtrack_downloads
                        : { total_downloads: 0, devices: {}, recent: [] }
                }
            };
        }
        return {
            rowId: null,
            failed: false,
            data: {
                jobs: {},
                site_visitors: [],
                total_unique_people: 0,
                karirtrack_downloads: { total_downloads: 0, devices: {}, recent: [] }
            }
        };
    } catch {
        return {
            rowId: null,
            failed: true,
            data: {
                jobs: {},
                site_visitors: [],
                total_unique_people: 0,
                karirtrack_downloads: { total_downloads: 0, devices: {}, recent: [] }
            }
        };
    }
}

async function saveRawAnalyticsRecord(env, rowId, data) {
    const jsonStr = JSON.stringify(data);
    if (rowId) {
        await supabaseFetch(env, `jobs?id=eq.${rowId}`, {
            method: 'PATCH',
            body: JSON.stringify({ description: jsonStr })
        });
    } else {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            body: JSON.stringify({
                title: 'SYSTEM_ANALYTICS',
                company_name: 'SYSTEM',
                location: 'SYSTEM',
                status: 'system_analytics',
                description: jsonStr
            })
        });
    }
}

export async function trackJobClick(env, jobId, visitorHash = '', action = 'view') {
    const numId = Number(jobId);
    if (!Number.isFinite(numId) || numId <= 0) return null;
    const key = String(numId);
    const cleanHash = String(visitorHash || '').trim().slice(0, 32);

    const { rowId, data } = await getRawAnalyticsRecord(env);
    const currentEntry = data.jobs[key] && typeof data.jobs[key] === 'object'
        ? data.jobs[key]
        : { clicks: 0, unique_clicks: 0, _v: [] };

    const nextClicks = Number(currentEntry.clicks || 0) + 1;
    const prevVisitors = Array.isArray(currentEntry._v) ? currentEntry._v : [];
    let nextUnique = Number(currentEntry.unique_clicks || 0);
    let nextVisitors = prevVisitors;
    let isUnique = false;

    if (cleanHash && !prevVisitors.includes(cleanHash)) {
        isUnique = true;
        nextUnique += 1;
        nextVisitors = [...prevVisitors, cleanHash].slice(-300);
    } else if (!cleanHash) {
        isUnique = true;
        nextUnique += 1;
    } else {
        nextUnique = Math.max(nextUnique, 1);
    }

    data.jobs[key] = {
        clicks: nextClicks,
        unique_clicks: Math.min(nextClicks, nextUnique),
        _v: nextVisitors,
        last_action: String(action || 'view').slice(0, 20),
        updated_at: new Date().toISOString()
    };

    // Track deduplicated unique visitors across the entire portal
    if (cleanHash && !data.site_visitors.includes(cleanHash)) {
        data.site_visitors = [...data.site_visitors, cleanHash].slice(-2000);
        data.total_unique_people = Math.max(Number(data.total_unique_people || 0) + 1, data.site_visitors.length);
    } else if (!cleanHash) {
        data.total_unique_people = Number(data.total_unique_people || 0) + 1;
    }

    // Persist analytics + keep jobs.views_count synchronized
    await Promise.all([
        saveRawAnalyticsRecord(env, rowId, data),
        (async () => {
            try {
                const rows = await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(numId)}&select=id,views_count`);
                if (Array.isArray(rows) && rows.length > 0) {
                    const nextViews = Math.max(Number(rows[0].views_count || 0) + 1, nextClicks);
                    await supabaseFetch(env, `jobs?id=eq.${encodeURIComponent(numId)}`, {
                        method: 'PATCH',
                        headers: { 'Prefer': 'return=minimal' },
                        body: JSON.stringify({ views_count: nextViews })
                    });
                }
            } catch { /* ignore non-fatal sync error */ }
        })()
    ]);

    return {
        job_id: numId,
        clicks: nextClicks,
        unique_clicks: Math.min(nextClicks, nextUnique),
        is_unique: isUnique
    };
}

export async function getPortalAnalytics(env) {
    const [{ data }, bioData] = await Promise.all([
        getRawAnalyticsRecord(env),
        getBioLinks(env, { includeVisitorHashes: true }).catch(() => ({ links: [] }))
    ]);

    const cleanJobs = {};
    let totalTrackedJobClicks = 0;
    let sumJobUnique = 0;
    for (const [jid, entry] of Object.entries(data.jobs || {})) {
        if (!entry || typeof entry !== 'object') continue;
        const clicks = Number(entry.clicks || 0);
        const uniqueClicks = Math.min(clicks, Number(entry.unique_clicks || 0));
        cleanJobs[jid] = { clicks, unique_clicks: uniqueClicks };
        totalTrackedJobClicks += clicks;
        sumJobUnique += uniqueClicks;
    }

    const bioLinks = Array.isArray(bioData?.links) ? bioData.links : [];
    const totalBioClicks = bioLinks.reduce((acc, l) => acc + Number(l.clicks || 0), 0);
    const bioVisitorUnion = new Set();
    let fallbackBioUnique = 0;
    bioLinks.forEach(l => {
        if (Array.isArray(l._v) && l._v.length > 0) {
            l._v.forEach(h => bioVisitorUnion.add(h));
        }
        fallbackBioUnique = Math.max(fallbackBioUnique, Number(l.unique_clicks || 0));
    });
    const totalBioUniquePeople = Math.max(bioVisitorUnion.size, fallbackBioUnique);

    const jobUniquePeople = Math.max(
        Number(data.total_unique_people || 0),
        Array.isArray(data.site_visitors) ? data.site_visitors.length : 0
    );

    // Combined deduplicated unique visitors across jobs + bio links
    const combinedVisitors = new Set([...(data.site_visitors || []), ...bioVisitorUnion]);
    const combinedUniquePeople = Math.max(combinedVisitors.size, jobUniquePeople, totalBioUniquePeople);

    return {
        jobs: cleanJobs,
        summary: {
            total_job_clicks: totalTrackedJobClicks,
            total_job_unique_people: jobUniquePeople,
            sum_job_unique_clicks: sumJobUnique,
            total_bio_clicks: totalBioClicks,
            total_bio_unique_people: totalBioUniquePeople,
            combined_unique_people: combinedUniquePeople
        }
    };
}

export async function getCompanyImages(env) {
    try {
        const rows = await supabaseFetch(env, 'jobs?status=eq.system_company_images&limit=1&select=id,description');
        if (Array.isArray(rows) && rows.length > 0 && rows[0].description) {
            const parsed = JSON.parse(rows[0].description);
            if (parsed && typeof parsed === 'object') {
                return { ...SEEDED_COMPANY_IMAGES, ...parsed };
            }
        }
    } catch { /* fallback to seeded */ }
    return { ...SEEDED_COMPANY_IMAGES };
}

export async function saveCompanyImage(env, companyName, imageUrl) {
    if (!companyName || !imageUrl) return false;
    const current = await getCompanyImages(env);
    current[companyName] = imageUrl;

    const existing = await supabaseFetch(env, 'jobs?status=eq.system_company_images&limit=1&select=id');
    const jsonStr = JSON.stringify(current);
    if (Array.isArray(existing) && existing.length > 0) {
        await supabaseFetch(env, `jobs?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            body: JSON.stringify({ description: jsonStr })
        });
    } else {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            body: JSON.stringify({
                title: 'SYSTEM_COMPANY_IMAGES',
                company_name: 'SYSTEM',
                location: 'SYSTEM',
                status: 'system_company_images',
                description: jsonStr
            })
        });
    }
    return true;
}

export async function getMasterData(env) {
    const result = { category: [], location: [], education: [], job_type: [], experience: [] };
    try {
        const rows = await supabaseFetch(env, 'master_data?order=id.asc&select=type,name');
        if (Array.isArray(rows) && rows.length > 0) {
            rows.forEach(item => {
                if (result[item.type] && !result[item.type].includes(item.name)) {
                    result[item.type].push(item.name);
                }
            });
            for (const key of Object.keys(DEFAULT_MASTER_DATA)) {
                if (!Array.isArray(result[key]) || result[key].length === 0) {
                    result[key] = [...DEFAULT_MASTER_DATA[key]];
                }
            }
            return result;
        }
    } catch { /* fallback to system_master_data row */ }

    try {
        const sysRows = await supabaseFetch(env, 'jobs?status=eq.system_master_data&limit=1&select=description');
        if (Array.isArray(sysRows) && sysRows.length > 0 && sysRows[0].description) {
            const parsed = JSON.parse(sysRows[0].description);
            for (const key of Object.keys(DEFAULT_MASTER_DATA)) {
                if (!Array.isArray(parsed[key]) || parsed[key].length === 0) {
                    parsed[key] = [...DEFAULT_MASTER_DATA[key]];
                }
            }
            return parsed;
        }
    } catch { /* ignore */ }

    return JSON.parse(JSON.stringify(DEFAULT_MASTER_DATA));
}

export async function saveMasterDataFallback(env, dataObj) {
    const existing = await supabaseFetch(env, 'jobs?status=eq.system_master_data&limit=1&select=id');
    const jsonStr = JSON.stringify(dataObj);
    if (Array.isArray(existing) && existing.length > 0) {
        await supabaseFetch(env, `jobs?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            body: JSON.stringify({ description: jsonStr })
        });
    } else {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            body: JSON.stringify({
                title: 'SYSTEM_MASTER_DATA',
                company_name: 'SYSTEM',
                location: 'SYSTEM',
                status: 'system_master_data',
                description: jsonStr
            })
        });
    }
    return true;
}

export async function addMasterDataItem(env, type, name) {
    try {
        const existing = await supabaseFetch(
            env,
            `master_data?type=eq.${encodeURIComponent(type)}&name=eq.${encodeURIComponent(name)}&select=id`
        );
        if (!Array.isArray(existing) || existing.length === 0) {
            await supabaseFetch(env, 'master_data', {
                method: 'POST',
                headers: { 'Prefer': 'return=minimal' },
                body: JSON.stringify({ type, name })
            });
        }
        return await getMasterData(env);
    } catch {
        const current = await getMasterData(env);
        if (current[type] && !current[type].includes(name)) {
            current[type].push(name);
            await saveMasterDataFallback(env, current);
        }
        return current;
    }
}

export async function deleteMasterDataItem(env, type, name) {
    try {
        await supabaseFetch(
            env,
            `master_data?type=eq.${encodeURIComponent(type)}&name=eq.${encodeURIComponent(name)}`,
            { method: 'DELETE', headers: { 'Prefer': 'return=minimal' } }
        );
        return await getMasterData(env);
    } catch {
        const current = await getMasterData(env);
        if (current[type]) {
            current[type] = current[type].filter(item => item !== name);
            await saveMasterDataFallback(env, current);
        }
        return current;
    }
}

export async function resetMasterData(env) {
    try {
        await supabaseFetch(env, 'master_data?id=gt.0', { method: 'DELETE', headers: { 'Prefer': 'return=minimal' } });
        const rows = [];
        Object.entries(DEFAULT_MASTER_DATA).forEach(([type, list]) => {
            list.forEach(name => rows.push({ type, name }));
        });
        await supabaseFetch(env, 'master_data', {
            method: 'POST',
            headers: { 'Prefer': 'return=minimal' },
            body: JSON.stringify(rows)
        });
        return JSON.parse(JSON.stringify(DEFAULT_MASTER_DATA));
    } catch {
        await saveMasterDataFallback(env, DEFAULT_MASTER_DATA);
        return JSON.parse(JSON.stringify(DEFAULT_MASTER_DATA));
    }
}

export async function getFlyerThemes(env) {
    let customThemes = [];
    try {
        const rows = await supabaseFetch(env, 'flyer_themes?order=created_at.desc&select=*');
        if (Array.isArray(rows) && rows.length > 0) {
            customThemes = rows.map(r => ({
                id: r.id,
                name: r.name,
                url: r.url || r.image_data || '',
                image_data: r.image_data || r.url || '',
                is_default: !!r.is_default,
                created_at: r.created_at
            }));
        }
    } catch { /* fallback */ }

    if (customThemes.length === 0) {
        try {
            const sysRows = await supabaseFetch(env, 'jobs?status=eq.system_flyer_themes&limit=1&select=description');
            if (Array.isArray(sysRows) && sysRows.length > 0 && sysRows[0].description) {
                const parsed = JSON.parse(sysRows[0].description);
                if (Array.isArray(parsed)) customThemes = parsed;
            }
        } catch { /* ignore */ }
    }

    const seen = new Set();
    const deduped = [];
    for (const t of customThemes) {
        if (!t || (!t.id && !t.url && !t.image_data)) continue;
        const key = `${t.id || ''}::${t.url || t.image_data || t.name || ''}`;
        if (!seen.has(key)) {
            seen.add(key);
            deduped.push(t);
        }
    }
    return deduped;
}

export async function saveFlyerThemesFallback(env, themes) {
    const existing = await supabaseFetch(env, 'jobs?status=eq.system_flyer_themes&limit=1&select=id');
    const jsonStr = JSON.stringify(themes);
    if (Array.isArray(existing) && existing.length > 0) {
        await supabaseFetch(env, `jobs?id=eq.${existing[0].id}`, {
            method: 'PATCH',
            body: JSON.stringify({ description: jsonStr })
        });
    } else {
        await supabaseFetch(env, 'jobs', {
            method: 'POST',
            body: JSON.stringify({
                title: 'SYSTEM_FLYER_THEMES',
                company_name: 'SYSTEM',
                location: 'SYSTEM',
                status: 'system_flyer_themes',
                description: jsonStr
            })
        });
    }
    return true;
}

export async function addFlyerTheme(env, themeData) {
    const existing = await getFlyerThemes(env);
    const val = themeData.url || themeData.image_data || '';
    const duplicate = existing.find(t =>
        (themeData.id && String(t.id) === String(themeData.id)) ||
        (themeData.name && t.name === themeData.name && (t.url === val || t.image_data === val))
    );
    if (duplicate) return existing;

    try {
        await supabaseFetch(env, 'flyer_themes', {
            method: 'POST',
            headers: { 'Prefer': 'return=representation' },
            body: JSON.stringify({
                name: themeData.name,
                image_data: themeData.image_data || themeData.url
            })
        });
        return await getFlyerThemes(env);
    } catch {
        const list = [themeData, ...existing];
        await saveFlyerThemesFallback(env, list);
        return list;
    }
}

export async function deleteFlyerTheme(env, id) {
    try {
        await supabaseFetch(env, `flyer_themes?id=eq.${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { 'Prefer': 'return=minimal' }
        });
        return await getFlyerThemes(env);
    } catch {
        const current = await getFlyerThemes(env);
        const filtered = current.filter(t => String(t.id) !== String(id));
        await saveFlyerThemesFallback(env, filtered);
        return filtered;
    }
}

// ==========================================
// KARIRTRACK APP: PROMOS, BRANDING, APK OTA & DOWNLOAD TRACKING
// ==========================================
export const DEFAULT_KARIRTRACK_CONFIG = {
    branding: {
        app_name: 'KarirTrack',
        splash_tagline: 'Perjalanan karier dalam genggaman.',
        splash_logo_url: '',
        launcher_logo_url: ''
    },
    apk: {
        version_name: '1.5.2',
        version_code: 17,
        download_url: '',
        release_notes: '',
        force_update: false,
        updated_at: ''
    },
    promos: [],
    updated_at: ''
};

export function getJakartaDateString() {
    const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
    return now.toISOString().slice(0, 10);
}

function sanitizeKarirTrackUrl(val, { allowRelative = false } = {}) {
    const raw = String(val || '').trim();
    if (!raw) return '';
    if (allowRelative && raw.startsWith('/')) return raw;
    if (raw.startsWith('data:image/')) return raw;
    if (/^https?:\/\//i.test(raw)) return raw;
    return `https://${raw.replace(/^\/+/, '')}`;
}

function sanitizeIsoDate(val) {
    const raw = String(val || '').trim().slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '';
}

export function isKarirTrackPromoActive(promo, todayStr = getJakartaDateString()) {
    if (!promo || typeof promo !== 'object') return false;
    if (promo.active === false) return false;
    const start = sanitizeIsoDate(promo.start_date);
    const end = sanitizeIsoDate(promo.end_date);
    if (start && todayStr < start) return false;
    if (end && todayStr > end) return false;
    return true;
}

function normalizeKarirTrackConfig(raw, existing = null) {
    const base = existing || DEFAULT_KARIRTRACK_CONFIG;
    const rawBranding = (raw && typeof raw.branding === 'object' && raw.branding) ? raw.branding : {};
    const rawApk = (raw && typeof raw.apk === 'object' && raw.apk) ? raw.apk : {};

    const branding = {
        app_name: String(rawBranding.app_name ?? base.branding?.app_name ?? 'KarirTrack').trim().slice(0, 40) || 'KarirTrack',
        splash_tagline: String(rawBranding.splash_tagline ?? base.branding?.splash_tagline ?? 'Perjalanan karier dalam genggaman.').trim().slice(0, 120),
        splash_logo_url: sanitizeKarirTrackUrl(rawBranding.splash_logo_url ?? base.branding?.splash_logo_url ?? '', { allowRelative: true }),
        launcher_logo_url: sanitizeKarirTrackUrl(rawBranding.launcher_logo_url ?? base.branding?.launcher_logo_url ?? '', { allowRelative: true })
    };

    const parsedCode = Number.parseInt(rawApk.version_code ?? base.apk?.version_code ?? 17, 10);
    const apk = {
        version_name: String(rawApk.version_name ?? base.apk?.version_name ?? '1.5.2').trim().slice(0, 24) || '1.5.2',
        version_code: Number.isFinite(parsedCode) && parsedCode > 0 ? parsedCode : 17,
        download_url: sanitizeKarirTrackUrl(rawApk.download_url ?? base.apk?.download_url ?? '', { allowRelative: true }),
        release_notes: String(rawApk.release_notes ?? base.apk?.release_notes ?? '').trim().slice(0, 500),
        force_update: Boolean(rawApk.force_update ?? base.apk?.force_update ?? false),
        updated_at: String(rawApk.updated_at || base.apk?.updated_at || '').trim()
    };

    const rawPromos = Array.isArray(raw?.promos) ? raw.promos : (Array.isArray(base.promos) ? base.promos : []);
    const promos = rawPromos
        .filter(p => p && typeof p === 'object')
        .slice(0, 20)
        .map((p, idx) => {
            const id = String(p.id || `promo_${Date.now()}_${idx}`).trim().replace(/[^a-zA-Z0-9_-]/g, '') || `promo_${idx + 1}`;
            return {
                id,
                title: String(p.title || '').trim().slice(0, 120),
                message: String(p.message || '').trim().slice(0, 600),
                image_url: sanitizeKarirTrackUrl(p.image_url || '', { allowRelative: true }),
                link_url: sanitizeKarirTrackUrl(p.link_url || ''),
                badge: String(p.badge || 'Promo').trim().slice(0, 24) || 'Promo',
                start_date: sanitizeIsoDate(p.start_date),
                end_date: sanitizeIsoDate(p.end_date),
                active: p.active !== false,
                created_at: String(p.created_at || new Date().toISOString()).trim()
            };
        })
        .filter(p => p.title || p.message || p.image_url);

    return {
        branding,
        apk,
        promos,
        updated_at: String(raw?.updated_at || base.updated_at || new Date().toISOString())
    };
}

export async function getKarirTrackConfig(env, { includeAllPromos = false } = {}) {
    const settings = await getSettings(env);
    const stored = settings && typeof settings.karirtrack_config === 'object' && settings.karirtrack_config
        ? settings.karirtrack_config
        : DEFAULT_KARIRTRACK_CONFIG;
    const normalized = normalizeKarirTrackConfig(stored, DEFAULT_KARIRTRACK_CONFIG);
    if (includeAllPromos) {
        return normalized;
    }
    const todayStr = getJakartaDateString();
    return {
        ...normalized,
        server_date: todayStr,
        promos: normalized.promos.filter(p => isKarirTrackPromoActive(p, todayStr))
    };
}

export async function saveKarirTrackConfig(env, payload) {
    const current = await getKarirTrackConfig(env, { includeAllPromos: true });
    const nowIso = new Date().toISOString();
    const nextRaw = {
        ...(payload && typeof payload === 'object' ? payload : {}),
        updated_at: nowIso
    };
    if (nextRaw.apk && typeof nextRaw.apk === 'object') {
        nextRaw.apk = { ...nextRaw.apk, updated_at: nowIso };
    }
    const normalized = normalizeKarirTrackConfig(nextRaw, current);
    normalized.updated_at = nowIso;
    await saveSettings(env, { karirtrack_config: normalized });
    return normalized;
}

export async function recordKarirTrackDownload(env, { deviceId = '', version = '', source = 'web', userAgent = '', ipHash = '' } = {}) {
    const cleanDeviceId = String(deviceId || '').trim().replace(/[^a-zA-Z0-9._:-]/g, '').slice(0, 80)
        || (ipHash ? `anon_${String(ipHash).slice(0, 16)}` : `anon_${Date.now().toString(36)}`);
    const cleanVersion = String(version || '').trim().slice(0, 24) || 'unknown';
    const cleanSource = String(source || 'web').trim().slice(0, 24) || 'web';
    const cleanUa = String(userAgent || '').trim().slice(0, 180);
    const nowIso = new Date().toISOString();

    const { rowId, failed, data } = await getRawAnalyticsRecord(env);
    if (failed) {
        return {
            device_id: cleanDeviceId,
            total_downloads: 0,
            unique_devices: 0,
            device_downloads: 0,
            skipped: true
        };
    }
    const kt = (data.karirtrack_downloads && typeof data.karirtrack_downloads === 'object')
        ? data.karirtrack_downloads
        : { total_downloads: 0, devices: {}, recent: [] };

    const devices = (kt.devices && typeof kt.devices === 'object') ? { ...kt.devices } : {};
    const prev = devices[cleanDeviceId] && typeof devices[cleanDeviceId] === 'object'
        ? devices[cleanDeviceId]
        : null;

    devices[cleanDeviceId] = {
        device_id: cleanDeviceId,
        downloads: Number(prev?.downloads || 0) + 1,
        first_at: prev?.first_at || nowIso,
        last_at: nowIso,
        last_version: cleanVersion,
        source: cleanSource,
        user_agent: cleanUa || prev?.user_agent || ''
    };

    // Keep most recently active 500 device IDs so system_analytics stays lightweight
    const deviceEntries = Object.entries(devices);
    if (deviceEntries.length > 500) {
        deviceEntries.sort((a, b) => String(b[1]?.last_at || '').localeCompare(String(a[1]?.last_at || '')));
        for (const [oldKey] of deviceEntries.slice(500)) {
            delete devices[oldKey];
        }
    }

    const recent = Array.isArray(kt.recent) ? [...kt.recent] : [];
    recent.unshift({
        device_id: cleanDeviceId,
        version: cleanVersion,
        source: cleanSource,
        at: nowIso
    });

    data.karirtrack_downloads = {
        total_downloads: Number(kt.total_downloads || 0) + 1,
        devices,
        recent: recent.slice(0, 100)
    };

    await saveRawAnalyticsRecord(env, rowId, data);

    return {
        device_id: cleanDeviceId,
        total_downloads: data.karirtrack_downloads.total_downloads,
        unique_devices: Object.keys(devices).length,
        device_downloads: devices[cleanDeviceId].downloads
    };
}

export async function getKarirTrackDownloadStats(env) {
    const { data } = await getRawAnalyticsRecord(env);
    const kt = (data.karirtrack_downloads && typeof data.karirtrack_downloads === 'object')
        ? data.karirtrack_downloads
        : { total_downloads: 0, devices: {}, recent: [] };
    const deviceList = Object.values(kt.devices || {})
        .filter(d => d && typeof d === 'object')
        .sort((a, b) => String(b.last_at || '').localeCompare(String(a.last_at || '')));

    return {
        total_downloads: Number(kt.total_downloads || 0),
        unique_devices: deviceList.length,
        devices: deviceList,
        recent: Array.isArray(kt.recent) ? kt.recent : []
    };
}
