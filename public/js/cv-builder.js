/**
 * KerjaHub CV Studio - 8 Templates Generator + Color Themes + 1-Click Direct PDF
 * Full-Screen Maximized Workspace, Auto-Fit A4 Preview, Dynamic Color Palettes,
 * and Automatic 1-Click PDF Export (html2canvas + jsPDF, self-hosted).
 */

// Formal Silhouette Avatar SVG Data URI
const DEFAULT_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" fill="none">
  <rect width="300" height="360" fill="transparent"/>
  <circle cx="150" cy="115" r="54" fill="#2d3748"/>
  <path d="M102 108C102 78 124 58 150 58C176 58 198 78 198 108C198 118 195 128 195 128C195 128 190 95 150 95C110 95 105 128 105 128C105 128 102 118 102 108Z" fill="#1a202c"/>
  <rect x="130" y="158" width="40" height="45" fill="#e2b897"/>
  <path d="M106 112C106 86 125 68 150 68C175 68 194 86 194 112C194 144 175 168 150 168C125 168 106 144 106 112Z" fill="#ecc9a8"/>
  <path d="M103 110C100 80 120 55 152 55C184 55 200 78 197 108C192 88 175 80 148 80C122 80 108 92 103 110Z" fill="#1a202c"/>
  <circle cx="105" cy="122" r="8" fill="#e2b897"/>
  <circle cx="195" cy="122" r="8" fill="#e2b897"/>
  <path d="M124 106Q133 102 140 106" stroke="#1a202c" stroke-width="3" stroke-linecap="round"/>
  <path d="M160 106Q167 102 176 106" stroke="#1a202c" stroke-width="3" stroke-linecap="round"/>
  <circle cx="132" cy="115" r="4" fill="#1a202c"/>
  <circle cx="168" cy="115" r="4" fill="#1a202c"/>
  <path d="M150 116V132L145 135" stroke="#c69673" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M137 145Q150 153 163 145" stroke="#a36e4f" stroke-width="3" stroke-linecap="round"/>
  <path d="M45 360C45 255 85 205 150 205C215 205 255 255 255 360H45Z" fill="#1e293b"/>
  <path d="M122 195L150 265L178 195L168 188H132L122 195Z" fill="#ffffff"/>
  <path d="M144 212H156L160 270L150 285L140 270L144 212Z" fill="#991b1b"/>
  <path d="M122 195L95 235L135 290L150 265L122 195Z" fill="#0f172a"/>
  <path d="M178 195L205 235L165 290L150 265L178 195Z" fill="#0f172a"/>
</svg>
`)}`;

const INITIAL_CV_DATA = {
  photo: DEFAULT_AVATAR_SVG,
  photoBg: '#dc2626',
  fullName: 'RAVENZA CREATIVE',
  jobTitle: 'OPERATOR WAREHOUSE | PICKER | FORKLIFT',
  phone: '0877xxxxxxxx',
  email: 'xxxx@gmail.com',
  address: 'Cikarang, Kabupaten Bekasi, Jawa Barat',
  birthPlaceDate: 'Cikarang, 12 Desember 2001',
  gender: 'Laki-Laki',
  religion: 'Islam',
  maritalStatus: 'Menikah',
  nationality: 'Indonesia',
  height: '167 cm',
  weight: '60 kg',
  aboutMe:
    'Lulusan SMK Teknik Kendaraan Ringan yang memiliki pengalaman di bidang operasional gudang. Terbiasa menangani proses penerimaan, penyimpanan, dan pengeluaran barang sesuai SOP. Memiliki ketelitian tinggi, disiplin, serta mampu bekerja dalam tim maupun individu. Siap bekerja dalam sistem shift dan berkontribusi dalam menjaga kelancaran operasional gudang.',
  educations: [
    {
      id: 'edu-1',
      school: 'SMK 33 Cikarang',
      major: 'Jurusan Teknik Komputer Jaringan',
      period: '2014 – 2017',
      extra: 'Nilai rata-rata : 85.3 / 100'
    }
  ],
  experiences: [
    {
      id: 'exp-1',
      company: 'PT Astra Honda Motor',
      role: 'Operator Warehouse',
      period: 'Maret 2019 – Februari 2023',
      tasks: [
        'Menerima barang masuk dari pemasok (supplier), mengecek fisik dan dokumen (surat jalan) serta memastikan kesesuaian jumlah dan kualitas.',
        'Menyimpan barang di area penyimpanan sesuai area tempat barang dengan menggunakan metode FIFO dan FEFO untuk menjaga kualitas barang.',
        'Melakukan persiapan barang sesuai surat permintaan barang (SPB) untuk memenuhi kebutuhan produksi.',
        'Melakukan pencatatan data keluar masuk barang untuk menjaga akurasi stok.',
        'Melakukan stock opname secara berkala untuk memastikan kesesuaian antara stok fisik sesuai dengan data di komputer.',
        'Pemeliharaan area untuk menjaga kebersihan, keamanan, kerapihan gudang (5S).'
      ]
    },
    {
      id: 'exp-2',
      company: 'PT Shinto Kogyo Indonesia',
      role: 'Operator PPIC',
      period: 'Juli 2023 – April 2026',
      tasks: [
        'Menerima barang finished goods dari produksi setelah melalui pengecekan kualitas (quality control).',
        'Menyimpan barang dengan menumpuk sesuai jenis/item dan menempatkannya pada area stok yang telah ditentukan.',
        'Melakukan pencatatan keluar-masuk barang sesuai jumlah barang.',
        'Menyiapkan pengiriman barang sesuai jadwal harian untuk dikirim kepada pelanggan sesuai purchase order (PO) dengan memperhatikan ketelitian, jumlah, dan kualitas barang.',
        'Melakukan stock taking bulanan untuk memastikan keakuratan data dan ketersediaan stok tetap aman, sehingga tidak terjadi keterlambatan (delay) dalam proses pengiriman.'
      ]
    }
  ],
  certificates: [
    'Pembinaan Teknik Keselamatan dan Kesehatan Kerja (K3) Bidang Pesawat Angkat dan Pesawat Angkut'
  ],
  softSkills: [
    'Komunikatif: mampu berkomunikasi baik dengan tim gudang, logistik maupun pihak eksternal lainnya',
    'Ketelitian dan akurasi: sangat teliti dalam perhitungan barang dan memeriksa dokumen',
    'Kerja sama tim (teamwork): mampu bekerja sama dengan tim',
    'Manajemen waktu: mampu mengatur prioritas dan menyelesaikan pekerjaan tepat waktu'
  ],
  hardSkills: [
    'Mengoperasikan pesawat angkut / Forklift CB',
    'Mengoperasikan Stacker Electric, Hand Pallet, Pallet Mover',
    'Pengetahuan metode stock, FIFO, FEFO, dan LIFO',
    'Pemahaman Keamanan dan Keselamatan (K3)'
  ]
};

const EMPTY_SINGLE_CV_DATA = {
  photo: DEFAULT_AVATAR_SVG,
  photoBg: '#dc2626',
  fullName: '',
  jobTitle: '',
  phone: '',
  email: '',
  address: '',
  birthPlaceDate: '',
  gender: 'Laki-Laki',
  religion: 'Islam',
  maritalStatus: 'Belum Menikah',
  nationality: 'Indonesia',
  height: '',
  weight: '',
  aboutMe: '',
  educations: [
    {
      id: 'edu-empty-1',
      school: '',
      major: '',
      period: '',
      extra: ''
    }
  ],
  experiences: [
    {
      id: 'exp-empty-1',
      company: '',
      role: '',
      period: '',
      tasks: ['']
    }
  ],
  certificates: [''],
  softSkills: [''],
  hardSkills: ['']
};

const CV_SUMMARY_PRESETS = [
  {
    label: 'Operator Warehouse',
    title: 'OPERATOR WAREHOUSE | PICKER | FORKLIFT',
    text: 'Lulusan SMK yang memiliki pengalaman di bidang operasional gudang. Terbiasa menangani proses penerimaan, penyimpanan, dan pengeluaran barang sesuai SOP. Memiliki ketelitian tinggi, disiplin, serta mampu bekerja dalam tim maupun individu. Siap bekerja dalam sistem shift dan berkontribusi menjaga kelancaran operasional gudang.'
  },
  {
    label: 'PPIC & Inventory',
    title: 'PRODUCTION PLANNING & INVENTORY CONTROL (PPIC)',
    text: 'Profesional PPIC yang teliti dan terorganisir, berpengalaman menyusun rencana produksi, memantau persediaan bahan baku maupun barang jadi, serta memastikan jadwal pengiriman berjalan tepat waktu. Terbiasa berkoordinasi lintas divisi produksi, gudang, dan purchasing.'
  },
  {
    label: 'Operator Produksi',
    title: 'OPERATOR PRODUKSI | ASSEMBLING | QUALITY CHECK',
    text: 'Operator Produksi berpengalaman dalam menyiapkan material, mengoperasikan mesin produksi sesuai SOP, serta menjaga target output harian dan standar kualitas (QC) perusahaan. Disiplin, cekatan, memahami penerapan K3 dan budaya kerja 5S di lingkungan manufaktur.'
  },
  {
    label: 'Staff Administrasi',
    title: 'STAFF ADMINISTRASI | DATA ENTRY | ADMIN GUDANG',
    text: 'Profesional Administrasi yang rapi, teliti, dan mahir mengoperasikan Microsoft Excel, Word, serta sistem pencatatan dokumen harian. Berpengalaman dalam pengarsipan data, rekonsiliasi laporan, dan koordinasi komunikasi internal maupun eksternal secara cepat dan akurat.'
  },
  {
    label: 'Quality Control (QC)',
    title: 'QUALITY CONTROL (QC) | INSPECTOR PRODUKSI',
    text: 'Quality Control Inspector yang teliti dalam melakukan pengecekan bahan baku, proses produksi (IPQC), hingga barang jadi (FQC) sesuai standar mutu perusahaan. Terbiasa menggunakan alat ukur presisi, menyusun laporan cacat produk, dan menjaga konsistensi kualitas.'
  },
  {
    label: 'Fresh Graduate',
    title: 'FRESH GRADUATE | SIAP BEKERJA & BELAJAR CEPAT',
    text: 'Lulusan baru yang disiplin, jujur, dan memiliki motivasi kerja tinggi. Cepat beradaptasi dengan lingkungan kerja baru, mampu bekerja dalam tim maupun mandiri, siap bekerja dengan sistem shift, serta berkomitmen memberikan kontribusi terbaik bagi perusahaan.'
  }
];

const CV_TEMPLATES_META = [
  { id: 1, badge: 'Coklat & Pita', subtitle: 'Desain 1: Espresso Eksekutif', color: '#d97706' },
  { id: 2, badge: 'Boxed 2 Kolom', subtitle: 'Desain 2: Klasik Arsitektural', color: '#334155' },
  { id: 3, badge: 'Wave Biru Modern', subtitle: 'Desain 3: Wave Ocean Modern', color: '#1d70b8' },
  { id: 4, badge: 'Sidebar Lengkung', subtitle: 'Desain 4: Slate Curve Kontras', color: '#0284c7' },
  { id: 5, badge: 'Biodata Klasik', subtitle: 'Desain 5: CV Resmi Indonesia', color: '#059669' },
  { id: 6, badge: 'ATS Bar Abu', subtitle: 'Desain 6: ATS Korporat', color: '#475569' },
  { id: 7, badge: 'ATS Tanpa Foto', subtitle: 'Desain 7: ATS Executive Text', color: '#1e3a8a' },
  { id: 8, badge: 'ATS Garis Tegas', subtitle: 'Desain 8: ATS Signature Kiri', color: '#0f172a' }
];

// 8 CURATED COLOR THEMES APPLIED DYNAMICALLY ACROSS ALL 8 CV TEMPLATES
const CV_COLOR_THEMES = [
  {
    id: 'default',
    label: 'Bawaan',
    sub: 'Warna asli tiap desain',
    swatch: 'linear-gradient(135deg, #1d4ed8 0%, #d97706 50%, #0f172a 100%)',
    palette: null
  },
  {
    id: 'royal-blue',
    label: 'Biru Korporat',
    sub: 'Profesional & modern',
    swatch: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
    palette: {
      dark: '#1e3a8a',
      sidebar: '#172554',
      primary: '#1d4ed8',
      accent: '#3b82f6',
      accentLight: '#93c5fd',
      pillBg: '#dbeafe',
      pillText: '#1e3a8a',
      barBg: '#eff6ff',
      softBg: '#f8fafc',
      borderSoft: '#bfdbfe',
      waveGold: '#60a5fa'
    }
  },
  {
    id: 'espresso-gold',
    label: 'Espresso Emas',
    sub: 'Hangat & eksklusif',
    swatch: 'linear-gradient(135deg, #2f261f 0%, #d97706 100%)',
    palette: {
      dark: '#2f261f',
      sidebar: '#2f261f',
      primary: '#92400e',
      accent: '#d97706',
      accentLight: '#fcd34d',
      pillBg: '#fef3c7',
      pillText: '#2f261f',
      barBg: '#fefce8',
      softBg: '#faf8f5',
      borderSoft: '#e5d5c5',
      waveGold: '#d97706'
    }
  },
  {
    id: 'emerald',
    label: 'Hijau Emerald',
    sub: 'Segar & terpercaya',
    swatch: 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)',
    palette: {
      dark: '#064e3b',
      sidebar: '#064e3b',
      primary: '#047857',
      accent: '#10b981',
      accentLight: '#6ee7b7',
      pillBg: '#d1fae5',
      pillText: '#064e3b',
      barBg: '#ecfdf5',
      softBg: '#f8fafc',
      borderSoft: '#a7f3d0',
      waveGold: '#34d399'
    }
  },
  {
    id: 'navy-cyan',
    label: 'Navy Sky',
    sub: 'Tegas & dinamis',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #0284c7 100%)',
    palette: {
      dark: '#0f172a',
      sidebar: '#1e293b',
      primary: '#0369a1',
      accent: '#0284c7',
      accentLight: '#38bdf8',
      pillBg: '#e0f2fe',
      pillText: '#0c4a6e',
      barBg: '#f0f9ff',
      softBg: '#f8fafc',
      borderSoft: '#bae6fd',
      waveGold: '#38bdf8'
    }
  },
  {
    id: 'crimson',
    label: 'Merah Elegan',
    sub: 'Berani & berkarakter',
    swatch: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%)',
    palette: {
      dark: '#7f1d1d',
      sidebar: '#450a0a',
      primary: '#b91c1c',
      accent: '#dc2626',
      accentLight: '#fca5a5',
      pillBg: '#fee2e2',
      pillText: '#7f1d1d',
      barBg: '#fef2f2',
      softBg: '#fffbfb',
      borderSoft: '#fecaca',
      waveGold: '#f87171'
    }
  },
  {
    id: 'teal',
    label: 'Teal Modern',
    sub: 'Minimalis & rapi',
    swatch: 'linear-gradient(135deg, #134e4a 0%, #0d9488 100%)',
    palette: {
      dark: '#134e4a',
      sidebar: '#115e59',
      primary: '#0f766e',
      accent: '#0d9488',
      accentLight: '#5eead4',
      pillBg: '#ccfbf1',
      pillText: '#134e4a',
      barBg: '#f0fdfa',
      softBg: '#f8fafc',
      borderSoft: '#99f6e4',
      waveGold: '#2dd4bf'
    }
  },
  {
    id: 'monochrome',
    label: 'Hitam ATS',
    sub: 'Klasik monokrom',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
    palette: {
      dark: '#0f172a',
      sidebar: '#111827',
      primary: '#1f2937',
      accent: '#334155',
      accentLight: '#cbd5e1',
      pillBg: '#f1f5f9',
      pillText: '#0f172a',
      barBg: '#f1f5f9',
      softBg: '#ffffff',
      borderSoft: '#cbd5e1',
      waveGold: '#94a3b8'
    }
  }
];

// STATE MANAGEMENT - PERSISTED TO LOCALSTORAGE
const CV_STORAGE_KEY = 'kerjahub_saved_cv_data_v1';
const CV_TEMPLATE_KEY = 'kerjahub_saved_cv_template_v1';
const CV_THEME_KEY = 'kerjahub_saved_cv_theme_v1';
const CV_SIZE_MODE_KEY = 'kerjahub_saved_cv_size_v1';

const A4_PX_W = 794;
const A4_PX_H = 1123;

let cvData = JSON.parse(JSON.stringify(INITIAL_CV_DATA));
let cvSelectedTemplate = 8;
let cvSelectedTheme = 'default';
let cvSizeMode = 'a4'; // 'a4' (exact 210x297mm auto-balanced) | 'fit' (auto-height matching text)
let cvCurrentSheetHeightPx = A4_PX_H;
let cvZoom = 0.72;
let cvAutoZoomMode = true;
let isCvStudioInitialized = false;
let isCvExportingPdf = false;
let cvViewportResizeObserver = null;

// Load saved CV state from localStorage
function loadCvDataFromStorage() {
  try {
    const saved = localStorage.getItem(CV_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        cvData = Object.assign({}, INITIAL_CV_DATA, parsed);
        if (!Array.isArray(cvData.educations)) cvData.educations = INITIAL_CV_DATA.educations;
        if (!Array.isArray(cvData.experiences)) cvData.experiences = INITIAL_CV_DATA.experiences;
        if (!Array.isArray(cvData.softSkills)) cvData.softSkills = INITIAL_CV_DATA.softSkills;
        if (!Array.isArray(cvData.hardSkills)) cvData.hardSkills = INITIAL_CV_DATA.hardSkills;
        if (!Array.isArray(cvData.certificates)) cvData.certificates = INITIAL_CV_DATA.certificates;
      }
    }
    const savedTpl = localStorage.getItem(CV_TEMPLATE_KEY);
    if (savedTpl) {
      const parsedTpl = parseInt(savedTpl, 10);
      if (parsedTpl >= 1 && parsedTpl <= 8) {
        cvSelectedTemplate = parsedTpl;
      }
    }
    const savedTheme = localStorage.getItem(CV_THEME_KEY);
    if (savedTheme && CV_COLOR_THEMES.some(t => t.id === savedTheme)) {
      cvSelectedTheme = savedTheme;
    }
    const savedSize = localStorage.getItem(CV_SIZE_MODE_KEY);
    if (savedSize === 'a4' || savedSize === 'fit') {
      cvSizeMode = savedSize;
    }
  } catch (err) {
    console.warn('Gagal memuat CV dari localStorage:', err);
  }
}

let cvSaveDebounceTimer = null;
function saveCvDataToStorage(immediate = false) {
  const doSave = () => {
    try {
      localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(cvData));
      localStorage.setItem(CV_TEMPLATE_KEY, String(cvSelectedTemplate));
      localStorage.setItem(CV_THEME_KEY, String(cvSelectedTheme));
      localStorage.setItem(CV_SIZE_MODE_KEY, String(cvSizeMode));
      updateCvAutoSaveBadge(true);
    } catch (err) {
      console.warn('Gagal menyimpan CV ke localStorage:', err);
    }
  };

  updateCvAutoSaveBadge(false);
  if (immediate) {
    if (cvSaveDebounceTimer) clearTimeout(cvSaveDebounceTimer);
    doSave();
  } else {
    if (cvSaveDebounceTimer) clearTimeout(cvSaveDebounceTimer);
    cvSaveDebounceTimer = setTimeout(doSave, 250);
  }
}

function updateCvAutoSaveBadge(saved) {
  const badge = document.getElementById('cv-autosave-indicator');
  if (badge) {
    if (saved) {
      badge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Tersimpan';
    } else {
      badge.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
    }
  }
}

loadCvDataFromStorage();

// Resolve active template palette (original signature colors on 'default', or active Color Theme)
function getTemplatePalette(tplId) {
  const chosen = CV_COLOR_THEMES.find(t => t.id === cvSelectedTheme);
  if (chosen && chosen.palette) {
    return chosen.palette;
  }

  switch (tplId) {
    case 1:
      return {
        dark: '#2f261f',
        sidebar: '#2f261f',
        primary: '#92400e',
        accent: '#d97706',
        accentLight: '#fcd34d',
        pillBg: '#fef3c7',
        pillText: '#2f261f',
        barBg: '#fef3c7',
        softBg: '#faf8f5',
        borderSoft: '#d6c7bc',
        waveGold: '#d97706'
      };
    case 2:
      return {
        dark: '#0f172a',
        sidebar: '#1e293b',
        primary: '#1e293b',
        accent: '#334155',
        accentLight: '#94a3b8',
        pillBg: '#f1f5f9',
        pillText: '#0f172a',
        barBg: '#f1f5f9',
        softBg: '#f1f5f9',
        borderSoft: '#cbd5e1',
        waveGold: '#64748b'
      };
    case 3:
      return {
        dark: '#0f172a',
        sidebar: '#0f4c81',
        primary: '#0f4c81',
        accent: '#1d70b8',
        accentLight: '#7dd3fc',
        pillBg: '#e0f2fe',
        pillText: '#0f4c81',
        barBg: '#f8fafc',
        softBg: '#f8fafc',
        borderSoft: '#e2e8f0',
        waveGold: '#c69c6d'
      };
    case 4:
      return {
        dark: '#0f172a',
        sidebar: '#334155',
        primary: '#0284c7',
        accent: '#0284c7',
        accentLight: '#38bdf8',
        pillBg: '#e0f2fe',
        pillText: '#0f172a',
        barBg: '#f8fafc',
        softBg: '#f8fafc',
        borderSoft: '#cbd5e1',
        waveGold: '#38bdf8'
      };
    case 5:
      return {
        dark: '#0f172a',
        sidebar: '#0f172a',
        primary: '#0f172a',
        accent: '#334155',
        accentLight: '#94a3b8',
        pillBg: '#f1f5f9',
        pillText: '#0f172a',
        barBg: '#f1f5f9',
        softBg: '#ffffff',
        borderSoft: '#cbd5e1',
        waveGold: '#64748b'
      };
    case 6:
      return {
        dark: '#0f172a',
        sidebar: '#1e293b',
        primary: '#1d4ed8',
        accent: '#1e293b',
        accentLight: '#94a3b8',
        pillBg: '#e2e8f0',
        pillText: '#0f172a',
        barBg: '#e2e8f0',
        softBg: '#ffffff',
        borderSoft: '#94a3b8',
        waveGold: '#64748b'
      };
    case 7:
      return {
        dark: '#0f172a',
        sidebar: '#1e3a8a',
        primary: '#1e3a8a',
        accent: '#1e3a8a',
        accentLight: '#93c5fd',
        pillBg: '#eff6ff',
        pillText: '#1e3a8a',
        barBg: '#f8fafc',
        softBg: '#ffffff',
        borderSoft: '#cbd5e1',
        waveGold: '#60a5fa'
      };
    case 8:
    default:
      return {
        dark: '#0f172a',
        sidebar: '#0f172a',
        primary: '#1e3a8a',
        accent: '#1d4ed8',
        accentLight: '#93c5fd',
        pillBg: '#f1f5f9',
        pillText: '#0f172a',
        barBg: '#f8fafc',
        softBg: '#ffffff',
        borderSoft: '#cbd5e1',
        waveGold: '#64748b'
      };
  }
}

// Helpers
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cvToLines(val) {
  if (Array.isArray(val)) {
    return val.map(s => (s || '').trim()).filter(Boolean);
  }
  return (val || '').split('\n').map(s => s.trim()).filter(Boolean);
}

function cvToShortSkill(line) {
  if (!line) return '';
  const idx = line.indexOf(':');
  if (idx !== -1 && idx < 35) {
    return line.substring(0, idx).trim();
  }
  return line;
}

function getDisplayedEducations() {
  const valid = (cvData.educations || []).filter(
    ed => (ed.school && ed.school.trim()) || (ed.period && ed.period.trim()) || (ed.major && ed.major.trim())
  );
  return valid.length > 0 ? valid : (cvData.educations || []);
}

function getDisplayedExperiences() {
  const valid = (cvData.experiences || []).filter(
    ex => (ex.company && ex.company.trim()) || (ex.role && ex.role.trim()) || (ex.period && ex.period.trim()) || cvToLines(ex.tasks).length > 0
  );
  return valid.length > 0 ? valid : (cvData.experiences || []);
}

// Shared crisp inline SVG icons for exact PDF & print rendering
function cvSvgPhone(color = 'currentColor', size = 11) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1.5px;flex-shrink:0;" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
}

function cvSvgMail(color = 'currentColor', size = 11) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1.5px;flex-shrink:0;" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;
}

function cvSvgPin(color = 'currentColor', size = 11) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1.5px;flex-shrink:0;" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
}

// -------------------------------------------------------------
// RENDERERS FOR ALL 8 TEMPLATES (THEME-AWARE & 1-PAGE CALIBRATED)
// -------------------------------------------------------------

// TEMPLATE 1: Espresso & Pita Eksekutif
function renderTemplate1() {
  const p = getTemplatePalette(1);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills).map(cvToShortSkill);
  const certList = cvToLines(cvData.certificates);

  return `
    <div class="cv-tpl-1" style="background: ${p.softBg}; color: ${p.dark};">
      <div class="cv-tpl-1-ribbon-tr">
        <div style="position: absolute; top: -20px; right: -50px; width: 170px; height: 18px; background: ${p.sidebar}; transform: rotate(45deg); transform-origin: center;"></div>
        <div style="position: absolute; top: -6px; right: -50px; width: 170px; height: 13px; background: ${p.accent}; transform: rotate(45deg); transform-origin: center;"></div>
      </div>
      <div class="cv-tpl-1-ribbon-bl">
        <div style="position: absolute; bottom: -20px; left: -50px; width: 170px; height: 18px; background: ${p.primary}; transform: rotate(45deg); transform-origin: center;"></div>
        <div style="position: absolute; bottom: -6px; left: -50px; width: 170px; height: 13px; background: ${p.accent}; transform: rotate(45deg); transform-origin: center;"></div>
      </div>

      <div class="cv-tpl-1-left" style="background: ${p.sidebar};">
        <div style="width: 136px; height: 136px; border-radius: 50%; border: 4px solid ${p.accent}; box-shadow: 0 6px 14px rgba(0,0,0,0.28); overflow: hidden; margin-bottom: 18px; flex-shrink: 0; background-color: ${esc(cvData.photoBg)};">
          <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>

        <div style="width: 100%; margin-bottom: 16px;">
          <div class="cv-tpl-1-pill-hdr" style="background: ${p.pillBg}; color: ${p.pillText};">KONTAK</div>
          <div style="display: flex; flex-direction: column; gap: 7px; font-size: 11.8px; padding: 0 4px;">
            <div style="display: flex; align-items: center; gap: 9px;">
              <span style="width: 22px; height: 22px; border-radius: 50%; background: ${p.pillBg}; color: ${p.pillText}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${cvSvgPhone(p.pillText, 11)}
              </span>
              <span style="word-break: break-all; color: #fafaf9;">${esc(cvData.phone)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 9px;">
              <span style="width: 22px; height: 22px; border-radius: 50%; background: ${p.pillBg}; color: ${p.pillText}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${cvSvgMail(p.pillText, 11)}
              </span>
              <span style="word-break: break-all; color: #fafaf9;">${esc(cvData.email)}</span>
            </div>
            <div style="display: flex; align-items: flex-start; gap: 9px;">
              <span style="width: 22px; height: 22px; border-radius: 50%; background: ${p.pillBg}; color: ${p.pillText}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;">
                ${cvSvgPin(p.pillText, 11)}
              </span>
              <span style="line-height: 1.35; color: #e7e5e4;">${esc(cvData.address)}</span>
            </div>
          </div>
        </div>

        <div style="width: 100%; margin-bottom: 16px;">
          <div class="cv-tpl-1-pill-hdr" style="background: ${p.pillBg}; color: ${p.pillText};">PENDIDIKAN</div>
          <div style="display: flex; flex-direction: column; gap: 9px; font-size: 11.8px; padding: 0 6px;">
            ${[...getDisplayedEducations()].reverse().map(edu => `
              <div style="border-left: 2px solid ${p.accent}; padding-left: 8px;">
                <div style="font-weight: 800; color: ${p.accentLight}; font-size: 11px;">${esc(edu.period)}</div>
                <div style="color: #ffffff; font-weight: 700;">${esc(edu.school)}</div>
                ${edu.major ? `<div style="color: #d6d3d1; font-size: 11.2px;">${esc(edu.major)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div style="width: 100%;">
          <div class="cv-tpl-1-pill-hdr" style="background: ${p.pillBg}; color: ${p.pillText};">KEMAMPUAN</div>
          <div style="padding: 0 6px; font-size: 11.8px; display: flex; flex-direction: column; gap: 9px;">
            <div>
              <div style="font-weight: 800; text-transform: uppercase; color: ${p.accentLight}; margin-bottom: 4px; font-size: 10.5px; letter-spacing: 0.06em;">SOFT SKILL</div>
              <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px; color: #f5f5f4;">
                ${softList.slice(0, 5).map(item => `<li>${esc(item)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <div style="font-weight: 800; text-transform: uppercase; color: ${p.accentLight}; margin-bottom: 4px; font-size: 10.5px; letter-spacing: 0.06em;">HARD SKILL</div>
              <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px; color: #f5f5f4;">
                ${hardList.slice(0, 5).map(item => `<li>${esc(item)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="cv-tpl-1-right">
        <div style="margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid ${p.accent};">
          <h1 style="font-size: 25px; font-weight: 900; letter-spacing: 0.03em; color: ${p.dark}; text-transform: uppercase; margin: 0 0 4px; line-height: 1.15;">
            ${esc(cvData.fullName)}
          </h1>
          <p style="font-size: 13.5px; color: ${p.primary}; font-weight: 700; margin: 0; letter-spacing: 0.04em; text-transform: uppercase;">
            ${esc(cvData.jobTitle)}
          </p>
        </div>

        <div style="margin-bottom: 16px;">
          <h2 style="font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 6px;">
            TENTANG SAYA
          </h2>
          <p style="font-size: 12px; line-height: 1.5; color: #334155; text-align: justify; margin: 0;">
            ${esc(cvData.aboutMe)}
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h2 style="font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 8px;">
            PENGALAMAN KERJA
          </h2>
          <div style="display: flex; flex-direction: column; gap: 11px;">
            ${getDisplayedExperiences().map(exp => `
              <div style="font-size: 12px; border-left: 2.5px solid ${p.accent}; padding-left: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap;">
                  <span style="font-weight: 800; color: ${p.dark};">${esc(exp.company || 'Nama Perusahaan')}</span>
                  <span style="font-size: 11px; font-weight: 700; color: ${p.primary};">${esc(exp.period)}</span>
                </div>
                <div style="font-weight: 700; color: #475569; font-size: 11.5px; margin-bottom: 3px;">${esc(exp.role)}</div>
                <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px; color: #334155; line-height: 1.42;">
                  ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>

        ${certList.length > 0 ? `
          <div>
            <h2 style="font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 6px;">
              SERTIFIKAT DAN PELATIHAN
            </h2>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: #334155;">
              ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// TEMPLATE 2: Boxed 2 Kolom Klasik Arsitektural
function renderTemplate2() {
  const p = getTemplatePalette(2);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills).map(cvToShortSkill);
  const certList = cvToLines(cvData.certificates);

  return `
    <div class="cv-tpl-2">
      <div class="cv-tpl-2-inner" style="border-color: ${p.dark};">
        <div class="cv-tpl-2-left" style="background: ${p.barBg}; border-right-color: ${p.dark};">
          <div style="padding: 16px 14px 12px; display: flex; flex-direction: column; align-items: center;">
            <div style="width: 120px; height: 120px; border-radius: 50%; border: 3px solid ${p.sidebar}; box-shadow: 0 4px 10px rgba(15,23,42,0.12); overflow: hidden; margin-bottom: 10px; background-color: ${esc(cvData.photoBg)};">
              <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <h3 style="width: 100%; text-align: center; background: ${p.sidebar}; color: #ffffff; padding: 4px 8px; font-weight: 800; letter-spacing: 0.08em; font-size: 11.5px; text-transform: uppercase; margin: 0;">KONTAK</h3>
          </div>

          <div style="padding: 6px 14px 14px; display: flex; flex-direction: column; gap: 8px; font-size: 11.5px; color: #1e293b;">
            <div style="display: flex; align-items: center; gap: 8px;">
              ${cvSvgPhone(p.primary, 12)}
              <span style="word-break: break-all;">${esc(cvData.phone)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              ${cvSvgMail(p.primary, 12)}
              <span style="word-break: break-all;">${esc(cvData.email)}</span>
            </div>
            <div style="display: flex; align-items: flex-start; gap: 8px;">
              <span style="margin-top: 2px;">${cvSvgPin(p.primary, 12)}</span>
              <span style="line-height: 1.35;">${esc(cvData.address)}</span>
            </div>
          </div>

          <div style="padding: 0 14px;">
            <h3 style="width: 100%; text-align: center; background: ${p.sidebar}; color: #ffffff; padding: 4px 8px; font-weight: 800; letter-spacing: 0.08em; font-size: 11.5px; text-transform: uppercase; margin: 0;">PENDIDIKAN</h3>
          </div>

          <div style="padding: 12px 14px; display: flex; flex-direction: column; gap: 9px; font-size: 11.5px; color: #0f172a;">
            ${[...getDisplayedEducations()].reverse().map(edu => `
              <div>
                <div style="font-weight: 700; font-size: 10.8px; color: ${p.primary};">${esc(edu.period)}</div>
                <div style="font-weight: 800;">${esc(edu.school)}</div>
                ${edu.major ? `<div style="font-size: 11px; color: #334155;">${esc(edu.major)}</div>` : ''}
              </div>
            `).join('')}
          </div>

          <div style="padding: 0 14px;">
            <h3 style="width: 100%; text-align: center; background: ${p.sidebar}; color: #ffffff; padding: 4px 8px; font-weight: 800; letter-spacing: 0.08em; font-size: 11.5px; text-transform: uppercase; margin: 0;">KEMAMPUAN</h3>
          </div>

          <div style="padding: 12px 14px; display: flex; flex-direction: column; gap: 9px; font-size: 11.5px; flex: 1; color: #0f172a;">
            <div>
              <div style="font-weight: 800; margin-bottom: 3px; text-transform: uppercase; font-size: 10.5px; color: ${p.primary};">Soft Skill</div>
              <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
                ${softList.slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <div style="font-weight: 800; margin-bottom: 3px; text-transform: uppercase; font-size: 10.5px; color: ${p.primary};">Hard Skill</div>
              <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
                ${hardList.slice(0, 5).map(h => `<li>${esc(h)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        <div class="cv-tpl-2-right">
          <div style="margin-bottom: 16px; padding-bottom: 10px; border-bottom: 2.5px solid ${p.dark};">
            <h1 style="font-size: 24px; font-weight: 900; letter-spacing: 0.03em; text-transform: uppercase; color: ${p.dark}; margin: 0 0 3px; line-height: 1.15;">
              ${esc(cvData.fullName)}
            </h1>
            <p style="font-size: 13px; color: ${p.primary}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin: 0;">${esc(cvData.jobTitle)}</p>
          </div>

          <div style="margin-bottom: 14px;">
            <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 6px;">Tentang Saya</h2>
            <p style="font-size: 12px; line-height: 1.5; text-align: justify; margin: 0; color: #1e293b;">${esc(cvData.aboutMe)}</p>
          </div>

          <div style="margin-bottom: 14px;">
            <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 8px;">Pengalaman Kerja</h2>
            <div style="display: flex; flex-direction: column; gap: 11px;">
              ${getDisplayedExperiences().map(exp => `
                <div style="font-size: 12px; border-left: 2.5px solid ${p.accent}; padding-left: 10px;">
                  <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
                    <span style="font-weight: 900; color: ${p.dark};">${esc(exp.company || 'Nama Perusahaan')}</span>
                    <span style="font-weight: 700; font-size: 11px; color: ${p.primary};">${esc(exp.period)}</span>
                  </div>
                  <div style="font-weight: 700; font-size: 11.5px; color: #334155; margin-bottom: 3px;">${esc(exp.role)}</div>
                  <ul style="list-style: disc; padding-left: 17px; margin: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.42; color: #1e293b;">
                    ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
                  </ul>
                </div>
              `).join('')}
            </div>
          </div>

          ${certList.length > 0 ? `
            <div>
              <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 5px;">Sertifikat &amp; Pelatihan</h2>
              <ul style="list-style: disc; padding-left: 18px; margin: 0; font-size: 12px; display: flex; flex-direction: column; gap: 2px; color: #1e293b;">
                ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 3: Wave Ocean Modern
function renderTemplate3() {
  const p = getTemplatePalette(3);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills).map(cvToShortSkill);
  const certList = cvToLines(cvData.certificates);

  return `
    <div class="cv-tpl-3">
      <svg style="position: absolute; top: 0; right: 0; width: 150px; height: 150px; pointer-events: none;" viewBox="0 0 200 200">
        <path d="M35,0 C105,22 175,85 200,165 L200,0 Z" fill="${p.waveGold}" opacity="0.85" />
        <path d="M68,0 C128,25 180,82 200,138 L200,0 Z" fill="${p.accent}" />
        <path d="M110,0 C150,22 185,55 200,95 L200,0 Z" fill="${p.primary}" />
      </svg>
      <svg style="position: absolute; bottom: 0; left: 0; width: 140px; height: 140px; pointer-events: none;" viewBox="0 0 200 200">
        <path d="M0,40 C25,115 85,175 160,200 L0,200 Z" fill="${p.waveGold}" opacity="0.85" />
        <path d="M0,72 C25,132 80,180 135,200 L0,200 Z" fill="${p.accent}" />
        <path d="M0,112 C20,150 55,185 95,200 L0,200 Z" fill="${p.primary}" />
      </svg>

      <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 18px; position: relative; z-index: 10;">
        <div style="width: 120px; height: 148px; overflow: hidden; flex-shrink: 0; border-radius: 6px; border: 2.5px solid ${p.primary}; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14); background-color: ${esc(cvData.photoBg)};">
          <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>

        <div style="flex: 1;">
          <h1 style="font-size: 24px; font-weight: 900; letter-spacing: 0.03em; text-transform: uppercase; color: #0f172a; margin: 0 0 3px; line-height: 1.15;">
            ${esc(cvData.fullName)}
          </h1>
          <p style="font-size: 13.5px; color: ${p.primary}; margin: 0 0 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;">${esc(cvData.jobTitle)}</p>

          <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.2px; color: #1e293b;">
            <div style="display: flex; align-items: center; gap: 9px;">
              <span style="width: 21px; height: 21px; border-radius: 50%; background: ${p.primary}; color: #ffffff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${cvSvgPhone('#ffffff', 11)}
              </span>
              <span>${esc(cvData.phone)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 9px;">
              <span style="width: 21px; height: 21px; border-radius: 50%; background: ${p.primary}; color: #ffffff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${cvSvgMail('#ffffff', 11)}
              </span>
              <span>${esc(cvData.email)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 9px;">
              <span style="width: 21px; height: 21px; border-radius: 50%; background: ${p.primary}; color: #ffffff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${cvSvgPin('#ffffff', 11)}
              </span>
              <span>${esc(cvData.address)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 14px; position: relative; z-index: 10;">
        <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.primary}; border-bottom: 2px solid ${p.primary}; padding-bottom: 3px; margin: 0 0 6px;">
          TENTANG SAYA
        </h2>
        <p style="font-size: 12px; line-height: 1.5; text-align: justify; margin: 0; color: #1e293b;">${esc(cvData.aboutMe)}</p>
      </div>

      <div style="margin-bottom: 14px; position: relative; z-index: 10;">
        <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.primary}; border-bottom: 2px solid ${p.primary}; padding-bottom: 3px; margin: 0 0 6px;">
          PENDIDIKAN
        </h2>
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px;">
          ${getDisplayedEducations().map(edu => `
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
              <div>
                <span style="font-weight: 800; color: #0f172a; text-transform: uppercase;">${esc(edu.school)}</span>
                ${edu.major ? `<span style="color: #475569;"> — ${esc(edu.major)}</span>` : ''}
              </div>
              <span style="font-weight: 700; color: ${p.primary}; font-size: 11.5px; white-space: nowrap;">${esc(edu.period)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 14px; position: relative; z-index: 10;">
        <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.primary}; border-bottom: 2px solid ${p.primary}; padding-bottom: 3px; margin: 0 0 7px;">
          PENGALAMAN KERJA
        </h2>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${getDisplayedExperiences().map(exp => `
            <div style="font-size: 12px; border-left: 2.5px solid ${p.accent}; padding-left: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
                <span style="font-weight: 900; color: #0f172a;">${esc(exp.company || 'Nama Perusahaan')} <span style="font-weight: 700; color: ${p.primary};">| ${esc(exp.role)}</span></span>
                <span style="font-weight: 700; font-size: 11px; color: #475569; white-space: nowrap;">${esc(exp.period)}</span>
              </div>
              <ul style="list-style: disc; padding-left: 17px; margin: 3px 0 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.42; color: #1e293b;">
                ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>

      ${certList.length > 0 ? `
        <div style="margin-bottom: 14px; position: relative; z-index: 10;">
          <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.primary}; border-bottom: 2px solid ${p.primary}; padding-bottom: 3px; margin: 0 0 6px;">
            SERTIFIKAT DAN PELATIHAN
          </h2>
          <ul style="list-style: disc; padding-left: 18px; margin: 0; font-size: 12px; display: flex; flex-direction: column; gap: 2px; color: #1e293b;">
            ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div style="position: relative; z-index: 10;">
        <h2 style="font-size: 12.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.primary}; border-bottom: 2px solid ${p.primary}; padding-bottom: 3px; margin: 0 0 7px;">
          KEMAMPUAN
        </h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px; font-size: 12px; background: ${p.barBg}; border: 1px solid ${p.borderSoft}; border-radius: 6px; padding: 10px 14px;">
          <div>
            <h3 style="font-weight: 800; font-size: 11.5px; text-transform: uppercase; color: ${p.primary}; margin: 0 0 4px;">Soft Skill</h3>
            <ul style="list-style: disc; padding-left: 17px; margin: 0; display: flex; flex-direction: column; gap: 2px; color: #1e293b;">
              ${softList.slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <h3 style="font-weight: 800; font-size: 11.5px; text-transform: uppercase; color: ${p.primary}; margin: 0 0 4px;">Hard Skill</h3>
            <ul style="list-style: disc; padding-left: 17px; margin: 0; display: flex; flex-direction: column; gap: 2px; color: #1e293b;">
              ${hardList.slice(0, 5).map(h => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 4: Sidebar Lengkung Kontras Tinggi
function renderTemplate4() {
  const p = getTemplatePalette(4);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills).map(cvToShortSkill);
  const combinedSkills = [...hardList, ...softList].slice(0, 7);

  return `
    <div class="cv-tpl-4" style="background: ${p.softBg};">
      <div style="position: absolute; top: 18px; right: 28px; display: flex; gap: 7px; z-index: 20;">
        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${p.dark};"></span>
        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${p.sidebar};"></span>
        <span style="width: 10px; height: 10px; border-radius: 50%; background: ${p.accent};"></span>
      </div>
      <div style="position: absolute; top: 16px; bottom: 16px; right: 0; width: 10px; background: ${p.sidebar}; border-top-left-radius: 10px; border-bottom-left-radius: 10px;"></div>

      <div class="cv-tpl-4-left">
        <div style="height: 42px; width: 100%; background: ${p.sidebar}; border-top-right-radius: 36px;"></div>

        <div style="display: flex; justify-content: center; margin-top: -20px; margin-bottom: 10px; z-index: 20; padding: 0 12px;">
          <div style="width: 140px; height: 140px; border-radius: 50%; border: 4px solid #ffffff; box-shadow: 0 6px 14px rgba(15,23,42,0.22); overflow: hidden; background-color: ${esc(cvData.photoBg)};">
            <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        </div>

        <div style="flex: 1; background: ${p.sidebar}; color: #f8fafc; border-bottom-right-radius: 40px; padding: 20px 20px 24px; display: flex; flex-direction: column; gap: 18px;">
          <div>
            <h3 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.accentLight}; border-bottom: 1.5px solid rgba(255, 255, 255, 0.25); padding-bottom: 4px; margin: 0 0 8px;">
              KONTAK
            </h3>
            <div style="display: flex; flex-direction: column; gap: 7px; font-size: 11.8px; color: #f1f5f9;">
              <div style="display: flex; align-items: center; gap: 8px;">
                ${cvSvgPhone(p.accentLight, 12)}
                <span style="word-break: break-all;">${esc(cvData.phone)}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                ${cvSvgMail(p.accentLight, 12)}
                <span style="word-break: break-all;">${esc(cvData.email)}</span>
              </div>
              <div style="display: flex; align-items: flex-start; gap: 8px;">
                <span style="margin-top: 2px;">${cvSvgPin(p.accentLight, 12)}</span>
                <span style="line-height: 1.35;">${esc(cvData.address)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.accentLight}; border-bottom: 1.5px solid rgba(255, 255, 255, 0.25); padding-bottom: 4px; margin: 0 0 8px;">
              PENDIDIKAN
            </h3>
            <div style="display: flex; flex-direction: column; gap: 8px; font-size: 11.8px;">
              ${getDisplayedEducations().map(edu => `
                <div>
                  <div style="font-weight: 800; color: ${p.accentLight}; font-size: 11px;">${esc(edu.period)}</div>
                  <div style="text-transform: uppercase; font-weight: 700; color: #ffffff;">${esc(edu.school)}</div>
                  ${edu.major ? `<div style="color: #cbd5e1; font-size: 11.2px;">${esc(edu.major)}</div>` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <h3 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.accentLight}; border-bottom: 1.5px solid rgba(255, 255, 255, 0.25); padding-bottom: 4px; margin: 0 0 8px;">
              KEAHLIAN
            </h3>
            <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 3px; font-size: 11.8px; color: #f1f5f9;">
              ${combinedSkills.map(sk => `<li>${esc(sk)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <div class="cv-tpl-4-right">
        <div style="margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2.5px solid ${p.sidebar};">
          <h1 style="font-size: 26px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.03em; color: ${p.dark}; margin: 0 0 4px; line-height: 1.15;">
            ${esc(cvData.fullName)}
          </h1>
          <p style="font-size: 12.5px; letter-spacing: 0.14em; text-transform: uppercase; color: ${p.primary}; font-weight: 800; margin: 0;">
            ${esc(cvData.jobTitle)}
          </p>
        </div>

        <div style="margin-bottom: 18px;">
          <h2 style="font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 7px;">
            TENTANG SAYA
          </h2>
          <p style="font-size: 12px; line-height: 1.52; text-align: justify; margin: 0; color: #1e293b;">
            ${esc(cvData.aboutMe)}
          </p>
        </div>

        <div>
          <h2 style="font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; border-bottom: 1.5px solid ${p.borderSoft}; padding-bottom: 3px; margin: 0 0 10px;">
            PENGALAMAN KERJA
          </h2>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${getDisplayedExperiences().map(exp => `
              <div style="font-size: 12px; border-left: 2.5px solid ${p.accent}; padding-left: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
                  <span style="font-weight: 900; text-transform: uppercase; color: ${p.dark};">${esc(exp.company || 'Nama Perusahaan')}</span>
                  <span style="font-weight: 700; font-size: 11px; color: #475569;">${esc(exp.period)}</span>
                </div>
                <div style="font-weight: 700; color: ${p.primary}; font-size: 11.5px; margin-bottom: 3px;">${esc(exp.role)}</div>
                <ul style="list-style: disc; padding-left: 17px; margin: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.44; color: #1e293b;">
                  ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 5: Biodata Klasik Indonesia Border Resmi
function renderTemplate5() {
  const p = getTemplatePalette(5);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills).map(cvToShortSkill);
  const allSkills = [...softList, ...hardList].slice(0, 8);

  const biodataRows = [
    { label: 'Nama Lengkap', value: cvData.fullName },
    { label: 'Tempat, Tanggal Lahir', value: cvData.birthPlaceDate },
    { label: 'Jenis Kelamin', value: cvData.gender },
    { label: 'Agama', value: cvData.religion },
    { label: 'Status Pernikahan', value: cvData.maritalStatus },
    { label: 'Kewarganegaraan', value: cvData.nationality },
    { label: 'Tinggi / Berat Badan', value: `${cvData.height || '-'} / ${cvData.weight || '-'}` },
    { label: 'Alamat Domisili', value: cvData.address },
    { label: 'Nomor Handphone', value: cvData.phone },
    { label: 'Alamat Email', value: cvData.email }
  ];

  return `
    <div class="cv-tpl-5">
      <div class="cv-tpl-5-inner" style="border-color: ${p.dark}; outline-color: ${p.borderSoft};">
        <div>
          <div style="border-bottom: 3px solid ${p.dark}; padding-bottom: 8px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: baseline;">
            <h1 style="font-size: 24px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.dark}; margin: 0;">
              CURRICULUM VITAE
            </h1>
            <span style="font-size: 11.5px; font-weight: 700; color: ${p.primary}; text-transform: uppercase; letter-spacing: 0.04em;">${esc(cvData.jobTitle)}</span>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; margin-bottom: 14px;">
            <div style="flex: 1;">
              <h2 style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; background: ${p.barBg}; border-left: 4px solid ${p.primary}; padding: 4px 10px; margin: 0 0 8px;">
                DATA PRIBADI
              </h2>

              <table style="width: 100%; font-size: 12.8px; line-height: 1.42; border-collapse: collapse;">
                <tbody>
                  ${biodataRows.map(row => `
                    <tr style="vertical-align: top; border-bottom: 1px dashed #e2e8f0;">
                      <td style="padding: 2.5px 4px; width: 175px; font-weight: 600; color: #334155;">${esc(row.label)}</td>
                      <td style="padding: 2.5px 4px; width: 12px; font-weight: 700;">:</td>
                      <td style="padding: 2.5px 4px; font-weight: 600; color: #0f172a;">${esc(row.value)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div style="width: 126px; height: 162px; overflow: hidden; border: 2px solid ${p.dark}; padding: 2px; background: #ffffff; flex-shrink: 0; box-shadow: 0 3px 8px rgba(0,0,0,0.12);">
              <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover; background-color: ${esc(cvData.photoBg)};">
            </div>
          </div>

          <div style="margin: 12px 0;">
            <h2 style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; background: ${p.barBg}; border-left: 4px solid ${p.primary}; padding: 4px 10px; margin: 0 0 7px;">
              RIWAYAT PENDIDIKAN
            </h2>
            <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12.8px;">
              ${[...getDisplayedEducations()].reverse().map(edu => `
                <div style="display: flex; justify-content: space-between; align-items: baseline; padding: 2px 6px; border-bottom: 1px dotted #e2e8f0;">
                  <span style="font-weight: 700;">${esc(edu.school)}${edu.major ? ` — <span style="font-weight:500;color:#475569;">${esc(edu.major)}</span>` : ''}</span>
                  <span style="font-weight: 700; color: ${p.primary};">${esc(edu.period)}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="margin-bottom: 12px;">
            <h2 style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; background: ${p.barBg}; border-left: 4px solid ${p.primary}; padding: 4px 10px; margin: 0 0 7px;">
              KEAHLIAN &amp; KOMPETENSI
            </h2>
            <ul style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; row-gap: 3px; list-style: disc; padding-left: 22px; font-size: 12.8px; margin: 0;">
              ${allSkills.map(sk => `<li>${esc(sk)}</li>`).join('')}
            </ul>
          </div>

          <div>
            <h2 style="font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${p.dark}; background: ${p.barBg}; border-left: 4px solid ${p.primary}; padding: 4px 10px; margin: 0 0 7px;">
              PENGALAMAN KERJA
            </h2>
            <ul style="list-style: disc; padding-left: 22px; margin: 0; display: flex; flex-direction: column; gap: 5px; font-size: 12.8px;">
              ${getDisplayedExperiences().map(exp => `
                <li>
                  <span style="font-weight: 800;">${esc(exp.company || 'Nama Perusahaan')}</span> | Sebagai <strong>${esc(exp.role)}</strong> (${esc(exp.period)})
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 6: ATS Bar Korporat & Nomor Urut
function renderTemplate6() {
  const p = getTemplatePalette(6);
  const softList = cvToLines(cvData.softSkills).map(cvToShortSkill);
  const hardList = cvToLines(cvData.hardSkills);
  const certList = cvToLines(cvData.certificates);
  const barStyle = `background: ${p.barBg}; border-top: 1.5px solid ${p.sidebar}; border-bottom: 1px solid ${p.borderSoft}; border-left: 4px solid ${p.primary}; color: ${p.dark};`;

  return `
    <div class="cv-tpl-6">
      <div style="display: flex; align-items: center; gap: 18px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 2px solid ${p.sidebar};">
        <div style="width: 100px; height: 128px; overflow: hidden; flex-shrink: 0; border: 1.5px solid ${p.borderSoft}; border-radius: 4px; background-color: ${esc(cvData.photoBg)};">
          <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>

        <div style="flex: 1;">
          <h1 style="font-size: 24px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.04em; font-family: 'Inter', sans-serif; color: ${p.dark}; margin: 0 0 3px; line-height: 1.15;">
            ${esc(cvData.fullName)}
          </h1>
          <p style="font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.primary}; font-weight: 700; margin: 0 0 9px; font-family: 'Inter', sans-serif;">
            ${esc(cvData.jobTitle)}
          </p>
          <div style="font-size: 11.2px; color: #1e293b; line-height: 1.45; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-family: 'Inter', sans-serif;">
            <span style="display: inline-flex; align-items: center; gap: 5px;">${cvSvgPhone(p.sidebar, 11)} ${esc(cvData.phone)}</span>
            <span style="color: #94a3b8;">|</span>
            <span style="display: inline-flex; align-items: center; gap: 5px; color: ${p.primary}; font-weight: 600;">${cvSvgMail(p.primary, 11)} ${esc(cvData.email)}</span>
            <span style="color: #94a3b8;">|</span>
            <span style="display: inline-flex; align-items: center; gap: 5px;">${cvSvgPin(p.sidebar, 11)} ${esc(cvData.address)}</span>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-6-bar" style="${barStyle}">TENTANG SAYA</div>
        <p style="font-size: 12px; line-height: 1.46; text-align: justify; margin: 0;">${esc(cvData.aboutMe)}</p>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-6-bar" style="${barStyle}">PENDIDIKAN</div>
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px;">
          ${getDisplayedEducations().map(edu => `
            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <div>
                <span style="font-weight: 800;">${esc(edu.school)}</span>
                ${(edu.major || edu.extra) ? ` — <span>${[edu.major, edu.extra].filter(Boolean).map(esc).join(' | ')}</span>` : ''}
              </div>
              <span style="font-weight: 700; font-size: 11.5px; color: ${p.primary};">${esc(edu.period)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-6-bar" style="${barStyle}">PENGALAMAN KERJA</div>
        <ol style="list-style: decimal; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 7px; font-size: 12px;">
          ${getDisplayedExperiences().map(exp => `
            <li style="padding-left: 2px;">
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                <span style="font-weight: 800;">${esc(exp.company || 'Nama Perusahaan')} | <span style="color: ${p.primary};">${esc(exp.role)}</span></span>
                <span style="font-weight: 600; font-size: 11.5px;">${esc(exp.period)}</span>
              </div>
              <ul style="list-style: disc; padding-left: 16px; margin: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.4;">
                ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </li>
          `).join('')}
        </ol>
      </div>

      ${certList.length > 0 ? `
        <div style="margin-bottom: 10px;">
          <div class="cv-tpl-6-bar" style="${barStyle}">SERTIFIKAT DAN PELATIHAN</div>
          <ul style="list-style: disc; padding-left: 18px; margin: 0; font-size: 12px; display: flex; flex-direction: column; gap: 2px;">
            ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div>
        <div class="cv-tpl-6-bar" style="${barStyle}">KEMAMPUAN</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 12px;">
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">SOFT SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
              ${softList.slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">HARD SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
              ${hardList.slice(0, 5).map(h => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 7: ATS Murni Tanpa Foto - Executive Center
function renderTemplate7() {
  const p = getTemplatePalette(7);
  const softList = cvToLines(cvData.softSkills);
  const hardList = cvToLines(cvData.hardSkills);
  const certList = cvToLines(cvData.certificates);
  const barStyle = `border-top: 1.5px solid ${p.primary}; border-bottom: 1.5px solid ${p.primary}; background: ${p.barBg}; color: ${p.primary};`;

  return `
    <div class="cv-tpl-7">
      <div style="text-align: center; margin-bottom: 14px; font-family: 'Inter', sans-serif; border-bottom: 2px solid ${p.primary}; padding-bottom: 10px;">
        <h1 style="font-size: 25px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: ${p.dark}; margin: 0 0 3px;">
          ${esc(cvData.fullName)}
        </h1>
        <p style="font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.primary}; margin: 0 0 6px; font-weight: 700;">
          ${esc(cvData.jobTitle)}
        </p>
        <div style="font-size: 11.2px; color: #334155; display: flex; justify-content: center; flex-wrap: wrap; align-items: center; gap: 10px;">
          <span style="display: inline-flex; align-items: center; gap: 4px;">${cvSvgPhone(p.primary, 11)} ${esc(cvData.phone)}</span>
          <span style="color: #94a3b8;">|</span>
          <span style="display: inline-flex; align-items: center; gap: 4px;">${cvSvgMail(p.primary, 11)} ${esc(cvData.email)}</span>
          <span style="color: #94a3b8;">|</span>
          <span style="display: inline-flex; align-items: center; gap: 4px;">${cvSvgPin(p.primary, 11)} ${esc(cvData.address)}</span>
        </div>
      </div>

      <div style="margin-bottom: 11px;">
        <div class="cv-tpl-7-bar" style="${barStyle}">PROFIL PROFESIONAL</div>
        <p style="font-size: 12px; line-height: 1.46; text-align: justify; margin: 0;">${esc(cvData.aboutMe)}</p>
      </div>

      <div style="margin-bottom: 11px;">
        <div class="cv-tpl-7-bar" style="${barStyle}">PENDIDIKAN</div>
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px;">
          ${getDisplayedEducations().map(edu => `
            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <div>
                <span style="font-weight: 800;">${esc(edu.school)}</span>
                ${(edu.major || edu.extra) ? ` — <span>${[edu.major, edu.extra].filter(Boolean).map(esc).join(' | ')}</span>` : ''}
              </div>
              <span style="font-weight: 700; font-size: 11.5px; color: ${p.primary};">${esc(edu.period)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 11px;">
        <div class="cv-tpl-7-bar" style="${barStyle}">PENGALAMAN KERJA</div>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
          ${getDisplayedExperiences().map(exp => `
            <div>
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                <span><span style="font-weight: 800;">${esc(exp.company || 'Nama Perusahaan')}</span> | <span style="font-weight: 700; color: ${p.primary};">${esc(exp.role)}</span></span>
                <span style="font-weight: 700; font-size: 11.5px;">${esc(exp.period)}</span>
              </div>
              <ul style="list-style: disc; padding-left: 20px; margin: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.4; text-align: justify;">
                ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>

      ${certList.length > 0 ? `
        <div style="margin-bottom: 11px;">
          <div class="cv-tpl-7-bar" style="${barStyle}">SERTIFIKAT DAN PELATIHAN</div>
          <ul style="list-style: disc; padding-left: 20px; margin: 0; font-size: 12px; display: flex; flex-direction: column; gap: 2px;">
            ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div>
        <div class="cv-tpl-7-bar" style="${barStyle}">KEAHLIAN</div>
        <div style="font-size: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">SOFT SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
              ${softList.slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">HARD SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 2px;">
              ${hardList.slice(0, 5).map(h => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

// TEMPLATE 8: ATS Garis Eksekutif & Foto Kiri
function renderTemplate8() {
  const p = getTemplatePalette(8);
  const softList = cvToLines(cvData.softSkills);
  const hardList = cvToLines(cvData.hardSkills);
  const certList = cvToLines(cvData.certificates);
  const barStyle = `color: ${p.dark}; border-bottom: 2px solid ${p.primary};`;

  return `
    <div class="cv-tpl-8">
      <div style="display: flex; gap: 16px; align-items: stretch; margin-bottom: 12px;">
        <div style="width: 98px; height: 126px; overflow: hidden; flex-shrink: 0; border: 1.5px solid ${p.borderSoft}; border-radius: 3px; background-color: ${esc(cvData.photoBg)};">
          <img src="${cvData.photo}" alt="${esc(cvData.fullName)}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>

        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="padding-top: 2px; font-family: 'Inter', sans-serif;">
            <h1 style="font-size: 22.5px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.04em; color: ${p.dark}; margin: 0 0 3px; line-height: 1.15;">
              ${esc(cvData.fullName)}
            </h1>
            <p style="font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.08em; color: ${p.primary}; margin: 0; font-weight: 700;">
              ${esc(cvData.jobTitle)}
            </p>
          </div>

          <div style="border-top: 1px solid ${p.borderSoft}; border-bottom: 2px solid ${p.dark}; padding: 4px 0; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; font-size: 11.2px; gap: 8px; font-family: 'Inter', sans-serif;">
            <span style="display: inline-flex; align-items: center; gap: 5px;">${cvSvgPhone(p.dark, 11)} ${esc(cvData.phone)}</span>
            <span style="display: inline-flex; align-items: center; gap: 5px; color: ${p.primary}; font-weight: 600;">${cvSvgMail(p.primary, 11)} ${esc(cvData.email)}</span>
            <span style="display: inline-flex; align-items: center; gap: 5px;">${cvSvgPin(p.dark, 11)} ${esc(cvData.address)}</span>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-8-bar" style="${barStyle}">TENTANG SAYA</div>
        <p style="font-size: 12px; line-height: 1.45; text-align: justify; margin: 0;">${esc(cvData.aboutMe)}</p>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-8-bar" style="${barStyle}">PENDIDIKAN</div>
        <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px;">
          ${getDisplayedEducations().map(edu => `
            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <div>
                <span style="font-weight: 800;">${esc(edu.school)}</span>
                ${(edu.major || edu.extra) ? ` — <span>${[edu.major, edu.extra].filter(Boolean).map(esc).join(' | ')}</span>` : ''}
              </div>
              <span style="font-weight: 700; font-size: 11.5px; color: ${p.primary};">${esc(edu.period)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <div class="cv-tpl-8-bar" style="${barStyle}">PENGALAMAN KERJA</div>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
          ${getDisplayedExperiences().map(exp => `
            <div>
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                <span><span style="font-weight: 800;">${esc(exp.company || 'Nama Perusahaan')}</span> | <span style="font-weight: 700; color: ${p.primary};">${esc(exp.role)}</span></span>
                <span style="font-weight: 700; font-size: 11.5px;">${esc(exp.period)}</span>
              </div>
              <ul style="list-style: disc; padding-left: 20px; margin: 0; display: flex; flex-direction: column; gap: 1.5px; line-height: 1.4; text-align: justify;">
                ${cvToLines(exp.tasks).map(t => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>

      ${certList.length > 0 ? `
        <div style="margin-bottom: 10px;">
          <div class="cv-tpl-8-bar" style="${barStyle}">SERTIFIKAT DAN PELATIHAN</div>
          <ul style="list-style: disc; padding-left: 20px; margin: 0; font-size: 12px; display: flex; flex-direction: column; gap: 1.5px;">
            ${certList.map(c => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div>
        <div class="cv-tpl-8-bar" style="${barStyle}">KEMAMPUAN</div>
        <div style="font-size: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">SOFT SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 1.5px;">
              ${softList.slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: ${p.primary};">HARD SKILL</div>
            <ul style="list-style: disc; padding-left: 18px; margin: 0; display: flex; flex-direction: column; gap: 1.5px;">
              ${hardList.slice(0, 5).map(h => `<li>${esc(h)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// LIVE PREVIEW DISPATCHER, THEME SWATCHES & AUTO-FIT ZOOM
// -------------------------------------------------------------
function renderActiveCvHtml() {
  switch (cvSelectedTemplate) {
    case 1: return renderTemplate1();
    case 2: return renderTemplate2();
    case 3: return renderTemplate3();
    case 4: return renderTemplate4();
    case 5: return renderTemplate5();
    case 6: return renderTemplate6();
    case 7: return renderTemplate7();
    case 8:
    default:
      return renderTemplate8();
  }
}

function renderQuickThemeSwatches() {
  const strip = document.getElementById('cv-quick-theme-swatches');
  if (!strip) return;
  strip.innerHTML = CV_COLOR_THEMES.map(theme => `
    <button type="button"
      class="cv-theme-swatch-btn ${cvSelectedTheme === theme.id ? 'active' : ''}"
      data-cv-theme="${theme.id}"
      onclick="setCvTheme('${theme.id}')"
      title="${esc(theme.label)} — ${esc(theme.sub)}">
      <span class="cv-swatch-dot" style="background: ${theme.swatch};"></span>
      <span>${esc(theme.label)}</span>
    </button>
  `).join('');
}

function syncCvPrintPortal(htmlContent) {
  let portal = document.getElementById('cv-print-only-portal');
  if (!portal) {
    portal = document.createElement('div');
    portal.id = 'cv-print-only-portal';
    portal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(portal);
  }
  const activeHtml = htmlContent !== undefined ? htmlContent : renderActiveCvHtml();
  portal.innerHTML = `<div class="cv-a4-sheet cv-print-sheet-clean" id="cv-print-a4-sheet">${activeHtml}</div>`;
}

// Measure true natural content height of any of the 8 CV templates (handling 2-column & 1-column layouts cleanly)
function measureCvContentHeight(innerTpl) {
  if (!innerTpl) return A4_PX_H;

  // Temporarily unlock fixed heights on root & flex columns to read natural text height
  const lockedEls = [
    innerTpl,
    ...innerTpl.querySelectorAll('.cv-tpl-1-left, .cv-tpl-1-right, .cv-tpl-2-inner, .cv-tpl-2-left, .cv-tpl-2-right, .cv-tpl-4-left, .cv-tpl-4-right, .cv-tpl-5-inner')
  ];
  const savedStyles = lockedEls.map(el => ({
    el,
    h: el.style.height,
    mh: el.style.maxHeight,
    minH: el.style.minHeight,
    ov: el.style.overflow
  }));

  lockedEls.forEach(el => {
    el.style.height = 'auto';
    el.style.maxHeight = 'none';
    el.style.minHeight = '0';
    el.style.overflow = 'visible';
  });

  // Measure lowest bottom edge of real content inside innerTpl
  const baseTop = innerTpl.getBoundingClientRect().top;
  let maxH = innerTpl.scrollHeight;
  const cols = innerTpl.querySelectorAll('.cv-tpl-1-left, .cv-tpl-1-right, .cv-tpl-2-left, .cv-tpl-2-right, .cv-tpl-4-left, .cv-tpl-4-right');
  if (cols.length > 0) {
    let colMax = 0;
    cols.forEach(col => {
      const children = Array.from(col.children);
      const last = children[children.length - 1];
      if (last) {
        const bottom = last.getBoundingClientRect().bottom - baseTop + 28;
        if (bottom > colMax) colMax = bottom;
      }
      if (col.scrollHeight > colMax) colMax = col.scrollHeight;
    });
    if (colMax > 120) maxH = Math.max(colMax, 420);
  }

  savedStyles.forEach(s => {
    s.el.style.height = s.h;
    s.el.style.maxHeight = s.mh;
    s.el.style.minHeight = s.minH;
    s.el.style.overflow = s.ov;
  });

  return Math.ceil(maxH);
}

// Dynamically balance CV layout:
// - 'a4': Exact 210x297mm (794x1123px) — automatically scales typography UP cleanly if content is sparse
//         (eliminating empty 30% bottom voids!) or DOWN cleanly if content is dense (zero cut-offs!)
// - 'fit': Exact 210mm width with height shrink-wrapped cleanly to text content (0mm wasted bottom space)
function applyCvSmartLayout(sheetEl, mode = cvSizeMode) {
  if (!sheetEl || !sheetEl.firstElementChild) {
    return { widthPx: A4_PX_W, heightPx: A4_PX_H, scale: 1 };
  }
  const innerTpl = sheetEl.firstElementChild;

  // Reset any previous transforms
  innerTpl.style.transform = '';
  innerTpl.style.transformOrigin = 'top left';
  innerTpl.style.width = `${A4_PX_W}px`;
  innerTpl.style.height = 'auto';
  innerTpl.style.maxHeight = 'none';
  sheetEl.classList.toggle('cv-fit-content-mode', mode === 'fit');

  const rawNaturalH = measureCvContentHeight(innerTpl);

  if (mode === 'fit') {
    const exactH = Math.max(600, rawNaturalH + 26);
    innerTpl.style.height = `${exactH}px`;
    innerTpl.style.maxHeight = `${exactH}px`;
    sheetEl.style.width = `${A4_PX_W}px`;
    sheetEl.style.height = `${exactH}px`;
    sheetEl.style.maxHeight = `${exactH}px`;
    return { widthPx: A4_PX_W, heightPx: exactH, scale: 1 };
  }

  // MODE 'a4': True ISO A4 (794 x 1123 px) with automatic proportional scaling to fill page harmoniously
  sheetEl.style.width = `${A4_PX_W}px`;
  sheetEl.style.height = `${A4_PX_H}px`;
  sheetEl.style.maxHeight = `${A4_PX_H}px`;

  let bestScale = 1;
  if (rawNaturalH < 1030) {
    // Scale typography UP cleanly so shorter CVs look bold, legible, and fill ~92-97% of A4!
    let lo = 1.0;
    let hi = 1.24;
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2;
      innerTpl.style.width = `${Math.round(A4_PX_W / mid)}px`;
      const hAtMid = measureCvContentHeight(innerTpl);
      if (hAtMid * mid <= A4_PX_H - 18) {
        bestScale = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }
  } else if (rawNaturalH > A4_PX_H + 4) {
    // Scale typography DOWN cleanly so long CVs fit 100% on 1 exact A4 page without cut-off!
    let lo = 0.76;
    let hi = 1.0;
    bestScale = lo;
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2;
      innerTpl.style.width = `${Math.round(A4_PX_W / mid)}px`;
      const hAtMid = measureCvContentHeight(innerTpl);
      if (hAtMid * mid <= A4_PX_H - 6) {
        bestScale = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }
  }

  bestScale = +bestScale.toFixed(4);
  if (Math.abs(bestScale - 1) > 0.01) {
    innerTpl.style.width = `${Math.round(A4_PX_W / bestScale)}px`;
    innerTpl.style.height = `${Math.round(A4_PX_H / bestScale)}px`;
    innerTpl.style.maxHeight = `${Math.round(A4_PX_H / bestScale)}px`;
    innerTpl.style.transformOrigin = 'top left';
    innerTpl.style.transform = `scale(${bestScale})`;
  } else {
    innerTpl.style.width = `${A4_PX_W}px`;
    innerTpl.style.height = `${A4_PX_H}px`;
    innerTpl.style.maxHeight = `${A4_PX_H}px`;
    innerTpl.style.transform = '';
  }

  return { widthPx: A4_PX_W, heightPx: A4_PX_H, scale: bestScale };
}

function applyCvZoomToDom() {
  const sheet = document.getElementById('cv-live-a4-sheet');
  const frame = document.getElementById('cv-a4-scale-frame');
  if (sheet) {
    sheet.style.transform = `scale(${cvZoom})`;
  }
  if (frame) {
    frame.style.width = `${Math.round(A4_PX_W * cvZoom)}px`;
    frame.style.height = `${Math.round(cvCurrentSheetHeightPx * cvZoom)}px`;
  }
  const zoomText = document.getElementById('cv-zoom-level-text');
  if (zoomText) {
    zoomText.textContent = `${Math.round(cvZoom * 100)}%`;
  }
}

function setCvZoom(z, disableAuto = true) {
  if (disableAuto) cvAutoZoomMode = false;
  cvZoom = Math.min(1.25, Math.max(0.32, +z.toFixed(3)));
  applyCvZoomToDom();
}

function autoFitCvZoom(forceEnableAuto = false) {
  if (forceEnableAuto) cvAutoZoomMode = true;
  const viewport = document.getElementById('cv-canvas-viewport');
  if (!viewport) return;

  const rect = viewport.getBoundingClientRect();
  if (rect.width < 120) return;

  const padX = window.innerWidth <= 560 ? 18 : 36;
  const padY = window.innerWidth <= 960 ? 28 : 40;
  const availW = Math.max(240, rect.width - padX);
  const availH = Math.max(320, rect.height - padY);

  const scaleByWidth = availW / A4_PX_W;
  const scaleByHeight = availH / Math.max(600, cvCurrentSheetHeightPx);

  let targetScale = window.innerWidth <= 960
    ? scaleByWidth
    : Math.min(scaleByWidth, Math.max(scaleByHeight, scaleByWidth * 0.88));

  targetScale = Math.min(1.05, Math.max(0.35, +targetScale.toFixed(3)));
  cvZoom = targetScale;
  applyCvZoomToDom();
}

function autoFitMobileZoom() {
  autoFitCvZoom(true);
}

function updateCvPreview() {
  const container = document.getElementById('cv-live-a4-sheet');
  const activeHtml = renderActiveCvHtml();
  if (container) {
    // Temporarily render at 1:1 scale so layout measurements are 100% accurate
    container.style.transform = 'none';
    container.innerHTML = activeHtml;
    const layout = applyCvSmartLayout(container, cvSizeMode);
    cvCurrentSheetHeightPx = layout.heightPx;
    applyCvZoomToDom();
    syncCvPrintPortal(activeHtml);

    const statusBadge = document.getElementById('cv-page-fit-status');
    if (statusBadge) {
      const mmH = Math.round((layout.heightPx * 210) / A4_PX_W);
      statusBadge.className = 'cv-page-fit-badge safe';
      statusBadge.innerHTML = cvSizeMode === 'fit'
        ? `<i class="fa-solid fa-up-down"></i> Pas Teks · 210×${mmH} mm`
        : `<i class="fa-solid fa-circle-check"></i> A4 · 210×297 mm`;
      statusBadge.onclick = null;
    }
  }

  // Sync active template pills
  document.querySelectorAll('.cv-template-pill-btn, .btn-quick-tpl').forEach(btn => {
    const tplId = parseInt(btn.getAttribute('data-tpl'), 10);
    btn.classList.toggle('active', tplId === cvSelectedTemplate);
  });

  // Sync active color theme swatches
  document.querySelectorAll('[data-cv-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-cv-theme') === cvSelectedTheme);
  });

  // Sync active size mode toggle buttons
  document.querySelectorAll('[data-size-mode]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-size-mode') === cvSizeMode);
  });

  const activeTplLabel = document.getElementById('cv-active-tpl-num');
  if (activeTplLabel) activeTplLabel.textContent = `#${cvSelectedTemplate}`;
}

function autoFitToOnePage() {
  showCvNotification('Tenang! Saat klik Download PDF, ukuran otomatis dipaskan ke 1 halaman A4 tanpa terpotong.');
}

function showCvNotification(msg, isError = false) {
  const existing = document.querySelector('.cv-studio-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'cv-studio-toast';
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: ${isError ? '#991b1b' : '#0f172a'};
    color: #ffffff;
    padding: 11px 18px;
    border-radius: 12px;
    border: 1px solid ${isError ? '#f87171' : '#10b981'};
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.28);
    z-index: 99999;
    font-size: 0.84rem;
    font-weight: 700;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: min(90vw, 420px);
  `;
  toast.innerHTML = `<i class="fa-solid ${isError ? 'fa-circle-exclamation' : 'fa-circle-check'}" style="color: ${isError ? '#fca5a5' : '#34d399'}; font-size: 1rem;"></i> <span>${esc(msg)}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3800);
}

// -------------------------------------------------------------
// FULLSCREEN STUDIO TOGGLE
// -------------------------------------------------------------
function syncCvFullscreenUi() {
  const isFull = document.body.classList.contains('cv-studio-fullscreen');
  const icon = document.getElementById('cv-fullscreen-icon');
  const label = document.getElementById('cv-fullscreen-label');
  if (icon) icon.className = isFull ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
  if (label) label.textContent = isFull ? 'Keluar Layar Penuh' : 'Layar Penuh';
}

function toggleCvFullscreen(forceState) {
  const shouldFull = typeof forceState === 'boolean'
    ? forceState
    : !document.body.classList.contains('cv-studio-fullscreen');

  document.body.classList.toggle('cv-studio-fullscreen', shouldFull);
  syncCvFullscreenUi();

  setTimeout(() => {
    if (cvAutoZoomMode) autoFitCvZoom(true);
  }, 80);
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('cv-studio-fullscreen')) {
      toggleCvFullscreen(false);
    }
  });
}

// -------------------------------------------------------------
// MOBILE VIEW CONTROLLER
// -------------------------------------------------------------
let mobileCvView = 'form';

function setMobileCvView(mode) {
  mobileCvView = mode === 'preview' ? 'preview' : 'form';
  const container = document.getElementById('cv-studio-root-container');
  const btnForm = document.getElementById('btn-mview-form');
  const btnPreview = document.getElementById('btn-mview-preview');

  if (container) container.classList.toggle('mobile-show-preview', mobileCvView === 'preview');
  if (btnForm) btnForm.classList.toggle('active', mobileCvView === 'form');
  if (btnPreview) btnPreview.classList.toggle('active', mobileCvView === 'preview');

  if (mobileCvView === 'preview') {
    setTimeout(() => autoFitCvZoom(true), 40);
  }
}

// -------------------------------------------------------------
// TOP MENU BAR & COMFORTABLE FORM BUILDER
// -------------------------------------------------------------
let cvActiveMenuTab = 'pribadi';

function switchCvTab(tabName) {
  cvActiveMenuTab = tabName;

  if (window.innerWidth <= 960 && mobileCvView === 'preview') {
    setMobileCvView('form');
  }

  const nav = document.getElementById('cv-top-menu-nav');
  if (nav) {
    nav.querySelectorAll('.cv-menu-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
  }

  const hintEl = document.getElementById('cv-top-active-hint');
  if (hintEl) {
    const titles = {
      pribadi: 'Langkah 1: Foto & Data Pribadi',
      tentang: 'Langkah 2: Tentang Saya (Profil Singkat)',
      pendidikan: 'Langkah 3: Riwayat Pendidikan',
      pengalaman: 'Langkah 4: Pengalaman Kerja & Jobdesk',
      skill: 'Langkah 5: Keahlian & Sertifikat',
      template: 'Langkah 6: Pilih Desain & Tema Warna',
      semua: 'Mode Lengkap: Semua Formulir Sekaligus'
    };
    hintEl.textContent = titles[tabName] || 'Formulir CV';
  }

  renderCvStudioForm();

  const scrollRoot = document.getElementById('cv-editor-form-root');
  if (scrollRoot) scrollRoot.scrollTop = 0;
}

function renderSectionPribadi(showNavFooter = true) {
  const bgSwatches = [
    { label: 'Merah', color: '#dc2626', text: '#ffffff' },
    { label: 'Biru', color: '#1d4ed8', text: '#ffffff' },
    { label: 'Abu', color: '#cbd5e1', text: '#0f172a' },
    { label: 'Putih', color: '#ffffff', text: '#0f172a' },
    { label: 'Gelap', color: '#0f172a', text: '#ffffff' }
  ];

  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge blue"><i class="fa-solid fa-user"></i></span>
            1. Foto &amp; Data Pribadi
          </div>
          <div class="cv-tab-subtitle">Lengkapi pas foto, nama, posisi lamaran, kontak WhatsApp, email, dan alamat.</div>
        </div>
      </div>

      ${cvSelectedTemplate !== 7 ? `
        <div class="cv-photo-card">
          <div class="cv-photo-thumb" style="background-color: ${esc(cvData.photoBg)};">
            <img id="cv-editor-photo-preview" src="${cvData.photo}" alt="Preview Pas Foto">
          </div>
          <div class="cv-photo-controls">
            <input type="file" id="cv-file-upload-input" accept="image/*" style="display: none;" onchange="handleCvPhotoUpload(event)">
            <div class="cv-photo-btn-row">
              <button type="button" class="btn-cv-upload-photo" onclick="document.getElementById('cv-file-upload-input').click()">
                <i class="fa-solid fa-cloud-arrow-up"></i> Upload Pas Foto
              </button>
              <button type="button" class="btn-cv-avatar-reset" onclick="setCvAvatar()">
                Pakai Avatar
              </button>
            </div>
            <div class="cv-photo-bg-row">
              <span>Latar Foto:</span>
              ${bgSwatches.map(bg => `
                <button type="button"
                  class="cv-bg-chip ${cvData.photoBg === bg.color ? 'active' : ''}"
                  onclick="setCvPhotoBg('${bg.color}')"
                  style="background: ${bg.color}; color: ${bg.text}; border-color: ${bg.color === '#ffffff' ? '#cbd5e1' : bg.color};">
                  ${bg.label}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      ` : `
        <div class="cv-info-banner">
          <span><i class="fa-solid fa-circle-info"></i> Template <strong>#7 ATS Tanpa Foto</strong> menggunakan format teks murni tanpa pas foto.</span>
        </div>
      `}

      <div class="cv-input-group">
        <label>Nama Lengkap</label>
        <input type="text" class="cv-input-text" value="${esc(cvData.fullName)}" placeholder="Contoh: BUDI SANTOSO" oninput="updateCvField('fullName', this.value)">
      </div>

      <div class="cv-input-group">
        <label>Posisi / Jabatan yang Dilamar</label>
        <input type="text" class="cv-input-text" value="${esc(cvData.jobTitle)}" placeholder="Contoh: OPERATOR WAREHOUSE | PICKER | FORKLIFT" oninput="updateCvField('jobTitle', this.value)">
      </div>

      <div class="cv-form-grid-2">
        <div class="cv-input-group">
          <label>No. HP / WhatsApp</label>
          <input type="text" class="cv-input-text" value="${esc(cvData.phone)}" placeholder="0812xxxxxxxx" oninput="updateCvField('phone', this.value)">
        </div>
        <div class="cv-input-group">
          <label>Alamat Email</label>
          <input type="email" class="cv-input-text" value="${esc(cvData.email)}" placeholder="nama@gmail.com" oninput="updateCvField('email', this.value)">
        </div>
      </div>

      <div class="cv-input-group">
        <label>Alamat / Domisili Saat Ini</label>
        <input type="text" class="cv-input-text" value="${esc(cvData.address)}" placeholder="Cikarang, Kabupaten Bekasi, Jawa Barat" oninput="updateCvField('address', this.value)">
      </div>

      <details class="cv-biodata-details" ${cvSelectedTemplate === 5 ? 'open' : ''}>
        <summary>
          <span><i class="fa-solid fa-id-card"></i> Detail Biodata Lengkap (Khusus Template #5 Biodata)</span>
          <i class="fa-solid fa-chevron-down" style="font-size: 0.72rem;"></i>
        </summary>
        <div class="cv-form-grid-2">
          <div class="cv-input-group" style="grid-column: span 2;">
            <label>Tempat, Tanggal Lahir</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.birthPlaceDate)}" placeholder="Cikarang, 12 Desember 2001" oninput="updateCvField('birthPlaceDate', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Jenis Kelamin</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.gender)}" placeholder="Laki-Laki / Perempuan" oninput="updateCvField('gender', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Agama</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.religion)}" placeholder="Islam" oninput="updateCvField('religion', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Status Pernikahan</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.maritalStatus)}" placeholder="Belum Menikah / Menikah" oninput="updateCvField('maritalStatus', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Kewarganegaraan</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.nationality)}" placeholder="Indonesia" oninput="updateCvField('nationality', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Tinggi Badan</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.height)}" placeholder="167 cm" oninput="updateCvField('height', this.value)">
          </div>
          <div class="cv-input-group">
            <label>Berat Badan</label>
            <input type="text" class="cv-input-text" value="${esc(cvData.weight)}" placeholder="60 kg" oninput="updateCvField('weight', this.value)">
          </div>
        </div>
      </details>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer" style="justify-content: flex-end;">
          <button type="button" class="btn-tab-step primary" onclick="switchCvTab('tentang')">
            Lanjut: 2. Tentang Saya <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSectionTentang(showNavFooter = true) {
  const charCount = (cvData.aboutMe || '').length;
  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge indigo"><i class="fa-solid fa-file-lines"></i></span>
            2. Tentang Saya (Profil Singkat)
          </div>
          <div class="cv-tab-subtitle">Ringkasan pengalaman, keunggulan utama, dan kesiapan kerja Anda (2–4 kalimat).</div>
        </div>
      </div>

      <div class="cv-input-group">
        <label>Pilih Cepat Template Kalimat Siap Pakai:</label>
        <div class="cv-preset-wrap">
          ${CV_SUMMARY_PRESETS.map((preset, i) => `
            <button type="button" class="cv-preset-btn" onclick="applyCvPreset(${i})">
              + ${esc(preset.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="cv-input-group">
        <label>
          <span>Deskripsi Profil Diri</span>
          <span id="cv-about-char-count" style="font-size: 0.72rem; color: #64748b; font-weight: 600;">${charCount} karakter</span>
        </label>
        <textarea class="cv-input-textarea" rows="6" placeholder="Tuliskan ringkasan profil singkat..." oninput="updateCvField('aboutMe', this.value); const cc = document.getElementById('cv-about-char-count'); if (cc) cc.textContent = this.value.length + ' karakter';">${esc(cvData.aboutMe)}</textarea>
      </div>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer">
          <button type="button" class="btn-tab-step" onclick="switchCvTab('pribadi')">
            <i class="fa-solid fa-arrow-left"></i> 1. Data Pribadi
          </button>
          <button type="button" class="btn-tab-step primary" onclick="switchCvTab('pendidikan')">
            Lanjut: 3. Pendidikan <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSectionPendidikan(showNavFooter = true) {
  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge purple"><i class="fa-solid fa-graduation-cap"></i></span>
            3. Riwayat Pendidikan (${(cvData.educations || []).length})
          </div>
          <div class="cv-tab-subtitle">Isi pendidikan terakhir (SMA/SMK/D3/S1). Klik tambah jika ingin menampilkan lebih dari 1 jenjang.</div>
        </div>
      </div>

      ${(cvData.educations || []).map((edu, idx) => `
        <div class="cv-repeater-card">
          <div class="cv-repeater-card-header">
            <span class="cv-repeater-title">
              <span class="cv-badge-count">${idx + 1}</span> Pendidikan #${idx + 1}
            </span>
            <button type="button" class="btn-remove-item" onclick="removeCvEducation('${edu.id}')" title="Hapus pendidikan ini">
              <i class="fa-solid fa-trash-can"></i> ${(cvData.educations.length > 1) ? 'Hapus' : 'Kosongkan'}
            </button>
          </div>
          <div class="cv-form-grid-2">
            <div class="cv-input-group">
              <label>Nama Sekolah / Kampus</label>
              <input type="text" class="cv-input-text" value="${esc(edu.school)}" placeholder="SMK 33 Cikarang" oninput="updateCvEducation('${edu.id}', 'school', this.value)">
            </div>
            <div class="cv-input-group">
              <label>Tahun Pendidikan</label>
              <input type="text" class="cv-input-text" value="${esc(edu.period)}" placeholder="2014 – 2017" oninput="updateCvEducation('${edu.id}', 'period', this.value)">
            </div>
            <div class="cv-input-group">
              <label>Jurusan (Opsional)</label>
              <input type="text" class="cv-input-text" value="${esc(edu.major)}" placeholder="Teknik Komputer Jaringan" oninput="updateCvEducation('${edu.id}', 'major', this.value)">
            </div>
            <div class="cv-input-group">
              <label>Nilai / IPK (Opsional)</label>
              <input type="text" class="cv-input-text" value="${esc(edu.extra)}" placeholder="Nilai rata-rata : 85.3" oninput="updateCvEducation('${edu.id}', 'extra', this.value)">
            </div>
          </div>
        </div>
      `).join('')}

      <button type="button" class="btn-add-repeater" onclick="addCvEducation()">
        <i class="fa-solid fa-plus"></i> Tambah Pendidikan
      </button>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer">
          <button type="button" class="btn-tab-step" onclick="switchCvTab('tentang')">
            <i class="fa-solid fa-arrow-left"></i> 2. Tentang Saya
          </button>
          <button type="button" class="btn-tab-step primary" onclick="switchCvTab('pengalaman')">
            Lanjut: 4. Pengalaman Kerja <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSectionPengalaman(showNavFooter = true) {
  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge emerald"><i class="fa-solid fa-briefcase"></i></span>
            4. Pengalaman Kerja (${(cvData.experiences || []).length} Perusahaan)
          </div>
          <div class="cv-tab-subtitle">Input tugas kerja per poin (bullet points) agar rapi &amp; mudah dibaca HRD / sistem ATS.</div>
        </div>
      </div>

      ${(cvData.experiences || []).map((exp, idx) => {
        const tasks = Array.isArray(exp.tasks) ? exp.tasks : cvToLines(exp.tasks);
        return `
          <div class="cv-repeater-card">
            <div class="cv-repeater-card-header">
              <span class="cv-repeater-title">
                <span class="cv-badge-count">${idx + 1}</span> Pengalaman #${idx + 1}
              </span>
              <button type="button" class="btn-remove-item" onclick="removeCvExperience('${exp.id}')">
                <i class="fa-solid fa-trash-can"></i> ${(cvData.experiences.length > 1) ? 'Hapus' : 'Kosongkan'}
              </button>
            </div>

            <div class="cv-input-group">
              <label>Nama Perusahaan (PT / CV / Instansi)</label>
              <input type="text" class="cv-input-text" style="font-weight: 700;" value="${esc(exp.company)}" placeholder="PT Astra Honda Motor" oninput="updateCvExperience('${exp.id}', 'company', this.value)">
            </div>

            <div class="cv-form-grid-2">
              <div class="cv-input-group">
                <label>Posisi / Jabatan</label>
                <input type="text" class="cv-input-text" value="${esc(exp.role)}" placeholder="Operator Warehouse" oninput="updateCvExperience('${exp.id}', 'role', this.value)">
              </div>
              <div class="cv-input-group">
                <label>Periode Kerja</label>
                <input type="text" class="cv-input-text" value="${esc(exp.period)}" placeholder="Maret 2019 – Februari 2023" oninput="updateCvExperience('${exp.id}', 'period', this.value)">
              </div>
            </div>

            <div class="cv-task-list-block">
              <label style="font-size: 0.76rem; font-weight: 800; color: #047857;">
                Poin Tugas / Jobdesk (${tasks.length} Poin):
              </label>
              ${tasks.map((task, tIdx) => `
                <div class="cv-point-row">
                  <span class="cv-point-num">•</span>
                  <input type="text" class="cv-input-text" style="flex: 1; padding: 7px 10px; font-size: 0.82rem;" value="${esc(task)}" placeholder="Ketik poin tugas ke-${tIdx + 1}..." oninput="updateCvExperienceTask('${exp.id}', ${tIdx}, this.value)">
                  <button type="button" class="btn-remove-item" style="padding: 6px 8px;" onclick="removeCvExperienceTask('${exp.id}', ${tIdx})" title="Hapus poin ini">
                    <i class="fa-solid fa-xmark"></i>
                  </button>
                </div>
              `).join('')}

              <button type="button" class="btn-add-repeater emerald" style="padding: 7px 10px; font-size: 0.74rem; margin-top: 2px;" onclick="addCvExperienceTask('${exp.id}')">
                <i class="fa-solid fa-plus"></i> Tambah Poin Tugas
              </button>
            </div>
          </div>
        `;
      }).join('')}

      <button type="button" class="btn-add-repeater" onclick="addCvExperience()">
        <i class="fa-solid fa-plus"></i> Tambah Pengalaman Perusahaan Lain
      </button>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer">
          <button type="button" class="btn-tab-step" onclick="switchCvTab('pendidikan')">
            <i class="fa-solid fa-arrow-left"></i> 3. Pendidikan
          </button>
          <button type="button" class="btn-tab-step primary" onclick="switchCvTab('skill')">
            Lanjut: 5. Keahlian &amp; Sertifikat <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSectionSkill(showNavFooter = true) {
  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge amber"><i class="fa-solid fa-award"></i></span>
            5. Keahlian &amp; Sertifikat
          </div>
          <div class="cv-tab-subtitle">Tambahkan soft skill, hard skill operasional, serta sertifikat pelatihan (opsional).</div>
        </div>
      </div>

      <div class="cv-repeater-card">
        <label style="font-size: 0.78rem; font-weight: 800; color: #1d4ed8;">
          <i class="fa-solid fa-user-check"></i> Soft Skill (${(cvData.softSkills || []).length} Poin)
        </label>
        ${(cvData.softSkills || []).map((item, idx) => `
          <div class="cv-point-row">
            <span class="cv-point-num">${idx + 1}.</span>
            <input type="text" class="cv-input-text" style="padding: 7px 10px; font-size: 0.82rem;" value="${esc(item)}" placeholder="Contoh: Disiplin &amp; Tanggung Jawab" oninput="updateCvListItem('softSkills', ${idx}, this.value)">
            <button type="button" class="btn-remove-item" style="padding: 6px 8px;" onclick="removeCvListItem('softSkills', ${idx})">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        `).join('')}
        <button type="button" class="btn-add-repeater" style="padding: 7px 10px; font-size: 0.74rem;" onclick="addCvListItem('softSkills')">
          <i class="fa-solid fa-plus"></i> Tambah Soft Skill
        </button>
      </div>

      <div class="cv-repeater-card">
        <label style="font-size: 0.78rem; font-weight: 800; color: #047857;">
          <i class="fa-solid fa-screwdriver-wrench"></i> Hard Skill (${(cvData.hardSkills || []).length} Poin)
        </label>
        ${(cvData.hardSkills || []).map((item, idx) => `
          <div class="cv-point-row">
            <span class="cv-point-num">${idx + 1}.</span>
            <input type="text" class="cv-input-text" style="padding: 7px 10px; font-size: 0.82rem;" value="${esc(item)}" placeholder="Contoh: Mengoperasikan Forklift / Ms. Excel" oninput="updateCvListItem('hardSkills', ${idx}, this.value)">
            <button type="button" class="btn-remove-item" style="padding: 6px 8px;" onclick="removeCvListItem('hardSkills', ${idx})">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        `).join('')}
        <button type="button" class="btn-add-repeater emerald" style="padding: 7px 10px; font-size: 0.74rem;" onclick="addCvListItem('hardSkills')">
          <i class="fa-solid fa-plus"></i> Tambah Hard Skill
        </button>
      </div>

      <div class="cv-repeater-card">
        <label style="font-size: 0.78rem; font-weight: 800; color: #b45309;">
          <i class="fa-solid fa-certificate"></i> Sertifikat &amp; Pelatihan (${(cvData.certificates || []).length} Poin)
        </label>
        ${(cvData.certificates || []).map((item, idx) => `
          <div class="cv-point-row">
            <span class="cv-point-num">${idx + 1}.</span>
            <input type="text" class="cv-input-text" style="padding: 7px 10px; font-size: 0.82rem;" value="${esc(item)}" placeholder="Kosongkan jika tidak ada sertifikat..." oninput="updateCvListItem('certificates', ${idx}, this.value)">
            <button type="button" class="btn-remove-item" style="padding: 6px 8px;" onclick="removeCvListItem('certificates', ${idx})">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        `).join('')}
        <button type="button" class="btn-add-repeater amber" style="padding: 7px 10px; font-size: 0.74rem;" onclick="addCvListItem('certificates')">
          <i class="fa-solid fa-plus"></i> Tambah Sertifikat
        </button>
      </div>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer">
          <button type="button" class="btn-tab-step" onclick="switchCvTab('pengalaman')">
            <i class="fa-solid fa-arrow-left"></i> 4. Pengalaman Kerja
          </button>
          <button type="button" class="btn-tab-step primary" onclick="switchCvTab('template')">
            Lanjut: 6. Desain &amp; Tema <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderSectionTemplate(showNavFooter = true) {
  return `
    <div class="cv-tab-card">
      <div class="cv-tab-header">
        <div>
          <div class="cv-tab-title">
            <span class="cv-tab-icon-badge blue"><i class="fa-solid fa-palette"></i></span>
            6. Pilih Desain Layout &amp; Tema Warna
          </div>
          <div class="cv-tab-subtitle">Pilih salah satu dari 8 desain CV, lalu sesuaikan aksen warnanya secara instan.</div>
        </div>
        <span style="font-size: 0.76rem; color: #475569; font-weight: 700;">
          Aktif: <strong id="cv-active-tpl-num" style="color: #1d4ed8;">#${cvSelectedTemplate}</strong>
        </span>
      </div>

      <div class="cv-input-group">
        <label>A. Pilih Model Desain CV (8 Pilihan)</label>
        <div class="cv-template-grid">
          ${CV_TEMPLATES_META.map(tpl => `
            <button type="button" class="cv-template-pill-btn ${cvSelectedTemplate === tpl.id ? 'active' : ''}" data-tpl="${tpl.id}" onclick="setCvTemplate(${tpl.id})">
              <div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span class="tpl-num-badge" style="background: ${tpl.color};">#${tpl.id}</span>
                  <span style="font-weight: 800; font-size: 0.8rem; color: #0f172a;">${esc(tpl.badge)}</span>
                </div>
                <div style="font-size: 0.71rem; color: #64748b; margin-top: 4px;">${esc(tpl.subtitle)}</div>
              </div>
              ${cvSelectedTemplate === tpl.id ? '<i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.92rem; margin-top: 2px;"></i>' : ''}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="cv-input-group" style="padding-top: 6px; border-top: 1px solid #f1f5f9;">
        <label>B. Pilih Tema Warna Aksen CV</label>
        <div class="cv-theme-card-grid">
          ${CV_COLOR_THEMES.map(theme => `
            <button type="button"
              class="cv-theme-card-btn ${cvSelectedTheme === theme.id ? 'active' : ''}"
              data-cv-theme="${theme.id}"
              onclick="setCvTheme('${theme.id}')">
              <span class="cv-theme-dual-dot" style="background: ${theme.swatch};"></span>
              <div style="min-width: 0; flex: 1;">
                <div class="cv-theme-card-label">${esc(theme.label)}</div>
                <div class="cv-theme-card-sub">${esc(theme.sub)}</div>
              </div>
              ${cvSelectedTheme === theme.id ? '<i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.85rem;"></i>' : ''}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="cv-input-group" style="padding-top: 6px; border-top: 1px solid #f1f5f9;">
        <label>C. Ukuran Halaman PDF &amp; Kerapian Tulisan</label>
        <div class="cv-theme-card-grid">
          <button type="button"
            class="cv-theme-card-btn ${cvSizeMode === 'a4' ? 'active' : ''}"
            data-size-mode="a4"
            onclick="setCvSizeMode('a4')">
            <span class="cv-tab-icon-badge blue" style="width: 30px; height: 30px;"><i class="fa-solid fa-file"></i></span>
            <div style="min-width: 0; flex: 1;">
              <div class="cv-theme-card-label">A4 Penuh (210×297 mm)</div>
              <div class="cv-theme-card-sub">Teks auto-seimbang mengisi A4</div>
            </div>
            ${cvSizeMode === 'a4' ? '<i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.85rem;"></i>' : ''}
          </button>
          <button type="button"
            class="cv-theme-card-btn ${cvSizeMode === 'fit' ? 'active' : ''}"
            data-size-mode="fit"
            onclick="setCvSizeMode('fit')">
            <span class="cv-tab-icon-badge emerald" style="width: 30px; height: 30px;"><i class="fa-solid fa-up-down"></i></span>
            <div style="min-width: 0; flex: 1;">
              <div class="cv-theme-card-label">Pas Sesuai Tulisan</div>
              <div class="cv-theme-card-sub">Tinggi otomatis, 0 ruang kosong</div>
            </div>
            ${cvSizeMode === 'fit' ? '<i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.85rem;"></i>' : ''}
          </button>
        </div>
      </div>

      <button type="button" class="btn-mobile-preview-trigger" onclick="setMobileCvView('preview')">
        <i class="fa-solid fa-eye"></i> Lihat Pratinjau Desain di Lembar A4
      </button>

      ${showNavFooter ? `
        <div class="cv-tab-nav-footer">
          <button type="button" class="btn-tab-step" onclick="switchCvTab('skill')">
            <i class="fa-solid fa-arrow-left"></i> 5. Keahlian
          </button>
          <button type="button" class="btn-tab-step pdf" data-cv-pdf-btn="true" onclick="downloadCvAsPdf()">
            <i class="fa-solid fa-file-arrow-down"></i> Download PDF Sekarang
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderCvStudioForm() {
  const container = document.getElementById('cv-editor-form-root');
  if (!container) return;

  if (cvActiveMenuTab === 'pribadi') {
    container.innerHTML = renderSectionPribadi(true);
  } else if (cvActiveMenuTab === 'tentang') {
    container.innerHTML = renderSectionTentang(true);
  } else if (cvActiveMenuTab === 'pendidikan') {
    container.innerHTML = renderSectionPendidikan(true);
  } else if (cvActiveMenuTab === 'pengalaman') {
    container.innerHTML = renderSectionPengalaman(true);
  } else if (cvActiveMenuTab === 'skill') {
    container.innerHTML = renderSectionSkill(true);
  } else if (cvActiveMenuTab === 'template') {
    container.innerHTML = renderSectionTemplate(true);
  } else {
    container.innerHTML = `
      <div class="cv-info-banner">
        <span><i class="fa-solid fa-layer-group"></i> Menampilkan seluruh formulir berurutan dalam satu halaman.</span>
        <button type="button" onclick="switchCvTab('pribadi')" style="background: #1d4ed8; color: #fff; border: none; border-radius: 7px; padding: 5px 10px; font-size: 0.72rem; font-weight: 700; cursor: pointer; flex-shrink: 0;">
          Mode Per Langkah
        </button>
      </div>
      ${renderSectionPribadi(false)}
      ${renderSectionTentang(false)}
      ${renderSectionPendidikan(false)}
      ${renderSectionPengalaman(false)}
      ${renderSectionSkill(false)}
      ${renderSectionTemplate(false)}
    `;
  }
}

// -------------------------------------------------------------
// 1-CLICK AUTOMATIC DIRECT PDF DOWNLOAD ENGINE (html2canvas + jsPDF)
// -------------------------------------------------------------
function buildCvPdfFilename() {
  const cleanName = (cvData.fullName || 'Pelamar')
    .trim()
    .replace(/[^a-zA-Z0-9 _-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 40) || 'Pelamar';
  const cleanRole = (cvData.jobTitle || '')
    .split('|')[0]
    .trim()
    .replace(/[^a-zA-Z0-9 _-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 26);
  return `CV_${cleanName}${cleanRole ? '_' + cleanRole : ''}.pdf`;
}

function loadScriptOnce(src, checkGlobal) {
  return new Promise((resolve, reject) => {
    if (checkGlobal()) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Gagal memuat ${src}`)), { once: true });
      // Fallback polling if script already finished loading
      setTimeout(() => {
        if (checkGlobal()) resolve();
      }, 300);
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(s);
  });
}

async function ensurePdfExportLibraries() {
  await loadScriptOnce('./vendor/pdf-export/html2canvas.min.js', () => typeof window.html2canvas === 'function');
  await loadScriptOnce('./vendor/pdf-export/jspdf.umd.min.js', () => !!(window.jspdf && window.jspdf.jsPDF));
  if (typeof window.html2canvas !== 'function' || !(window.jspdf && window.jspdf.jsPDF)) {
    throw new Error('Library PDF belum siap.');
  }
}

function setCvPdfButtonsLoading(loading) {
  document.querySelectorAll('[data-cv-pdf-btn="true"]').forEach(btn => {
    if (loading) {
      if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Membuat PDF...</span>';
    } else {
      btn.disabled = false;
      if (btn.dataset.origHtml) {
        btn.innerHTML = btn.dataset.origHtml;
      }
    }
  });
}

async function waitForStageMedia(stageEl) {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise(r => setTimeout(r, 1200))
      ]);
    }
  } catch (_) {}

  const imgs = Array.from(stageEl.querySelectorAll('img'));
  await Promise.all(imgs.map(img => {
    if (img.complete && img.naturalWidth > 0) {
      return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
    }
    return new Promise(resolve => {
      const done = () => resolve();
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      setTimeout(done, 1500);
    });
  }));
}

// Convert any data:image/svg+xml <img> (e.g. default avatar) to crisp PNG dataURL so html2canvas NEVER drops it!
function rasterizeSvgDataUrlToPng(svgDataUrl, outW = 420, outH = 504) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = outW;
          c.height = outH;
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, outW, outH);
          ctx.drawImage(img, 0, 0, outW, outH);
          resolve(c.toDataURL('image/png'));
        } catch (_) {
          resolve(svgDataUrl);
        }
      };
      img.onerror = () => resolve(svgDataUrl);
      img.src = svgDataUrl;
    } catch (_) {
      resolve(svgDataUrl);
    }
  });
}

async function rasterizeSvgImagesInStage(stageEl) {
  const imgs = Array.from(stageEl.querySelectorAll('img'));
  await Promise.all(imgs.map(async (img) => {
    const src = img.getAttribute('src') || '';
    if (src.startsWith('data:image/svg+xml')) {
      const pngUrl = await rasterizeSvgDataUrlToPng(src, 420, 504);
      img.setAttribute('src', pngUrl);
    }
  }));
}

async function downloadCvAsPdf() {
  if (isCvExportingPdf) return;
  isCvExportingPdf = true;
  setCvPdfButtonsLoading(true);

  let offscreenHost = null;
  try {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    saveCvDataToStorage(true);

    await ensurePdfExportLibraries();

    // Create dedicated unscaled 1:1 capture host (794px wide = exact 210mm A4 width)
    offscreenHost = document.createElement('div');
    offscreenHost.id = 'cv-pdf-capture-host';
    offscreenHost.style.cssText = `
      position: fixed;
      left: -12000px;
      top: 0;
      width: ${A4_PX_W}px;
      height: ${A4_PX_H}px;
      background: #ffffff;
      overflow: hidden;
      z-index: -1;
      pointer-events: none;
      margin: 0;
      padding: 0;
    `;
    offscreenHost.innerHTML = renderActiveCvHtml();
    document.body.appendChild(offscreenHost);

    // Rasterize SVG avatar images to PNG first so they NEVER render as blank circles in PDF!
    await rasterizeSvgImagesInStage(offscreenHost);
    await waitForStageMedia(offscreenHost);

    // Apply the EXACT same smart layout as live preview ('a4' auto-balanced OR 'fit' exact text height)
    const layout = applyCvSmartLayout(offscreenHost, cvSizeMode);
    const captureW = layout.widthPx;
    const captureH = layout.heightPx;
    offscreenHost.style.width = `${captureW}px`;
    offscreenHost.style.height = `${captureH}px`;

    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    const canvas = await window.html2canvas(offscreenHost, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      width: captureW,
      height: captureH,
      windowWidth: captureW,
      windowHeight: captureH,
      scrollX: 0,
      scrollY: 0,
      logging: false
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    const { jsPDF } = window.jspdf;
    const targetHeightMm = cvSizeMode === 'fit'
      ? +((captureH * 210) / A4_PX_W).toFixed(1)
      : 297;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: cvSizeMode === 'fit' ? [210, targetHeightMm] : 'a4',
      compress: true
    });

    pdf.addImage(imgData, 'JPEG', 0, 0, 210, targetHeightMm, undefined, 'FAST');
    const filename = buildCvPdfFilename();
    pdf.save(filename);

    showCvNotification(`PDF (${cvSizeMode === 'fit' ? `210×${Math.round(targetHeightMm)}mm` : 'A4 210×297mm'}) berhasil diunduh: ${filename}`);
  } catch (err) {
    console.error('Gagal generate PDF otomatis:', err);
    showCvNotification('Gagal membuat file PDF otomatis, membuka mode cetak sebagai cadangan...', true);
    setTimeout(() => printCv(), 450);
  } finally {
    if (offscreenHost && offscreenHost.parentNode) {
      offscreenHost.parentNode.removeChild(offscreenHost);
    }
    isCvExportingPdf = false;
    setCvPdfButtonsLoading(false);
  }
}

function setCvSizeMode(mode) {
  cvSizeMode = mode === 'fit' ? 'fit' : 'a4';
  saveCvDataToStorage(true);
  updateCvPreview();
  if (cvAutoZoomMode) autoFitCvZoom(false);
  if (cvActiveMenuTab === 'template' || cvActiveMenuTab === 'semua') {
    renderCvStudioForm();
  }
  showCvNotification(
    cvSizeMode === 'fit'
      ? 'Ukuran CV diubah: Pas Sesuai Panjang Tulisan (tanpa ruang kosong di bawah).'
      : 'Ukuran CV diubah: A4 Standar 210×297 mm (tulisan otomatis membesar rapi mengisi halaman).'
  );
}

// -------------------------------------------------------------
// USER ACTIONS & HANDLERS
// -------------------------------------------------------------
function setCvTemplate(id) {
  cvSelectedTemplate = id;
  saveCvDataToStorage(true);
  updateCvPreview();
  if (cvActiveMenuTab === 'template' || cvActiveMenuTab === 'pribadi' || cvActiveMenuTab === 'semua') {
    renderCvStudioForm();
  }
}

function setCvTheme(themeId) {
  if (!CV_COLOR_THEMES.some(t => t.id === themeId)) return;
  cvSelectedTheme = themeId;
  saveCvDataToStorage(true);
  updateCvPreview();
  if (cvActiveMenuTab === 'template' || cvActiveMenuTab === 'semua') {
    renderCvStudioForm();
  }
}

function zoomCvIn() {
  setCvZoom(cvZoom + 0.08, true);
}

function zoomCvOut() {
  setCvZoom(cvZoom - 0.08, true);
}

function prepareCvForPrint() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  saveCvDataToStorage(true);
  const activeHtml = renderActiveCvHtml();
  const liveSheet = document.getElementById('cv-live-a4-sheet');
  if (liveSheet) {
    liveSheet.innerHTML = activeHtml;
    liveSheet.style.transform = 'none';
  }
  syncCvPrintPortal(activeHtml);
  document.body.classList.add('cv-printing-active');

  const printSheet = document.getElementById('cv-print-a4-sheet');
  if (printSheet && printSheet.firstElementChild) {
    const innerTpl = printSheet.firstElementChild;
    innerTpl.style.maxHeight = 'none';
    innerTpl.style.height = 'auto';
    const contentH = innerTpl.scrollHeight;
    innerTpl.style.height = '297mm';
    innerTpl.style.maxHeight = '297mm';
    if (contentH > 1124) {
      const fitScale = Math.max(0.82, +(1118 / contentH).toFixed(3));
      innerTpl.style.zoom = String(fitScale);
    }
  }
}

function restoreCvAfterPrint(originalTitle) {
  document.body.classList.remove('cv-printing-active');
  applyCvZoomToDom();
  if (originalTitle) {
    document.title = originalTitle;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', () => {
    const cvSection = document.getElementById('section-cv-builder');
    if (cvSection && cvSection.style.display !== 'none') {
      prepareCvForPrint();
    }
  });
  window.addEventListener('afterprint', () => {
    restoreCvAfterPrint();
  });
}

function printCv() {
  prepareCvForPrint();
  const originalTitle = document.title;
  document.title = buildCvPdfFilename().replace(/\.pdf$/i, '');

  setTimeout(() => {
    window.print();
    setTimeout(() => {
      restoreCvAfterPrint(originalTitle);
    }, 800);
  }, 80);
}

function resetCvToInitial() {
  if (confirm('Muat ulang data contoh template? Data diri yang saat ini Anda ketik akan digantikan dengan data contoh.')) {
    cvData = JSON.parse(JSON.stringify(INITIAL_CV_DATA));
    saveCvDataToStorage(true);
    renderCvStudioForm();
    updateCvPreview();
    showCvNotification('Data contoh berhasil dimuat ulang.');
  }
}

function clearCvToSinglePoint() {
  if (confirm('Mulai formulir kosong baru? Data sebelumnya akan dibersihkan.')) {
    cvData = JSON.parse(JSON.stringify(EMPTY_SINGLE_CV_DATA));
    saveCvDataToStorage(true);
    renderCvStudioForm();
    updateCvPreview();
    showCvNotification('Formulir kosong siap diisi.');
  }
}

function applyCvPreset(idx) {
  const p = CV_SUMMARY_PRESETS[idx];
  if (!p) return;
  cvData.aboutMe = p.text;
  if (!cvData.jobTitle || cvData.jobTitle === INITIAL_CV_DATA.jobTitle) {
    cvData.jobTitle = p.title;
  }
  saveCvDataToStorage(true);
  renderCvStudioForm();
  updateCvPreview();
  showCvNotification(`Preset "${p.label}" diterapkan.`);
}

function updateCvField(field, val) {
  cvData[field] = val;
  saveCvDataToStorage();
  updateCvPreview();
}

function handleCvPhotoUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    cvData.photo = reader.result;
    saveCvDataToStorage(true);
    const prevImg = document.getElementById('cv-editor-photo-preview');
    if (prevImg) prevImg.src = reader.result;
    updateCvPreview();
    showCvNotification('Pas foto berhasil diperbarui.');
  };
  reader.readAsDataURL(file);
}

function setCvPhotoBg(color) {
  cvData.photoBg = color;
  saveCvDataToStorage(true);
  renderCvStudioForm();
  updateCvPreview();
}

function setCvAvatar() {
  cvData.photo = DEFAULT_AVATAR_SVG;
  saveCvDataToStorage(true);
  const prevImg = document.getElementById('cv-editor-photo-preview');
  if (prevImg) prevImg.src = DEFAULT_AVATAR_SVG;
  updateCvPreview();
}

// Pendidikan Handlers
function addCvEducation() {
  cvData.educations = cvData.educations || [];
  cvData.educations.push({
    id: `edu-${Date.now()}`,
    school: '',
    major: '',
    period: '',
    extra: ''
  });
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function removeCvEducation(id) {
  if (cvData.educations.length <= 1) {
    cvData.educations = [{ id: `edu-${Date.now()}`, school: '', major: '', period: '', extra: '' }];
  } else {
    cvData.educations = cvData.educations.filter(e => e.id !== id);
  }
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function updateCvEducation(id, field, val) {
  const item = cvData.educations.find(e => e.id === id);
  if (item) item[field] = val;
  saveCvDataToStorage();
  updateCvPreview();
}

// Pengalaman Handlers
function addCvExperience() {
  cvData.experiences = cvData.experiences || [];
  cvData.experiences.push({
    id: `exp-${Date.now()}`,
    company: '',
    role: '',
    period: '',
    tasks: ['']
  });
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function removeCvExperience(id) {
  if (cvData.experiences.length <= 1) {
    cvData.experiences = [{ id: `exp-${Date.now()}`, company: '', role: '', period: '', tasks: [''] }];
  } else {
    cvData.experiences = cvData.experiences.filter(e => e.id !== id);
  }
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function updateCvExperience(id, field, val) {
  const item = cvData.experiences.find(e => e.id === id);
  if (item) item[field] = val;
  saveCvDataToStorage();
  updateCvPreview();
}

function addCvExperienceTask(expId) {
  const item = cvData.experiences.find(e => e.id === expId);
  if (item) {
    if (!Array.isArray(item.tasks)) item.tasks = cvToLines(item.tasks);
    item.tasks.push('');
  }
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function removeCvExperienceTask(expId, idx) {
  const item = cvData.experiences.find(e => e.id === expId);
  if (item) {
    if (!Array.isArray(item.tasks)) item.tasks = cvToLines(item.tasks);
    if (item.tasks.length <= 1) {
      item.tasks = [''];
    } else {
      item.tasks.splice(idx, 1);
    }
  }
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function updateCvExperienceTask(expId, idx, val) {
  const item = cvData.experiences.find(e => e.id === expId);
  if (item) {
    if (!Array.isArray(item.tasks)) item.tasks = cvToLines(item.tasks);
    item.tasks[idx] = val;
  }
  saveCvDataToStorage();
  updateCvPreview();
}

// List Handlers (softSkills, hardSkills, certificates)
function addCvListItem(field) {
  if (!Array.isArray(cvData[field])) cvData[field] = cvToLines(cvData[field]);
  cvData[field].push('');
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function removeCvListItem(field, idx) {
  if (!Array.isArray(cvData[field])) cvData[field] = cvToLines(cvData[field]);
  if (cvData[field].length <= 1) {
    cvData[field] = [''];
  } else {
    cvData[field].splice(idx, 1);
  }
  saveCvDataToStorage();
  renderCvStudioForm();
  updateCvPreview();
}

function updateCvListItem(field, idx, val) {
  if (!Array.isArray(cvData[field])) cvData[field] = cvToLines(cvData[field]);
  cvData[field][idx] = val;
  saveCvDataToStorage();
  updateCvPreview();
}

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
function initCvStudio() {
  loadCvDataFromStorage();
  renderQuickThemeSwatches();
  syncCvFullscreenUi();

  if (!isCvStudioInitialized) {
    isCvStudioInitialized = true;
    switchCvTab(cvActiveMenuTab || 'pribadi');
    if (window.innerWidth <= 960) {
      setMobileCvView('form');
    }
    updateCvPreview();

    // Auto-fit preview whenever viewport resizes
    const viewport = document.getElementById('cv-canvas-viewport');
    if (viewport && typeof ResizeObserver === 'function') {
      cvViewportResizeObserver = new ResizeObserver(() => {
        if (cvAutoZoomMode) {
          autoFitCvZoom(false);
        }
      });
      cvViewportResizeObserver.observe(viewport);
    }

    window.addEventListener('resize', () => {
      const sec = document.getElementById('section-cv-builder');
      if (sec && sec.style.display !== 'none' && cvAutoZoomMode) {
        autoFitCvZoom(false);
      }
    });
  } else {
    updateCvPreview();
  }

  requestAnimationFrame(() => autoFitCvZoom(true));
  setTimeout(() => autoFitCvZoom(true), 140);
}

// Expose globals for HTML onclick bindings
window.initCvStudio = initCvStudio;
window.setMobileCvView = setMobileCvView;
window.autoFitMobileZoom = autoFitMobileZoom;
window.autoFitCvZoom = autoFitCvZoom;
window.toggleCvFullscreen = toggleCvFullscreen;
window.syncCvFullscreenUi = syncCvFullscreenUi;
window.switchCvTab = switchCvTab;
window.setCvTemplate = setCvTemplate;
window.setCvTheme = setCvTheme;
window.setCvSizeMode = setCvSizeMode;
window.setCvZoom = setCvZoom;
window.zoomCvIn = zoomCvIn;
window.zoomCvOut = zoomCvOut;
window.downloadCvAsPdf = downloadCvAsPdf;
window.printCv = printCv;
window.resetCvToInitial = resetCvToInitial;
window.clearCvToSinglePoint = clearCvToSinglePoint;
window.applyCvPreset = applyCvPreset;
window.autoFitToOnePage = autoFitToOnePage;
window.updateCvField = updateCvField;
window.handleCvPhotoUpload = handleCvPhotoUpload;
window.setCvPhotoBg = setCvPhotoBg;
window.setCvAvatar = setCvAvatar;
window.addCvEducation = addCvEducation;
window.removeCvEducation = removeCvEducation;
window.updateCvEducation = updateCvEducation;
window.addCvExperience = addCvExperience;
window.removeCvExperience = removeCvExperience;
window.updateCvExperience = updateCvExperience;
window.addCvExperienceTask = addCvExperienceTask;
window.removeCvExperienceTask = removeCvExperienceTask;
window.updateCvExperienceTask = updateCvExperienceTask;
window.addCvListItem = addCvListItem;
window.removeCvListItem = removeCvListItem;
window.updateCvListItem = updateCvListItem;
