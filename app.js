// DigitalNetCare@copyright
// ===== BLOK: DNC_CONFIG =====
const IS_PREVIEW = false; // Ubah menjadi false SAAT DEPLOY PRODUKSI agar terhubung murni ke Supabase tanpa data dummy

// PASTE KREDENSIAL SUPABASE ANDA DI SINI (HANYA URL & ANON PUBLIC KEY, JANGAN PERNAH SERVICE_ROLE KEY)
const SUPABASE_URL = "https://mijfmiyiesbcuaccgsgt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5x3rIZJ9wTL1aLTPMYyEnQ_oWEv02CF";
// ===== AKHIR BLOK: DNC_CONFIG =====

// ===== BLOK: DNC_PWA =====
(function inisialisasiPWA() {
  try {
    const manifestObj = {
      name: "Sistem Tryout CAT CPNS",
      short_name: "CAT CPNS",
      description: "Platform Simulasi SKD CPNS DigitalNetCare",
      start_url: location.href,
      scope: "./",
      display: "standalone",
      background_color: "#F8FAFC",
      theme_color: "#4F46E5",
      icons: [
        {
          src: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="36" fill="#4F46E5"/><text x="96" y="114" font-family="sans-serif" font-weight="700" font-size="64" fill="#FFFFFF" text-anchor="middle">CAT</text></svg>'),
          sizes: "192x192",
          type: "image/svg+xml"
        }
      ]
    };
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "data:application/manifest+json;charset=utf-8," + encodeURIComponent(JSON.stringify(manifestObj));
    document.head.appendChild(link);

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const swKode = `
        const CACHE_DNC = 'dnc-cat-cpns-v4';
        self.addEventListener('install', e => { self.skipWaiting(); });
        self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
        self.addEventListener('fetch', e => {
          if (e.request.method !== 'GET') return;
          e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
        });
      `;
      const blob = new Blob([swKode], { type: "application/javascript" });
      const swUrl = URL.createObjectURL(blob);
      navigator.serviceWorker.register(swUrl).catch(() => {});
    }
  } catch (_) {}
})();
// ===== AKHIR BLOK: DNC_PWA =====

// ===== BLOK: DNC_CORE =====
const esc = v => String(v === null || v === undefined ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const teks = v => String(v === null || v === undefined ? '' : v).toLowerCase();

async function hashTeks(nilai) {
  const buf = new TextEncoder().encode(String(nilai || ''));
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function denganLoading(btn, teksProses, kerja) {
  if (!btn) return await kerja();
  const asli = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = teksProses;
  try { return await kerja(); }
  catch (e) { tampilkanToast(e.message || 'Terjadi kesalahan.', 'error'); return null; }
  finally { btn.disabled = false; btn.innerHTML = asli; }
}

function togglePassword(idInput, btn) {
  const inp = document.getElementById(idInput);
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  const iconUse = btn.querySelector('use');
  if (iconUse) iconUse.setAttribute('href', isPass ? '#icon-eye-off' : '#icon-eye');
}

function tampilkanToast(pesan, tipe = 'info') {
  const wadah = document.getElementById('dnc-toast-wadah');
  if (!wadah) return;
  const el = document.createElement('div');
  el.className = `dnc-toast ${tipe}`;
  el.textContent = pesan;
  wadah.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3600);
}

function buatUUID() {
  if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function formatTanggal(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatTanggalWaktu(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${formatTanggal(iso)} ${hh}:${mi}`;
}

function keInputDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDurasi(detik) {
  const s = Math.max(0, Number(detik) || 0);
  const jam = Math.floor(s / 3600);
  const mnt = Math.floor((s % 3600) / 60);
  const dtk = s % 60;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(jam)}:${pad(mnt)}:${pad(dtk)}`;
}

function formatRupiah(nilai) {
  const angka = Math.max(0, Math.round(Number(nilai) || 0));
  return 'Rp ' + angka.toLocaleString('id-ID');
}

function buatKodeRefDaftar() {
  const alfabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let kode = 'CAT-';
  for (let i = 0; i < 6; i++) {
    kode += alfabet[Math.floor(Math.random() * alfabet.length)];
  }
  return kode;
}

function qrisAktif() {
  return Boolean((stateMemori.pengaturan.qris_gambar_data || '').trim());
}

function kelasBadgeBayar(status) {
  if (status === 'Lunas' || status === 'Gratis') return 'dnc-badge-sukses';
  if (status === 'Menunggu Konfirmasi') return 'dnc-badge-primer';
  return 'dnc-badge-peringatan';
}

function normalisasiNomorWa(nomorRaw) {
  let digits = String(nomorRaw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  else if (digits.startsWith('8')) digits = '62' + digits;
  return digits;
}

function formatTampilNomorWa(nomorRaw) {
  const norm = normalisasiNomorWa(nomorRaw);
  if (!norm) return '-';
  return '+' + norm.replace(/^62/, '62 ').replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
}

function buatUrlWhatsapp(nomorRaw, pesan = '') {
  const norm = normalisasiNomorWa(nomorRaw);
  if (!norm) return '';
  const base = `https://wa.me/${norm}`;
  const teksPesan = String(pesan || '').trim();
  return teksPesan ? `${base}?text=${encodeURIComponent(teksPesan)}` : base;
}

function cariPresetProvinsi(kodeProv) {
  const k = String(kodeProv || '').trim().slice(0, 2);
  if (!k) return null;
  return PRESET_WILAYAH_BMKG.find(x => x.p === k) || null;
}

function simpanProvinsiTerakhirLokal(kodeProv, namaProv = '') {
  const k = String(kodeProv || '').trim().slice(0, 2);
  if (!k) return;
  try {
    localStorage.setItem('dnc_provinsi_login_terakhir', JSON.stringify({
      kode_provinsi: k,
      asal_provinsi: namaProv || cariPresetProvinsi(k)?.pn || ''
    }));
  } catch (_) {}
}

function bacaProvinsiTerakhirLokal() {
  try {
    const raw = localStorage.getItem('dnc_provinsi_login_terakhir');
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function isiDropdownProvinsiDaftar(nilaiTerpilih = '') {
  const sel = document.getElementById('daftar-provinsi');
  if (!sel) return;
  const daftar = [...PRESET_WILAYAH_BMKG].sort((a, b) => a.pn.localeCompare(b.pn, 'id'));
  sel.innerHTML = `<option value="">Pilih provinsi domisili...</option>` +
    daftar.map(p => `<option value="${esc(p.p)}">${esc(p.pn)}</option>`).join('');
  if (nilaiTerpilih && daftar.some(p => p.p === nilaiTerpilih)) {
    sel.value = nilaiTerpilih;
  }
}

function isiDropdownProvinsiCuacaLogin(nilaiTerpilih = '') {
  const sel = document.getElementById('dnc-cuaca-pilih-prov');
  if (!sel) return;
  const daftar = [...PRESET_WILAYAH_BMKG].sort((a, b) => a.pn.localeCompare(b.pn, 'id'));
  if (sel.options.length <= 1) {
    sel.innerHTML = `<option value="">Deteksi otomatis lokasi...</option>` +
      daftar.map(p => `<option value="${esc(p.p)}">${esc(p.pn)}</option>`).join('');
  }
  const kode = String(nilaiTerpilih || '').trim().slice(0, 2);
  if (kode && daftar.some(p => p.p === kode)) {
    sel.value = kode;
  }
}

function kompresGambarKeDataUrl(file, maxDim = 640, kualitas = 0.85) {
  return new Promise((resolve, reject) => {
    const tipeValid = ['image/png', 'image/jpeg', 'image/webp'];
    if (!file || !tipeValid.includes(file.type)) {
      reject(new Error('Format gambar harus PNG, JPG, atau WebP.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Ukuran file maksimal 5 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar rusak atau tidak valid.'));
      img.onload = () => {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const rasio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * rasio));
          h = Math.max(1, Math.round(h * rasio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', kualitas));
      };
      img.src = String(ev.target.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function sanitasiUrlGambarSoal(urlRaw) {
  const s = String(urlRaw || '').trim();
  if (!s) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return s;
  return sanitasiUrlEksternal(s);
}

function hitungMediaSoal(soal) {
  const utama = sanitasiUrlGambarSoal(soal?.url_gambar || soal?.gambar_url || '');
  const opsi = {};
  const daftar = [];
  if (utama) daftar.push({ label: 'Soal', url: utama });
  for (const h of ['a', 'b', 'c', 'd', 'e']) {
    const u = sanitasiUrlGambarSoal(soal?.[`opsi_${h}_gambar`] || '');
    const hBesar = h.toUpperCase();
    opsi[hBesar] = u;
    if (u) daftar.push({ label: `Opsi ${hBesar}`, url: u });
  }
  return { total: daftar.length, utama, opsi, daftar };
}

function deteksiIndikasiButuhGambar(soal) {
  if (!soal) return false;
  const gabungan = [
    soal.topik_materi,
    soal.topik,
    soal.pertanyaan,
    soal.opsi_a,
    soal.opsi_b,
    soal.opsi_c,
    soal.opsi_d,
    soal.opsi_e
  ].map(v => String(v || '')).join(' ').toLowerCase();
  if (!gabungan.trim()) return false;
  return /(perhatikan gambar|gambar berikut|gambar di bawah|gambar di atas|diagram berikut|grafik berikut|bangun berikut|pola gambar|jaring-jaring|rotasi gambar|pencerminan gambar|figural|\[gambar|lihat gambar|ilustrasi berikut)/i.test(gabungan);
}

function apakahSoalButuhGambar(soal) {
  if (!soal) return false;
  if (soal.butuh_gambar === true) return true;
  const media = hitungMediaSoal(soal);
  if (media.total > 0) return false;
  return deteksiIndikasiButuhGambar(soal);
}

function kompresGambarKeWebp(file, maxDim = 1280, kualitas = 0.82) {
  return new Promise((resolve, reject) => {
    const mime = String(file?.type || '').toLowerCase();
    if (!file || !mime.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (PNG, JPG, WebP, atau hasil Snipping Tool).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Ukuran gambar maksimal 10 MB sebelum kompresi.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => reject(new Error('Gambar rusak atau format tidak didukung browser.'));
      img.onload = () => {
        let w = img.naturalWidth || img.width || 1;
        let h = img.naturalHeight || img.height || 1;
        if (w > maxDim || h > maxDim) {
          const rasio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * rasio));
          h = Math.max(1, Math.round(h * rasio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const selesaikan = (blob, targetMime) => {
          if (!blob) {
            reject(new Error('Gagal mengompresi gambar di browser.'));
            return;
          }
          const finalMime = blob.type || targetMime || 'image/webp';
          const ext = finalMime.includes('webp') ? 'webp' : 'jpg';
          const fr = new FileReader();
          fr.onerror = () => resolve({ blob, mime: finalMime, ext, width: w, height: h, size: blob.size, dataUrl: '' });
          fr.onload = () => resolve({
            blob,
            mime: finalMime,
            ext,
            width: w,
            height: h,
            size: blob.size,
            dataUrl: String(fr.result || '')
          });
          fr.readAsDataURL(blob);
        };

        canvas.toBlob(blobWebp => {
          if (blobWebp && blobWebp.type === 'image/webp') {
            selesaikan(blobWebp, 'image/webp');
          } else {
            canvas.toBlob(blobJpg => selesaikan(blobJpg, 'image/jpeg'), 'image/jpeg', Math.min(0.88, kualitas + 0.04));
          }
        }, 'image/webp', kualitas);
      };
      img.src = String(ev.target.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function ambilKonfigR2() {
  const s = stateMemori.pengaturan || {};
  const workerUrl = sanitasiUrlEksternal(s.r2_worker_url || '').replace(/\/+$/, '');
  return { workerUrl, siap: Boolean(workerUrl) };
}

async function ambilTokenAdminSupabase() {
  const sb = await inisialisasiSupabase();
  if (!sb?.auth) {
    throw new Error('Koneksi autentikasi Supabase belum siap. Muat ulang halaman lalu coba lagi.');
  }
  const { data } = await sb.auth.getSession();
  let session = data?.session || null;
  const hampirHabis = Boolean(session?.expires_at && (session.expires_at * 1000) < (Date.now() + 60000));
  if (session && hampirHabis) {
    try {
      const { data: refreshed } = await sb.auth.refreshSession();
      if (refreshed?.session) session = refreshed.session;
    } catch (_) {}
  }
  const token = String(session?.access_token || '').trim();
  if (!token) {
    throw new Error('Sesi login Admin Supabase tidak aktif atau sudah kedaluwarsa. Silakan keluar lalu login ulang sebagai Admin.');
  }
  return token;
}

async function uploadGambarKeR2(file, folder = 'soal') {
  const hasil = await kompresGambarKeWebp(file, 1280, 0.82);
  if (IS_PREVIEW) {
    return {
      url: hasil.dataUrl,
      key: '',
      mode: 'preview',
      size: hasil.size,
      width: hasil.width,
      height: hasil.height
    };
  }
  const { workerUrl, siap } = ambilKonfigR2();
  if (!siap) {
    throw new Error('URL Cloudflare Worker R2 belum diisi. Atur terlebih dahulu di menu Pengguna & Sistem -> Pengaturan Sistem.');
  }
  const tokenAdmin = await ambilTokenAdminSupabase();
  const fd = new FormData();
  const folderBersih = String(folder || 'soal').replace(/[^a-z0-9/_-]/gi, '').slice(0, 48) || 'soal';
  fd.append('file', hasil.blob, `soal-${Date.now()}.${hasil.ext}`);
  fd.append('folder', folderBersih);

  let resp;
  try {
    resp = await fetch(`${workerUrl}/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenAdmin}` },
      body: fd
    });
  } catch (errNet) {
    throw new Error('Gagal terhubung ke Cloudflare Worker R2. Periksa URL Worker dan pengaturan CORS.');
  }
  let data = null;
  try {
    data = await resp.json();
  } catch (_) {
    data = null;
  }
  if (!resp.ok || !data?.url) {
    if (resp.status === 401) {
      throw new Error(data?.error || 'Sesi login Admin tidak valid atau kedaluwarsa. Silakan login ulang sebagai Admin.');
    }
    throw new Error(data?.error || `Upload gambar ke R2 gagal (HTTP ${resp.status}).`);
  }
  const urlBersih = sanitasiUrlGambarSoal(data.url);
  if (!urlBersih) {
    throw new Error('Worker R2 mengembalikan URL gambar yang tidak valid.');
  }
  return {
    url: urlBersih,
    key: String(data.key || ''),
    mode: 'r2',
    size: hasil.size,
    width: hasil.width,
    height: hasil.height
  };
}

async function hapusGambarDariR2(urlGambar) {
  const urlBersih = sanitasiUrlGambarSoal(urlGambar);
  if (!urlBersih || urlBersih.startsWith('data:') || IS_PREVIEW) {
    return { ok: true, skipped: true };
  }
  const { workerUrl, siap } = ambilKonfigR2();
  if (!siap) return { ok: false, skipped: true };
  try {
    const tokenAdmin = await ambilTokenAdminSupabase();
    const resp = await fetch(`${workerUrl}/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenAdmin}`
      },
      body: JSON.stringify({ url: urlBersih })
    });
    return { ok: resp.ok };
  } catch (_) {
    return { ok: false };
  }
}

function renderMediaSoalHtml(urlRaw, caption = 'Gambar Soal', kelasTambahan = '') {
  const url = sanitasiUrlGambarSoal(urlRaw);
  if (!url) return '';
  const cap = String(caption || 'Gambar Soal');
  const cls = kelasTambahan ? ` ${kelasTambahan}` : '';
  return `
    <div class="dnc-soal-media${cls}">
      <img src="${esc(url)}" alt="${esc(cap)}" class="dnc-soal-media-img" loading="lazy" data-dnc-zoom-src="${esc(url)}" data-dnc-zoom-caption="${esc(cap)}">
      <div class="dnc-soal-media-petunjuk">
        <svg class="dnc-ikon dnc-ikon-sm" aria-hidden="true"><use href="#icon-zoom-in"></use></svg>
        <span>Klik gambar untuk memperbesar</span>
      </div>
    </div>
  `;
}

function renderMediaOpsiHtml(urlRaw, huruf = 'A') {
  const url = sanitasiUrlGambarSoal(urlRaw);
  if (!url) return '';
  const cap = `Gambar Opsi ${String(huruf || '').toUpperCase()}`;
  return `
    <div class="dnc-opsi-media">
      <img src="${esc(url)}" alt="${esc(cap)}" class="dnc-opsi-media-img" loading="lazy" data-dnc-zoom-src="${esc(url)}" data-dnc-zoom-caption="${esc(cap)}">
    </div>
  `;
}

function terjemahkanErrorPg(error) {
  if (!error) return 'Terjadi kesalahan pada server.';
  const kode = String(error.code || '');
  const msg = String(error.message || '');
  if (kode === '23505' || msg.includes('duplicate key')) {
    return 'Data unik (kode, email, atau nomor) sudah terdaftar. Gunakan nilai lain.';
  }
  if (kode === '23503' || msg.includes('foreign key')) {
    return 'Data masih terikat dengan transaksi/relasi lain sehingga tidak dapat dihapus permanen.';
  }
  if (kode === '42501' || msg.toLowerCase().includes('row-level security')) {
    return 'Akses ditolak oleh kebijakan keamanan database (RLS).';
  }
  if (msg.toLowerCase().includes('invalid login credentials')) {
    return 'Email atau kata sandi tidak sesuai.';
  }
  return msg || 'Gagal memproses permintaan ke database.';
}

let janjiChartJs = null;
function muatChartJs() {
  if (window.Chart) return Promise.resolve(window.Chart);
  if (janjiChartJs) return janjiChartJs;
  janjiChartJs = new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js';
    sc.onload = () => resolve(window.Chart);
    sc.onerror = () => reject(new Error('Gagal memuat pustaka grafik.'));
    document.head.appendChild(sc);
  });
  return janjiChartJs;
}

let janjiSheetJs = null;
function muatSheetJs() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (janjiSheetJs) return janjiSheetJs;
  const sumberCdn = [
    'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
    'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js'
  ];
  janjiSheetJs = new Promise((resolve, reject) => {
    let idx = 0;
    const cobaMuat = () => {
      if (window.XLSX) return resolve(window.XLSX);
      if (idx >= sumberCdn.length) {
        janjiSheetJs = null;
        return reject(new Error('Gagal memuat pustaka Excel (SheetJS). Pastikan koneksi internet stabil atau gunakan format CSV.'));
      }
      const sc = document.createElement('script');
      sc.src = sumberCdn[idx++];
      sc.onload = () => (window.XLSX ? resolve(window.XLSX) : cobaMuat());
      sc.onerror = () => { sc.remove(); cobaMuat(); };
      document.head.appendChild(sc);
    };
    cobaMuat();
  });
  return janjiSheetJs;
}

function hitungLevelXp(xp) {
  const nilai = Math.max(0, Number(xp) || 0);
  const daftar = [
    { level: 1, gelar: 'Calon Pelamar', min: 0, maks: 250 },
    { level: 2, gelar: 'Pejuang SKD', min: 250, maks: 600 },
    { level: 3, gelar: 'Kandidat Tangguh', min: 600, maks: 1200 },
    { level: 4, gelar: 'Master Passing Grade', min: 1200, maks: 2000 },
    { level: 5, gelar: 'Siap NIP', min: 2000, maks: 3500 }
  ];
  let aktif = daftar[0];
  for (const item of daftar) {
    if (nilai >= item.min) aktif = item;
  }
  const rentang = Math.max(1, aktif.maks - aktif.min);
  const persen = Math.min(100, Math.round(((nilai - aktif.min) / rentang) * 100));
  return { ...aktif, xp: nilai, persen };
}

function hitungStatusPG(skorTwk, skorTiu, skorTkp, paket, jenisFormasi, pengaturan) {
  const total = skorTwk + skorTiu + skorTkp;
  if (jenisFormasi === 'Cumlaude' || jenisFormasi === 'Diaspora') {
    const minTiu = Number(pengaturan.pg_cumlaude_tiu || 85);
    const minTotal = Number(pengaturan.pg_cumlaude_total || 311);
    return (skorTiu >= minTiu && total >= minTotal) ? 'Lulus PG' : 'Tidak Lulus PG';
  }
  if (jenisFormasi === 'Disabilitas' || jenisFormasi === 'Putra-Putri Papua') {
    return (skorTiu >= 60 && total >= 286) ? 'Lulus PG' : 'Tidak Lulus PG';
  }
  const bTwk = Number(paket?.batas_twk ?? pengaturan.pg_twk_umum ?? 65);
  const bTiu = Number(paket?.batas_tiu ?? pengaturan.pg_tiu_umum ?? 80);
  const bTkp = Number(paket?.batas_tkp ?? pengaturan.pg_tkp_umum ?? 166);
  return (skorTwk >= bTwk && skorTiu >= bTiu && skorTkp >= bTkp) ? 'Lulus PG' : 'Tidak Lulus PG';
}

function urutkanPeringkatSKD(daftar) {
  return [...daftar].sort((a, b) => {
    const pgA = a.status_passing_grade === 'Lulus PG' ? 1 : 0;
    const pgB = b.status_passing_grade === 'Lulus PG' ? 1 : 0;
    if (pgB !== pgA) return pgB - pgA;
    if ((b.total_skor || 0) !== (a.total_skor || 0)) return (b.total_skor || 0) - (a.total_skor || 0);
    if ((b.skor_tkp || 0) !== (a.skor_tkp || 0)) return (b.skor_tkp || 0) - (a.skor_tkp || 0);
    if ((b.skor_tiu || 0) !== (a.skor_tiu || 0)) return (b.skor_tiu || 0) - (a.skor_tiu || 0);
    if ((b.skor_twk || 0) !== (a.skor_twk || 0)) return (b.skor_twk || 0) - (a.skor_twk || 0);
    return (a.durasi_pengerjaan_detik || 999999) - (b.durasi_pengerjaan_detik || 999999);
  });
}

function kelasBadgePG(status) {
  if (status === 'Lulus PG') return 'dnc-badge-sukses';
  if (status === 'Tidak Lulus PG') return 'dnc-badge-bahaya';
  return 'dnc-badge-netral';
}

function kelasBadgeSesi(status) {
  if (status === 'Selesai') return 'dnc-badge-sukses';
  if (status === 'Berlangsung') return 'dnc-badge-primer';
  if (status === 'Waktu Habis') return 'dnc-badge-peringatan';
  return 'dnc-badge-netral';
}

function kelasBadgePaket(status) {
  if (status === 'Aktif') return 'dnc-badge-sukses';
  if (status === 'Draf') return 'dnc-badge-peringatan';
  return 'dnc-badge-netral';
}

function dapatkanTierPengguna(user) {
  if (!user) return 'Gratis';
  if (user.role === 'admin' || user.role === 'panitia') return 'Premium';
  if (user.tier_akses === 'Premium' || user.status_pembayaran === 'Lunas') return 'Premium';
  return 'Gratis';
}

function isPesertaPremium(user = stateMemori.userAktif) {
  return dapatkanTierPengguna(user) === 'Premium';
}

function kelasBadgeTier(tier) {
  return tier === 'Premium' ? 'dnc-tier-premium' : 'dnc-tier-gratis';
}

function dapatkanAksesPaket(paket) {
  return paket && paket.tingkat_akses === 'Premium' ? 'Premium' : 'Gratis';
}

function maksPercobaanEfektif(paket, user = stateMemori.userAktif) {
  const dasar = Math.max(1, Number(paket?.maksimal_percobaan || 1));
  if (!user || user.role !== 'peserta' || isPesertaPremium(user)) return dasar;
  return Math.min(dasar, 3);
}

function sanitasiUrlEksternal(urlRaw) {
  const u = String(urlRaw || '').trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return '';
}

function dapatkanInfoHargaUpgrade(override = null) {
  const s = override || stateMemori.pengaturan || {};
  const nominal = Math.max(0, Math.round(Number(s.qris_nominal || 0)));
  const hargaAsli = Math.max(0, Math.round(Number(s.qris_harga_asli || 0)));
  const labelPromo = String(s.qris_label_promo || '').trim();
  const adaPromo = nominal > 0 && hargaAsli > nominal;
  const persenHemat = adaPromo ? Math.max(1, Math.round(((hargaAsli - nominal) / hargaAsli) * 100)) : 0;
  return { nominal, hargaAsli, adaPromo, persenHemat, labelPromo };
}

function renderHtmlHargaUpgrade(opsi = {}) {
  const info = dapatkanInfoHargaUpgrade(opsi.sumber || null);
  const akhiran = opsi.akhiran !== undefined ? String(opsi.akhiran) : '';
  const teksKosong = opsi.teksKosong || 'Upgrade via QRIS';
  if (info.nominal <= 0) {
    return `<span class="dnc-harga-promo-utama">${esc(teksKosong)}</span>`;
  }
  const teksUtama = `${formatRupiah(info.nominal)}${akhiran ? ` ${akhiran}` : ''}`;
  if (!info.adaPromo) {
    return `<span class="dnc-harga-promo-utama">${esc(teksUtama)}</span>`;
  }
  return `
    <span class="dnc-harga-promo-wrap">
      <span class="dnc-harga-promo-baris">
        <span class="dnc-harga-asli-coret">${esc(formatRupiah(info.hargaAsli))}</span>
        ${info.labelPromo ? `<span class="dnc-badge-promo">${esc(info.labelPromo)}</span>` : ''}
        <span class="dnc-badge-hemat">Hemat ${info.persenHemat}%</span>
      </span>
      <span class="dnc-harga-promo-utama">${esc(teksUtama)}</span>
    </span>
  `;
}

function perbaruiHargaPremiumLogin() {
  const el = document.getElementById('login-harga-premium');
  if (!el) return;
  el.innerHTML = renderHtmlHargaUpgrade({
    akhiran: '(Sekali Bayar)',
    teksKosong: 'Upgrade via QRIS'
  });
}

function normalisasiKodeReferal(rawKode) {
  return String(rawKode || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 24);
}

function buatKodeReferalPeserta(nama = '', seed = '') {
  const prefix = String(nama || 'CAT')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3)
    .padEnd(3, 'X');
  const alfabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let acak = '';
  const basis = String(seed || buatUUID()).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  for (let i = 0; i < 5; i++) {
    const idx = basis.length > i
      ? (basis.charCodeAt(i) + Math.floor(Math.random() * 13)) % alfabet.length
      : Math.floor(Math.random() * alfabet.length);
    acak += alfabet[idx];
  }
  return normalisasiKodeReferal(`${prefix}${acak}`);
}

function buatTautanReferal(kode) {
  const bersih = normalisasiKodeReferal(kode);
  try {
    const u = new URL(location.href);
    u.search = '';
    u.hash = '';
    if (bersih) u.searchParams.set('ref', bersih);
    return u.toString();
  } catch (_) {
    return bersih ? `${location.origin}${location.pathname}?ref=${encodeURIComponent(bersih)}` : location.href;
  }
}

function dapatkanPengaturanReferal() {
  const s = stateMemori.pengaturan || {};
  const aktif = String(s.ref_aktif ?? 'true') !== 'false';
  const komisiNominal = Math.max(0, Math.round(Number(s.ref_komisi_nominal ?? 5000)));
  const minKlaim = Math.max(0, Math.round(Number(s.ref_min_klaim ?? 20000)));
  let tglMulai = Math.min(28, Math.max(1, Math.round(Number(s.ref_klaim_tgl_mulai ?? 1))));
  let tglSelesai = Math.min(28, Math.max(1, Math.round(Number(s.ref_klaim_tgl_selesai ?? 5))));
  if (tglSelesai < tglMulai) tglSelesai = tglMulai;
  const syaratTier = s.ref_syarat_tier === 'Premium' ? 'Premium' : 'Semua';
  const catatan = String(s.ref_catatan || '').trim() || 'Komisi otomatis tercatat saat teman yang Anda undang diaktifkan menjadi Premium. Klaim dibuka setiap awal bulan ke rekening bank atau e-wallet Anda.';
  return { aktif, komisiNominal, minKlaim, tglMulai, tglSelesai, syaratTier, catatan };
}

function cekJendelaKlaimReferal(referensiDate = new Date()) {
  const cfg = dapatkanPengaturanReferal();
  const wibMs = referensiDate.getTime() + (7 * 3600 * 1000);
  const wib = new Date(wibMs);
  const tahun = wib.getUTCFullYear();
  const bulan = wib.getUTCMonth() + 1;
  const tanggal = wib.getUTCDate();
  const namaBulanArr = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const namaBulan = `${namaBulanArr[bulan - 1] || ''} ${tahun}`;
  const periodeBulan = `${tahun}-${String(bulan).padStart(2, '0')}`;
  const dibuka = tanggal >= cfg.tglMulai && tanggal <= cfg.tglSelesai;
  const bulanBerikutIdx = bulan % 12;
  const tahunBerikut = bulan === 12 ? tahun + 1 : tahun;
  const namaBulanBerikut = `${namaBulanArr[bulanBerikutIdx]} ${tahunBerikut}`;
  const pesanJendela = dibuka
    ? `Jendela klaim periode ${namaBulan} sedang DIBUKA (tanggal ${cfg.tglMulai}–${cfg.tglSelesai} WIB).`
    : (tanggal < cfg.tglMulai
      ? `Jendela klaim periode ${namaBulan} dibuka tanggal ${cfg.tglMulai}–${cfg.tglSelesai} ${namaBulan}.`
      : `Jendela klaim awal bulan periode ini sudah tutup. Klaim berikutnya dibuka tanggal ${cfg.tglMulai}–${cfg.tglSelesai} ${namaBulanBerikut}.`);
  return {
    dibuka,
    tanggalHariIni: tanggal,
    periodeBulan,
    namaBulan,
    tglMulai: cfg.tglMulai,
    tglSelesai: cfg.tglSelesai,
    pesanJendela
  };
}

async function salinTeksKeClipboard(teksNilai, pesanSukses = 'Berhasil disalin ke clipboard.') {
  const nilai = String(teksNilai || '');
  if (!nilai) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(nilai);
    } else {
      const ta = document.createElement('textarea');
      ta.value = nilai;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    tampilkanToast(pesanSukses, 'sukses');
    return true;
  } catch (_) {
    tampilkanToast('Gagal menyalin otomatis. Silakan salin teks secara manual.', 'peringatan');
    return false;
  }
}

function deteksiKodeReferalDariUrl() {
  let kode = '';
  try {
    const params = new URLSearchParams(location.search);
    const dariUrl = normalisasiKodeReferal(params.get('ref') || params.get('referal') || '');
    if (dariUrl) {
      kode = dariUrl;
      sessionStorage.setItem('dnc_ref_kode_url', dariUrl);
    } else {
      kode = normalisasiKodeReferal(sessionStorage.getItem('dnc_ref_kode_url') || '');
    }
  } catch (_) {}
  stateMemori.refKodeUrl = kode;
  return kode;
}

function sinkronkanInputReferalDaftar() {
  const inp = document.getElementById('daftar-kode-referal');
  const note = document.getElementById('daftar-referal-note');
  if (!inp) return;
  const kodeUrl = stateMemori.refKodeUrl || deteksiKodeReferalDariUrl();
  if (kodeUrl && !inp.value.trim()) {
    inp.value = kodeUrl;
  }
  const aktifKode = normalisasiKodeReferal(inp.value);
  if (note) {
    if (aktifKode) {
      note.classList.remove('dnc-disembunyikan');
      note.textContent = `Kode referal ${aktifKode} akan terhubung otomatis saat Anda menyelesaikan pendaftaran.`;
    } else {
      note.classList.add('dnc-disembunyikan');
      note.textContent = '';
    }
  }
}

const DAFTAR_MENU = [
  { id: 'dnc-m1', label: 'Dashboard', pendek: 'Beranda', ikon: '#icon-dashboard', roles: ['admin', 'panitia', 'peserta'] },
  { id: 'dnc-m3', label: 'Paket & Jadwal', pendek: 'Paket', ikon: '#icon-package', roles: ['admin', 'panitia'] },
  { id: 'dnc-m4', label: 'Ruang Ujian CAT', pendek: 'Ujian CAT', ikon: '#icon-cat', roles: ['admin', 'peserta'] },
  { id: 'dnc-m5', label: 'Monitoring & Rekap', pendek: 'Monitoring', ikon: '#icon-monitor', roles: ['admin', 'panitia'] },
  { id: 'dnc-m6', label: 'Hasil & Peringkat', pendek: 'Peringkat', ikon: '#icon-award', roles: ['admin', 'panitia', 'peserta'] },
  { id: 'dnc-m7', label: 'Pengguna & Sistem', pendek: 'Sistem', ikon: '#icon-settings', roles: ['admin'] },
  { id: 'dnc-m8', label: 'Profil & Sandi', pendek: 'Profil', ikon: '#icon-user', roles: ['admin', 'panitia', 'peserta'] }
];

const stateMemori = {
  userAktif: null,
  modePublik: false,
  authOverlayTerbuka: false,
  menuAktif: 'dnc-m1',
  sudahDimuat: {},
  pengaturan: {
    nama_lembaga: 'Sistem Tryout CAT CPNS',
    pg_twk_umum: '65',
    pg_tiu_umum: '80',
    pg_tkp_umum: '166',
    pg_cumlaude_tiu: '85',
    pg_cumlaude_total: '311',
    bmkg_kode_adm4: '34.71.01.1001',
    bmkg_nama_wilayah: 'Tegalrejo, Kota Yogyakarta',
    bmkg_auto_aktif: 'false',
    bmkg_auto_interval_menit: '360',
    bmkg_jam_tarik: '06:00',
    bmkg_terakhir_auto_tgl: '',
    qris_gambar_data: '',
    qris_nominal: '0',
    qris_harga_asli: '0',
    qris_label_promo: 'Promo Terbatas',
    qris_wa_admin: '',
    qris_instruksi: 'Scan barcode QRIS sesuai nominal, kirim bukti transfer ke WhatsApp Admin, lalu klik Saya Sudah Transfer untuk aktivasi akun Premium.',
    ref_aktif: 'true',
    ref_komisi_nominal: '5000',
    ref_min_klaim: '20000',
    ref_klaim_tgl_mulai: '1',
    ref_klaim_tgl_selesai: '5',
    ref_syarat_tier: 'Semua',
    ref_catatan: 'Komisi otomatis tercatat saat teman yang Anda undang diaktifkan menjadi Premium. Klaim dibuka tanggal 1–5 setiap awal bulan ke rekening bank atau e-wallet Anda.',
    gas_reset_sandi_url: '',
    r2_worker_url: '',
    ebook_gratis_judul: 'E-Book Ringkasan Materi SKD',
    ebook_gratis_url: '',
    grup_gratis_judul: 'Grup Belajar CPNS Gratis',
    grup_gratis_url: '',
    ebook_vip_judul: 'Ebook Premium',
    ebook_vip_url: '',
    grup_vip_judul: 'Tryout Premium',
    grup_vip_url: ''
  },
  bukaUpgradeSetelahDaftar: false,
  pendaftaranPending: null,
  qrisDraftDataUrl: undefined,
  cuaca: [],
  lokasiCuacaLogin: { kode_provinsi: '', nama_provinsi: '', sumber: '' },
  deteksiLokasiSedangJalan: false,
  deteksiLokasiAutoSudah: false,
  bmkgRiwayat: [],
  bmkgRiwayatDipilih: new Set(),
  bmkgTimer: null,
  bmkgAutoSedangJalan: false,
  bmkgAutoLog: { status: '', waktu: '', pesan: '' },
  bmkgVisibilityBound: false,
  bmkgWilayahCache: { provinsi: null, kabkota: {}, kecamatan: {}, desa: {} },
  bmkgKoordinatCache: {},
  pengguna: [],
  bankSoal: [],
  paketTryout: [],
  m3SubtabAktif: 'paket',
  m3FilterButuhGambar: false,
  m7SubtabAktif: 'pengguna',
  m8RefSubtabAktif: 'undangan',
  refKodeUrl: '',
  referalSaya: null,
  referalAdmin: { komisi: [], klaim: [], performa: [] },
  modalPasteCleanup: null,
  paketSoal: [],
  sesiUjian: [],
  jawabanPeserta: [],
  charts: { c1: null, c2: null },
  catAktif: {
    sesi: null,
    paket: null,
    daftarSoal: [],
    jawabanMap: {},
    indeks: 0,
    timerId: null,
    autosaveId: null
  }
};
// ===== AKHIR BLOK: DNC_CORE =====

// ===== BLOK: DNC_DATA_LAYER =====
let supabaseClient = null;
let memoriPreview = null;

async function buatMemoriPreview() {
  const sekarang = new Date();
  const besok = new Date(sekarang.getTime() + 86400000);
  const tujuhHari = new Date(sekarang.getTime() + 7 * 86400000);
  const kemarin = new Date(sekarang.getTime() - 86400000);
  const isoHariIni = sekarang.toISOString().slice(0, 10);
  const isoBesok = besok.toISOString().slice(0, 10);
  const passAdmin = await hashTeks('admin123');
  const passPeserta = await hashTeks('peserta123');

  const idAdmin = '11111111-1111-4111-8111-111111111101';
  const idPeserta = '11111111-1111-4111-8111-111111111102';
  const idSoal1 = '22222222-2222-4222-8222-222222222201';
  const idSoal2 = '22222222-2222-4222-8222-222222222202';
  const idPaket1 = '33333333-3333-4333-8333-333333333301';
  const idSesi1 = '44444444-4444-4444-8444-444444444401';

  return {
    pengguna: [
      {
        id: idAdmin,
        dibuat_pada: kemarin.toISOString(),
        email: 'admin@catcpns.dnc',
        password_hash: passAdmin,
        nama_lengkap: 'Bagus Pradana',
        nomor_hp: '081234567801',
        role: 'admin',
        instansi_tujuan: 'Lembaga Penyelenggara CAT',
        jenis_formasi: 'Umum',
        total_xp: 0,
        status_aktif: true,
        tier_akses: 'Premium',
        status_pembayaran: 'Gratis',
        kode_ref_daftar: '',
        catatan_pembayaran: '',
        dikonfirmasi_pada: null
      },
      {
        id: idPeserta,
        dibuat_pada: kemarin.toISOString(),
        email: 'nadia.putri@email.id',
        password_hash: passPeserta,
        nama_lengkap: 'Nadia Putri Kusuma',
        nomor_hp: '085612349876',
        role: 'peserta',
        instansi_tujuan: 'Kementerian Keuangan',
        jenis_formasi: 'Umum',
        total_xp: 420,
        status_aktif: true,
        tier_akses: 'Gratis',
        status_pembayaran: 'Gratis',
        kode_ref_daftar: 'CAT-DEMO01',
        catatan_pembayaran: '',
        dikonfirmasi_pada: null
      }
    ],
    bank_soal: [
      {
        id: idSoal1,
        dibuat_pada: kemarin.toISOString(),
        kode_soal: 'TWK-001',
        subtes: 'TWK',
        topik_materi: 'Pilar Negara',
        tingkat_kesulitan: 'Sedang',
        pertanyaan: 'Landasan konstitusional penyelenggaraan pemerintahan Negara Kesatuan Republik Indonesia yang mengatur pembagian kekuasaan lembaga tinggi negara adalah...',
        url_gambar: '',
        opsi_a: 'Pancasila sebagai dasar filosofis',
        opsi_b: 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945',
        opsi_c: 'Ketetapan MPR tentang Garis Besar Haluan Negara',
        opsi_d: 'Peraturan Pemerintah Pengganti Undang-Undang',
        opsi_e: 'Deklarasi Djuanda Tahun 1957',
        kunci_jawaban: 'B',
        bobot_a: 0, bobot_b: 5, bobot_c: 0, bobot_d: 0, bobot_e: 0,
        pembahasan: 'UUD NRI Tahun 1945 merupakan landasan konstitusional tertinggi yang mengatur struktur ketatanegaraan dan pembagian kekuasaan di Indonesia.',
        dibuat_oleh: idAdmin,
        status_aktif: true
      },
      {
        id: idSoal2,
        dibuat_pada: kemarin.toISOString(),
        kode_soal: 'TKP-001',
        subtes: 'TKP',
        topik_materi: 'Pelayanan Publik',
        tingkat_kesulitan: 'Sedang',
        pertanyaan: 'Saat antrean layanan loket membludak menjelang jam istirahat, seorang warga lanjut usia tampak kebingungan mengisi formulir digital. Tindakan Anda sebagai ASN adalah...',
        url_gambar: '',
        opsi_a: 'Memintanya kembali setelah jam istirahat selesai agar antrean tertib',
        opsi_b: 'Menjelaskan singkat cara pengisian dari balik meja lalu melanjutkan antrean',
        opsi_c: 'Mengarahkan petugas keamanan untuk membantu pengisian formulirnya',
        opsi_d: 'Segera mendampingi dan membantu mengisi formulir di jalur prioritas tanpa mengganggu ketertiban antrean',
        opsi_e: 'Memberikan brosur panduan tata cara pengisian agar dibaca sendiri',
        kunci_jawaban: '',
        bobot_a: 1, bobot_b: 3, bobot_c: 4, bobot_d: 5, bobot_e: 2,
        pembahasan: 'Aspek Pelayanan Publik menilai sikap proaktif, empati, dan prioritas kelompok rentan (lansia) dengan tetap menjaga ketertiban layanan.',
        dibuat_oleh: idAdmin,
        status_aktif: true
      }
    ],
    paket_tryout: [
      {
        id: idPaket1,
        dibuat_pada: kemarin.toISOString(),
        kode_paket: 'TO-SKD-01',
        nama_paket: 'Tryout Akbar SKD CPNS Seri 01',
        deskripsi: 'Simulasi CAT SKD standar TWK, TIU, dan TKP dengan penilaian passing grade otomatis.',
        jenis_paket: 'Mini Tryout',
        durasi_menit: 30,
        batas_twk: 5,
        batas_tiu: 0,
        batas_tkp: 4,
        token_akses: '',
        jadwal_mulai: kemarin.toISOString(),
        jadwal_selesai: tujuhHari.toISOString(),
        maksimal_percobaan: 3,
        acak_soal: false,
        tampilkan_pembahasan: true,
        terbitkan_sertifikat: true,
        tingkat_akses: 'Gratis',
        status_paket: 'Aktif',
        dibuat_oleh: idAdmin
      }
    ],
    paket_soal: [
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), paket_id: idPaket1, soal_id: idSoal1, nomor_urut: 1 },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), paket_id: idPaket1, soal_id: idSoal2, nomor_urut: 2 }
    ],
    sesi_ujian: [
      {
        id: idSesi1,
        dibuat_pada: kemarin.toISOString(),
        paket_id: idPaket1,
        peserta_id: idPeserta,
        percobaan_ke: 1,
        waktu_mulai: kemarin.toISOString(),
        batas_waktu: new Date(kemarin.getTime() + 1800000).toISOString(),
        waktu_selesai: new Date(kemarin.getTime() + 420000).toISOString(),
        durasi_pengerjaan_detik: 420,
        status_sesi: 'Selesai',
        jumlah_pelanggaran_tab: 0,
        skor_twk: 5,
        skor_tiu: 0,
        skor_tkp: 5,
        total_skor: 10,
        status_passing_grade: 'Lulus PG',
        nomor_sertifikat: 'CAT-2026-0001'
      }
    ],
    jawaban_peserta: [
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), sesi_id: idSesi1, soal_id: idSoal1, jawaban_dipilih: 'B', tandai_ragu: false, skor_diperoleh: 5, diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), sesi_id: idSesi1, soal_id: idSoal2, jawaban_dipilih: 'D', tandai_ragu: false, skor_diperoleh: 5, diperbarui_pada: kemarin.toISOString() }
    ],
    riwayat_tarik_bmkg: [
      {
        id: '00000000-0000-4000-8000-00000000b001',
        dibuat_pada: sekarang.toISOString(),
        waktu_tarik: sekarang.toISOString(),
        pemicu: 'Manual',
        jadwal_jam: '06:00',
        total_provinsi: 1,
        berhasil_provinsi: 1,
        gagal_provinsi: 0,
        total_baris: 2,
        status_tarik: 'Selesai',
        ringkasan: 'Contoh data awal DI Yogyakarta (Mode Preview)',
        oleh_pengguna: 'Admin Utama'
      }
    ],
    prakiraan_cuaca: [
      {
        id: buatUUID(),
        dibuat_pada: sekarang.toISOString(),
        kode_provinsi: '34',
        nama_provinsi: 'DI Yogyakarta',
        riwayat_id: '00000000-0000-4000-8000-00000000b001',
        kode_wilayah_adm4: '34.71.01.1001',
        nama_wilayah: 'Tegalrejo, Kota Yogyakarta',
        tanggal_prakiraan: isoHariIni,
        slot_waktu: 'Siang',
        kondisi_cuaca: 'Cerah Berawan',
        kode_ikon_cuaca: '1',
        suhu_celcius: 31,
        kelembapan_persen: 68,
        disinkronkan_pada: sekarang.toISOString()
      },
      {
        id: buatUUID(),
        dibuat_pada: sekarang.toISOString(),
        kode_provinsi: '34',
        nama_provinsi: 'DI Yogyakarta',
        riwayat_id: '00000000-0000-4000-8000-00000000b001',
        kode_wilayah_adm4: '34.71.01.1001',
        nama_wilayah: 'Tegalrejo, Kota Yogyakarta',
        tanggal_prakiraan: isoBesok,
        slot_waktu: 'Pagi',
        kondisi_cuaca: 'Hujan Ringan',
        kode_ikon_cuaca: '60',
        suhu_celcius: 27,
        kelembapan_persen: 82,
        disinkronkan_pada: sekarang.toISOString()
      }
    ],
    referal_komisi: [],
    referal_klaim: [],
    pengaturan_sistem: [
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'nama_lembaga', nilai_pengaturan: 'Sistem Tryout CAT CPNS', keterangan: 'Nama lembaga penyelenggara', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'bmkg_kode_adm4', nilai_pengaturan: '34.71.01.1001', keterangan: 'Kode wilayah ADM4 BMKG', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'bmkg_jam_tarik', nilai_pengaturan: '06:00', keterangan: 'Jam penarikan otomatis harian BMKG (WIB)', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_gambar_data', nilai_pengaturan: '', keterangan: 'Data gambar barcode QRIS pendaftaran (Base64)', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_nominal', nilai_pengaturan: '49000', keterangan: 'Biaya upgrade Premium QRIS', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_harga_asli', nilai_pengaturan: '99000', keterangan: 'Harga normal coret sebelum promo', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_label_promo', nilai_pengaturan: 'Promo Terbatas', keterangan: 'Label badge promo harga upgrade', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_aktif', nilai_pengaturan: 'true', keterangan: 'Status aktif program referal', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_komisi_nominal', nilai_pengaturan: '5000', keterangan: 'Nominal komisi per upgrade teman', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_min_klaim', nilai_pengaturan: '20000', keterangan: 'Saldo minimal klaim komisi', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_klaim_tgl_mulai', nilai_pengaturan: '1', keterangan: 'Tanggal mulai jendela klaim awal bulan', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_klaim_tgl_selesai', nilai_pengaturan: '5', keterangan: 'Tanggal selesai jendela klaim awal bulan', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_syarat_tier', nilai_pengaturan: 'Semua', keterangan: 'Syarat tier pengajak referal', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ref_catatan', nilai_pengaturan: 'Komisi otomatis tercatat saat teman yang Anda undang diaktifkan menjadi Premium. Klaim dibuka tanggal 1–5 setiap awal bulan ke rekening bank atau e-wallet Anda.', keterangan: 'Ketentuan pencairan komisi referal', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_wa_admin', nilai_pengaturan: '', keterangan: 'Nomor WhatsApp Admin konfirmasi pembayaran QRIS', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'qris_instruksi', nilai_pengaturan: 'Scan barcode QRIS di atas menggunakan aplikasi e-wallet atau mobile banking, lalu kirim konfirmasi pembayaran agar akun segera diaktifkan.', keterangan: 'Instruksi pembayaran QRIS', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'gas_reset_sandi_url', nilai_pengaturan: '', keterangan: 'URL Web App Google Apps Script untuk layanan Lupa Kata Sandi', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ebook_gratis_judul', nilai_pengaturan: 'E-Book Ringkasan Materi SKD', keterangan: 'Judul E-Book Gratis', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ebook_gratis_url', nilai_pengaturan: '', keterangan: 'Tautan E-Book Gratis', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'grup_gratis_judul', nilai_pengaturan: 'Grup Belajar CPNS Gratis', keterangan: 'Nama Grup Diskusi Gratis', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'grup_gratis_url', nilai_pengaturan: '', keterangan: 'Tautan Grup Diskusi Gratis', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ebook_vip_judul', nilai_pengaturan: 'Ebook Premium', keterangan: 'Judul Ebook Premium', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'ebook_vip_url', nilai_pengaturan: '', keterangan: 'Tautan Ebook Premium', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'grup_vip_judul', nilai_pengaturan: 'Tryout Premium', keterangan: 'Judul Tryout Premium', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'grup_vip_url', nilai_pengaturan: '', keterangan: 'Tautan Tryout Premium', diperbarui_pada: kemarin.toISOString() }
    ]
  };
}

async function inisialisasiSupabase() {
  if (IS_PREVIEW) {
    if (!memoriPreview) memoriPreview = await buatMemoriPreview();
    return null;
  }
  if (supabaseClient) return supabaseClient;
  const mod = await import('https://esm.sh/@supabase/supabase-js@2');
  supabaseClient = mod.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
  return supabaseClient;
}

function normalisasiLabelFasilitas() {
  const s = stateMemori.pengaturan;
  const ebookLama = ['modul bedah soal & trik skd vip', 'e-book vip', 'ebook vip'];
  const grupLama = ['grup mentoring cpns vip', 'grup diskusi vip', 'grup vip'];
  const valEbook = String(s.ebook_vip_judul || '').trim();
  if (!valEbook || ebookLama.includes(valEbook.toLowerCase())) {
    s.ebook_vip_judul = 'Ebook Premium';
  }
  const valGrup = String(s.grup_vip_judul || '').trim();
  if (!valGrup || grupLama.includes(valGrup.toLowerCase())) {
    s.grup_vip_judul = 'Tryout Premium';
  }
}

async function muatPengaturanSistem() {
  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    for (const row of memoriPreview.pengaturan_sistem) {
      stateMemori.pengaturan[row.kunci_pengaturan] = row.nilai_pengaturan;
    }
    normalisasiLabelFasilitas();
    terapkanNamaLembaga();
    return stateMemori.pengaturan;
  }
  const sb = await inisialisasiSupabase();
  const { data, error } = await sb.from('pengaturan_sistem').select('kunci_pengaturan, nilai_pengaturan');
  if (!error && Array.isArray(data)) {
    for (const row of data) {
      stateMemori.pengaturan[row.kunci_pengaturan] = row.nilai_pengaturan;
    }
  }
  normalisasiLabelFasilitas();
  terapkanNamaLembaga();
  return stateMemori.pengaturan;
}

function terapkanNamaLembaga() {
  const nama = stateMemori.pengaturan.nama_lembaga || 'Sistem Tryout CAT CPNS';
  ['dnc-login-nama-lembaga', 'dnc-sidebar-nama-lembaga', 'dnc-hp-nama-lembaga'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = nama;
  });
  document.title = nama;
  perbaruiHargaPremiumLogin();
}

function saringCuacaTerbaruPerProvinsi(daftar) {
  if (!Array.isArray(daftar) || !daftar.length) return [];
  const terurutBaru = [...daftar].sort((a, b) => {
    const tA = new Date(a.disinkronkan_pada || a.dibuat_pada || 0).getTime() || 0;
    const tB = new Date(b.disinkronkan_pada || b.dibuat_pada || 0).getTime() || 0;
    if (tB !== tA) return tB - tA;
    return String(a.tanggal_prakiraan || '').localeCompare(String(b.tanggal_prakiraan || ''));
  });
  const peta = new Map();
  for (const row of terurutBaru) {
    const kProv = String(row.kode_provinsi || String(row.kode_wilayah_adm4 || '').slice(0, 2)).trim().slice(0, 2);
    const kunci = `${kProv}|${String(row.tanggal_prakiraan || '')}`;
    if (!peta.has(kunci)) peta.set(kunci, row);
  }
  return Array.from(peta.values()).sort((a, b) => {
    const pCmp = String(a.kode_provinsi || String(a.kode_wilayah_adm4 || '').slice(0, 2))
      .localeCompare(String(b.kode_provinsi || String(b.kode_wilayah_adm4 || '').slice(0, 2)));
    if (pCmp !== 0) return pCmp;
    return String(a.tanggal_prakiraan || '').localeCompare(String(b.tanggal_prakiraan || ''));
  });
}

async function muatCuacaBMKG() {
  let rows = [];
  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    rows = [...memoriPreview.prakiraan_cuaca];
  } else {
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb
      .from('prakiraan_cuaca')
      .select('*')
      .order('disinkronkan_pada', { ascending: false })
      .order('tanggal_prakiraan', { ascending: true })
      .limit(1000);
    if (!error && Array.isArray(data)) rows = data;
  }
  stateMemori.cuaca = saringCuacaTerbaruPerProvinsi(rows);
  renderWidgetCuacaLogin();
  return stateMemori.cuaca;
}

function ambilBarisCuacaUntukProvinsi(daftar, kodeProvTarget = '') {
  if (!Array.isArray(daftar) || !daftar.length) return [];
  const kTarget = String(kodeProvTarget || '').trim().slice(0, 2);
  if (kTarget) {
    const cocokProv = daftar.filter(r => {
      const kp = String(r.kode_provinsi || String(r.kode_wilayah_adm4 || '').slice(0, 2)).trim().slice(0, 2);
      return kp === kTarget;
    });
    if (cocokProv.length) return cocokProv;
  }
  const adm4Default = String(stateMemori.pengaturan.bmkg_kode_adm4 || '').trim();
  if (adm4Default) {
    const cocokAdm4 = daftar.filter(r => String(r.kode_wilayah_adm4 || '').trim() === adm4Default);
    if (cocokAdm4.length) return cocokAdm4;
    const provDef = adm4Default.slice(0, 2);
    const cocokProvDef = daftar.filter(r => String(r.kode_provinsi || String(r.kode_wilayah_adm4 || '').slice(0, 2)).slice(0, 2) === provDef);
    if (cocokProvDef.length) return cocokProvDef;
  }
  return daftar;
}

function cariProvinsiTerdekatDariKoordinat(lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return null;
  const keRad = deg => (deg * Math.PI) / 180;
  let terbaik = null;
  for (const [kode, [pLat, pLng]] of Object.entries(KOORDINAT_PROVINSI_BMKG)) {
    const dLat = keRad(pLat - latNum);
    const dLng = keRad(pLng - lngNum);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(keRad(latNum)) * Math.cos(keRad(pLat)) * Math.sin(dLng / 2) ** 2;
    const jarakKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (!terbaik || jarakKm < terbaik.jarak_km) {
      const preset = cariPresetProvinsi(kode);
      terbaik = {
        kode_provinsi: kode,
        nama_provinsi: preset?.pn || kode,
        jarak_km: Math.round(jarakKm)
      };
    }
  }
  return terbaik;
}

function mintaKoordinatGeolocation(timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Browser tidak mendukung deteksi lokasi perangkat.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => reject(err || new Error('Izin lokasi tidak diberikan.')),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300000 }
    );
  });
}

async function deteksiKoordinatViaIp() {
  const endpointDaftar = [
    {
      url: 'https://get.geojs.io/v1/ip/geo.json',
      ambil: d => ({ lat: Number(d?.latitude), lng: Number(d?.longitude), negara: String(d?.country_code || '').toUpperCase() })
    },
    {
      url: 'https://ipwho.is/',
      ambil: d => ({ lat: Number(d?.latitude), lng: Number(d?.longitude), negara: String(d?.country_code || '').toUpperCase() })
    }
  ];
  for (const ep of endpointDaftar) {
    try {
      const res = await fetchJsonDenganTimeout(ep.url, 4500);
      const parsed = ep.ambil(res);
      if (Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
        return parsed;
      }
    } catch (_) {}
  }
  return null;
}

async function deteksiLokasiCuacaPerangkat(manual = false) {
  if (stateMemori.deteksiLokasiSedangJalan) return null;
  const btn = document.getElementById('btn-cuaca-deteksi-lokasi');
  const elSumber = document.getElementById('dnc-cuaca-sumber-lokasi');

  if (!manual) {
    if (stateMemori.deteksiLokasiAutoSudah) return stateMemori.lokasiCuacaLogin;
    stateMemori.deteksiLokasiAutoSudah = true;
    const kodeAkun = String(stateMemori.userAktif?.kode_provinsi || '').trim().slice(0, 2);
    const prefLokal = bacaProvinsiTerakhirLokal();
    if (kodeAkun) {
      const namaAkun = stateMemori.userAktif?.asal_provinsi || cariPresetProvinsi(kodeAkun)?.pn || '';
      stateMemori.lokasiCuacaLogin = { kode_provinsi: kodeAkun, nama_provinsi: namaAkun, sumber: 'Domisili Akun' };
      renderWidgetCuacaLogin(kodeAkun);
      return stateMemori.lokasiCuacaLogin;
    }
    if (prefLokal?.kode_provinsi) {
      stateMemori.lokasiCuacaLogin = {
        kode_provinsi: prefLokal.kode_provinsi,
        nama_provinsi: prefLokal.asal_provinsi || cariPresetProvinsi(prefLokal.kode_provinsi)?.pn || '',
        sumber: 'Lokasi Tersimpan'
      };
      renderWidgetCuacaLogin(prefLokal.kode_provinsi);
      return stateMemori.lokasiCuacaLogin;
    }
  }

  stateMemori.deteksiLokasiSedangJalan = true;
  const labelAsli = btn ? btn.innerHTML : '';
  if (btn && manual) {
    btn.disabled = true;
    btn.innerHTML = `<svg class="dnc-ikon dnc-ikon-sm" aria-hidden="true"><use href="#icon-map-pin"></use></svg><span>Mendeteksi...</span>`;
  }
  if (elSumber && manual) elSumber.textContent = 'Mendeteksi lokasi perangkat...';

  try {
    let hasil = null;
    let sumber = '';

    let izinGpsDiizinkan = false;
    if (!manual && navigator.permissions?.query) {
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        izinGpsDiizinkan = perm.state === 'granted';
      } catch (_) {}
    }

    if (manual || izinGpsDiizinkan) {
      try {
        const koor = await mintaKoordinatGeolocation(8000);
        const terdekat = cariProvinsiTerdekatDariKoordinat(koor.lat, koor.lng);
        if (terdekat) {
          hasil = terdekat;
          sumber = 'GPS Perangkat';
        }
      } catch (_) {}
    }

    if (!hasil) {
      const koorIp = await deteksiKoordinatViaIp();
      if (koorIp && (!koorIp.negara || koorIp.negara === 'ID')) {
        const terdekat = cariProvinsiTerdekatDariKoordinat(koorIp.lat, koorIp.lng);
        if (terdekat && terdekat.jarak_km <= 1500) {
          hasil = terdekat;
          sumber = 'Perkiraan Lokasi IP';
        }
      }
    }

    if (hasil) {
      stateMemori.lokasiCuacaLogin = {
        kode_provinsi: hasil.kode_provinsi,
        nama_provinsi: hasil.nama_provinsi,
        sumber
      };
      simpanProvinsiTerakhirLokal(hasil.kode_provinsi, hasil.nama_provinsi);
      isiDropdownProvinsiCuacaLogin(hasil.kode_provinsi);
      const selDaftar = document.getElementById('daftar-provinsi');
      if (selDaftar && !selDaftar.value) selDaftar.value = hasil.kode_provinsi;
      renderWidgetCuacaLogin(hasil.kode_provinsi);
      if (manual) {
        tampilkanToast(`Lokasi terdeteksi: ${hasil.nama_provinsi} (${sumber}).`, 'sukses');
      }
      return stateMemori.lokasiCuacaLogin;
    }

    renderWidgetCuacaLogin();
    if (manual) {
      tampilkanToast('Lokasi perangkat tidak dapat dideteksi otomatis. Silakan pilih provinsi dari daftar.', 'peringatan');
    }
    return null;
  } finally {
    stateMemori.deteksiLokasiSedangJalan = false;
    if (btn && manual) {
      btn.disabled = false;
      btn.innerHTML = labelAsli;
    }
  }
}

function renderWidgetCuacaLogin(kodeProvOverride = '') {
  const elWil = document.getElementById('dnc-cuaca-wilayah');
  const elIsi = document.getElementById('dnc-widget-cuaca-isi');
  const elSync = document.getElementById('dnc-cuaca-sinkron');
  const elSumber = document.getElementById('dnc-cuaca-sumber-lokasi');
  const selProv = document.getElementById('dnc-cuaca-pilih-prov');
  if (!elIsi) return;

  isiDropdownProvinsiCuacaLogin();

  const prefLokal = bacaProvinsiTerakhirLokal();
  const lokDeteksi = stateMemori.lokasiCuacaLogin || {};
  const kodeTarget = String(
    kodeProvOverride ||
    lokDeteksi.kode_provinsi ||
    stateMemori.userAktif?.kode_provinsi ||
    prefLokal?.kode_provinsi ||
    ''
  ).trim().slice(0, 2);

  let labelSumber = 'Sumber: Data Publik BMKG';
  if (kodeTarget) {
    if (lokDeteksi.kode_provinsi === kodeTarget && lokDeteksi.sumber) {
      labelSumber = `Sumber: BMKG • ${lokDeteksi.sumber}`;
    } else if (stateMemori.userAktif?.kode_provinsi === kodeTarget) {
      labelSumber = 'Sumber: BMKG • Domisili Akun';
    } else if (prefLokal?.kode_provinsi === kodeTarget) {
      labelSumber = 'Sumber: BMKG • Lokasi Tersimpan';
    } else {
      labelSumber = 'Sumber: BMKG • Wilayah Pilihan';
    }
  }

  const semuaData = stateMemori.cuaca || [];
  if (!semuaData.length) {
    if (elWil) elWil.textContent = kodeTarget ? (cariPresetProvinsi(kodeTarget)?.pn || 'Belum tersinkron') : 'Belum tersinkron';
    if (selProv && kodeTarget) selProv.value = kodeTarget;
    elIsi.innerHTML = `<div class="dnc-cuaca-kartu" style="grid-column:1/-1;"><div class="dnc-cuaca-kondisi">Prakiraan cuaca BMKG belum tersedia.</div><div class="dnc-cuaca-meta">Admin dapat menarik data 38 provinsi dari Pengaturan Sistem.</div></div>`;
    if (elSumber) elSumber.textContent = labelSumber;
    if (elSync) elSync.textContent = '-';
    return;
  }

  const data = ambilBarisCuacaUntukProvinsi(semuaData, kodeTarget);

  const hariIniIso = new Date().toISOString().slice(0, 10);
  const besokIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const cariHariIni = data.find(r => r.tanggal_prakiraan === hariIniIso) || data[0];
  const cariBesok = data.find(r => r.tanggal_prakiraan === besokIso) || data[1] || data[0];

  const kodeTampil = String(cariHariIni.kode_provinsi || String(cariHariIni.kode_wilayah_adm4 || '').slice(0, 2) || kodeTarget).trim().slice(0, 2);
  const namaProv = cariHariIni.nama_provinsi || cariPresetProvinsi(kodeTampil)?.pn || '';
  const labelWilayah = cariHariIni.nama_wilayah
    ? (namaProv && !teks(cariHariIni.nama_wilayah).includes(teks(namaProv)) ? `${cariHariIni.nama_wilayah} (${namaProv})` : cariHariIni.nama_wilayah)
    : (namaProv || cariHariIni.kode_wilayah_adm4);

  if (elWil) elWil.textContent = labelWilayah;
  if (selProv && kodeTampil) selProv.value = kodeTampil;
  if (elSumber) elSumber.textContent = labelSumber;
  if (elSync) elSync.textContent = `Update: ${formatTanggalWaktu(cariHariIni.disinkronkan_pada)}`;

  const kartu = (judul, item) => `
    <div class="dnc-cuaca-kartu">
      <div class="dnc-cuaca-hari">${esc(judul)} (${esc(formatTanggal(item.tanggal_prakiraan))})</div>
      <div class="dnc-cuaca-kondisi">${esc(item.kondisi_cuaca)}</div>
      <div class="dnc-cuaca-meta">
        <span>${esc(item.suhu_celcius)}°C</span>
        <span>RH ${esc(item.kelembapan_persen)}%</span>
        <span>${esc(item.slot_waktu)}</span>
      </div>
    </div>
  `;
  elIsi.innerHTML = kartu('Hari Ini', cariHariIni) + kartu('Besok', cariBesok);
}

const PRESET_WILAYAH_BMKG = [
  { p: '11', pn: 'Aceh', k: '11.71', kn: 'Kota Banda Aceh', c: '11.71.01', cn: 'Baiturrahman', d: '11.71.01.2001', dn: 'Kampung Baru' },
  { p: '12', pn: 'Sumatera Utara', k: '12.71', kn: 'Kota Medan', c: '12.71.01', cn: 'Medan Kota', d: '12.71.01.1001', dn: 'Pasar Baru' },
  { p: '13', pn: 'Sumatera Barat', k: '13.71', kn: 'Kota Padang', c: '13.71.01', cn: 'Padang Selatan', d: '13.71.01.1001', dn: 'Belakang Pondok' },
  { p: '14', pn: 'Riau', k: '14.71', kn: 'Kota Pekanbaru', c: '14.71.01', cn: 'Sukajadi', d: '14.71.01.1002', dn: 'Jadirejo' },
  { p: '15', pn: 'Jambi', k: '15.71', kn: 'Kota Jambi', c: '15.71.01', cn: 'Telanaipura', d: '15.71.01.1001', dn: 'Simpang Empat Sipin' },
  { p: '16', pn: 'Sumatera Selatan', k: '16.71', kn: 'Kota Palembang', c: '16.71.01', cn: 'Ilir Barat II', d: '16.71.01.1001', dn: '35 Ilir' },
  { p: '17', pn: 'Bengkulu', k: '17.71', kn: 'Kota Bengkulu', c: '17.71.01', cn: 'Selebar', d: '17.71.01.1001', dn: 'Pagar Dewa' },
  { p: '18', pn: 'Lampung', k: '18.71', kn: 'Kota Bandar Lampung', c: '18.71.01', cn: 'Kedaton', d: '18.71.01.1001', dn: 'Kedaton' },
  { p: '19', pn: 'Kepulauan Bangka Belitung', k: '19.71', kn: 'Kota Pangkal Pinang', c: '19.71.01', cn: 'Bukit Intan', d: '19.71.01.1001', dn: 'Air Itam' },
  { p: '21', pn: 'Kepulauan Riau', k: '21.72', kn: 'Kota Tanjung Pinang', c: '21.72.01', cn: 'Tanjung Pinang Barat', d: '21.72.01.1001', dn: 'Tanjung Pinang Barat' },
  { p: '31', pn: 'DKI Jakarta', k: '31.71', kn: 'Kota Adm. Jakarta Pusat', c: '31.71.01', cn: 'Gambir', d: '31.71.01.1001', dn: 'Gambir' },
  { p: '32', pn: 'Jawa Barat', k: '32.73', kn: 'Kota Bandung', c: '32.73.01', cn: 'Sukasari', d: '32.73.01.1001', dn: 'Sukarasa' },
  { p: '33', pn: 'Jawa Tengah', k: '33.74', kn: 'Kota Semarang', c: '33.74.01', cn: 'Semarang Tengah', d: '33.74.01.1001', dn: 'Miroto' },
  { p: '34', pn: 'DI Yogyakarta', k: '34.71', kn: 'Kota Yogyakarta', c: '34.71.01', cn: 'Tegalrejo', d: '34.71.01.1001', dn: 'Kricak' },
  { p: '35', pn: 'Jawa Timur', k: '35.78', kn: 'Kota Surabaya', c: '35.78.01', cn: 'Karangpilang', d: '35.78.01.1001', dn: 'Karangpilang' },
  { p: '36', pn: 'Banten', k: '36.73', kn: 'Kota Serang', c: '36.73.01', cn: 'Serang', d: '36.73.01.1001', dn: 'Serang' },
  { p: '51', pn: 'Bali', k: '51.71', kn: 'Kota Denpasar', c: '51.71.01', cn: 'Denpasar Selatan', d: '51.71.01.1001', dn: 'Sesetan' },
  { p: '52', pn: 'Nusa Tenggara Barat', k: '52.71', kn: 'Kota Mataram', c: '52.71.01', cn: 'Ampenan', d: '52.71.01.1001', dn: 'Ampenan Tengah' },
  { p: '53', pn: 'Nusa Tenggara Timur', k: '53.71', kn: 'Kota Kupang', c: '53.71.01', cn: 'Alak', d: '53.71.01.1001', dn: 'Alak' },
  { p: '61', pn: 'Kalimantan Barat', k: '61.71', kn: 'Kota Pontianak', c: '61.71.01', cn: 'Pontianak Selatan', d: '61.71.01.1001', dn: 'Benua Melayu Laut' },
  { p: '62', pn: 'Kalimantan Tengah', k: '62.71', kn: 'Kota Palangka Raya', c: '62.71.01', cn: 'Pahandut', d: '62.71.01.1001', dn: 'Pahandut' },
  { p: '63', pn: 'Kalimantan Selatan', k: '63.71', kn: 'Kota Banjarmasin', c: '63.71.01', cn: 'Banjarmasin Selatan', d: '63.71.01.1001', dn: 'Kelayan Barat' },
  { p: '64', pn: 'Kalimantan Timur', k: '64.72', kn: 'Kota Samarinda', c: '64.72.01', cn: 'Palaran', d: '64.72.01.1001', dn: 'Rawa Makmur' },
  { p: '65', pn: 'Kalimantan Utara', k: '65.71', kn: 'Kota Tarakan', c: '65.71.01', cn: 'Tarakan Barat', d: '65.71.01.1001', dn: 'Karang Anyar' },
  { p: '71', pn: 'Sulawesi Utara', k: '71.71', kn: 'Kota Manado', c: '71.71.01', cn: 'Bunaken', d: '71.71.01.1001', dn: 'Bailang' },
  { p: '72', pn: 'Sulawesi Tengah', k: '72.71', kn: 'Kota Palu', c: '72.71.01', cn: 'Palu Timur', d: '72.71.01.1001', dn: 'Besusu Tengah' },
  { p: '73', pn: 'Sulawesi Selatan', k: '73.71', kn: 'Kota Makassar', c: '73.71.01', cn: 'Mariso', d: '73.71.01.1001', dn: 'Mario' },
  { p: '74', pn: 'Sulawesi Tenggara', k: '74.71', kn: 'Kota Kendari', c: '74.71.01', cn: 'Mandonga', d: '74.71.01.1001', dn: 'Mandonga' },
  { p: '75', pn: 'Gorontalo', k: '75.71', kn: 'Kota Gorontalo', c: '75.71.01', cn: 'Kota Barat', d: '75.71.01.1001', dn: 'Buladu' },
  { p: '76', pn: 'Sulawesi Barat', k: '76.02', kn: 'Kab. Mamuju', c: '76.02.01', cn: 'Mamuju', d: '76.02.01.1001', dn: 'Binanga' },
  { p: '81', pn: 'Maluku', k: '81.71', kn: 'Kota Ambon', c: '81.71.01', cn: 'Nusaniwe', d: '81.71.01.1001', dn: 'Nusaniwe' },
  { p: '82', pn: 'Maluku Utara', k: '82.71', kn: 'Kota Ternate', c: '82.71.01', cn: 'Pulau Ternate', d: '82.71.01.1001', dn: 'Jambula' },
  { p: '91', pn: 'Papua', k: '91.71', kn: 'Kota Jayapura', c: '91.71.01', cn: 'Jayapura Utara', d: '91.71.01.1001', dn: 'Gurabesi' },
  { p: '92', pn: 'Papua Barat', k: '92.02', kn: 'Kab. Manokwari', c: '92.02.12', cn: 'Manokwari Barat', d: '92.02.12.1001', dn: 'Manokwari Barat' },
  { p: '93', pn: 'Papua Selatan', k: '93.01', kn: 'Kab. Merauke', c: '93.01.01', cn: 'Merauke', d: '93.01.01.1001', dn: 'Mandala' },
  { p: '94', pn: 'Papua Tengah', k: '94.01', kn: 'Kab. Nabire', c: '94.01.01', cn: 'Nabire', d: '94.01.01.1001', dn: 'Karang Mulia' },
  { p: '95', pn: 'Papua Pegunungan', k: '95.01', kn: 'Kab. Jayawijaya', c: '95.01.01', cn: 'Wamena', d: '95.01.01.1001', dn: 'Wamena Kota' },
  { p: '96', pn: 'Papua Barat Daya', k: '96.71', kn: 'Kota Sorong', c: '96.71.01', cn: 'Sorong', d: '96.71.01.1001', dn: 'Klabala' }
];

const KOORDINAT_PROVINSI_BMKG = {
  '11': [5.55, 95.32], '12': [3.59, 98.67], '13': [-0.95, 100.35], '14': [0.51, 101.45],
  '15': [-1.61, 103.61], '16': [-2.99, 104.76], '17': [-3.80, 102.26], '18': [-5.40, 105.26],
  '19': [-2.13, 106.11], '21': [0.92, 104.45], '31': [-6.18, 106.83], '32': [-6.91, 107.61],
  '33': [-6.97, 110.42], '34': [-7.79, 110.36], '35': [-7.25, 112.75], '36': [-6.12, 106.15],
  '51': [-8.67, 115.22], '52': [-8.58, 116.12], '53': [-10.17, 123.61], '61': [-0.03, 109.34],
  '62': [-2.21, 113.92], '63': [-3.32, 114.59], '64': [-0.50, 117.15], '65': [3.30, 117.63],
  '71': [1.48, 124.84], '72': [-0.90, 119.87], '73': [-5.14, 119.41], '74': [-3.99, 122.51],
  '75': [0.54, 123.06], '76': [-2.68, 118.89], '81': [-3.69, 128.18], '82': [0.79, 127.38],
  '91': [-2.53, 140.72], '92': [-0.86, 134.06], '93': [-8.49, 140.40], '94': [-3.37, 135.50],
  '95': [-4.10, 138.95], '96': [-0.88, 131.26]
};

function petakanKodeCuacaWMO(kodeRaw) {
  const k = Number(kodeRaw);
  if (k === 0) return 'Cerah';
  if (k === 1) return 'Cerah Berawan';
  if (k === 2) return 'Berawan Sebagian';
  if (k === 3) return 'Berawan';
  if (k === 45 || k === 48) return 'Berkabut';
  if (k >= 51 && k <= 55) return 'Gerimis';
  if (k === 56 || k === 57) return 'Gerimis Dingin';
  if (k === 61 || k === 66) return 'Hujan Ringan';
  if (k === 63) return 'Hujan Sedang';
  if (k === 65 || k === 67) return 'Hujan Lebat';
  if (k === 80) return 'Hujan Lokal Ringan';
  if (k === 81) return 'Hujan Lokal Sedang';
  if (k === 82) return 'Hujan Lokal Lebat';
  if (k === 95 || k === 96 || k === 99) return 'Hujan Petir';
  return 'Cerah Berawan';
}

function dapatkanKoordinatWilayahBMKG(adm4, infoProv = null) {
  const cacheKoor = stateMemori.bmkgKoordinatCache || {};
  const kode = String(adm4 || '').trim();
  const kodeKec = formatKodeKemendagri(kode, 'kecamatan');
  const kodeKab = formatKodeKemendagri(kode, 'kabkota');
  const kodeProv = String(infoProv?.p || formatKodeKemendagri(kode, 'provinsi') || '').trim().slice(0, 2);

  for (const k of [kode, kodeKec, kodeKab, kodeProv]) {
    if (k && cacheKoor[k] && Number.isFinite(cacheKoor[k].lat) && Number.isFinite(cacheKoor[k].lng)) {
      return cacheKoor[k];
    }
  }
  const preset = KOORDINAT_PROVINSI_BMKG[kodeProv];
  if (preset) return { lat: preset[0], lng: preset[1] };
  return { lat: -7.79, lng: 110.36 };
}

function formatKodeKemendagri(kodeRaw, level) {
  const s = String(kodeRaw || '').trim();
  const d = s.replace(/\D/g, '');
  if (level === 'provinsi') return d.slice(0, 2) || s;
  if (level === 'kabkota') return d.length >= 4 ? `${d.slice(0, 2)}.${d.slice(2, 4)}` : s;
  if (level === 'kecamatan') return d.length >= 6 ? `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4, 6)}` : s;
  if (level === 'desa') return d.length >= 10 ? `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4, 6)}.${d.slice(6, 10)}` : s;
  return s;
}

async function fetchJsonDenganTimeout(url, timeoutMs = 8000) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function normalisasiDaftarWilayah(items, level) {
  if (!Array.isArray(items)) return [];
  const cacheKoor = stateMemori.bmkgKoordinatCache || (stateMemori.bmkgKoordinatCache = {});
  return items
    .map(item => {
      const kode = formatKodeKemendagri(item.code || item.id || item.kode, level);
      const nama = String(item.name || item.nama || '').trim();
      const lat = Number(item.lat ?? item.latitude);
      const lng = Number(item.lng ?? item.lon ?? item.longitude);
      if (kode && Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
        cacheKoor[kode] = { lat, lng };
        return { kode, nama, lat, lng };
      }
      return { kode, nama };
    })
    .filter(x => x.kode && x.nama)
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
}

async function ambilDaftarWilayahBMKG(level, kodeInduk = '') {
  const cache = stateMemori.bmkgWilayahCache;
  const induk = String(kodeInduk || '').trim();
  if (level === 'provinsi' && Array.isArray(cache.provinsi) && cache.provinsi.length) {
    return cache.provinsi;
  }
  if (level !== 'provinsi' && induk && Array.isArray(cache[level]?.[induk]) && cache[level][induk].length) {
    return cache[level][induk];
  }

  const indukAngka = induk.replace(/\D/g, '');
  let daftar = [];

  // Sumber 1: Emsifa API Wilayah Indonesia v2 (GitHub Pages bebas CORS, 38 Provinsi, kode ADM4 bertitik + lat/lng)
  const indukTitik = level === 'kabkota'
    ? formatKodeKemendagri(induk, 'provinsi')
    : level === 'kecamatan'
      ? formatKodeKemendagri(induk, 'kabkota')
      : level === 'desa'
        ? formatKodeKemendagri(induk, 'kecamatan')
        : '';
  try {
    const urlW1 = level === 'provinsi'
      ? 'https://www.emsifa.com/api-wilayah-indonesia/v2/provinces.json'
      : level === 'kabkota'
        ? `https://www.emsifa.com/api-wilayah-indonesia/v2/regencies/${encodeURIComponent(indukTitik)}.json`
        : level === 'kecamatan'
          ? `https://www.emsifa.com/api-wilayah-indonesia/v2/districts/${encodeURIComponent(indukTitik)}.json`
          : `https://www.emsifa.com/api-wilayah-indonesia/v2/villages/${encodeURIComponent(indukTitik)}.json`;
    const json1 = await fetchJsonDenganTimeout(urlW1, 7000);
    daftar = normalisasiDaftarWilayah(json1?.data || json1, level);
  } catch (_) {}

  // Sumber 2 (Fallback CORS GitHub Pages): ibnux/data-indonesia (kode Kemendagri tanpa titik)
  if (!daftar.length) {
    try {
      const urlW2 = level === 'provinsi'
        ? 'https://ibnux.github.io/data-indonesia/propinsi.json'
        : level === 'kabkota'
          ? `https://ibnux.github.io/data-indonesia/kabupaten/${encodeURIComponent(indukAngka)}.json`
          : level === 'kecamatan'
            ? `https://ibnux.github.io/data-indonesia/kecamatan/${encodeURIComponent(indukAngka)}.json`
            : `https://ibnux.github.io/data-indonesia/kelurahan/${encodeURIComponent(indukAngka)}.json`;
      const json2 = await fetchJsonDenganTimeout(urlW2, 7000);
      daftar = normalisasiDaftarWilayah(json2, level);
    } catch (_) {}
  }

  // Sumber 3 (Fallback lokal preset 38 provinsi agar dropdown tidak pernah kosong saat offline)
  if (!daftar.length) {
    if (level === 'provinsi') {
      daftar = PRESET_WILAYAH_BMKG.map(x => ({ kode: x.p, nama: x.pn })).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    } else if (level === 'kabkota') {
      daftar = PRESET_WILAYAH_BMKG.filter(x => x.p === induk).map(x => ({ kode: x.k, nama: x.kn }));
    } else if (level === 'kecamatan') {
      daftar = PRESET_WILAYAH_BMKG.filter(x => x.k === induk).map(x => ({ kode: x.c, nama: x.cn }));
    } else if (level === 'desa') {
      daftar = PRESET_WILAYAH_BMKG.filter(x => x.c === induk).map(x => ({ kode: x.d, nama: x.dn }));
    }
  }

  if (daftar.length) {
    if (level === 'provinsi') cache.provinsi = daftar;
    else if (induk) cache[level][induk] = daftar;
  }
  return daftar;
}

function isiOpsiSelectWilayah(el, daftar, placeholder, nilaiTerpilih = '') {
  if (!el) return;
  const opsi = [`<option value="">${esc(placeholder)}</option>`]
    .concat((daftar || []).map(item => `<option value="${esc(item.kode)}">${esc(item.nama)}</option>`));
  el.innerHTML = opsi.join('');
  el.disabled = !daftar || !daftar.length;
  if (nilaiTerpilih && (daftar || []).some(item => item.kode === nilaiTerpilih)) {
    el.value = nilaiTerpilih;
  }
}

async function resolusiAdm4DariKabKota(kabKode) {
  const kodeKab = formatKodeKemendagri(kabKode, 'kabkota');
  const daftarKec = await ambilDaftarWilayahBMKG('kecamatan', kodeKab);
  for (const kec of daftarKec.slice(0, 3)) {
    const daftarDesa = await ambilDaftarWilayahBMKG('desa', kec.kode);
    if (daftarDesa.length) {
      return {
        adm4: daftarDesa[0].kode,
        kecNama: kec.nama,
        desaNama: daftarDesa[0].nama
      };
    }
  }
  const preset = PRESET_WILAYAH_BMKG.find(x => x.k === kodeKab || x.p === kodeKab.slice(0, 2));
  if (preset) {
    return { adm4: preset.d, kecNama: preset.cn, desaNama: preset.dn };
  }
  throw new Error('Kode ADM4 BMKG tidak ditemukan untuk kabupaten/kota yang dipilih.');
}

function normalisasiJamTarikBMKG(nilaiRaw) {
  const m = String(nilaiRaw || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return '06:00';
  const hh = Math.min(23, Math.max(0, Number(m[1])));
  const mm = Math.min(59, Math.max(0, Number(m[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function waktuSekarangWIB() {
  const wib = new Date(Date.now() + 7 * 3600000);
  return {
    tanggal: wib.toISOString().slice(0, 10),
    jamMenit: wib.toISOString().slice(11, 16)
  };
}

function ubahIsoKeTanggalWIB(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() + 7 * 3600000).toISOString().slice(0, 10);
}

function perbaruiProgresBMKG(tampil, selesai = 0, total = 38, teksInfo = '') {
  const box = document.getElementById('m7-bmkg-progres-box');
  const teksEl = document.getElementById('m7-bmkg-progres-teks');
  const persenEl = document.getElementById('m7-bmkg-progres-persen');
  const barEl = document.getElementById('m7-bmkg-progres-bar');
  if (!box) return;
  box.classList.toggle('dnc-disembunyikan', !tampil);
  if (!tampil) return;
  const pct = total > 0 ? Math.min(100, Math.round((selesai / total) * 100)) : 0;
  if (teksEl) teksEl.textContent = teksInfo || `Menarik cuaca provinsi ${selesai}/${total}...`;
  if (persenEl) persenEl.textContent = `${pct}%`;
  if (barEl) barEl.style.width = `${pct}%`;
}

function parseResponBmkgJson(json, kode, infoProv = null, sumber = 'BMKG (Proxy GAS)') {
  const lokasi = json?.lokasi || json?.data?.[0]?.lokasi || {};
  const kodeProv = String(infoProv?.p || kode.slice(0, 2)).trim().slice(0, 2);
  const presetCocok = PRESET_WILAYAH_BMKG.find(x => x.p === kodeProv);
  const namaProv = infoProv?.pn || lokasi.provinsi || presetCocok?.pn || '';
  const namaWilayah = [lokasi.desa || lokasi.kecamatan, lokasi.kotkab || namaProv].filter(Boolean).join(', ') || kode;
  const blokCuaca = json?.data?.[0]?.cuaca || [];
  const flat = Array.isArray(blokCuaca) ? blokCuaca.flat() : [];
  if (!flat.length) throw new Error('Data prakiraan cuaca BMKG kosong untuk kode wilayah tersebut.');

  const waktuSync = new Date().toISOString();
  const perTanggal = new Map();
  for (const item of flat) {
    const tgl = String(item.local_datetime || item.datetime || '').slice(0, 10);
    if (!tgl) continue;
    const jam = Number(String(item.local_datetime || '').slice(11, 13)) || 12;
    const slot = jam < 11 ? 'Pagi' : (jam < 16 ? 'Siang' : 'Malam');
    if (!perTanggal.has(tgl) || (jam >= 9 && jam <= 14)) {
      perTanggal.set(tgl, {
        kode_provinsi: kodeProv,
        nama_provinsi: namaProv,
        kode_wilayah_adm4: kode,
        nama_wilayah: namaWilayah,
        tanggal_prakiraan: tgl,
        slot_waktu: slot,
        kondisi_cuaca: item.weather_desc || 'Cerah Berawan',
        kode_ikon_cuaca: String(item.weather ?? ''),
        suhu_celcius: Number.isFinite(Number(item.t)) ? Math.round(Number(item.t)) : 28,
        kelembapan_persen: Number.isFinite(Number(item.hu)) ? Math.round(Number(item.hu)) : 75,
        disinkronkan_pada: waktuSync
      });
    }
  }
  const hasil = Array.from(perTanggal.values()).slice(0, 3);
  if (!hasil.length) throw new Error('Format tanggal prakiraan cuaca BMKG tidak terbaca.');
  return { kode, kodeProv, namaProv, namaWilayah, hasil, waktuSync, sumber };
}

async function ambilPrakiraanViaProxyGAS(kode, gasUrl, infoProv = null, timeoutMs = 15000) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ aksi: 'bmkg_cuaca', adm4: kode }),
      signal: ctrl ? ctrl.signal : undefined
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} proxy GAS`);
    const payload = await res.json();
    if (payload && payload.ok === false) {
      const pesan = String(payload.pesan || payload.error || 'Proxy GAS menolak permintaan BMKG.');
      const err = new Error(pesan);
      if (/tidak dikenal|tidak didukung|invalid action|unknown/i.test(pesan)) {
        err.gasActionUnsupported = true;
      }
      throw err;
    }
    const rawBmkg = (payload && payload.ok === true && payload.data) ? payload.data : payload;
    return parseResponBmkgJson(rawBmkg, kode, infoProv, 'BMKG (Proxy GAS)');
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function ambilPrakiraanDariOpenMeteo(kode, infoProv = null) {
  const kodeProv = String(infoProv?.p || kode.slice(0, 2)).trim().slice(0, 2);
  const presetCocok = PRESET_WILAYAH_BMKG.find(x => x.p === kodeProv);
  const presetDesa = PRESET_WILAYAH_BMKG.find(x => x.d === kode);
  const cacheW = stateMemori.bmkgWilayahCache || {};
  const kodeKab = formatKodeKemendagri(kode, 'kabkota');
  const kodeKec = formatKodeKemendagri(kode, 'kecamatan');
  const namaProv = infoProv?.pn || presetCocok?.pn || (cacheW.provinsi || []).find(x => x.kode === kodeProv)?.nama || '';
  const namaDesaCache = (cacheW.desa?.[kodeKec] || []).find(x => x.kode === kode)?.nama || '';
  const namaKabCache = (cacheW.kabkota?.[kodeProv] || []).find(x => x.kode === kodeKab)?.nama || '';
  const namaWilayah = presetDesa
    ? `${presetDesa.dn}, ${presetDesa.kn}`
    : ([namaDesaCache, namaKabCache || namaProv].filter(Boolean).join(', ') || presetCocok?.kn || namaProv || kode);

  const koor = dapatkanKoordinatWilayahBMKG(kode, infoProv);
  const urlOM = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(koor.lat)}&longitude=${encodeURIComponent(koor.lng)}&hourly=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FJakarta&forecast_days=3`;
  const json = await fetchJsonDenganTimeout(urlOM, 12000);
  const waktuArr = json?.hourly?.time;
  const suhuArr = json?.hourly?.temperature_2m;
  const rhArr = json?.hourly?.relative_humidity_2m;
  const wmoArr = json?.hourly?.weather_code;
  if (!Array.isArray(waktuArr) || !waktuArr.length) {
    throw new Error('Data prakiraan cuaca Open-Meteo kosong untuk koordinat wilayah tersebut.');
  }

  const waktuSync = new Date().toISOString();
  const perTanggal = new Map();
  for (let i = 0; i < waktuArr.length; i++) {
    const dt = String(waktuArr[i] || '');
    const tgl = dt.slice(0, 10);
    if (!tgl) continue;
    const jam = Number(dt.slice(11, 13));
    const slot = jam < 11 ? 'Pagi' : (jam < 16 ? 'Siang' : 'Malam');
    const prev = perTanggal.get(tgl);
    const jarakSiang = Math.abs((Number.isFinite(jam) ? jam : 12) - 12);
    if (!prev || jarakSiang < prev._jarak) {
      const kodeWmo = wmoArr?.[i] ?? 1;
      perTanggal.set(tgl, {
        _jarak: jarakSiang,
        row: {
          kode_provinsi: kodeProv,
          nama_provinsi: namaProv,
          kode_wilayah_adm4: kode,
          nama_wilayah: namaWilayah,
          tanggal_prakiraan: tgl,
          slot_waktu: slot,
          kondisi_cuaca: petakanKodeCuacaWMO(kodeWmo),
          kode_ikon_cuaca: String(kodeWmo),
          suhu_celcius: Number.isFinite(Number(suhuArr?.[i])) ? Math.round(Number(suhuArr[i])) : 28,
          kelembapan_persen: Number.isFinite(Number(rhArr?.[i])) ? Math.round(Number(rhArr[i])) : 75,
          disinkronkan_pada: waktuSync
        }
      });
    }
  }
  const hasil = Array.from(perTanggal.values()).map(x => x.row).slice(0, 3);
  if (!hasil.length) throw new Error('Format tanggal prakiraan cuaca Open-Meteo tidak terbaca.');
  return { kode, kodeProv, namaProv, namaWilayah, hasil, waktuSync, sumber: 'Open-Meteo' };
}

async function ambilPrakiraanDariApiBMKG(adm4, infoProv = null, opsi = {}) {
  const kode = String(adm4 || '').trim();
  if (!kode) throw new Error('Kode wilayah ADM4 BMKG wajib diisi.');

  const gasUrl = String(stateMemori.pengaturan?.gas_reset_sandi_url || '').trim();
  const statusGas = opsi?.statusGas || null;
  const gasValid = /^https:\/\/script\.google\.com\/macros\/s\//i.test(gasUrl);

  // Tier 1: API resmi BMKG melalui proxy Web App GAS (bebas CORS)
  if (opsi?.izinkanGasProxy !== false && gasValid && !statusGas?.nonaktif) {
    try {
      const hasilGas = await ambilPrakiraanViaProxyGAS(kode, gasUrl, infoProv, 15000);
      if (statusGas) statusGas.gagalBeruntun = 0;
      return hasilGas;
    } catch (err) {
      if (statusGas) {
        if (err?.gasActionUnsupported) {
          statusGas.nonaktif = true;
        } else {
          statusGas.gagalBeruntun = (statusGas.gagalBeruntun || 0) + 1;
          if (statusGas.gagalBeruntun >= 3) statusGas.nonaktif = true;
        }
      }
    }
  }

  // Tier 2: Fallback otomatis Open-Meteo (bebas CORS, tanpa API key)
  return await ambilPrakiraanDariOpenMeteo(kode, infoProv);
}

async function muatRiwayatBMKG() {
  let rows = [];
  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    rows = [...(memoriPreview.riwayat_tarik_bmkg || [])].sort(
      (a, b) => new Date(b.waktu_tarik || b.dibuat_pada || 0) - new Date(a.waktu_tarik || a.dibuat_pada || 0)
    );
  } else {
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb
      .from('riwayat_tarik_bmkg')
      .select('*')
      .order('waktu_tarik', { ascending: false })
      .limit(50);
    if (!error && Array.isArray(data)) rows = data;
  }
  stateMemori.bmkgRiwayat = rows;
  const idValid = new Set(rows.map(r => r.id));
  stateMemori.bmkgRiwayatDipilih = new Set(
    Array.from(stateMemori.bmkgRiwayatDipilih).filter(id => idValid.has(id))
  );
  renderTabelRiwayatBMKG();
  return rows;
}

function perbaruiBarAksiRiwayatBMKG() {
  const total = stateMemori.bmkgRiwayat.length;
  const dipilih = stateMemori.bmkgRiwayatDipilih.size;
  const infoEl = document.getElementById('m7-bmkg-riwayat-info');
  const btnHapus = document.getElementById('btn-m7-hapus-riwayat-bmkg');
  const cekSemua = document.getElementById('m7-bmkg-pilih-semua');
  if (infoEl) infoEl.textContent = `${dipilih} riwayat dipilih`;
  if (btnHapus) btnHapus.disabled = dipilih === 0;
  if (cekSemua) {
    cekSemua.disabled = total === 0;
    cekSemua.checked = total > 0 && dipilih === total;
    cekSemua.indeterminate = dipilih > 0 && dipilih < total;
  }
}

function renderTabelRiwayatBMKG() {
  const tbody = document.getElementById('m7-tbody-riwayat-bmkg');
  if (!tbody) return;
  const daftar = stateMemori.bmkgRiwayat || [];
  if (!daftar.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="dnc-tabel-kosong">Belum ada riwayat penarikan data cuaca BMKG.</td></tr>';
    perbaruiBarAksiRiwayatBMKG();
    return;
  }

  tbody.innerHTML = daftar.map(r => {
    const terpilih = stateMemori.bmkgRiwayatDipilih.has(r.id);
    const berhasil = Number(r.berhasil_provinsi) || 0;
    const total = Number(r.total_provinsi) || 0;
    const gagal = Number(r.gagal_provinsi) || 0;
    const totalBaris = Number(r.total_baris) || 0;
    const status = r.status_tarik || 'Selesai';
    const kelasStatus = status === 'Selesai'
      ? 'dnc-badge-sukses'
      : (status === 'Sebagian' ? 'dnc-badge-peringatan' : 'dnc-badge-bahaya');
    const pemicu = r.pemicu || 'Manual';
    const kelasPemicu = teks(pemicu).includes('otomatis') ? 'dnc-badge-primer' : 'dnc-badge-netral';
    const infoJadwal = r.jadwal_jam ? `Jadwal ${r.jadwal_jam} WIB` : 'Eksekusi langsung';
    return `
      <tr>
        <td class="dnc-tabel-cek" data-label="Pilih">
          <input type="checkbox" class="cek-riwayat-bmkg" data-id="${esc(r.id)}" ${terpilih ? 'checked' : ''} aria-label="Pilih riwayat ${esc(formatTanggalWaktu(r.waktu_tarik || r.dibuat_pada))}">
        </td>
        <td data-label="Waktu Penarikan">
          <strong>${esc(formatTanggalWaktu(r.waktu_tarik || r.dibuat_pada))}</strong>
          <div style="font-size:12px;color:var(--text-muted);">${esc(r.oleh_pengguna || 'Sistem')}</div>
        </td>
        <td data-label="Pemicu & Jadwal">
          <span class="dnc-badge ${kelasPemicu}">${esc(pemicu)}</span>
          <div style="font-size:12px;color:var(--text-muted);margin-top:3px;">${esc(infoJadwal)}</div>
        </td>
        <td data-label="Cakupan Provinsi">
          <strong>${berhasil}/${total}</strong> provinsi
          <div style="font-size:12px;color:var(--text-muted);">${totalBaris} baris prakiraan${gagal > 0 ? ` • ${gagal} gagal` : ''}</div>
        </td>
        <td data-label="Status">
          <span class="dnc-badge ${kelasStatus}">${esc(status)}</span>
        </td>
        <td data-label="Ringkasan">
          <span style="font-size:12.5px;color:var(--text-muted);">${esc(r.ringkasan || '-')}</span>
        </td>
      </tr>
    `;
  }).join('');

  perbaruiBarAksiRiwayatBMKG();
}

async function hapusRiwayatBMKGTerpilih() {
  const ids = Array.from(stateMemori.bmkgRiwayatDipilih);
  if (!ids.length) {
    tampilkanToast('Pilih minimal satu riwayat penarikan terlebih dahulu.', 'peringatan');
    return;
  }
  const ya = await konfirmasiAksi(
    'Hapus Riwayat Penarikan BMKG?',
    `Anda akan menghapus ${ids.length} riwayat penarikan beserta seluruh data prakiraan cuaca yang terkait dengannya. Lanjutkan?`,
    'Ya, Hapus Terpilih'
  );
  if (!ya) return;

  const tglWibSekarang = waktuSekarangWIB().tanggal;
  const idSetHapus = new Set(ids);
  const hapusAutoHariIni = (stateMemori.bmkgRiwayat || []).some(r =>
    idSetHapus.has(r.id) &&
    String(r.pemicu || '').toLowerCase().startsWith('otomatis') &&
    ubahIsoKeTanggalWIB(r.waktu_tarik || r.dibuat_pada) === tglWibSekarang
  );

  if (IS_PREVIEW) {
    memoriPreview.riwayat_tarik_bmkg = (memoriPreview.riwayat_tarik_bmkg || []).filter(r => !idSetHapus.has(r.id));
    memoriPreview.prakiraan_cuaca = (memoriPreview.prakiraan_cuaca || []).filter(c => !idSetHapus.has(c.riwayat_id));
  } else {
    const sb = await inisialisasiSupabase();
    const { error: errCuaca } = await sb.from('prakiraan_cuaca').delete().in('riwayat_id', ids);
    if (errCuaca) throw new Error(terjemahkanErrorPg(errCuaca));
    const { error: errRiw } = await sb.from('riwayat_tarik_bmkg').delete().in('id', ids);
    if (errRiw) throw new Error(terjemahkanErrorPg(errRiw));
  }

  if (hapusAutoHariIni) {
    try { await DB.simpanBanyakPengaturan({ bmkg_terakhir_auto_tgl: '' }); } catch (_) {}
    try { localStorage.removeItem('dnc_bmkg_auto_tgl'); } catch (_) {}
    stateMemori.bmkgAutoLog = { status: '', waktu: '', pesan: '' };
  }

  stateMemori.bmkgRiwayatDipilih.clear();
  await Promise.all([muatRiwayatBMKG(), muatCuacaBMKG()]);
  isiFormPengaturanM7(false);
  tampilkanToast(`${ids.length} riwayat penarikan BMKG dan data prakiraannya berhasil dihapus.`, 'sukses');
}

async function sinkronkanCuaca38Provinsi({ pemicu = 'Manual', jadwalJam = '', tampilkanProgres = true } = {}) {
  if (stateMemori.bmkgAutoSedangJalan) {
    throw new Error('Penarikan cuaca BMKG sedang berjalan. Tunggu hingga selesai.');
  }
  stateMemori.bmkgAutoSedangJalan = true;

  const adm4Default = String(stateMemori.pengaturan?.bmkg_kode_adm4 || '').trim();
  const provDefault = adm4Default.slice(0, 2);
  const daftarTarget = PRESET_WILAYAH_BMKG.map(preset => ({
    p: preset.p,
    pn: preset.pn,
    adm4: (adm4Default && preset.p === provDefault) ? adm4Default : preset.d
  }));

  const totalProv = daftarTarget.length;
  let selesai = 0;
  let berhasilProv = 0;
  let jumlahGas = 0;
  let jumlahOpenMeteo = 0;
  const statusGas = { nonaktif: false, gagalBeruntun: 0 };
  const daftarGagal = [];
  const semuaBaris = [];
  let infoWilayahDefault = null;

  if (tampilkanProgres) {
    perbaruiProgresBMKG(true, 0, totalProv, `Menyiapkan penarikan ${totalProv} provinsi...`);
  }

  try {
    const indeksAntrean = { nilai: 0 };
    const ambilSatuProvinsi = async target => {
      try {
        return await ambilPrakiraanDariApiBMKG(target.adm4, target, { statusGas });
      } catch (err) {
        const presetFallback = PRESET_WILAYAH_BMKG.find(x => x.p === target.p);
        const kodeUlang = (presetFallback && presetFallback.d !== target.adm4) ? presetFallback.d : '';
        if (!kodeUlang) throw err;
        return await ambilPrakiraanDariApiBMKG(kodeUlang, target, { statusGas });
      }
    };

    const jalankanWorker = async () => {
      while (indeksAntrean.nilai < totalProv) {
        const idx = indeksAntrean.nilai++;
        const target = daftarTarget[idx];
        try {
          const resProv = await ambilSatuProvinsi(target);
          berhasilProv++;
          if (String(resProv.sumber || '').includes('GAS')) jumlahGas++;
          else jumlahOpenMeteo++;
          semuaBaris.push(...resProv.hasil);
          if (target.p === provDefault) infoWilayahDefault = resProv;
        } catch (_) {
          daftarGagal.push(target.pn);
        } finally {
          selesai++;
          if (tampilkanProgres) {
            perbaruiProgresBMKG(true, selesai, totalProv, `Menarik ${target.pn} (${selesai}/${totalProv})...`);
          }
        }
      }
    };

    const jumlahWorker = 4;
    await Promise.all(Array.from({ length: jumlahWorker }, () => jalankanWorker()));

    const gagalProv = daftarGagal.length;
    if (!semuaBaris.length) {
      throw new Error('Gagal menarik prakiraan cuaca dari proxy GAS BMKG maupun Open-Meteo untuk seluruh 38 provinsi. Periksa koneksi internet.');
    }

    const sumberLabel = (jumlahGas > 0 && jumlahOpenMeteo > 0)
      ? `BMKG Proxy GAS (${jumlahGas}) + Open-Meteo (${jumlahOpenMeteo})`
      : (jumlahGas > 0 ? 'BMKG via Proxy GAS' : 'Open-Meteo (fallback bebas CORS)');

    const sekarangIso = new Date().toISOString();
    const riwayatId = buatUUID();
    const statusTarik = gagalProv === 0 ? 'Selesai' : (berhasilProv > 0 ? 'Sebagian' : 'Gagal');
    const ringkasan = gagalProv === 0
      ? `38/38 provinsi berhasil (${semuaBaris.length} baris prakiraan 3 hari) • ${sumberLabel}`
      : `${berhasilProv}/${totalProv} provinsi berhasil • ${sumberLabel}; gagal: ${daftarGagal.slice(0, 4).join(', ')}${daftarGagal.length > 4 ? ' dll.' : ''}`;

    const recordRiwayat = {
      id: riwayatId,
      dibuat_pada: sekarangIso,
      waktu_tarik: sekarangIso,
      pemicu,
      jadwal_jam: jadwalJam || (pemicu === 'Otomatis' ? normalisasiJamTarikBMKG(stateMemori.pengaturan?.bmkg_jam_tarik) : ''),
      total_provinsi: totalProv,
      berhasil_provinsi: berhasilProv,
      gagal_provinsi: gagalProv,
      total_baris: semuaBaris.length,
      status_tarik: statusTarik,
      ringkasan,
      oleh_pengguna: stateMemori.userAktif?.nama_lengkap || stateMemori.userAktif?.email || 'Sistem Otomatis'
    };

    const barisSiapSimpan = semuaBaris.map(r => ({
      ...r,
      riwayat_id: riwayatId,
      disinkronkan_pada: sekarangIso
    }));

    if (tampilkanProgres) {
      perbaruiProgresBMKG(true, totalProv, totalProv, `Menyimpan ${barisSiapSimpan.length} baris cuaca & riwayat ke database...`);
    }

    const tglWib = waktuSekarangWIB().tanggal;
    const isPemicuOtomatis = String(pemicu || '').toLowerCase().startsWith('otomatis');
    const kunciAutoHariIni = isPemicuOtomatis
      ? buatKunciAutoSyncBMKG(tglWib, recordRiwayat.jadwal_jam || stateMemori.pengaturan?.bmkg_jam_tarik)
      : '';

    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      memoriPreview.riwayat_tarik_bmkg = [recordRiwayat, ...(memoriPreview.riwayat_tarik_bmkg || [])];
      memoriPreview.prakiraan_cuaca = [
        ...barisSiapSimpan.map(r => ({ id: buatUUID(), dibuat_pada: sekarangIso, ...r })),
        ...(memoriPreview.prakiraan_cuaca || [])
      ];
      const setObj = {};
      if (isPemicuOtomatis) setObj.bmkg_terakhir_auto_tgl = kunciAutoHariIni;
      if (infoWilayahDefault) {
        setObj.bmkg_kode_adm4 = infoWilayahDefault.kode;
        setObj.bmkg_nama_wilayah = infoWilayahDefault.namaWilayah;
      }
      if (Object.keys(setObj).length) await DB.simpanBanyakPengaturan(setObj);
    } else {
      const sb = await inisialisasiSupabase();
      const { error: errRiw } = await sb.from('riwayat_tarik_bmkg').insert([recordRiwayat]);
      if (errRiw) {
        throw new Error(`Gagal menyimpan riwayat BMKG (${terjemahkanErrorPg(errRiw)}). Pastikan migrasi SQL BMKG 38 provinsi sudah dijalankan.`);
      }

      // Pastikan dalam 1 batch payload tidak ada duplikat (kode_wilayah_adm4, tanggal_prakiraan, slot_waktu)
      const dedupedAll = Array.from(
        new Map(
          barisSiapSimpan.map((item) => [
            `${item.kode_wilayah_adm4}|${item.tanggal_prakiraan}|${item.slot_waktu}`,
            item
          ])
        ).values()
      );

      for (let i = 0; i < dedupedAll.length; i += 100) {
        const chunk = dedupedAll.slice(i, i + 100);
        const { error: errIns } = await sb
          .from('prakiraan_cuaca')
          .upsert(chunk, {
            onConflict: 'kode_wilayah_adm4,tanggal_prakiraan,slot_waktu',
            ignoreDuplicates: false
          })
          .select();
        if (errIns) {
          await sb.from('riwayat_tarik_bmkg').delete().eq('id', riwayatId);
          throw new Error(`Gagal menyimpan data prakiraan 38 provinsi (${terjemahkanErrorPg(errIns)}).`);
        }
      }

      const pasanganSet = {};
      if (isPemicuOtomatis) pasanganSet.bmkg_terakhir_auto_tgl = kunciAutoHariIni;
      if (infoWilayahDefault) {
        pasanganSet.bmkg_kode_adm4 = infoWilayahDefault.kode;
        pasanganSet.bmkg_nama_wilayah = infoWilayahDefault.namaWilayah;
      }
      if (Object.keys(pasanganSet).length) await DB.simpanBanyakPengaturan(pasanganSet);
    }

    if (isPemicuOtomatis && kunciAutoHariIni) {
      try { localStorage.setItem('dnc_bmkg_auto_tgl', kunciAutoHariIni); } catch (_) {}
    }
    await Promise.all([muatRiwayatBMKG(), muatCuacaBMKG()]);
    if (stateMemori.menuAktif === 'dnc-m7') {
      isiFormPengaturanM7(false);
    }
    return { recordRiwayat, berhasilProv, gagalProv, totalBaris: barisSiapSimpan.length, sumberLabel };
  } finally {
    stateMemori.bmkgAutoSedangJalan = false;
    if (tampilkanProgres) {
      setTimeout(() => perbaruiProgresBMKG(false), 1200);
    }
  }
}

async function sinkronkanCuacaBMKGManual(adm4) {
  const { kode, kodeProv, namaProv, namaWilayah, hasil, sumber } = await ambilPrakiraanDariApiBMKG(adm4);
  const sekarangIso = new Date().toISOString();
  const riwayatId = buatUUID();
  const recordRiwayat = {
    id: riwayatId,
    dibuat_pada: sekarangIso,
    waktu_tarik: sekarangIso,
    pemicu: 'Manual 1 Wilayah',
    jadwal_jam: '',
    total_provinsi: 1,
    berhasil_provinsi: 1,
    gagal_provinsi: 0,
    total_baris: hasil.length,
    status_tarik: 'Selesai',
    ringkasan: `${namaWilayah} (${namaProv || kodeProv}) • ${hasil.length} hari prakiraan • ${sumber || 'Open-Meteo'}`,
    oleh_pengguna: stateMemori.userAktif?.nama_lengkap || stateMemori.userAktif?.email || 'Admin'
  };
  const barisSiap = hasil.map(r => ({
    ...r,
    kode_provinsi: kodeProv,
    nama_provinsi: namaProv,
    riwayat_id: riwayatId,
    disinkronkan_pada: sekarangIso
  }));

  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    memoriPreview.riwayat_tarik_bmkg = [recordRiwayat, ...(memoriPreview.riwayat_tarik_bmkg || [])];
    memoriPreview.prakiraan_cuaca = [
      ...barisSiap.map(r => ({ id: buatUUID(), dibuat_pada: sekarangIso, ...r })),
      ...(memoriPreview.prakiraan_cuaca || [])
    ];
    await DB.simpanBanyakPengaturan({
      bmkg_kode_adm4: kode,
      bmkg_nama_wilayah: namaWilayah
    });
    await Promise.all([muatRiwayatBMKG(), muatCuacaBMKG()]);
    return barisSiap;
  }

  const sb = await inisialisasiSupabase();
  await DB.simpanBanyakPengaturan({
    bmkg_kode_adm4: kode,
    bmkg_nama_wilayah: namaWilayah
  });

  const { error: errRiw } = await sb.from('riwayat_tarik_bmkg').insert([recordRiwayat]);
  if (errRiw) throw new Error(terjemahkanErrorPg(errRiw));

  // Pastikan dalam 1 batch payload tidak ada duplikat (kode_wilayah_adm4, tanggal_prakiraan, slot_waktu)
  const dedupedRows = Array.from(
    new Map(
      barisSiap.map((item) => [
        `${item.kode_wilayah_adm4}|${item.tanggal_prakiraan}|${item.slot_waktu}`,
        item
      ])
    ).values()
  );

  const { error: errIns } = await sb
    .from('prakiraan_cuaca')
    .upsert(dedupedRows, {
      onConflict: 'kode_wilayah_adm4,tanggal_prakiraan,slot_waktu',
      ignoreDuplicates: false
    })
    .select();
  if (errIns) {
    await sb.from('riwayat_tarik_bmkg').delete().eq('id', riwayatId);
    throw new Error(terjemahkanErrorPg(errIns));
  }

  await Promise.all([muatRiwayatBMKG(), muatCuacaBMKG()]);
  return barisSiap;
}

function buatKunciAutoSyncBMKG(tanggalWib, jamTarik) {
  return `${String(tanggalWib || '').trim()}|${normalisasiJamTarikBMKG(jamTarik)}`;
}

function cariRiwayatAutoSyncHariIni(jamTarik, tglWib) {
  const jamNorm = normalisasiJamTarikBMKG(jamTarik);
  return (stateMemori.bmkgRiwayat || []).find(r => {
    const pemicuLower = String(r.pemicu || '').toLowerCase();
    if (!pemicuLower.startsWith('otomatis')) return false;
    if (Number(r.berhasil_provinsi) < 30) return false;
    if (ubahIsoKeTanggalWIB(r.waktu_tarik || r.dibuat_pada) !== tglWib) return false;
    const jamRiw = String(r.jadwal_jam || '').trim();
    return !jamRiw || normalisasiJamTarikBMKG(jamRiw) === jamNorm;
  }) || null;
}

function apakahAutoSyncSudahJalanHariIni(jamTarik, tglWib) {
  const s = stateMemori.pengaturan || {};
  const kunciHariIni = buatKunciAutoSyncBMKG(tglWib, jamTarik);
  let tglLokal = '';
  try { tglLokal = localStorage.getItem('dnc_bmkg_auto_tgl') || ''; } catch (_) {}

  if (String(s.bmkg_terakhir_auto_tgl || '').trim() === kunciHariIni) return true;
  if (tglLokal === kunciHariIni) return true;
  return Boolean(cariRiwayatAutoSyncHariIni(jamTarik, tglWib));
}

async function cekDanJalankanAutoSyncBMKG() {
  if (stateMemori.bmkgAutoSedangJalan) return;
  const s = stateMemori.pengaturan || {};
  if (String(s.bmkg_auto_aktif) !== 'true') return;

  const jamTarik = normalisasiJamTarikBMKG(s.bmkg_jam_tarik);
  const wib = waktuSekarangWIB();
  if (wib.jamMenit < jamTarik) {
    if (stateMemori.menuAktif === 'dnc-m7') isiFormPengaturanM7(false);
    return;
  }

  const bolehTulisDb = IS_PREVIEW || stateMemori.userAktif?.role === 'admin';
  if (bolehTulisDb) {
    if (!stateMemori.bmkgRiwayat.length) {
      try { await muatRiwayatBMKG(); } catch (_) {}
    }
    if (apakahAutoSyncSudahJalanHariIni(jamTarik, wib.tanggal)) {
      if (stateMemori.menuAktif === 'dnc-m7') isiFormPengaturanM7(false);
      return;
    }

    stateMemori.bmkgAutoLog = {
      status: 'proses',
      waktu: new Date().toISOString(),
      pesan: `Menjalankan penarikan otomatis 38 provinsi jadwal ${jamTarik} WIB...`
    };
    if (stateMemori.menuAktif === 'dnc-m7') isiFormPengaturanM7(false);

    try {
      const res = await sinkronkanCuaca38Provinsi({
        pemicu: 'Otomatis',
        jadwalJam: jamTarik,
        tampilkanProgres: stateMemori.menuAktif === 'dnc-m7'
      });
      stateMemori.bmkgAutoLog = {
        status: 'sukses',
        waktu: new Date().toISOString(),
        pesan: `Berhasil otomatis ${res.berhasilProv}/38 provinsi (${res.totalBaris} baris • ${res.sumberLabel || 'tersimpan'}).`
      };
      tampilkanToast(
        `Tarik Otomatis BMKG (${jamTarik} WIB) selesai: ${res.berhasilProv}/38 provinsi diperbarui.`,
        res.gagalProv === 0 ? 'sukses' : 'peringatan'
      );
    } catch (err) {
      stateMemori.bmkgAutoLog = {
        status: 'error',
        waktu: new Date().toISOString(),
        pesan: err?.message || 'Gagal menjalankan tarik otomatis 38 provinsi.'
      };
      tampilkanToast(`Tarik Otomatis BMKG (${jamTarik} WIB) gagal: ${stateMemori.bmkgAutoLog.pesan}`, 'error');
    } finally {
      if (stateMemori.menuAktif === 'dnc-m7') isiFormPengaturanM7(false);
    }
    return;
  }

  // Pengunjung login / non-admin: refresh baca-saja wilayah aktif bila belum ada data hari ini
  const prefLokal = bacaProvinsiTerakhirLokal();
  const kodeTarget = String(stateMemori.userAktif?.kode_provinsi || prefLokal?.kode_provinsi || '').trim().slice(0, 2);
  const presetTarget = PRESET_WILAYAH_BMKG.find(x => x.p === kodeTarget);
  const adm4Baca = presetTarget?.d || String(s.bmkg_kode_adm4 || '').trim();
  if (!adm4Baca) return;

  const cuacaAktif = ambilBarisCuacaUntukProvinsi(stateMemori.cuaca, kodeTarget);
  if (cuacaAktif.length && ubahIsoKeTanggalWIB(cuacaAktif[0]?.disinkronkan_pada) === wib.tanggal) return;

  stateMemori.bmkgAutoSedangJalan = true;
  try {
    const { hasil } = await ambilPrakiraanDariApiBMKG(adm4Baca, presetTarget || null);
    stateMemori.cuaca = saringCuacaTerbaruPerProvinsi([...hasil, ...(stateMemori.cuaca || [])]);
    renderWidgetCuacaLogin();
  } catch (_) {
    // Abaikan error latar belakang baca-saja
  } finally {
    stateMemori.bmkgAutoSedangJalan = false;
  }
}

function aturJadwalAutoSyncBMKG() {
  if (stateMemori.bmkgTimer) {
    clearInterval(stateMemori.bmkgTimer);
    stateMemori.bmkgTimer = null;
  }
  if (!stateMemori.bmkgVisibilityBound) {
    stateMemori.bmkgVisibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && String(stateMemori.pengaturan?.bmkg_auto_aktif) === 'true') {
        cekDanJalankanAutoSyncBMKG();
      }
    });
  }
  if (String(stateMemori.pengaturan?.bmkg_auto_aktif) !== 'true') return;
  cekDanJalankanAutoSyncBMKG();
  stateMemori.bmkgTimer = setInterval(() => {
    cekDanJalankanAutoSyncBMKG();
  }, 30000);
}

// Info cuaca difokuskan pada halaman masuk berbasis 38 provinsi (dnc-halaman-login).

const DB = {
  async daftarPengguna() {
    if (IS_PREVIEW) return [...memoriPreview.pengguna];
    const sb = await inisialisasiSupabase();
    const kolomReferal = 'id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,kode_provinsi,asal_provinsi,total_xp,status_aktif,tier_akses,status_pembayaran,kode_ref_daftar,catatan_pembayaran,dikonfirmasi_pada,kode_referal,direferensikan_oleh,kode_referal_dipakai';
    const res = await sb.from('pengguna').select(kolomReferal).order('dibuat_pada', { ascending: false }).limit(200);
    if (!res.error) return (res.data || []).map(u => ({ ...u, tier_akses: dapatkanTierPengguna(u) }));
    const kodeErr = String(res.error.code || '');
    const msgErr = String(res.error.message || '').toLowerCase();
    if (kodeErr === '42703' || msgErr.includes('does not exist') || msgErr.includes('column')) {
      const kolomFreemium = 'id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,kode_provinsi,asal_provinsi,total_xp,status_aktif,tier_akses,status_pembayaran,kode_ref_daftar,catatan_pembayaran,dikonfirmasi_pada';
      const fbRef = await sb.from('pengguna').select(kolomFreemium).order('dibuat_pada', { ascending: false }).limit(200);
      if (!fbRef.error) return (fbRef.data || []).map(u => ({ kode_referal: '', direferensikan_oleh: null, kode_referal_dipakai: '', ...u, tier_akses: dapatkanTierPengguna(u) }));
      const kolomProv = 'id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,kode_provinsi,asal_provinsi,total_xp,status_aktif,status_pembayaran,kode_ref_daftar,catatan_pembayaran,dikonfirmasi_pada';
      const fb0 = await sb.from('pengguna').select(kolomProv).order('dibuat_pada', { ascending: false }).limit(200);
      if (!fb0.error) return (fb0.data || []).map(u => ({ ...u, tier_akses: dapatkanTierPengguna(u) }));
      const kolomQris = 'id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,total_xp,status_aktif,status_pembayaran,kode_ref_daftar,catatan_pembayaran,dikonfirmasi_pada';
      const fb1 = await sb.from('pengguna').select(kolomQris).order('dibuat_pada', { ascending: false }).limit(200);
      if (!fb1.error) return (fb1.data || []).map(u => ({ kode_provinsi: '', asal_provinsi: '', ...u, tier_akses: dapatkanTierPengguna(u) }));
      const fb2 = await sb.from('pengguna').select('id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,total_xp,status_aktif').order('dibuat_pada', { ascending: false }).limit(200);
      if (fb2.error) throw new Error(terjemahkanErrorPg(fb2.error));
      return (fb2.data || []).map(u => ({ kode_provinsi: '', asal_provinsi: '', tier_akses: 'Gratis', status_pembayaran: 'Gratis', kode_ref_daftar: '', catatan_pembayaran: '', dikonfirmasi_pada: null, ...u }));
    }
    throw new Error(terjemahkanErrorPg(res.error));
  },

  async konfirmasiLunasPengguna(userId) {
    return await DB.ubahTierPengguna(userId, 'Premium');
  },

  async ubahTierPengguna(userId, tierBaru = 'Premium') {
    const waktu = new Date().toISOString();
    const isPrem = tierBaru === 'Premium';
    const payload = isPrem
      ? { status_aktif: true, tier_akses: 'Premium', status_pembayaran: 'Lunas', dikonfirmasi_pada: waktu }
      : { status_aktif: true, tier_akses: 'Gratis', status_pembayaran: 'Gratis', catatan_pembayaran: '', dikonfirmasi_pada: null };
    let hasil;
    try {
      hasil = await DB.simpanPengguna(payload, userId);
    } catch (err) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('tier_akses') || msg.includes('column') || msg.includes('does not exist')) {
        const { tier_akses, ...tanpaTier } = payload;
        const fb = await DB.simpanPengguna(tanpaTier, userId);
        hasil = { ...fb, tier_akses: isPrem ? 'Premium' : 'Gratis' };
      } else {
        throw err;
      }
    }
    if (isPrem) {
      try {
        await DB.catatKomisiReferalOtomatis(userId);
      } catch (errRef) {
        console.warn('Pencatatan komisi referal otomatis dilewati:', errRef?.message || errRef);
      }
    }
    return hasil;
  },

  async ajukanUpgradePremium(userId, catatan) {
    if (IS_PREVIEW) {
      const u = memoriPreview.pengguna.find(x => x.id === userId);
      if (!u) throw new Error('Akun tidak ditemukan.');
      if (!u.kode_ref_daftar) u.kode_ref_daftar = buatKodeRefDaftar();
      u.catatan_pembayaran = catatan;
      if (dapatkanTierPengguna(u) !== 'Premium') {
        u.status_pembayaran = 'Menunggu Konfirmasi';
      }
      return { ...u };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_ajukan_upgrade_premium', {
      p_user_id: userId,
      p_catatan: catatan
    });
    if (error) {
      const kodeErr = String(error.code || '');
      const msgErr = String(error.message || '').toLowerCase();
      if (kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function')) {
        throw new Error('Fungsi Upgrade Premium belum aktif di database. Jalankan migrasi SQL Freemium di Supabase SQL Editor terlebih dahulu.');
      }
      throw new Error(terjemahkanErrorPg(error));
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.id) throw new Error('Data akun tidak ditemukan.');
    return { ...row, tier_akses: dapatkanTierPengguna(row) };
  },

  async cekStatusUpgradeAkun(userId) {
    if (IS_PREVIEW) {
      const u = memoriPreview.pengguna.find(x => x.id === userId);
      if (!u) throw new Error('Akun tidak ditemukan.');
      return { ...u, tier_akses: dapatkanTierPengguna(u) };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_cek_status_akun', { p_user_id: userId });
    if (error) {
      const kodeErr = String(error.code || '');
      const msgErr = String(error.message || '').toLowerCase();
      if (kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function')) {
        throw new Error('Fungsi cek status akun belum aktif di database. Jalankan migrasi SQL Freemium terlebih dahulu.');
      }
      throw new Error(terjemahkanErrorPg(error));
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.id) throw new Error('Data akun tidak ditemukan.');
    return { ...row, tier_akses: dapatkanTierPengguna(row) };
  },

  async hapusPengguna(userId) {
    if (IS_PREVIEW) {
      const idx = memoriPreview.pengguna.findIndex(x => x.id === userId);
      if (idx < 0) throw new Error('Pengguna tidak ditemukan.');
      if (memoriPreview.pengguna[idx].role === 'admin') throw new Error('Akun Admin tidak dapat dihapus dari sini.');
      memoriPreview.pengguna.splice(idx, 1);
      const sesiHapus = new Set(memoriPreview.sesi_ujian.filter(s => s.peserta_id === userId).map(s => s.id));
      memoriPreview.sesi_ujian = memoriPreview.sesi_ujian.filter(s => s.peserta_id !== userId);
      memoriPreview.jawaban_peserta = memoriPreview.jawaban_peserta.filter(j => !sesiHapus.has(j.sesi_id));
      return true;
    }
    const sb = await inisialisasiSupabase();
    const resRpc = await sb.rpc('dnc_hapus_peserta', { p_user_id: userId });
    if (!resRpc.error) return true;
    const kodeErr = String(resRpc.error.code || '');
    const msgErr = String(resRpc.error.message || '').toLowerCase();
    const belumAda = kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function') || msgErr.includes('does not exist');
    if (!belumAda) throw new Error(terjemahkanErrorPg(resRpc.error));
    const { error } = await sb.from('pengguna').delete().eq('id', userId);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return true;
  },

  async konfirmasiBayarQris(email, passwordHash, catatan) {
    if (IS_PREVIEW) {
      const u = memoriPreview.pengguna.find(x => teks(x.email) === teks(email) && x.password_hash === passwordHash);
      if (!u) throw new Error('Sesi pendaftaran tidak ditemukan. Silakan masuk ulang.');
      u.catatan_pembayaran = catatan;
      if (u.status_pembayaran !== 'Lunas') u.status_pembayaran = 'Menunggu Konfirmasi';
      return { ...u };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_konfirmasi_bayar_qris', {
      p_email: email,
      p_password_hash: passwordHash,
      p_catatan: catatan
    });
    if (error) throw new Error(terjemahkanErrorPg(error));
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.id) throw new Error('Data pendaftaran tidak ditemukan atau migrasi SQL belum dijalankan.');
    return row;
  },

  async cekStatusBayarQris(email, passwordHash) {
    if (IS_PREVIEW) {
      const u = memoriPreview.pengguna.find(x => teks(x.email) === teks(email) && x.password_hash === passwordHash);
      if (!u) throw new Error('Akun tidak ditemukan.');
      return { ...u };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_cek_status_bayar', {
      p_email: email,
      p_password_hash: passwordHash
    });
    if (error) throw new Error(terjemahkanErrorPg(error));
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.id) throw new Error('Data pendaftaran tidak ditemukan.');
    return row;
  },

  async simpanPengguna(payload, idEdit = null) {
    if (IS_PREVIEW) {
      if (idEdit) {
        const i = memoriPreview.pengguna.findIndex(x => x.id === idEdit);
        if (i < 0) throw new Error('Pengguna tidak ditemukan.');
        if (memoriPreview.pengguna.some(x => x.id !== idEdit && teks(x.email) === teks(payload.email))) {
          throw new Error('Email sudah terdaftar.');
        }
        memoriPreview.pengguna[i] = { ...memoriPreview.pengguna[i], ...payload };
        return memoriPreview.pengguna[i];
      }
      if (memoriPreview.pengguna.some(x => teks(x.email) === teks(payload.email))) {
        throw new Error('Email sudah terdaftar.');
      }
      const baru = { id: buatUUID(), dibuat_pada: new Date().toISOString(), total_xp: 0, ...payload };
      memoriPreview.pengguna.unshift(baru);
      return baru;
    }
    const sb = await inisialisasiSupabase();
    if (idEdit) {
      const { data, error } = await sb.from('pengguna').update(payload).eq('id', idEdit).select().single();
      if (error) throw new Error(terjemahkanErrorPg(error));
      return data;
    }
    const { data, error } = await sb.from('pengguna').insert(payload).select().single();
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data;
  },

  async daftarBankSoal() {
    if (IS_PREVIEW) return [...memoriPreview.bank_soal];
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('bank_soal').select('*').order('dibuat_pada', { ascending: false }).limit(500);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async simpanSoal(payload, idEdit = null) {
    if (IS_PREVIEW) {
      if (idEdit) {
        const i = memoriPreview.bank_soal.findIndex(x => x.id === idEdit);
        if (i < 0) throw new Error('Soal tidak ditemukan.');
        if (memoriPreview.bank_soal.some(x => x.id !== idEdit && teks(x.kode_soal) === teks(payload.kode_soal))) {
          throw new Error('Kode soal sudah digunakan.');
        }
        memoriPreview.bank_soal[i] = { ...memoriPreview.bank_soal[i], ...payload };
        return memoriPreview.bank_soal[i];
      }
      if (memoriPreview.bank_soal.some(x => teks(x.kode_soal) === teks(payload.kode_soal))) {
        throw new Error('Kode soal sudah digunakan.');
      }
      const baru = { id: buatUUID(), dibuat_pada: new Date().toISOString(), ...payload };
      memoriPreview.bank_soal.unshift(baru);
      return baru;
    }
    const sb = await inisialisasiSupabase();
    if (idEdit) {
      const { data, error } = await sb.from('bank_soal').update(payload).eq('id', idEdit).select().single();
      if (error) throw new Error(terjemahkanErrorPg(error));
      return data;
    }
    const { data, error } = await sb.from('bank_soal').insert(payload).select().single();
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data;
  },

  async imporBanyakSoal(daftarPayload, opsi = {}) {
    const { kembalikanSemua = false, perbaruiDuplikat = false } = opsi || {};
    const unikMap = new Map();
    for (const p of daftarPayload || []) {
      const k = teks(p.kode_soal);
      if (!k) continue;
      unikMap.set(k, p);
    }
    const daftarUnik = Array.from(unikMap.values());
    if (!daftarUnik.length) return [];

    if (IS_PREVIEW) {
      const hasil = [];
      for (const p of daftarUnik) {
        const idxAda = memoriPreview.bank_soal.findIndex(s => teks(s.kode_soal) === teks(p.kode_soal));
        if (idxAda >= 0) {
          if (perbaruiDuplikat) {
            memoriPreview.bank_soal[idxAda] = { ...memoriPreview.bank_soal[idxAda], ...p };
          }
          if (kembalikanSemua) hasil.push(memoriPreview.bank_soal[idxAda]);
          continue;
        }
        const item = { id: buatUUID(), dibuat_pada: new Date().toISOString(), ...p };
        memoriPreview.bank_soal.unshift(item);
        hasil.push(item);
      }
      return hasil;
    }

    const sb = await inisialisasiSupabase();
    const ukuranBatch = 50;
    const hasilTotal = [];
    for (let i = 0; i < daftarUnik.length; i += ukuranBatch) {
      const batch = daftarUnik.slice(i, i + ukuranBatch);
      if (perbaruiDuplikat) {
        const { data, error } = await sb.from('bank_soal').upsert(batch, { onConflict: 'kode_soal' }).select();
        if (!error) {
          hasilTotal.push(...(data || []));
          continue;
        }
      }
      const resIns = await sb.from('bank_soal').insert(batch).select();
      if (!resIns.error) {
        hasilTotal.push(...(resIns.data || []));
        continue;
      }
      if (String(resIns.error.code || '') === '23505') {
        const daftarKode = batch.map(b => b.kode_soal);
        const { data: adaDb, error: errCek } = await sb.from('bank_soal').select('*').in('kode_soal', daftarKode);
        if (errCek) throw new Error(terjemahkanErrorPg(errCek));
        const mapAda = new Map((adaDb || []).map(x => [teks(x.kode_soal), x]));
        const baru = batch.filter(b => !mapAda.has(teks(b.kode_soal)));
        if (baru.length) {
          const { data: insBaru, error: errBaru } = await sb.from('bank_soal').insert(baru).select();
          if (errBaru) throw new Error(terjemahkanErrorPg(errBaru));
          hasilTotal.push(...(insBaru || []));
        }
        if (kembalikanSemua) {
          for (const b of batch) {
            const lama = mapAda.get(teks(b.kode_soal));
            if (lama) hasilTotal.push(lama);
          }
        }
      } else {
        throw new Error(terjemahkanErrorPg(resIns.error));
      }
    }
    return hasilTotal;
  },

  async hapusAtauArsipSoal(soalId) {
    if (IS_PREVIEW) {
      const terikat = memoriPreview.paket_soal.some(ps => ps.soal_id === soalId) ||
        memoriPreview.jawaban_peserta.some(jp => jp.soal_id === soalId);
      if (terikat) {
        const s = memoriPreview.bank_soal.find(x => x.id === soalId);
        if (s) s.status_aktif = false;
        return { mode: 'arsip' };
      }
      memoriPreview.bank_soal = memoriPreview.bank_soal.filter(x => x.id !== soalId);
      return { mode: 'hapus' };
    }
    const sb = await inisialisasiSupabase();
    const { count: cPaket } = await sb.from('paket_soal').select('id', { count: 'exact', head: true }).eq('soal_id', soalId);
    const { count: cJawab } = await sb.from('jawaban_peserta').select('id', { count: 'exact', head: true }).eq('soal_id', soalId);
    if ((cPaket || 0) > 0 || (cJawab || 0) > 0) {
      const { error } = await sb.from('bank_soal').update({ status_aktif: false }).eq('id', soalId);
      if (error) throw new Error(terjemahkanErrorPg(error));
      return { mode: 'arsip' };
    }
    const { error } = await sb.from('bank_soal').delete().eq('id', soalId);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return { mode: 'hapus' };
  },

  async daftarPaket() {
    if (IS_PREVIEW) return [...memoriPreview.paket_tryout];
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('paket_tryout').select('*').order('dibuat_pada', { ascending: false }).limit(100);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async daftarPaketSoal(paketId = null) {
    if (IS_PREVIEW) {
      return paketId ? memoriPreview.paket_soal.filter(x => x.paket_id === paketId) : [...memoriPreview.paket_soal];
    }
    const sb = await inisialisasiSupabase();
    let q = sb.from('paket_soal').select('*').order('nomor_urut', { ascending: true });
    if (paketId) q = q.eq('paket_id', paketId);
    const { data, error } = await q;
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async simpanPaket(payload, idEdit = null) {
    if (IS_PREVIEW) {
      if (idEdit) {
        const i = memoriPreview.paket_tryout.findIndex(x => x.id === idEdit);
        if (i < 0) throw new Error('Paket tidak ditemukan.');
        if (memoriPreview.paket_tryout.some(x => x.id !== idEdit && teks(x.kode_paket) === teks(payload.kode_paket))) {
          throw new Error('Kode paket sudah digunakan.');
        }
        memoriPreview.paket_tryout[i] = { ...memoriPreview.paket_tryout[i], ...payload };
        return memoriPreview.paket_tryout[i];
      }
      if (memoriPreview.paket_tryout.some(x => teks(x.kode_paket) === teks(payload.kode_paket))) {
        throw new Error('Kode paket sudah digunakan.');
      }
      const baru = { id: buatUUID(), dibuat_pada: new Date().toISOString(), ...payload };
      memoriPreview.paket_tryout.unshift(baru);
      return baru;
    }
    const sb = await inisialisasiSupabase();
    const jalankan = async obj => idEdit
      ? await sb.from('paket_tryout').update(obj).eq('id', idEdit).select().single()
      : await sb.from('paket_tryout').insert(obj).select().single();
    let res = await jalankan(payload);
    if (res.error) {
      const kodeErr = String(res.error.code || '');
      const msgErr = String(res.error.message || '').toLowerCase();
      if (kodeErr === '42703' || msgErr.includes('tingkat_akses') || msgErr.includes('column')) {
        const { tingkat_akses, ...tanpaAkses } = payload;
        res = await jalankan(tanpaAkses);
      }
    }
    if (res.error) throw new Error(terjemahkanErrorPg(res.error));
    return res.data;
  },

  async simpanPemetaanSoalPaket(paketId, daftarSoalTerurut) {
    const baris = daftarSoalTerurut.map((soalId, idx) => ({
      paket_id: paketId,
      soal_id: soalId,
      nomor_urut: idx + 1
    }));
    if (IS_PREVIEW) {
      memoriPreview.paket_soal = memoriPreview.paket_soal.filter(x => x.paket_id !== paketId);
      for (const b of baris) {
        memoriPreview.paket_soal.push({ id: buatUUID(), dibuat_pada: new Date().toISOString(), ...b });
      }
      return baris;
    }
    const sb = await inisialisasiSupabase();
    const { error: errDel } = await sb.from('paket_soal').delete().eq('paket_id', paketId);
    if (errDel) throw new Error(terjemahkanErrorPg(errDel));
    if (baris.length) {
      const { error: errIns } = await sb.from('paket_soal').insert(baris);
      if (errIns) throw new Error(terjemahkanErrorPg(errIns));
    }
    return baris;
  },

  async hapusAtauTutupPaket(paketId) {
    if (IS_PREVIEW) {
      const adaSesi = memoriPreview.sesi_ujian.some(s => s.paket_id === paketId);
      if (adaSesi) {
        const p = memoriPreview.paket_tryout.find(x => x.id === paketId);
        if (p) p.status_paket = 'Ditutup';
        return { mode: 'tutup' };
      }
      memoriPreview.paket_soal = memoriPreview.paket_soal.filter(x => x.paket_id !== paketId);
      memoriPreview.paket_tryout = memoriPreview.paket_tryout.filter(x => x.id !== paketId);
      return { mode: 'hapus' };
    }
    const sb = await inisialisasiSupabase();
    const { count } = await sb.from('sesi_ujian').select('id', { count: 'exact', head: true }).eq('paket_id', paketId);
    if ((count || 0) > 0) {
      const { error } = await sb.from('paket_tryout').update({ status_paket: 'Ditutup' }).eq('id', paketId);
      if (error) throw new Error(terjemahkanErrorPg(error));
      return { mode: 'tutup' };
    }
    await sb.from('paket_soal').delete().eq('paket_id', paketId);
    const { error } = await sb.from('paket_tryout').delete().eq('id', paketId);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return { mode: 'hapus' };
  },

  async daftarSesi(filterPesertaId = null) {
    if (IS_PREVIEW) {
      let arr = [...memoriPreview.sesi_ujian];
      if (filterPesertaId) arr = arr.filter(s => s.peserta_id === filterPesertaId);
      return arr.sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada));
    }
    const sb = await inisialisasiSupabase();
    let q = sb.from('sesi_ujian').select('*').order('dibuat_pada', { ascending: false }).limit(200);
    if (filterPesertaId) q = q.eq('peserta_id', filterPesertaId);
    const { data, error } = await q;
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async daftarJawabanSesi(sesiId) {
    if (IS_PREVIEW) return memoriPreview.jawaban_peserta.filter(j => j.sesi_id === sesiId);
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('jawaban_peserta').select('*').eq('sesi_id', sesiId);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async ambilSoalSesiAktif(sesiId, paketId, acakSoal = false) {
    if (IS_PREVIEW) {
      const peta = memoriPreview.paket_soal.filter(ps => ps.paket_id === paketId).sort((a, b) => a.nomor_urut - b.nomor_urut);
      const daftar = peta.map(ps => {
        const s = memoriPreview.bank_soal.find(b => b.id === ps.soal_id);
        if (!s) return null;
        return {
          nomor_urut: ps.nomor_urut,
          soal_id: s.id,
          kode_soal: s.kode_soal,
          subtes: s.subtes,
          topik_materi: s.topik_materi,
          pertanyaan: s.pertanyaan,
          url_gambar: s.url_gambar || s.gambar_url || '',
          gambar_url: s.url_gambar || s.gambar_url || '',
          opsi_a: s.opsi_a,
          opsi_b: s.opsi_b,
          opsi_c: s.opsi_c,
          opsi_d: s.opsi_d,
          opsi_e: s.opsi_e,
          opsi_a_gambar: s.opsi_a_gambar || '',
          opsi_b_gambar: s.opsi_b_gambar || '',
          opsi_c_gambar: s.opsi_c_gambar || '',
          opsi_d_gambar: s.opsi_d_gambar || '',
          opsi_e_gambar: s.opsi_e_gambar || '',
          butuh_gambar: Boolean(s.butuh_gambar)
        };
      }).filter(Boolean);
      return acakSoal ? daftar.sort(() => Math.random() - 0.5) : daftar;
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_ambil_soal_sesi', { p_sesi_id: sesiId });
    if (error) throw new Error(terjemahkanErrorPg(error));
    const list = data || [];
    return acakSoal ? list.sort(() => Math.random() - 0.5) : list;
  },

  async mulaiSesiBaru(paket, peserta) {
    if (peserta && peserta.role === 'peserta' && !isPesertaPremium(peserta)) {
      if (dapatkanAksesPaket(paket) === 'Premium') {
        throw new Error('Paket ini khusus peserta Premium. Silakan upgrade akun Anda terlebih dahulu.');
      }
    }
    const sekarang = new Date();
    const batas = new Date(sekarang.getTime() + Number(paket.durasi_menit || 100) * 60000);
    const sesiSebelumnya = (await this.daftarSesi(peserta.id)).filter(s => s.paket_id === paket.id && s.status_sesi !== 'Direset');
    const batasCoba = maksPercobaanEfektif(paket, peserta);
    if (sesiSebelumnya.length >= batasCoba) {
      throw new Error(
        peserta?.role === 'peserta' && !isPesertaPremium(peserta)
          ? `Kuota percobaan Gratis Anda untuk paket ini telah habis (${sesiSebelumnya.length}/${batasCoba}). Upgrade ke Premium untuk akses penuh.`
          : `Kuota percobaan untuk paket ini telah habis (${sesiSebelumnya.length}/${batasCoba}).`
      );
    }
    const percobaanKe = sesiSebelumnya.length + 1;
    const payload = {
      paket_id: paket.id,
      peserta_id: peserta.id,
      percobaan_ke: percobaanKe,
      waktu_mulai: sekarang.toISOString(),
      batas_waktu: batas.toISOString(),
      waktu_selesai: null,
      durasi_pengerjaan_detik: 0,
      status_sesi: 'Berlangsung',
      jumlah_pelanggaran_tab: 0,
      skor_twk: 0,
      skor_tiu: 0,
      skor_tkp: 0,
      total_skor: 0,
      status_passing_grade: 'Menunggu',
      nomor_sertifikat: null
    };
    if (IS_PREVIEW) {
      const baru = { id: buatUUID(), dibuat_pada: sekarang.toISOString(), ...payload };
      memoriPreview.sesi_ujian.unshift(baru);
      return baru;
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('sesi_ujian').insert(payload).select().single();
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data;
  },

  async simpanJawabanAutosave(sesiId, soalId, jawabanDipilih, tandaiRagu) {
    const sekarang = new Date().toISOString();
    if (IS_PREVIEW) {
      const ada = memoriPreview.jawaban_peserta.find(j => j.sesi_id === sesiId && j.soal_id === soalId);
      if (ada) {
        ada.jawaban_dipilih = jawabanDipilih || null;
        ada.tandai_ragu = Boolean(tandaiRagu);
        ada.diperbarui_pada = sekarang;
      } else {
        memoriPreview.jawaban_peserta.push({
          id: buatUUID(),
          dibuat_pada: sekarang,
          sesi_id: sesiId,
          soal_id: soalId,
          jawaban_dipilih: jawabanDipilih || null,
          tandai_ragu: Boolean(tandaiRagu),
          skor_diperoleh: 0,
          diperbarui_pada: sekarang
        });
      }
      return true;
    }
    const sb = await inisialisasiSupabase();
    const { error } = await sb.from('jawaban_peserta').upsert({
      sesi_id: sesiId,
      soal_id: soalId,
      jawaban_dipilih: jawabanDipilih || null,
      tandai_ragu: Boolean(tandaiRagu),
      diperbarui_pada: sekarang
    }, { onConflict: 'sesi_id,soal_id' });
    if (error) throw new Error(terjemahkanErrorPg(error));
    return true;
  },

  async catatPelanggaranTab(sesiId, jumlahBaru) {
    if (IS_PREVIEW) {
      const s = memoriPreview.sesi_ujian.find(x => x.id === sesiId);
      if (s) s.jumlah_pelanggaran_tab = jumlahBaru;
      return;
    }
    const sb = await inisialisasiSupabase();
    await sb.from('sesi_ujian').update({ jumlah_pelanggaran_tab: jumlahBaru }).eq('id', sesiId);
  },

  async selesaikanDanNilaiSesi(sesiId, statusAkhir = 'Selesai') {
    if (IS_PREVIEW) {
      const sesi = memoriPreview.sesi_ujian.find(x => x.id === sesiId);
      if (!sesi) throw new Error('Sesi ujian tidak ditemukan.');
      const paket = memoriPreview.paket_tryout.find(p => p.id === sesi.paket_id);
      const peserta = memoriPreview.pengguna.find(u => u.id === sesi.peserta_id);
      const jawaban = memoriPreview.jawaban_peserta.filter(j => j.sesi_id === sesiId);

      let twk = 0, tiu = 0, tkp = 0;
      for (const j of jawaban) {
        const soal = memoriPreview.bank_soal.find(s => s.id === j.soal_id);
        if (!soal || !j.jawaban_dipilih) { j.skor_diperoleh = 0; continue; }
        const huruf = String(j.jawaban_dipilih).toLowerCase();
        const bobot = Number(soal[`bobot_${huruf}`] || 0);
        j.skor_diperoleh = bobot;
        if (soal.subtes === 'TWK') twk += bobot;
        else if (soal.subtes === 'TIU') tiu += bobot;
        else if (soal.subtes === 'TKP') tkp += bobot;
      }

      const sekarang = new Date();
      const durasi = Math.max(1, Math.round((sekarang - new Date(sesi.waktu_mulai)) / 1000));
      const statusPG = hitungStatusPG(twk, tiu, tkp, paket, peserta?.jenis_formasi || 'Umum', stateMemori.pengaturan);
      const noSertifikat = paket?.terbitkan_sertifikat
        ? `CAT-${sekarang.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
        : null;

      Object.assign(sesi, {
        waktu_selesai: sekarang.toISOString(),
        durasi_pengerjaan_detik: durasi,
        status_sesi: statusAkhir,
        skor_twk: twk,
        skor_tiu: tiu,
        skor_tkp: tkp,
        total_skor: twk + tiu + tkp,
        status_passing_grade: statusPG,
        nomor_sertifikat: sesi.nomor_sertifikat || noSertifikat
      });

      if (peserta) {
        const tambahXp = 100 + (statusPG === 'Lulus PG' ? 150 : 0);
        peserta.total_xp = (Number(peserta.total_xp) || 0) + tambahXp;
        if (stateMemori.userAktif && stateMemori.userAktif.id === peserta.id) {
          stateMemori.userAktif.total_xp = peserta.total_xp;
        }
      }
      return sesi;
    }

    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_nilai_sesi', {
      p_sesi_id: sesiId,
      p_status_akhir: statusAkhir
    });
    if (error) throw new Error(terjemahkanErrorPg(error));
    return Array.isArray(data) ? data[0] : data;
  },

  async resetSesi(sesiId) {
    if (IS_PREVIEW) {
      const s = memoriPreview.sesi_ujian.find(x => x.id === sesiId);
      if (s) {
        s.status_sesi = 'Direset';
        s.status_passing_grade = 'Menunggu';
      }
      return true;
    }
    const sb = await inisialisasiSupabase();
    const { error } = await sb.from('sesi_ujian').update({
      status_sesi: 'Direset',
      status_passing_grade: 'Menunggu'
    }).eq('id', sesiId);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return true;
  },

  async ambilPembahasanSesi(sesiId) {
    if (IS_PREVIEW) {
      const sesi = memoriPreview.sesi_ujian.find(s => s.id === sesiId);
      if (!sesi) return [];
      const peta = memoriPreview.paket_soal.filter(ps => ps.paket_id === sesi.paket_id).sort((a, b) => a.nomor_urut - b.nomor_urut);
      const jawab = memoriPreview.jawaban_peserta.filter(j => j.sesi_id === sesiId);
      return peta.map(ps => {
        const soal = memoriPreview.bank_soal.find(b => b.id === ps.soal_id);
        const j = jawab.find(x => x.soal_id === ps.soal_id);
        return soal ? { ...soal, nomor_urut: ps.nomor_urut, jawaban_dipilih: j?.jawaban_dipilih || '', skor_diperoleh: j?.skor_diperoleh || 0 } : null;
      }).filter(Boolean);
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_ambil_pembahasan_sesi', { p_sesi_id: sesiId });
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async ambilPapanPeringkat() {
    if (IS_PREVIEW) {
      return memoriPreview.sesi_ujian
        .filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis')
        .map(s => {
          const u = memoriPreview.pengguna.find(p => p.id === s.peserta_id);
          const pk = memoriPreview.paket_tryout.find(p => p.id === s.paket_id);
          return {
            ...s,
            nama_lengkap: u?.nama_lengkap || 'Peserta',
            jenis_formasi: u?.jenis_formasi || 'Umum',
            instansi_tujuan: u?.instansi_tujuan || '-',
            nama_paket: pk?.nama_paket || '-'
          };
        });
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_papan_peringkat');
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
  },

  async simpanBanyakPengaturan(pasanganObj) {
    const sekarang = new Date().toISOString();
    const entries = Object.entries(pasanganObj);
    if (IS_PREVIEW) {
      for (const [kunci, nilai] of entries) {
        stateMemori.pengaturan[kunci] = String(nilai);
        const ada = memoriPreview.pengaturan_sistem.find(x => x.kunci_pengaturan === kunci);
        if (ada) {
          ada.nilai_pengaturan = String(nilai);
          ada.diperbarui_pada = sekarang;
        } else {
          memoriPreview.pengaturan_sistem.push({
            id: buatUUID(),
            dibuat_pada: sekarang,
            kunci_pengaturan: kunci,
            nilai_pengaturan: String(nilai),
            keterangan: 'Konfigurasi sistem',
            diperbarui_pada: sekarang
          });
        }
      }
      terapkanNamaLembaga();
      return true;
    }
    const sb = await inisialisasiSupabase();
    const rows = entries.map(([kunci, nilai]) => ({
      kunci_pengaturan: kunci,
      nilai_pengaturan: String(nilai),
      diperbarui_pada: sekarang
    }));
    const { error } = await sb.from('pengaturan_sistem').upsert(rows, { onConflict: 'kunci_pengaturan' });
    if (error) throw new Error(terjemahkanErrorPg(error));
    for (const [kunci, nilai] of entries) stateMemori.pengaturan[kunci] = String(nilai);
    terapkanNamaLembaga();
    return true;
  },

  async gantiSandiSendiri({ sandiLama, sandiBaru }) {
    const user = stateMemori.userAktif;
    if (!user || !user.id || !user.email) {
      throw new Error('Sesi pengguna tidak ditemukan. Silakan masuk kembali.');
    }
    if (!sandiLama || !sandiBaru) {
      throw new Error('Kata sandi saat ini dan kata sandi baru wajib diisi.');
    }
    if (String(sandiBaru).length < 6) {
      throw new Error('Kata sandi baru minimal 6 karakter.');
    }
    if (sandiBaru === sandiLama) {
      throw new Error('Kata sandi baru tidak boleh sama dengan kata sandi saat ini.');
    }

    const hashLama = await hashTeks(sandiLama);
    const hashBaru = await hashTeks(sandiBaru);

    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const target = memoriPreview.pengguna.find(u => u.id === user.id);
      if (!target) throw new Error('Data akun tidak ditemukan pada memori preview.');
      if (target.password_hash !== hashLama) {
        throw new Error('Kata sandi saat ini tidak sesuai.');
      }
      target.password_hash = hashBaru;
      stateMemori.userAktif.password_hash = hashBaru;
      return true;
    }

    const sb = await inisialisasiSupabase();

    if (user.role === 'admin') {
      const { error: errVerif } = await sb.auth.signInWithPassword({
        email: user.email,
        password: sandiLama
      });
      if (errVerif) {
        throw new Error('Kata sandi saat ini tidak sesuai.');
      }
      const { error: errUpdate } = await sb.auth.updateUser({ password: sandiBaru });
      if (errUpdate) {
        throw new Error(terjemahkanErrorPg(errUpdate) || 'Gagal memperbarui kata sandi akun Admin.');
      }
      try {
        await sb.from('pengguna').update({ password_hash: hashBaru }).eq('id', user.id);
      } catch (_) {}
      stateMemori.userAktif.password_hash = hashBaru;
      return true;
    }

    const { data, error } = await sb.rpc('dnc_ganti_sandi_sendiri', {
      p_user_id: user.id,
      p_email: String(user.email).trim().toLowerCase(),
      p_password_lama_hash: hashLama,
      p_password_baru_hash: hashBaru
    });

    if (error) {
      const kodeErr = String(error.code || '');
      const msgErr = String(error.message || '').toLowerCase();
      const belumAda = kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function') || msgErr.includes('does not exist');
      if (belumAda) {
        throw new Error('Fungsi ganti kata sandi belum terpasang di database Supabase. Minta Admin menjalankan migrasi SQL ganti sandi.');
      }
      throw new Error(terjemahkanErrorPg(error));
    }

    if (data === false || (data && typeof data === 'object' && data.ok === false)) {
      throw new Error((data && data.pesan) || 'Kata sandi saat ini tidak sesuai.');
    }

    stateMemori.userAktif.password_hash = hashBaru;
    return true;
  },

  async validasiKodeReferal(kodeRaw) {
    const kode = normalisasiKodeReferal(kodeRaw);
    if (!kode) return { valid: false, pesan: '' };
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const pengajak = memoriPreview.pengguna.find(u => normalisasiKodeReferal(u.kode_referal) === kode && u.status_aktif);
      if (!pengajak) return { valid: false, pesan: 'Kode referal tidak ditemukan.' };
      return { valid: true, referrer_id: pengajak.id, nama_pengajak: pengajak.nama_lengkap, kode_referal: pengajak.kode_referal };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_validasi_kode_referal', { p_kode: kode });
    if (error) return { valid: false, pesan: '' };
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || !row.referrer_id) return { valid: false, pesan: 'Kode referal tidak ditemukan.' };
    return { valid: true, ...row };
  },

  async hubungkanReferalPendaftaran(pesertaId, kodeRaw) {
    const kode = normalisasiKodeReferal(kodeRaw);
    if (!pesertaId || !kode) return null;
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const peserta = memoriPreview.pengguna.find(u => u.id === pesertaId);
      const pengajak = memoriPreview.pengguna.find(u => normalisasiKodeReferal(u.kode_referal) === kode && u.id !== pesertaId);
      if (!peserta || !pengajak) return null;
      peserta.direferensikan_oleh = pengajak.id;
      peserta.kode_referal_dipakai = pengajak.kode_referal;
      const sudahAda = (memoriPreview.referal_komisi || []).some(k => k.peserta_id === pesertaId);
      if (!sudahAda) {
        memoriPreview.referal_komisi.unshift({
          id: buatUUID(),
          dibuat_pada: new Date().toISOString(),
          referrer_id: pengajak.id,
          peserta_id: peserta.id,
          kode_referal: pengajak.kode_referal,
          nominal_komisi: 0,
          status_komisi: 'Menunggu Upgrade',
          klaim_id: null,
          dikonfirmasi_pada: null
        });
      }
      return { ok: true, referrer_id: pengajak.id };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_hubungkan_referal', {
      p_peserta_id: pesertaId,
      p_kode_referal: kode
    });
    if (error) {
      console.warn('RPC dnc_hubungkan_referal belum tersedia/dilewati:', error.message);
      return null;
    }
    return data;
  },

  async catatKomisiReferalOtomatis(pesertaId) {
    if (!pesertaId) return null;
    const cfg = dapatkanPengaturanReferal();
    if (!cfg.aktif || cfg.komisiNominal <= 0) return null;
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const peserta = memoriPreview.pengguna.find(u => u.id === pesertaId);
      if (!peserta || !peserta.direferensikan_oleh) return null;
      const pengajak = memoriPreview.pengguna.find(u => u.id === peserta.direferensikan_oleh);
      if (!pengajak) return null;
      if (cfg.syaratTier === 'Premium' && dapatkanTierPengguna(pengajak) !== 'Premium') return null;
      const sekarang = new Date().toISOString();
      const ada = (memoriPreview.referal_komisi || []).find(k => k.peserta_id === pesertaId);
      if (ada) {
        if (ada.status_komisi === 'Menunggu Upgrade') {
          ada.nominal_komisi = cfg.komisiNominal;
          ada.status_komisi = 'Siap Klaim';
          ada.dikonfirmasi_pada = sekarang;
        }
        return ada;
      }
      const baru = {
        id: buatUUID(),
        dibuat_pada: sekarang,
        referrer_id: pengajak.id,
        peserta_id: peserta.id,
        kode_referal: pengajak.kode_referal || peserta.kode_referal_dipakai || '',
        nominal_komisi: cfg.komisiNominal,
        status_komisi: 'Siap Klaim',
        klaim_id: null,
        dikonfirmasi_pada: sekarang
      };
      memoriPreview.referal_komisi.unshift(baru);
      return baru;
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_catat_komisi_referal', {
      p_peserta_id: pesertaId,
      p_nominal_komisi: cfg.komisiNominal
    });
    if (error) {
      const msg = String(error.message || '').toLowerCase();
      if (msg.includes('could not find the function') || String(error.code || '') === 'PGRST202') return null;
      throw new Error(terjemahkanErrorPg(error));
    }
    return data;
  },

  async ambilRingkasanReferalPeserta(userId) {
    const uid = userId || stateMemori.userAktif?.id;
    if (!uid) return null;
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const u = memoriPreview.pengguna.find(x => x.id === uid) || stateMemori.userAktif;
      if (u && !u.kode_referal) {
        u.kode_referal = buatKodeReferalPeserta(u.nama_lengkap, u.id);
      }
      if (stateMemori.userAktif && stateMemori.userAktif.id === uid && u?.kode_referal) {
        stateMemori.userAktif.kode_referal = u.kode_referal;
      }
      const komisi = (memoriPreview.referal_komisi || []).filter(k => k.referrer_id === uid).map(k => {
        const teman = memoriPreview.pengguna.find(p => p.id === k.peserta_id);
        return {
          ...k,
          nama_teman: teman?.nama_lengkap || 'Peserta',
          tanggal_daftar: teman?.dibuat_pada || k.dibuat_pada,
          tier_teman: dapatkanTierPengguna(teman)
        };
      });
      const terundangLangsung = memoriPreview.pengguna
        .filter(p => p.direferensikan_oleh === uid && !komisi.some(k => k.peserta_id === p.id))
        .map(p => ({
          id: p.id,
          peserta_id: p.id,
          nama_teman: p.nama_lengkap,
          tanggal_daftar: p.dibuat_pada,
          tier_teman: dapatkanTierPengguna(p),
          nominal_komisi: 0,
          status_komisi: dapatkanTierPengguna(p) === 'Premium' ? 'Siap Klaim' : 'Menunggu Upgrade'
        }));
      const daftarUndangan = [...komisi, ...terundangLangsung];
      const klaim = (memoriPreview.referal_klaim || []).filter(k => k.referrer_id === uid);
      const saldoSiapKlaim = komisi.filter(k => k.status_komisi === 'Siap Klaim').reduce((a, b) => a + (Number(b.nominal_komisi) || 0), 0);
      const totalCair = klaim.filter(k => k.status_klaim === 'Disetujui').reduce((a, b) => a + (Number(b.nominal_klaim) || 0), 0);
      const totalMenunggu = klaim.filter(k => k.status_klaim === 'Menunggu').reduce((a, b) => a + (Number(b.nominal_klaim) || 0), 0);
      return {
        kode_referal: u?.kode_referal || '',
        total_terundang: daftarUndangan.length,
        total_upgrade: daftarUndangan.filter(x => x.tier_teman === 'Premium' || x.status_komisi === 'Siap Klaim' || x.status_komisi === 'Sudah Diklaim').length,
        saldo_siap_klaim: saldoSiapKlaim,
        total_klaim_menunggu: totalMenunggu,
        total_komisi_cair: totalCair,
        daftar_undangan: daftarUndangan,
        riwayat_klaim: klaim,
        migrasi_siap: true
      };
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_ambil_ringkasan_referal', { p_user_id: uid });
    if (error) {
      const kodeErr = String(error.code || '');
      const msgErr = String(error.message || '').toLowerCase();
      if (kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function')) {
        return {
          kode_referal: stateMemori.userAktif?.kode_referal || '',
          total_terundang: 0,
          total_upgrade: 0,
          saldo_siap_klaim: 0,
          total_klaim_menunggu: 0,
          total_komisi_cair: 0,
          daftar_undangan: [],
          riwayat_klaim: [],
          migrasi_siap: false
        };
      }
      throw new Error(terjemahkanErrorPg(error));
    }
    const resObj = (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
    if (stateMemori.userAktif && stateMemori.userAktif.id === uid && resObj.kode_referal) {
      stateMemori.userAktif.kode_referal = resObj.kode_referal;
    }
    return {
      kode_referal: resObj.kode_referal || stateMemori.userAktif?.kode_referal || '',
      total_terundang: Number(resObj.total_terundang || 0),
      total_upgrade: Number(resObj.total_upgrade || 0),
      saldo_siap_klaim: Number(resObj.saldo_siap_klaim || 0),
      total_klaim_menunggu: Number(resObj.total_klaim_menunggu || 0),
      total_komisi_cair: Number(resObj.total_komisi_cair || 0),
      daftar_undangan: Array.isArray(resObj.daftar_undangan) ? resObj.daftar_undangan : [],
      riwayat_klaim: Array.isArray(resObj.riwayat_klaim) ? resObj.riwayat_klaim : [],
      migrasi_siap: true
    };
  },

  async ajukanKlaimReferal(userId, payload) {
    const cfg = dapatkanPengaturanReferal();
    const jendela = cekJendelaKlaimReferal();
    if (!cfg.aktif) throw new Error('Program referal sedang dinonaktifkan oleh Admin.');
    if (!jendela.dibuka) throw new Error(jendela.pesanJendela);
    const metode = payload.metode_pencairan === 'E-Wallet' ? 'E-Wallet' : 'Bank';
    const namaChannel = String(payload.nama_channel || '').trim();
    const nomorRekening = String(payload.nomor_rekening || '').trim();
    const namaPemilik = String(payload.nama_pemilik || '').trim();
    if (!namaChannel || !nomorRekening || !namaPemilik) {
      throw new Error('Nama Bank/E-Wallet, Nomor Rekening/HP, dan Nama Pemilik wajib diisi.');
    }

    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const siap = (memoriPreview.referal_komisi || []).filter(k => k.referrer_id === userId && k.status_komisi === 'Siap Klaim');
      const total = siap.reduce((a, b) => a + (Number(b.nominal_komisi) || 0), 0);
      if (total < cfg.minKlaim) {
        throw new Error(`Saldo siap klaim (${formatRupiah(total)}) belum mencapai minimal pencairan (${formatRupiah(cfg.minKlaim)}).`);
      }
      const sudahPeriode = (memoriPreview.referal_klaim || []).some(k => k.referrer_id === userId && k.periode_bulan === jendela.periodeBulan && k.status_klaim !== 'Ditolak');
      if (sudahPeriode) {
        throw new Error(`Anda sudah mengajukan klaim untuk periode ${jendela.namaBulan}.`);
      }
      const klaimId = buatUUID();
      const baru = {
        id: klaimId,
        dibuat_pada: new Date().toISOString(),
        referrer_id: userId,
        periode_bulan: jendela.periodeBulan,
        nominal_klaim: total,
        metode_pencairan: metode,
        nama_channel: namaChannel,
        nomor_rekening: nomorRekening,
        nama_pemilik: namaPemilik,
        status_klaim: 'Menunggu',
        catatan_admin: '',
        diproses_pada: null,
        diproses_oleh: ''
      };
      memoriPreview.referal_klaim.unshift(baru);
      siap.forEach(k => {
        k.status_komisi = 'Diajukan';
        k.klaim_id = klaimId;
      });
      return baru;
    }

    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_ajukan_klaim_referal', {
      p_user_id: userId,
      p_metode: metode,
      p_nama_channel: namaChannel,
      p_nomor_rekening: nomorRekening,
      p_nama_pemilik: namaPemilik
    });
    if (error) {
      const kodeErr = String(error.code || '');
      const msgErr = String(error.message || '').toLowerCase();
      if (kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function')) {
        throw new Error('Migrasi SQL Program Referal belum dijalankan di Supabase SQL Editor.');
      }
      throw new Error(terjemahkanErrorPg(error));
    }
    return data;
  },

  async ambilDataReferalAdmin() {
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const petaUser = new Map(memoriPreview.pengguna.map(u => [u.id, u]));
      const komisi = (memoriPreview.referal_komisi || []).map(k => ({
        ...k,
        nama_referrer: petaUser.get(k.referrer_id)?.nama_lengkap || 'Peserta',
        email_referrer: petaUser.get(k.referrer_id)?.email || '',
        nama_peserta: petaUser.get(k.peserta_id)?.nama_lengkap || 'Peserta'
      }));
      const klaim = (memoriPreview.referal_klaim || []).map(k => ({
        ...k,
        nama_referrer: petaUser.get(k.referrer_id)?.nama_lengkap || 'Peserta',
        email_referrer: petaUser.get(k.referrer_id)?.email || '',
        kode_referal: petaUser.get(k.referrer_id)?.kode_referal || '-'
      }));
      return { komisi, klaim, migrasi_siap: true };
    }
    const sb = await inisialisasiSupabase();
    const [resKomisi, resKlaim] = await Promise.all([
      sb.from('referal_komisi').select('*').order('dibuat_pada', { ascending: false }).limit(500),
      sb.from('referal_klaim').select('*').order('dibuat_pada', { ascending: false }).limit(300)
    ]);
    const cekBelumAda = err => {
      if (!err) return false;
      const kd = String(err.code || '');
      const mg = String(err.message || '').toLowerCase();
      return kd === '42P01' || kd === 'PGRST205' || mg.includes('does not exist') || mg.includes('could not find the table');
    };
    if (cekBelumAda(resKomisi.error) || cekBelumAda(resKlaim.error)) {
      return { komisi: [], klaim: [], migrasi_siap: false };
    }
    if (resKomisi.error) throw new Error(terjemahkanErrorPg(resKomisi.error));
    if (resKlaim.error) throw new Error(terjemahkanErrorPg(resKlaim.error));
    const petaUser = new Map((stateMemori.pengguna || []).map(u => [u.id, u]));
    const komisi = (resKomisi.data || []).map(k => ({
      ...k,
      nama_referrer: petaUser.get(k.referrer_id)?.nama_lengkap || 'Peserta',
      email_referrer: petaUser.get(k.referrer_id)?.email || '',
      nama_peserta: petaUser.get(k.peserta_id)?.nama_lengkap || 'Peserta'
    }));
    const klaim = (resKlaim.data || []).map(k => ({
      ...k,
      nama_referrer: petaUser.get(k.referrer_id)?.nama_lengkap || 'Peserta',
      email_referrer: petaUser.get(k.referrer_id)?.email || '',
      kode_referal: petaUser.get(k.referrer_id)?.kode_referal || '-'
    }));
    return { komisi, klaim, migrasi_siap: true };
  },

  async prosesKlaimReferalAdmin(klaimId, statusBaru, catatanAdmin = '') {
    const namaAdmin = stateMemori.userAktif?.nama_lengkap || stateMemori.userAktif?.email || 'Admin';
    const waktu = new Date().toISOString();
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const target = (memoriPreview.referal_klaim || []).find(k => k.id === klaimId);
      if (!target) throw new Error('Data pengajuan klaim tidak ditemukan.');
      target.status_klaim = statusBaru;
      target.catatan_admin = catatanAdmin;
      target.diproses_pada = waktu;
      target.diproses_oleh = namaAdmin;
      (memoriPreview.referal_komisi || []).forEach(km => {
        if (km.klaim_id === klaimId) {
          if (statusBaru === 'Disetujui') {
            km.status_komisi = 'Sudah Diklaim';
          } else if (statusBaru === 'Ditolak') {
            km.status_komisi = 'Siap Klaim';
            km.klaim_id = null;
          }
        }
      });
      return target;
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_proses_klaim_referal', {
      p_klaim_id: klaimId,
      p_status_baru: statusBaru,
      p_catatan_admin: catatanAdmin,
      p_admin_nama: namaAdmin
    });
    if (error) {
      const kd = String(error.code || '');
      const mg = String(error.message || '').toLowerCase();
      if (kd === 'PGRST202' || kd === '42883' || mg.includes('could not find the function')) {
        // Fallback langsung melalui tabel (Admin memiliki policy penuh)
        const { error: e1 } = await sb.from('referal_klaim').update({
          status_klaim: statusBaru,
          catatan_admin: catatanAdmin,
          diproses_pada: waktu,
          diproses_oleh: namaAdmin
        }).eq('id', klaimId);
        if (e1) throw new Error(terjemahkanErrorPg(e1));
        if (statusBaru === 'Disetujui') {
          await sb.from('referal_komisi').update({ status_komisi: 'Sudah Diklaim' }).eq('klaim_id', klaimId);
        } else if (statusBaru === 'Ditolak') {
          await sb.from('referal_komisi').update({ status_komisi: 'Siap Klaim', klaim_id: null }).eq('klaim_id', klaimId);
        }
        return { id: klaimId, status_klaim: statusBaru };
      }
      throw new Error(terjemahkanErrorPg(error));
    }
    return data;
  }
};
// ===== AKHIR BLOK: DNC_DATA_LAYER =====

// ===== BLOK: DNC_AUTH =====
function renderIndikatorPreview() {
  const slotLogin = document.getElementById('dnc-preview-login-slot');
  const slotApp = document.getElementById('dnc-preview-app-slot');
  if (!IS_PREVIEW) {
    if (slotLogin) slotLogin.innerHTML = '';
    if (slotApp) slotApp.innerHTML = '';
    return;
  }
  if (slotLogin) {
    slotLogin.innerHTML = `
      <div class="dnc-banner-preview">
        <strong>Mode Preview Aktif (Simulasi Memori Lokal)</strong>
        <span>Admin: <code>admin@catcpns.dnc</code> / <code>admin123</code> (peran otomatis)</span>
        <span>Peserta: <code>nadia.putri@email.id</code> / <code>peserta123</code> (peran otomatis)</span>
      </div>
    `;
  }
  if (slotApp) {
    slotApp.innerHTML = `
      <div class="dnc-banner-preview-bar">
        <span><strong>Mode Preview:</strong> Data berjalan di memori sementara. Ubah <code>IS_PREVIEW = false</code> di <code>app.js</code> saat deploy produksi Supabase.</span>
      </div>
    `;
  }
}

function alihkanTabAuth(mode) {
  const formMasuk = document.getElementById('form-login');
  const formLupa = document.getElementById('form-lupa-sandi');
  const formDaftar = document.getElementById('form-daftar');
  const panelQris = document.getElementById('panel-daftar-qris');
  if (formMasuk) formMasuk.classList.toggle('dnc-disembunyikan', mode !== 'masuk');
  if (formLupa) formLupa.classList.toggle('dnc-disembunyikan', mode !== 'lupa');
  if (formDaftar) formDaftar.classList.toggle('dnc-disembunyikan', mode !== 'daftar');
  if (panelQris) panelQris.classList.toggle('dnc-disembunyikan', mode !== 'qris');
  if (mode === 'daftar') {
    const selProv = document.getElementById('daftar-provinsi');
    if (selProv && selProv.options.length <= 1) isiDropdownProvinsiDaftar();
  }
}

function renderPanelQris() {
  const pending = stateMemori.pendaftaranPending;
  const user = pending?.user || {};
  const s = stateMemori.pengaturan;
  const badgeEl = document.getElementById('qris-status-badge');
  const nomEl = document.getElementById('qris-nominal-tampil');
  const refEl = document.getElementById('qris-kode-ref');
  const imgWrap = document.getElementById('qris-gambar-tampil');
  const instEl = document.getElementById('qris-instruksi-tampil');
  const waBox = document.getElementById('qris-wa-box');
  const waNomorEl = document.getElementById('qris-wa-nomor-tampil');
  const catEl = document.getElementById('qris-catatan-bayar');
  const btnKonf = document.getElementById('btn-qris-konfirmasi-bayar');

  const stBayar = user.status_pembayaran || 'Menunggu Pembayaran';
  if (badgeEl) {
    badgeEl.className = `dnc-badge ${kelasBadgeBayar(stBayar)}`;
    badgeEl.textContent = stBayar;
  }
  if (nomEl) nomEl.textContent = formatRupiah(s.qris_nominal || 0);
  if (refEl) refEl.textContent = user.kode_ref_daftar || '-';
  if (instEl) {
    instEl.textContent = s.qris_instruksi || 'Scan barcode QRIS di atas menggunakan aplikasi e-wallet atau mobile banking, lalu kirim konfirmasi pembayaran di bawah ini agar akun segera diaktifkan.';
  }
  if (imgWrap) {
    const src = (s.qris_gambar_data || '').trim();
    if (src) {
      imgWrap.innerHTML = `<img src="${esc(src)}" alt="Barcode QRIS Pendaftaran">`;
    } else {
      imgWrap.innerHTML = `<div class="dnc-qris-preview-kosong">Barcode QRIS belum tersedia. Hubungi panitia/admin penyelenggara dengan menyebutkan kode referensi Anda.</div>`;
    }
  }
  if (catEl && !catEl.value) catEl.value = user.catatan_pembayaran || '';
  if (btnKonf) {
    btnKonf.textContent = stBayar === 'Menunggu Konfirmasi' ? 'Perbarui Catatan Bayar' : 'Saya Sudah Bayar';
  }
  perbaruiTautanWaPanelQris();
}

function susunPesanWaQrisDaftar() {
  const s = stateMemori.pengaturan;
  const pending = stateMemori.pendaftaranPending;
  const user = pending?.user || {};
  const catatan = (document.getElementById('qris-catatan-bayar')?.value || user.catatan_pembayaran || '').trim();
  return [
    `Halo Admin ${s.nama_lembaga || 'Sistem Tryout CAT CPNS'},`,
    `Saya ingin mengirimkan bukti pembayaran pendaftaran QRIS:`,
    `- Nama: ${user.nama_lengkap || '-'}`,
    `- Email: ${user.email || pending?.email || '-'}`,
    `- Kode Referensi: ${user.kode_ref_daftar || '-'}`,
    `- Nominal: ${formatRupiah(s.qris_nominal || 0)}`,
    catatan ? `- Catatan Transfer: ${catatan}` : null,
    `Mohon bantuannya untuk verifikasi dan aktivasi akun saya. Terima kasih.`
  ].filter(Boolean).join('\n');
}

function perbaruiTautanWaPanelQris() {
  const s = stateMemori.pengaturan;
  const waNorm = normalisasiNomorWa(s.qris_wa_admin || '');
  const waBox = document.getElementById('qris-wa-box');
  const waNomorEl = document.getElementById('qris-wa-nomor-tampil');
  const btnWa = document.getElementById('btn-qris-kirim-wa');
  const urlWa = waNorm ? buatUrlWhatsapp(waNorm, susunPesanWaQrisDaftar()) : '';

  if (waBox) waBox.classList.toggle('dnc-disembunyikan', !waNorm);
  if (waNomorEl) {
    waNomorEl.textContent = waNorm ? `https://wa.me/${waNorm}` : '-';
    if (waNomorEl.tagName === 'A') {
      waNomorEl.setAttribute('href', urlWa || '#');
    }
  }
  if (btnWa && btnWa.tagName === 'A') {
    btnWa.setAttribute('href', urlWa || '#');
  }
  return urlWa;
}

function bukaWhatsappKonfirmasiQris(e) {
  const urlWa = perbaruiTautanWaPanelQris();
  if (!urlWa) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    tampilkanToast('Nomor WhatsApp Admin belum diatur oleh penyelenggara.', 'peringatan');
    return;
  }
  const el = e?.currentTarget;
  if (!el || el.tagName !== 'A') {
    window.open(urlWa, '_blank', 'noopener,noreferrer');
  }
}

async function prosesLupaKataSandi(e) {
  e.preventDefault();
  const emailEl = document.getElementById('lupa-email');
  const email = (emailEl?.value || '').trim().toLowerCase();
  const btn = document.getElementById('btn-submit-lupa-sandi');
  if (!email || !email.includes('@')) {
    tampilkanToast('Masukkan alamat email terdaftar yang valid.', 'peringatan');
    return;
  }

  await denganLoading(btn, 'Mengirim...', async () => {
    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const user = memoriPreview.pengguna.find(u => teks(u.email) === email);
      if (!user) throw new Error('Email tidak ditemukan di daftar pengguna.');
      const sandiSementara = 'DNC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      user.password_hash = await hashTeks(sandiSementara);
      document.getElementById('form-lupa-sandi').reset();
      alihkanTabAuth('masuk');
      document.getElementById('login-email').value = email;
      tampilkanToast(`Mode Preview: Kata sandi sementara akun ${user.role} Anda adalah ${sandiSementara}`, 'sukses');
      return;
    }

    await muatPengaturanSistem();
    const gasUrl = (stateMemori.pengaturan.gas_reset_sandi_url || '').trim();
    if (!gasUrl) {
      throw new Error('Layanan Lupa Kata Sandi belum aktif. Hubungi Admin untuk mengisi URL Web App GAS di Pengaturan Sistem.');
    }

    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 20000);
    let res;
    try {
      res = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          aksi: 'reset_sandi',
          email,
          nama_lembaga: stateMemori.pengaturan.nama_lembaga || 'Sistem Tryout CAT CPNS'
        }),
        signal: ctrl.signal
      });
    } catch (err) {
      throw new Error(err.name === 'AbortError'
        ? 'Permintaan ke layanan email timeout. Silakan coba beberapa saat lagi.'
        : 'Gagal menghubungi layanan email reset kata sandi. Pastikan URL Web App GAS aktif.');
    } finally {
      clearTimeout(tid);
    }

    let hasil = null;
    try {
      hasil = await res.json();
    } catch (_) {
      throw new Error('Respons layanan reset kata sandi tidak valid. Periksa deployment Web App GAS.');
    }
    if (!res.ok || !hasil?.ok) {
      throw new Error(hasil?.pesan || hasil?.error || 'Gagal memproses permintaan reset kata sandi.');
    }

    document.getElementById('form-lupa-sandi').reset();
    alihkanTabAuth('masuk');
    const loginEmailEl = document.getElementById('login-email');
    if (loginEmailEl) loginEmailEl.value = email;
    tampilkanToast(hasil.pesan || 'Kata sandi sementara berhasil dikirim ke email Anda. Periksa kotak masuk atau folder spam.', 'sukses');
  });
}

function arahkanKePanelQris(user, email, passwordHash) {
  stateMemori.pendaftaranPending = { email, passwordHash, user };
  const catEl = document.getElementById('qris-catatan-bayar');
  if (catEl) catEl.value = user.catatan_pembayaran || '';
  alihkanTabAuth('qris');
  renderPanelQris();
}

async function prosesKonfirmasiBayarQris() {
  const pending = stateMemori.pendaftaranPending;
  if (!pending) {
    tampilkanToast('Tidak ada data pendaftaran aktif. Silakan masuk kembali.', 'peringatan');
    alihkanTabAuth('masuk');
    return;
  }
  const catatan = document.getElementById('qris-catatan-bayar').value.trim();
  if (!catatan) {
    tampilkanToast('Tuliskan nama pengirim atau nomor referensi transfer terlebih dahulu.', 'peringatan');
    return;
  }
  const btn = document.getElementById('btn-qris-konfirmasi-bayar');
  await denganLoading(btn, 'Mengirim...', async () => {
    const terbaru = await DB.konfirmasiBayarQris(pending.email, pending.passwordHash, catatan);
    pending.user = { ...pending.user, ...terbaru };
    renderPanelQris();
    tampilkanToast('Konfirmasi pembayaran terkirim! Tunggu Admin mengaktifkan akun Anda.', 'sukses');
  });
}

async function prosesCekStatusQris() {
  const pending = stateMemori.pendaftaranPending;
  if (!pending) {
    tampilkanToast('Silakan masuk memakai email dan kata sandi Anda.', 'peringatan');
    alihkanTabAuth('masuk');
    return;
  }
  const btn = document.getElementById('btn-qris-cek-status');
  await denganLoading(btn, 'Memeriksa...', async () => {
    const terbaru = await DB.cekStatusBayarQris(pending.email, pending.passwordHash);
    pending.user = { ...pending.user, ...terbaru };
    if (terbaru.status_aktif) {
      stateMemori.pendaftaranPending = null;
      const catEl = document.getElementById('qris-catatan-bayar');
      if (catEl) catEl.value = '';
      tampilkanToast('Akun telah aktif! Pembayaran berhasil dikonfirmasi.', 'sukses');
      masukKeAplikasi(terbaru);
      return;
    }
    renderPanelQris();
    tampilkanToast(`Status akun saat ini: ${terbaru.status_pembayaran || 'Menunggu Pembayaran'}.`, 'info');
  });
}

async function prosesLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const sandi = document.getElementById('login-password').value;
  const btn = document.getElementById('btn-submit-login');

  if (!email || !sandi) {
    tampilkanToast('Email dan kata sandi wajib diisi.', 'peringatan');
    return;
  }

  await denganLoading(btn, 'Memverifikasi...', async () => {
    const sandiHash = await hashTeks(sandi);

    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      const user = memoriPreview.pengguna.find(
        u => teks(u.email) === email && u.password_hash === sandiHash
      );
      if (!user) throw new Error('Email atau kata sandi tidak cocok.');
      if (!user.status_aktif) {
        if (user.status_pembayaran === 'Menunggu Pembayaran' || user.status_pembayaran === 'Menunggu Konfirmasi') {
          arahkanKePanelQris(user, email, sandiHash);
          tampilkanToast('Akun menunggu pembayaran/konfirmasi QRIS.', 'peringatan');
          return;
        }
        throw new Error('Akun ini sedang dinonaktifkan.');
      }
      masukKeAplikasi(user);
      return;
    }

    const sb = await inisialisasiSupabase();

    // 1. Cek otomatis akun Panitia / Peserta via RPC dnc_login_otomatis (fallback ke dnc_login_non_admin)
    let userNonAdmin = null;
    const resAuto = await sb.rpc('dnc_login_otomatis', {
      p_email: email,
      p_password_hash: sandiHash
    });

    if (!resAuto.error) {
      const kandidat = Array.isArray(resAuto.data) ? resAuto.data[0] : resAuto.data;
      if (kandidat && kandidat.id) userNonAdmin = kandidat;
    } else {
      const kodeErr = String(resAuto.error.code || '');
      const msgErr = String(resAuto.error.message || '').toLowerCase();
      const fungsiBelumAda = kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function') || msgErr.includes('does not exist');
      if (!fungsiBelumAda) throw new Error(terjemahkanErrorPg(resAuto.error));

      for (const peranFallback of ['peserta', 'panitia']) {
        const resFb = await sb.rpc('dnc_login_non_admin', {
          p_email: email,
          p_password_hash: sandiHash,
          p_role: peranFallback
        });
        if (!resFb.error) {
          const kandidat = Array.isArray(resFb.data) ? resFb.data[0] : resFb.data;
          if (kandidat && kandidat.id) {
            userNonAdmin = kandidat;
            break;
          }
        }
      }
    }

    if (userNonAdmin) {
      if (!userNonAdmin.status_aktif) {
        if (userNonAdmin.status_pembayaran === 'Menunggu Pembayaran' || userNonAdmin.status_pembayaran === 'Menunggu Konfirmasi') {
          await muatPengaturanSistem();
          arahkanKePanelQris(userNonAdmin, email, sandiHash);
          tampilkanToast('Akun menunggu pembayaran/konfirmasi QRIS.', 'peringatan');
          return;
        }
        throw new Error('Akun Anda sedang dinonaktifkan.');
      }
      masukKeAplikasi(userNonAdmin);
      return;
    }

    // 2. Cek otomatis akun Admin via Supabase Auth agar token RLS Admin aktif penuh
    const { data, error } = await sb.auth.signInWithPassword({ email, password: sandi });
    if (error) throw new Error('Email atau kata sandi tidak sesuai.');
    const authUser = data.user;
    const { data: profil, error: errProfil } = await sb
      .from('pengguna')
      .select('*')
      .or(`id.eq.${authUser.id},email.eq.${email}`)
      .maybeSingle();

    if (errProfil) throw new Error(terjemahkanErrorPg(errProfil));
    let akunAdmin = profil;
    if (!akunAdmin) {
      const { data: baru, error: errIns } = await sb.from('pengguna').insert({
        id: authUser.id,
        email: authUser.email,
        nama_lengkap: authUser.user_metadata?.nama_lengkap || 'Administrator CAT',
        role: 'admin',
        jenis_formasi: 'Umum',
        status_aktif: true
      }).select().single();
      if (errIns) throw new Error(terjemahkanErrorPg(errIns));
      akunAdmin = baru;
    }
    if (akunAdmin.role !== 'admin') {
      await sb.auth.signOut();
      throw new Error('Akun ini tidak memiliki hak akses Admin.');
    }
    if (!akunAdmin.status_aktif) {
      await sb.auth.signOut();
      throw new Error('Akun Admin sedang dinonaktifkan.');
    }
    masukKeAplikasi(akunAdmin);
  });
}

async function prosesDaftarPeserta(e) {
  e.preventDefault();
  const nama = document.getElementById('daftar-nama').value.trim();
  const email = document.getElementById('daftar-email').value.trim().toLowerCase();
  const hp = document.getElementById('daftar-hp').value.trim();
  const sandi = document.getElementById('daftar-password').value;
  const instansi = document.getElementById('daftar-instansi').value.trim();
  const formasi = document.getElementById('daftar-formasi').value;
  const selProv = document.getElementById('daftar-provinsi');
  const kodeProv = (selProv?.value || '').trim().slice(0, 2);
  const asalProv = cariPresetProvinsi(kodeProv)?.pn || selProv?.options[selProv.selectedIndex]?.textContent || '';
  const kodeReferalInput = normalisasiKodeReferal(document.getElementById('daftar-kode-referal')?.value || stateMemori.refKodeUrl || '');
  const btn = document.getElementById('btn-submit-daftar');

  if (!nama || !email || sandi.length < 6) {
    tampilkanToast('Nama, email, dan kata sandi (minimal 6 karakter) wajib diisi.', 'peringatan');
    return;
  }
  if (!kodeProv) {
    tampilkanToast('Asal Provinsi wajib dipilih.', 'peringatan');
    selProv?.focus();
    return;
  }

  await denganLoading(btn, 'Mendaftarkan...', async () => {
    const sandiHash = await hashTeks(sandi);
    await muatPengaturanSistem();
    simpanProvinsiTerakhirLokal(kodeProv, asalProv);
    renderWidgetCuacaLogin(kodeProv);
    const lanjutUpgrade = Boolean(stateMemori.bukaUpgradeSetelahDaftar);

    if (IS_PREVIEW) {
      await inisialisasiSupabase();
      if (memoriPreview.pengguna.some(u => teks(u.email) === email)) {
        throw new Error('Email sudah terdaftar. Silakan masuk.');
      }
      const baru = {
        id: buatUUID(),
        dibuat_pada: new Date().toISOString(),
        email,
        password_hash: sandiHash,
        nama_lengkap: nama,
        nomor_hp: hp,
        role: 'peserta',
        instansi_tujuan: instansi || 'Umum',
        jenis_formasi: formasi,
        kode_provinsi: kodeProv,
        asal_provinsi: asalProv,
        total_xp: 0,
        status_aktif: true,
        tier_akses: 'Gratis',
        status_pembayaran: 'Gratis',
        kode_ref_daftar: buatKodeRefDaftar(),
        kode_referal: buatKodeReferalPeserta(nama, email),
        direferensikan_oleh: null,
        kode_referal_dipakai: '',
        catatan_pembayaran: '',
        dikonfirmasi_pada: null
      };
      memoriPreview.pengguna.unshift(baru);
      if (kodeReferalInput) {
        await DB.hubungkanReferalPendaftaran(baru.id, kodeReferalInput);
      }
      try { sessionStorage.removeItem('dnc_ref_kode_url'); } catch (_) {}
      stateMemori.refKodeUrl = '';
      document.getElementById('form-daftar').reset();
      stateMemori.bukaUpgradeSetelahDaftar = false;
      tampilkanToast('Pendaftaran Gratis berhasil dan akun langsung aktif!', 'sukses');
      masukKeAplikasi(baru);
      if (lanjutUpgrade) {
        setTimeout(() => bukaModalUpgradePremium('Akun Gratis Anda sudah aktif! Lanjutkan upgrade via QRIS untuk membuka seluruh fitur Premium.'), 250);
      }
      return;
    }

    const sb = await inisialisasiSupabase();
    let resDaftar = await sb.rpc('dnc_daftar_peserta', {
      p_nama_lengkap: nama,
      p_email: email,
      p_password_hash: sandiHash,
      p_nomor_hp: hp,
      p_instansi_tujuan: instansi,
      p_jenis_formasi: formasi,
      p_kode_provinsi: kodeProv,
      p_asal_provinsi: asalProv,
      p_kode_referal: kodeReferalInput
    });
    let pakaiFallbackRpcLama = false;
    if (resDaftar.error) {
      const kodeErr = String(resDaftar.error.code || '');
      const msgErr = String(resDaftar.error.message || '').toLowerCase();
      if (kodeErr === 'PGRST202' || kodeErr === '42883' || msgErr.includes('could not find the function')) {
        pakaiFallbackRpcLama = true;
        resDaftar = await sb.rpc('dnc_daftar_peserta', {
          p_nama_lengkap: nama,
          p_email: email,
          p_password_hash: sandiHash,
          p_nomor_hp: hp,
          p_instansi_tujuan: instansi,
          p_jenis_formasi: formasi,
          p_kode_provinsi: kodeProv,
          p_asal_provinsi: asalProv
        });
        if (resDaftar.error) {
          const ke2 = String(resDaftar.error.code || '');
          const me2 = String(resDaftar.error.message || '').toLowerCase();
          if (ke2 === 'PGRST202' || ke2 === '42883' || me2.includes('could not find the function')) {
            resDaftar = await sb.rpc('dnc_daftar_peserta', {
              p_nama_lengkap: nama,
              p_email: email,
              p_password_hash: sandiHash,
              p_nomor_hp: hp,
              p_instansi_tujuan: instansi,
              p_jenis_formasi: formasi
            });
          }
        }
      }
    }
    if (resDaftar.error) throw new Error(terjemahkanErrorPg(resDaftar.error));
    const user = Array.isArray(resDaftar.data) ? resDaftar.data[0] : resDaftar.data;
    if (user) {
      if (!user.kode_provinsi) {
        user.kode_provinsi = kodeProv;
        user.asal_provinsi = asalProv;
      }
      user.tier_akses = dapatkanTierPengguna(user);
      if (kodeReferalInput && (pakaiFallbackRpcLama || !user.direferensikan_oleh)) {
        try {
          await DB.hubungkanReferalPendaftaran(user.id, kodeReferalInput);
        } catch (_) {}
      }
    }
    try { sessionStorage.removeItem('dnc_ref_kode_url'); } catch (_) {}
    stateMemori.refKodeUrl = '';
    document.getElementById('form-daftar').reset();
    stateMemori.bukaUpgradeSetelahDaftar = false;
    if (user && !user.status_aktif) {
      arahkanKePanelQris(user, email, sandiHash);
      tampilkanToast('Pendaftaran tersimpan. Jalankan migrasi SQL Freemium agar akun baru langsung aktif Gratis.', 'info');
      return;
    }
    tampilkanToast('Pendaftaran Gratis berhasil dan akun langsung aktif!', 'sukses');
    masukKeAplikasi(user);
    if (lanjutUpgrade) {
      setTimeout(() => bukaModalUpgradePremium('Akun Gratis Anda sudah aktif! Lanjutkan upgrade via QRIS untuk membuka seluruh fitur Premium.'), 250);
    }
  });
}

function perbaruiLabelTierSidebar() {
  const user = stateMemori.userAktif;
  const elRole = document.getElementById('dnc-sidebar-role-user');
  if (!user || !elRole) return;
  if (user.role === 'peserta') {
    const tier = dapatkanTierPengguna(user);
    elRole.textContent = `Peserta • ${tier}`;
  } else {
    elRole.textContent = user.role;
  }
}

const MENU_PUBLIK_GUEST = ['dnc-m1', 'dnc-m4', 'dnc-m6'];

function isModePublik() {
  return !stateMemori.userAktif;
}

function bukaAuthOverlay(mode = 'masuk', opsi = {}) {
  if (opsi.bukaUpgradeSetelahDaftar !== undefined) {
    stateMemori.bukaUpgradeSetelahDaftar = Boolean(opsi.bukaUpgradeSetelahDaftar);
  }
  stateMemori.authOverlayTerbuka = true;
  const halLogin = document.getElementById('dnc-halaman-login');
  if (halLogin) {
    halLogin.classList.remove('dnc-disembunyikan');
    halLogin.classList.add('dnc-auth-overlay');
    halLogin.scrollTop = 0;
  }
  document.body.classList.add('dnc-auth-terbuka');
  alihkanTabAuth(mode);
  isiDropdownProvinsiCuacaLogin();
  renderWidgetCuacaLogin();
  if (!stateMemori.deteksiLokasiAutoSudah) {
    deteksiLokasiCuacaPerangkat(false).catch(() => {});
  }
  if (mode === 'masuk') document.getElementById('login-email')?.focus();
  else if (mode === 'daftar') document.getElementById('daftar-nama')?.focus();
}

function tutupAuthOverlay() {
  stateMemori.authOverlayTerbuka = false;
  stateMemori.bukaUpgradeSetelahDaftar = false;
  const halLogin = document.getElementById('dnc-halaman-login');
  if (halLogin) {
    halLogin.classList.remove('dnc-auth-overlay');
    halLogin.classList.add('dnc-disembunyikan');
  }
  document.body.classList.remove('dnc-auth-terbuka');
}

async function masukModePublik() {
  stateMemori.userAktif = null;
  stateMemori.modePublik = true;
  stateMemori.authOverlayTerbuka = false;
  stateMemori.sudahDimuat = {};
  document.body.classList.add('dnc-is-guest');
  document.body.classList.remove('dnc-auth-terbuka');
  const halLogin = document.getElementById('dnc-halaman-login');
  if (halLogin) {
    halLogin.classList.remove('dnc-auth-overlay');
    halLogin.classList.add('dnc-disembunyikan');
  }
  document.getElementById('dnc-aplikasi')?.classList.remove('dnc-disembunyikan');
  renderNavigasi();
  const hashTarget = (location.hash || '').replace('#', '');
  const menuDiizinkan = menuUntukRole('guest');
  const awal = menuDiizinkan.some(m => m.id === hashTarget) ? hashTarget : 'dnc-m1';
  await bukaMenu(awal);
}

function masukKeAplikasi(user) {
  user.tier_akses = dapatkanTierPengguna(user);
  stateMemori.userAktif = user;
  stateMemori.modePublik = false;
  stateMemori.authOverlayTerbuka = false;
  stateMemori.sudahDimuat = {};
  if (user?.kode_provinsi) {
    simpanProvinsiTerakhirLokal(user.kode_provinsi, user.asal_provinsi || '');
  }
  document.body.classList.remove('dnc-is-guest');
  document.body.classList.remove('dnc-auth-terbuka');
  const halLogin = document.getElementById('dnc-halaman-login');
  if (halLogin) {
    halLogin.classList.remove('dnc-auth-overlay');
    halLogin.classList.add('dnc-disembunyikan');
  }
  document.getElementById('dnc-aplikasi').classList.remove('dnc-disembunyikan');

  const inisial = (user.nama_lengkap || 'US')
    .split(' ')
    .slice(0, 2)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase();
  document.getElementById('dnc-avatar-inisial').textContent = inisial || 'US';
  document.getElementById('dnc-sidebar-nama-user').textContent = user.nama_lengkap || user.email;
  perbaruiLabelTierSidebar();
  document.getElementById('dnc-hp-nama-user').textContent = user.nama_lengkap || user.email;

  renderNavigasi();
  const hashTarget = (location.hash || '').replace('#', '');
  const menuDiizinkan = menuUntukRole(user.role);
  const awal = menuDiizinkan.some(m => m.id === hashTarget) ? hashTarget : 'dnc-m1';
  bukaMenu(awal);
  if (user.role === 'admin') {
    muatRiwayatBMKG().catch(() => {}).finally(() => aturJadwalAutoSyncBMKG());
  } else {
    aturJadwalAutoSyncBMKG();
  }
}

async function prosesKeluar() {
  if (stateMemori.catAktif.sesi) {
    const ya = await konfirmasiAksi('Keluar Saat Ujian Berlangsung?', 'Sesi CAT Anda tetap tersimpan di server, namun timer terus berjalan. Yakin ingin keluar?');
    if (!ya) return;
    hentikanTimerCAT();
  }
  if (!IS_PREVIEW && supabaseClient) {
    try { await supabaseClient.auth.signOut(); } catch (_) {}
  }
  document.getElementById('form-login')?.reset();
  bersihkanHashUrl();
  alihkanTabAuth('masuk');
  await muatCuacaBMKG();
  await masukModePublik();
  aturJadwalAutoSyncBMKG();
}

function menuUntukRole(role) {
  if (!role || role === 'guest') {
    return DAFTAR_MENU.filter(m => MENU_PUBLIK_GUEST.includes(m.id));
  }
  return DAFTAR_MENU.filter(m => m.roles.includes(role));
}

function renderNavigasi() {
  const user = stateMemori.userAktif;
  const isGuest = !user;
  const menus = menuUntukRole(isGuest ? 'guest' : user.role);

  const sidebar = document.getElementById('dnc-sidebar-nav');
  sidebar.innerHTML = menus.map(m => {
    const ikonKunci = isGuest && m.id === 'dnc-m6'
      ? `<svg class="dnc-ikon dnc-nav-lock" aria-hidden="true"><use href="#icon-lock"></use></svg>`
      : '';
    return `
      <button type="button" class="dnc-nav-item" data-menu="${m.id}">
        <svg class="dnc-ikon"><use href="${m.ikon}"></use></svg>
        <span>${esc(m.label)}</span>
        ${ikonKunci}
      </button>
    `;
  }).join('');

  sidebar.querySelectorAll('.dnc-nav-item').forEach(btn => {
    btn.addEventListener('click', () => bukaMenu(btn.dataset.menu));
  });

  const tabbar = document.getElementById('dnc-tabbar-hp');
  const sheetList = document.getElementById('dnc-sheet-daftar');
  const primer = menus.length > 5 ? menus.slice(0, 4) : menus;
  const lainnya = menus.length > 5 ? menus.slice(4) : [];

  tabbar.innerHTML = primer.map(m => `
    <button type="button" class="dnc-tab-hp-btn" data-menu="${m.id}">
      <svg class="dnc-ikon"><use href="${m.ikon}"></use></svg>
      <span>${esc(m.pendek)}</span>
    </button>
  `).join('') + (lainnya.length ? `
    <button type="button" class="dnc-tab-hp-btn" id="btn-tab-lainnya">
      <svg class="dnc-ikon"><use href="#icon-more"></use></svg>
      <span>Lainnya</span>
    </button>
  ` : '');

  tabbar.querySelectorAll('[data-menu]').forEach(btn => {
    btn.addEventListener('click', () => bukaMenu(btn.dataset.menu));
  });

  const btnLainnya = document.getElementById('btn-tab-lainnya');
  if (btnLainnya) {
    btnLainnya.addEventListener('click', () => {
      document.getElementById('dnc-sheet-lainnya').classList.remove('dnc-disembunyikan');
    });
  }

  sheetList.innerHTML = lainnya.map(m => `
    <button type="button" class="dnc-nav-item" data-sheet-menu="${m.id}">
      <svg class="dnc-ikon"><use href="${m.ikon}"></use></svg>
      <span>${esc(m.label)}</span>
    </button>
  `).join('');

  sheetList.querySelectorAll('[data-sheet-menu]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('dnc-sheet-lainnya').classList.add('dnc-disembunyikan');
      bukaMenu(btn.dataset.sheetMenu);
    });
  });
}

function bersihkanHashUrl() {
  try {
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (_) {
    if (location.hash) location.hash = '';
  }
}

async function bukaMenu(menuId) {
  const user = stateMemori.userAktif;
  const diizinkan = menuUntukRole(user ? user.role : 'guest');
  if (!diizinkan.some(m => m.id === menuId)) {
    menuId = 'dnc-m1';
  }
  stateMemori.menuAktif = menuId;
  if (menuId === 'dnc-m1') {
    bersihkanHashUrl();
  } else if (location.hash !== `#${menuId}`) {
    location.hash = menuId;
  }

  document.querySelectorAll('.dnc-seksi').forEach(sec => {
    sec.classList.toggle('dnc-disembunyikan', sec.id !== `sec-${menuId}`);
  });
  document.querySelectorAll('.dnc-nav-item[data-menu], .dnc-tab-hp-btn[data-menu]').forEach(btn => {
    btn.classList.toggle('aktif', btn.dataset.menu === menuId);
  });
  document.getElementById('btn-profil-desktop')?.classList.toggle('aktif', menuId === 'dnc-m8');
  document.getElementById('btn-profil-hp')?.classList.toggle('aktif', menuId === 'dnc-m8');

  window.scrollTo({ top: 0, behavior: 'instant' });

  try {
    if (menuId === 'dnc-m1') await muatMenuM1();
    else if (menuId === 'dnc-m3') await muatMenuM3();
    else if (menuId === 'dnc-m4') await muatMenuM4();
    else if (menuId === 'dnc-m5') await muatMenuM5();
    else if (menuId === 'dnc-m6') await muatMenuM6();
    else if (menuId === 'dnc-m7') await muatMenuM7();
    else if (menuId === 'dnc-m8') await muatMenuM8();
  } catch (e) {
    tampilkanToast(e.message || 'Gagal memuat data menu.', 'error');
  }
}
// ===== AKHIR BLOK: DNC_AUTH =====

// ===== BLOK: DNC_MODAL_DINAMIS =====
function bukaModal({ judul, isiHtml, aksiHtml = '', lebar = false }) {
  const modal = document.getElementById('dnc-modal');
  const kotak = document.getElementById('dnc-modal-kotak');
  kotak.classList.toggle('lebar', Boolean(lebar));
  document.getElementById('dnc-modal-judul').textContent = judul;
  document.getElementById('dnc-modal-isi').innerHTML = isiHtml;
  document.getElementById('dnc-modal-aksi').innerHTML = aksiHtml || `<button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-modal-tutup-bawah">Tutup</button>`;
  modal.classList.remove('dnc-disembunyikan');
  const btnTutupBawah = document.getElementById('btn-modal-tutup-bawah');
  if (btnTutupBawah) btnTutupBawah.addEventListener('click', tutupModal);
}

function tutupModal() {
  if (typeof stateMemori.modalPasteCleanup === 'function') {
    stateMemori.modalPasteCleanup();
    stateMemori.modalPasteCleanup = null;
  }
  document.getElementById('dnc-modal').classList.add('dnc-disembunyikan');
  document.getElementById('dnc-modal-isi').innerHTML = '';
  document.getElementById('dnc-modal-aksi').innerHTML = '';
}

function bukaLightboxGambar(urlRaw, caption = '') {
  const url = sanitasiUrlGambarSoal(urlRaw);
  const el = document.getElementById('dnc-lightbox');
  const img = document.getElementById('dnc-lightbox-img');
  const capEl = document.getElementById('dnc-lightbox-caption');
  if (!url || !el || !img) return;
  img.src = url;
  img.alt = caption || 'Pratinjau gambar diperbesar';
  if (capEl) capEl.textContent = caption || 'Klik area gelap atau tekan ESC untuk menutup';
  el.classList.remove('dnc-disembunyikan');
}

function tutupLightboxGambar() {
  const el = document.getElementById('dnc-lightbox');
  const img = document.getElementById('dnc-lightbox-img');
  if (el) el.classList.add('dnc-disembunyikan');
  if (img) img.removeAttribute('src');
}

function konfirmasiAksi(judul, pesan, teksYa = 'Ya, Lanjutkan') {
  return new Promise(resolve => {
    const el = document.getElementById('dnc-konfirmasi');
    document.getElementById('dnc-konfirmasi-judul').textContent = judul;
    document.getElementById('dnc-konfirmasi-isi').innerHTML = `<p style="font-size:14px;color:var(--text-main);">${esc(pesan)}</p>`;
    const btnYa = document.getElementById('btn-konfirmasi-ya');
    const btnBatal = document.getElementById('btn-konfirmasi-batal');
    const btnX = document.getElementById('btn-konfirmasi-batal-x');
    btnYa.textContent = teksYa;
    el.classList.remove('dnc-disembunyikan');

    const selesai = hasil => {
      el.classList.add('dnc-disembunyikan');
      btnYa.onclick = null;
      btnBatal.onclick = null;
      btnX.onclick = null;
      resolve(hasil);
    };
    btnYa.onclick = () => selesai(true);
    btnBatal.onclick = () => selesai(false);
    btnX.onclick = () => selesai(false);
  });
}
async function bukaModalUpgradePremium(alasan = '') {
  const user = stateMemori.userAktif;
  if (!user) {
    bukaAuthOverlay('daftar', { bukaUpgradeSetelahDaftar: true });
    tampilkanToast(alasan || 'Daftar akun gratis terlebih dahulu untuk melanjutkan upgrade ke Premium.', 'info');
    return;
  }
  if (isPesertaPremium(user)) {
    tampilkanToast('Akun Anda sudah berstatus Premium. Seluruh fitur telah terbuka.', 'sukses');
    return;
  }
  await muatPengaturanSistem();
  const s = stateMemori.pengaturan;
  const nominal = Number(s.qris_nominal || 0);
  const qrisSrc = (s.qris_gambar_data || '').trim();
  const waNorm = normalisasiNomorWa(s.qris_wa_admin || '');
  const stBayar = user.status_pembayaran || 'Gratis';
  const sedangMenunggu = stBayar === 'Menunggu Konfirmasi';

  const buatUrlWaUpgrade = (catatanInput = '') => {
    if (!waNorm) return '';
    const u = stateMemori.userAktif || user;
    const catatan = String(catatanInput || '').trim();
    const pesan = [
      `Halo Admin ${s.nama_lembaga || 'Sistem Tryout CAT CPNS'},`,
      `Saya ingin mengajukan Upgrade Akun ke Paket Premium:`,
      `- Nama: ${u.nama_lengkap || '-'}`,
      `- Email: ${u.email || '-'}`,
      `- Kode Referensi: ${u.kode_ref_daftar || '-'}`,
      `- Nominal: ${nominal > 0 ? formatRupiah(nominal) : '-'}`,
      catatan ? `- Catatan Transfer: ${catatan}` : null,
      `Berikut saya lampirkan bukti transfer QRIS. Mohon aktivasi akun Premium saya. Terima kasih.`
    ].filter(Boolean).join('\n');
    return buatUrlWhatsapp(waNorm, pesan);
  };
  const urlWaAwal = buatUrlWaUpgrade(user.catatan_pembayaran || '');

  bukaModal({
    judul: 'Upgrade Akun ke Paket Premium',
    lebar: false,
    isiHtml: `
      <div class="dnc-modal-upgrade">
        ${alasan ? `<div class="dnc-bantuan-input" style="background:var(--warning-soft);color:#78350F;padding:9px 12px;border-radius:var(--radius-sm);border:1px solid #FCD34D;">${esc(alasan)}</div>` : ''}
        <div class="dnc-modal-upgrade-ringkas">
          <div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;">Paket Akses Penuh SKD CPNS</div>
            <div class="dnc-modal-upgrade-harga">${renderHtmlHargaUpgrade({ teksKosong: 'Hubungi Admin' })}</div>
          </div>
          <span class="dnc-tier-badge dnc-tier-premium">Premium</span>
        </div>

        <div class="dnc-modal-upgrade-status">
          <div>
            <span style="font-size:12px;color:var(--text-muted);">Status Saat Ini:</span>
            <span id="modal-upgrade-badge" class="dnc-badge ${sedangMenunggu ? 'dnc-badge-peringatan' : 'dnc-badge-netral'}">${esc(sedangMenunggu ? 'Menunggu Konfirmasi Admin' : 'Peserta Gratis')}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);">
            Kode Ref: <strong id="modal-upgrade-ref">${esc(user.kode_ref_daftar || 'Otomatis saat kirim')}</strong>
          </div>
        </div>

        <div class="dnc-modal-upgrade-qris">
          ${qrisSrc
            ? `<img src="${esc(qrisSrc)}" alt="Barcode QRIS Upgrade Premium">`
            : `<div class="dnc-qris-preview-kosong" style="width:100%;">Barcode QRIS belum diunggah Admin. Silakan hubungi WhatsApp Admin penyelenggara untuk informasi transfer.</div>`
          }
        </div>

        <div class="dnc-modal-upgrade-meta">
          <div><strong>Instruksi:</strong> ${esc(s.qris_instruksi || 'Scan QRIS sesuai nominal, kirim bukti transfer ke WhatsApp Admin, lalu klik Saya Sudah Transfer.')}</div>
          ${waNorm ? `<div><strong>WhatsApp Admin:</strong> <a id="link-modal-upgrade-wa" class="dnc-wa-link-langsung" href="${esc(urlWaAwal)}" target="_blank" rel="noopener noreferrer">https://wa.me/${esc(waNorm)}</a> <span style="color:var(--text-muted);">(${esc(formatTampilNomorWa(waNorm))})</span></div>` : ''}
          <div><strong>Keuntungan Premium:</strong> Semua Paket Tryout Premium, Pembahasan Lengkap, Peringkat Nasional, Sertifikat Resmi, Ebook Premium &amp; Tryout Premium.</div>
        </div>

        <div class="dnc-grup-form" style="margin-bottom:0;">
          <label for="modal-upgrade-catatan" class="dnc-label dnc-label-wajib">Catatan Transfer (Nama Pengirim / No. Ref)</label>
          <input type="text" id="modal-upgrade-catatan" class="dnc-input" placeholder="Contoh: a.n. Budi Santoso - DANA 50.000" value="${esc(user.catatan_pembayaran || '')}">
        </div>

        <div class="dnc-modal-upgrade-aksi">
          ${waNorm ? `<a id="btn-modal-upgrade-wa" class="dnc-btn dnc-btn-wa" href="${esc(urlWaAwal)}" target="_blank" rel="noopener noreferrer">Kirim Bukti ke WhatsApp</a>` : ''}
          <button type="button" id="btn-modal-upgrade-kirim" class="dnc-btn dnc-btn-primer">${sedangMenunggu ? 'Perbarui Catatan Transfer' : 'Saya Sudah Transfer'}</button>
          <button type="button" id="btn-modal-upgrade-cek" class="dnc-btn dnc-btn-sekunder">Cek Status Aktivasi</button>
        </div>
      </div>
    `,
    aksiHtml: `<button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-modal-upgrade-tutup">Tutup</button>`
  });

  document.getElementById('btn-modal-upgrade-tutup')?.addEventListener('click', tutupModal);

  const perbaruiHrefWaUpgrade = () => {
    if (!waNorm) return;
    const catatan = (document.getElementById('modal-upgrade-catatan')?.value || '').trim();
    const urlBaru = buatUrlWaUpgrade(catatan);
    const btnWa = document.getElementById('btn-modal-upgrade-wa');
    const linkWa = document.getElementById('link-modal-upgrade-wa');
    if (btnWa) btnWa.setAttribute('href', urlBaru);
    if (linkWa) linkWa.setAttribute('href', urlBaru);
  };
  document.getElementById('modal-upgrade-catatan')?.addEventListener('input', perbaruiHrefWaUpgrade);
  document.getElementById('btn-modal-upgrade-wa')?.addEventListener('click', perbaruiHrefWaUpgrade);
  document.getElementById('link-modal-upgrade-wa')?.addEventListener('click', perbaruiHrefWaUpgrade);

  document.getElementById('btn-modal-upgrade-kirim')?.addEventListener('click', async function () {
    const catatan = (document.getElementById('modal-upgrade-catatan')?.value || '').trim();
    if (!catatan) {
      tampilkanToast('Tuliskan nama pengirim atau nomor referensi transfer terlebih dahulu.', 'peringatan');
      return;
    }
    await denganLoading(this, 'Mengirim...', async () => {
      const terbaru = await DB.ajukanUpgradePremium(user.id, catatan);
      stateMemori.userAktif = { ...stateMemori.userAktif, ...terbaru, tier_akses: dapatkanTierPengguna(terbaru) };
      const refEl = document.getElementById('modal-upgrade-ref');
      const badgeEl = document.getElementById('modal-upgrade-badge');
      if (refEl) refEl.textContent = stateMemori.userAktif.kode_ref_daftar || '-';
      if (badgeEl) {
        badgeEl.className = 'dnc-badge dnc-badge-peringatan';
        badgeEl.textContent = 'Menunggu Konfirmasi Admin';
      }
      perbaruiHrefWaUpgrade();
      stateMemori.sudahDimuat.m1 = false;
      if (stateMemori.menuAktif === 'dnc-m1') muatMenuM1(true).catch(() => {});
      if (stateMemori.menuAktif === 'dnc-m6') {
        renderPeringkatM6();
        isiDropdownSertifikatM6();
      }
      if (stateMemori.menuAktif === 'dnc-m8') muatMenuM8().catch(() => {});
      tampilkanToast('Konfirmasi transfer terkirim! Kirim juga bukti ke WhatsApp Admin agar segera diaktifkan.', 'sukses');
    });
  });

  document.getElementById('btn-modal-upgrade-cek')?.addEventListener('click', async function () {
    await denganLoading(this, 'Memeriksa...', async () => {
      const terbaru = await DB.cekStatusUpgradeAkun(user.id);
      stateMemori.userAktif = { ...stateMemori.userAktif, ...terbaru, tier_akses: dapatkanTierPengguna(terbaru) };
      perbaruiLabelTierSidebar();
      if (isPesertaPremium(stateMemori.userAktif)) {
        stateMemori.sudahDimuat = {};
        tutupModal();
        tampilkanToast('Selamat! Akun Anda kini berstatus Premium. Semua fitur telah terbuka.', 'sukses');
        await bukaMenu(stateMemori.menuAktif || 'dnc-m1');
      } else {
        tampilkanToast(`Status akun saat ini: ${stateMemori.userAktif.status_pembayaran || 'Gratis'} (belum dikonfirmasi Admin).`, 'info');
      }
    });
  });
}
// ===== AKHIR BLOK: DNC_MODAL_DINAMIS =====

// ===== BLOK: DNC_M1_DASHBOARD =====
async function muatMenuM1(paksa = false) {
  const user = stateMemori.userAktif;
  if (stateMemori.sudahDimuat.m1 && !paksa) return;

  if (!user) {
    const paket = await DB.daftarPaket().catch(err => {
      console.warn('Akses publik paket_tryout terbatas:', err?.message || err);
      return [];
    });
    stateMemori.paketTryout = paket;
    stateMemori.sesiUjian = [];
    await renderDashboardPublik();
    stateMemori.sudahDimuat.m1 = true;
    return;
  }

  const isPengelola = user.role === 'admin' || user.role === 'panitia';
  if (isPengelola) {
    const [pengguna, soal, paket, paketSoal, sesi] = await Promise.all([
      DB.daftarPengguna(),
      DB.daftarBankSoal(),
      DB.daftarPaket(),
      DB.daftarPaketSoal(),
      DB.daftarSesi()
    ]);
    stateMemori.pengguna = pengguna;
    stateMemori.bankSoal = soal;
    stateMemori.paketTryout = paket;
    stateMemori.paketSoal = paketSoal;
    stateMemori.sesiUjian = sesi;
    renderDashboardPengelola();
  } else {
    const [paket, sesiPribadi, semuaRank] = await Promise.all([
      DB.daftarPaket(),
      DB.daftarSesi(user.id),
      DB.ambilPapanPeringkat()
    ]);
    stateMemori.paketTryout = paket;
    stateMemori.sesiUjian = sesiPribadi;
    renderDashboardPeserta(semuaRank);
  }
  stateMemori.sudahDimuat.m1 = true;
}

function aturVisibilitasElemenDashboardM1(tampilkanAnalitik) {
  const elKpi = document.getElementById('dnc-m1-kpi');
  const elGrafik = document.getElementById('dnc-m1-grafik-grid');
  const elTabel = document.getElementById('dnc-m1-tabel-kartu');
  if (elKpi) elKpi.classList.toggle('dnc-disembunyikan', !tampilkanAnalitik);
  if (elGrafik) elGrafik.classList.toggle('dnc-disembunyikan', !tampilkanAnalitik);
  if (elTabel) elTabel.classList.toggle('dnc-disembunyikan', !tampilkanAnalitik);
  if (!tampilkanAnalitik) {
    try {
      if (stateMemori.charts.c1) { stateMemori.charts.c1.destroy(); stateMemori.charts.c1 = null; }
      if (stateMemori.charts.c2) { stateMemori.charts.c2.destroy(); stateMemori.charts.c2 = null; }
    } catch (_) {}
  }
}

async function renderKartuReferalM1Peserta() {
  const slot = document.getElementById('dnc-m1-referal-slot');
  const user = stateMemori.userAktif;
  if (!slot || !user || user.role !== 'peserta') return;
  const cfg = dapatkanPengaturanReferal();
  if (!cfg.aktif) {
    slot.classList.add('dnc-disembunyikan');
    slot.innerHTML = '';
    return;
  }
  let dataRef = stateMemori.referalSaya;
  try {
    dataRef = await DB.ambilRingkasanReferalPeserta(user.id);
    stateMemori.referalSaya = dataRef;
  } catch (_) {}
  const kode = dataRef?.kode_referal || user.kode_referal || '';
  const tautan = buatTautanReferal(kode);
  const jendela = cekJendelaKlaimReferal();
  const saldo = Number(dataRef?.saldo_siap_klaim || 0);
  const totalUndang = Number(dataRef?.total_terundang || 0);
  const totalUpgrade = Number(dataRef?.total_upgrade || 0);

  slot.classList.remove('dnc-disembunyikan');
  slot.innerHTML = `
    <div class="dnc-kartu" style="margin-bottom:18px;">
      <div class="dnc-kartu-kepala">
        <div>
          <h2 class="dnc-kartu-judul">Program Referal &amp; Komisi Peserta</h2>
          <p class="dnc-kartu-sub">Ajak teman daftar dan upgrade ke Premium untuk mendapatkan komisi <strong>${esc(formatRupiah(cfg.komisiNominal))}</strong> per upgrade. Klaim komisi dibuka tiap tanggal <strong>${cfg.tglMulai}–${cfg.tglSelesai}</strong> awal bulan.</p>
        </div>
        <button type="button" id="btn-m1-ref-ke-profil" class="dnc-btn dnc-btn-primer dnc-btn-kecil">Kelola &amp; Klaim di Profil</button>
      </div>
      <div class="dnc-ref-box">
        <div class="dnc-ref-kode-row">
          <div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;margin-bottom:4px;">Kode Referal Anda</div>
            <span class="dnc-ref-kode-pill" id="m1-ref-kode-pill">${esc(kode || 'Menunggu Migrasi SQL')}</span>
          </div>
          <div class="dnc-ref-aksi-bar">
            <button type="button" id="btn-m1-salin-kode-ref" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" ${kode ? '' : 'disabled'}>
              <svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-copy"></use></svg>
              <span>Salin Kode</span>
            </button>
            <button type="button" id="btn-m1-salin-link-ref" class="dnc-btn dnc-btn-aksen dnc-btn-kecil" ${kode ? '' : 'disabled'}>
              <svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-share"></use></svg>
              <span>Salin Tautan Undangan</span>
            </button>
          </div>
        </div>
        ${kode ? `<div class="dnc-ref-link-preview">${esc(tautan)}</div>` : ''}
      </div>
      <div class="dnc-ref-kpi-grid" style="margin-bottom:0;">
        <div class="dnc-ref-kpi-kartu">
          <div class="dnc-ref-kpi-label">Teman Terundang</div>
          <div class="dnc-ref-kpi-nilai">${totalUndang}</div>
          <div class="dnc-ref-kpi-sub">Daftar dengan kode Anda</div>
        </div>
        <div class="dnc-ref-kpi-kartu">
          <div class="dnc-ref-kpi-label">Upgrade Premium</div>
          <div class="dnc-ref-kpi-nilai is-primer">${totalUpgrade}</div>
          <div class="dnc-ref-kpi-sub">Komisi ${esc(formatRupiah(cfg.komisiNominal))}/orang</div>
        </div>
        <div class="dnc-ref-kpi-kartu">
          <div class="dnc-ref-kpi-label">Saldo Siap Klaim</div>
          <div class="dnc-ref-kpi-nilai is-aksen">${esc(formatRupiah(saldo))}</div>
          <div class="dnc-ref-kpi-sub">Min. klaim ${esc(formatRupiah(cfg.minKlaim))}</div>
        </div>
        <div class="dnc-ref-kpi-kartu">
          <div class="dnc-ref-kpi-label">Jendela Klaim</div>
          <div class="dnc-ref-kpi-nilai" style="font-size:15px;">${jendela.dibuka ? 'Dibuka Sekarang' : `Tgl ${cfg.tglMulai}–${cfg.tglSelesai}`}</div>
          <div class="dnc-ref-kpi-sub">${jendela.dibuka ? `Periode ${esc(jendela.namaBulan)}` : 'Setiap awal bulan (WIB)'}</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-m1-ref-ke-profil')?.addEventListener('click', () => bukaMenu('dnc-m8'));
  document.getElementById('btn-m1-salin-kode-ref')?.addEventListener('click', () => salinTeksKeClipboard(kode, `Kode referal ${kode} berhasil disalin!`));
  document.getElementById('btn-m1-salin-link-ref')?.addEventListener('click', () => salinTeksKeClipboard(tautan, 'Tautan undangan referal berhasil disalin!'));
}

async function renderDashboardPengelola() {
  aturVisibilitasElemenDashboardM1(true);
  const slotRef = document.getElementById('dnc-m1-referal-slot');
  if (slotRef) {
    slotRef.classList.add('dnc-disembunyikan');
    slotRef.innerHTML = '';
  }
  const pengguna = stateMemori.pengguna;
  const soalAktif = stateMemori.bankSoal.filter(s => s.status_aktif);
  const paket = stateMemori.paketTryout;
  const paketSoal = stateMemori.paketSoal;
  const sesi = stateMemori.sesiUjian;

  const daftarPeserta = pengguna.filter(u => u.role === 'peserta');
  const totalPeserta = daftarPeserta.length;
  const pesertaPremium = daftarPeserta.filter(u => dapatkanTierPengguna(u) === 'Premium').length;
  const pesertaGratis = totalPeserta - pesertaPremium;
  const menungguUpgrade = daftarPeserta.filter(u => u.status_pembayaran === 'Menunggu Konfirmasi' && dapatkanTierPengguna(u) !== 'Premium').length;
  const jmlTwk = soalAktif.filter(s => s.subtes === 'TWK').length;
  const jmlTiu = soalAktif.filter(s => s.subtes === 'TIU').length;
  const jmlTkp = soalAktif.filter(s => s.subtes === 'TKP').length;
  const paketAktif = paket.filter(p => p.status_paket === 'Aktif').length;
  const sesiSelesai = sesi.filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
  const lulusPg = sesiSelesai.filter(s => s.status_passing_grade === 'Lulus PG').length;
  const persenPg = sesiSelesai.length ? Math.round((lulusPg / sesiSelesai.length) * 100) : 0;

  document.getElementById('dnc-m1-subjudul').textContent = 'Ringkasan operasional Paket Tryout, total soal aktif, peserta Gratis/Premium, dan kelulusan Passing Grade SKD.';
  document.getElementById('dnc-m1-upgrade-slot')?.classList.add('dnc-disembunyikan');
  document.getElementById('dnc-m1-fasilitas')?.classList.add('dnc-disembunyikan');
  document.getElementById('dnc-m1-gamifikasi').classList.add('dnc-disembunyikan');

  document.getElementById('dnc-m1-kpi').innerHTML = `
    <div class="dnc-kpi-kartu aksen-primer">
      <div class="dnc-kpi-label">Total Peserta Terdaftar</div>
      <div class="dnc-kpi-nilai">${totalPeserta}</div>
      <div class="dnc-kpi-ket">Gratis ${pesertaGratis} • Premium ${pesertaPremium}${menungguUpgrade ? ` • ${menungguUpgrade} pengajuan` : ''}</div>
    </div>
    <div class="dnc-kpi-kartu">
      <div class="dnc-kpi-label">Total Soal Paket Aktif</div>
      <div class="dnc-kpi-nilai">${soalAktif.length}</div>
      <div class="dnc-kpi-ket">TWK ${jmlTwk} • TIU ${jmlTiu} • TKP ${jmlTkp}</div>
    </div>
    <div class="dnc-kpi-kartu aksen-peringatan">
      <div class="dnc-kpi-label">Paket Tryout Aktif</div>
      <div class="dnc-kpi-nilai">${paketAktif}</div>
      <div class="dnc-kpi-ket">Total ${paket.length} paket tersimpan</div>
    </div>
    <div class="dnc-kpi-kartu aksen-sukses">
      <div class="dnc-kpi-label">Kelulusan Passing Grade</div>
      <div class="dnc-kpi-nilai">${persenPg}%</div>
      <div class="dnc-kpi-ket">${lulusPg} dari ${sesiSelesai.length} sesi selesai</div>
    </div>
  `;

  // Peringatan paket SKD Full yang kuota soalnya < 110 atau paket kosong
  const peringatan = paket.filter(p => {
    const jml = paketSoal.filter(ps => ps.paket_id === p.id).length;
    if (p.jenis_paket === 'SKD Full') return jml < 110;
    return jml === 0;
  });
  const slotPeringatan = document.getElementById('dnc-m1-peringatan-slot');
  const blokPeringatan = [];
  if (menungguUpgrade > 0 && stateMemori.userAktif?.role === 'admin') {
    blokPeringatan.push(`
      <div class="dnc-banner-upgrade is-menunggu" style="margin-bottom:14px;">
        <div class="dnc-banner-upgrade-konten">
          <div class="dnc-banner-upgrade-judul">Ada ${menungguUpgrade} Pengajuan Upgrade Premium Menunggu Verifikasi</div>
          <div class="dnc-banner-upgrade-sub">Periksa bukti transfer peserta di menu Pengguna &amp; Sistem untuk mengaktifkan akses Premium.</div>
        </div>
        <div class="dnc-banner-upgrade-aksi">
          <button type="button" id="btn-m1-ke-verif-upgrade" class="dnc-btn dnc-btn-primer dnc-btn-kecil">Tinjau Pengajuan</button>
        </div>
      </div>
    `);
  }
  if (peringatan.length) {
    blokPeringatan.push(`
      <div class="dnc-banner-preview" style="margin-bottom:14px;">
        <strong>Peringatan Kuota Soal Paket (${peringatan.length} paket):</strong>
        ${peringatan.slice(0, 4).map(p => {
          const jml = paketSoal.filter(ps => ps.paket_id === p.id).length;
          const target = p.jenis_paket === 'SKD Full' ? 110 : 1;
          return `<span>• <b>${esc(p.nama_paket)}</b> (${esc(p.jenis_paket)}): terpetakan ${jml} dari target minimal ${target} soal.</span>`;
        }).join('')}
      </div>
    `);
  }
  slotPeringatan.innerHTML = blokPeringatan.join('');
  document.getElementById('btn-m1-ke-verif-upgrade')?.addEventListener('click', () => bukaMenu('dnc-m7'));

  document.getElementById('dnc-m1-tabel-judul').textContent = 'Aktivitas Sesi Ujian Terbaru';
  document.getElementById('dnc-m1-tabel-sub').textContent = '10 pengerjaan simulasi CAT paling mutakhir';
  document.getElementById('dnc-m1-thead').innerHTML = `
    <tr><th>Peserta</th><th>Paket Tryout</th><th>Waktu Mulai</th><th>Skor Total</th><th>Status Sesi</th><th>Status PG</th></tr>
  `;
  const tbody = document.getElementById('dnc-m1-tbody');
  if (!sesi.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="dnc-tabel-kosong">Belum ada aktivitas sesi ujian.</td></tr>`;
  } else {
    tbody.innerHTML = sesi.slice(0, 10).map(s => {
      const u = pengguna.find(x => x.id === s.peserta_id);
      const pk = paket.find(x => x.id === s.paket_id);
      return `
        <tr>
          <td data-label="Peserta"><strong>${esc(u?.nama_lengkap || 'Peserta')}</strong></td>
          <td data-label="Paket Tryout">${esc(pk?.nama_paket || '-')}</td>
          <td data-label="Waktu Mulai">${esc(formatTanggalWaktu(s.waktu_mulai))}</td>
          <td data-label="Skor Total"><strong>${esc(s.total_skor)}</strong></td>
          <td data-label="Status Sesi"><span class="dnc-badge ${kelasBadgeSesi(s.status_sesi)}">${esc(s.status_sesi)}</span></td>
          <td data-label="Status PG"><span class="dnc-badge ${kelasBadgePG(s.status_passing_grade)}">${esc(s.status_passing_grade)}</span></td>
        </tr>
      `;
    }).join('');
  }

  // Grafik Analitik
  document.getElementById('dnc-m1-grafik1-judul').textContent = 'Distribusi Kelulusan Passing Grade';
  document.getElementById('dnc-m1-grafik1-sub').textContent = 'Perbandingan sesi Lulus PG vs Tidak Lulus PG';
  document.getElementById('dnc-m1-grafik2-judul').textContent = 'Rata-Rata Skor per Subtes';
  document.getElementById('dnc-m1-grafik2-sub').textContent = 'Capaian rata-rata TWK, TIU, dan TKP peserta';

  const tidakLulus = sesiSelesai.length - lulusPg;
  const rata = k => sesiSelesai.length
    ? Math.round(sesiSelesai.reduce((a, b) => a + (Number(b[k]) || 0), 0) / sesiSelesai.length)
    : 0;

  await gambarGrafikM1(
    {
      type: 'doughnut',
      data: {
        labels: ['Lulus PG', 'Tidak Lulus PG'],
        datasets: [{ data: [lulusPg, tidakLulus], backgroundColor: ['#10B981', '#EF4444'], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    },
    {
      type: 'bar',
      data: {
        labels: ['TWK', 'TIU', 'TKP'],
        datasets: [{
          label: 'Rata-rata Skor',
          data: [rata('skor_twk'), rata('skor_tiu'), rata('skor_tkp')],
          backgroundColor: ['#4F46E5', '#6366F1', '#10B981'],
          borderRadius: 6
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    }
  );
}

async function renderDashboardPeserta(semuaRank) {
  const user = stateMemori.userAktif;
  const sesi = stateMemori.sesiUjian;
  const sesiSelesai = sesi.filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
  const skorTertinggi = sesiSelesai.reduce((m, s) => Math.max(m, Number(s.total_skor) || 0), 0);
  const terakhir = sesiSelesai[0];
  const terurutRank = urutkanPeringkatSKD(semuaRank || []);
  const isPremium = isPesertaPremium(user);
  const tier = dapatkanTierPengguna(user);
  const menungguKonf = !isPremium && user.status_pembayaran === 'Menunggu Konfirmasi';
  const idxRank = terurutRank.findIndex(r => r.peserta_id === user.id);
  const rankTerbaik = isPremium ? (idxRank >= 0 ? `#${idxRank + 1}` : '-') : 'Premium';
  const gamif = hitungLevelXp(user.total_xp);
  const s = stateMemori.pengaturan;
  const nominalPrem = Number(s.qris_nominal || 0);

  document.getElementById('dnc-m1-subjudul').textContent = `Selamat datang, ${user.nama_lengkap}. Pantau progres skor SKD, fasilitas belajar, dan paket tryout aktif Anda.`;

  // Banner Status Tier & Upgrade Premium
  const slotUpgrade = document.getElementById('dnc-m1-upgrade-slot');
  if (slotUpgrade) {
    slotUpgrade.classList.remove('dnc-disembunyikan');
    if (isPremium) {
      slotUpgrade.innerHTML = `
        <div class="dnc-banner-upgrade is-premium">
          <div class="dnc-banner-upgrade-konten">
            <div class="dnc-banner-upgrade-baris">
              <span class="dnc-tier-badge dnc-tier-premium">Akun Premium Aktif</span>
              <span class="dnc-banner-upgrade-judul">Seluruh Fitur SKD CPNS Terbuka Penuh</span>
            </div>
            <div class="dnc-banner-upgrade-sub">Anda dapat mengakses semua paket Tryout Gratis &amp; Premium, Pembahasan soal, Peringkat Nasional, Sertifikat, serta Ebook Premium &amp; Tryout Premium.</div>
          </div>
        </div>
      `;
    } else if (menungguKonf) {
      slotUpgrade.innerHTML = `
        <div class="dnc-banner-upgrade is-menunggu">
          <div class="dnc-banner-upgrade-konten">
            <div class="dnc-banner-upgrade-baris">
              <span class="dnc-badge dnc-badge-peringatan">Menunggu Konfirmasi Admin</span>
              <span class="dnc-banner-upgrade-judul">Pengajuan Upgrade Premium Sedang Diverifikasi</span>
            </div>
            <div class="dnc-banner-upgrade-sub">Kode Referensi: <strong>${esc(user.kode_ref_daftar || '-')}</strong>. Pastikan bukti transfer QRIS sudah dikirim ke WhatsApp Admin.</div>
          </div>
          <div class="dnc-banner-upgrade-aksi">
            <button type="button" id="btn-m1-cek-upgrade" class="dnc-btn dnc-btn-primer dnc-btn-kecil">Cek Status</button>
            <button type="button" id="btn-m1-info-upgrade" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Lihat QRIS</button>
          </div>
        </div>
      `;
      document.getElementById('btn-m1-info-upgrade')?.addEventListener('click', () => bukaModalUpgradePremium());
      document.getElementById('btn-m1-cek-upgrade')?.addEventListener('click', async function () {
        await denganLoading(this, 'Memeriksa...', async () => {
          const terbaru = await DB.cekStatusUpgradeAkun(user.id);
          stateMemori.userAktif = { ...stateMemori.userAktif, ...terbaru, tier_akses: dapatkanTierPengguna(terbaru) };
          perbaruiLabelTierSidebar();
          if (isPesertaPremium(stateMemori.userAktif)) {
            stateMemori.sudahDimuat = {};
            tampilkanToast('Selamat! Akun Anda kini berstatus Premium.', 'sukses');
            await muatMenuM1(true);
          } else {
            tampilkanToast('Pengajuan upgrade masih menunggu konfirmasi Admin.', 'info');
          }
        });
      });
    } else {
      slotUpgrade.innerHTML = `
        <div class="dnc-banner-upgrade">
          <div class="dnc-banner-upgrade-konten">
            <div class="dnc-banner-upgrade-baris">
              <span class="dnc-tier-badge dnc-tier-gratis">Paket Gratis</span>
              <span class="dnc-banner-upgrade-judul">Buka Akses Penuh Tryout, Pembahasan, Peringkat &amp; Fasilitas Premium</span>
            </div>
            <div class="dnc-banner-upgrade-sub">
              ${nominalPrem > 0 ? `<div style="margin-bottom:6px;">${renderHtmlHargaUpgrade({ akhiran: '(Sekali Bayar)' })}</div>` : ''}
              Upgrade ke Premium tanpa daftar ulang untuk membuka semua paket soal, pembahasan, sertifikat, Ebook Premium, dan Tryout Premium.
            </div>
          </div>
          <div class="dnc-banner-upgrade-aksi">
            <button type="button" id="btn-m1-buka-upgrade" class="dnc-btn dnc-btn-upgrade">Upgrade ke Premium</button>
          </div>
        </div>
      `;
      document.getElementById('btn-m1-buka-upgrade')?.addEventListener('click', () => bukaModalUpgradePremium());
    }
  }

  // 4 Kartu Fasilitas Peserta (E-Book & Grup Gratis/VIP)
  const slotFasilitas = document.getElementById('dnc-m1-fasilitas');
  if (slotFasilitas) {
    slotFasilitas.classList.remove('dnc-disembunyikan');
    const daftarFasilitas = [
      {
        id: 'ebook-gratis',
        vip: false,
        ikon: '#icon-book',
        judul: s.ebook_gratis_judul || 'E-Book Ringkasan Materi SKD',
        desc: 'Materi ringkas TWK, TIU, dan TKP terbuka untuk seluruh peserta.',
        url: sanitasiUrlEksternal(s.ebook_gratis_url),
        teksBtn: 'Buka E-Book'
      },
      {
        id: 'grup-gratis',
        vip: false,
        ikon: '#icon-users',
        judul: s.grup_gratis_judul || 'Grup Belajar CPNS Gratis',
        desc: 'Komunitas diskusi umum dan informasi jadwal tryout berkala.',
        url: sanitasiUrlEksternal(s.grup_gratis_url),
        teksBtn: 'Gabung Grup'
      },
      {
        id: 'ebook-vip',
        vip: true,
        ikon: '#icon-star',
        judul: s.ebook_vip_judul || 'Ebook Premium',
        desc: 'Kumpulan ebook materi & bank soal pilihan khusus peserta Premium.',
        url: sanitasiUrlEksternal(s.ebook_vip_url),
        teksBtn: 'Buka Ebook Premium'
      },
      {
        id: 'grup-vip',
        vip: true,
        ikon: '#icon-cat',
        judul: s.grup_vip_judul || 'Tryout Premium',
        desc: 'Paket simulasi CAT SKD CPNS premium lengkap dengan pembahasan dan peringkat.',
        url: sanitasiUrlEksternal(s.grup_vip_url),
        aksiMenu: 'dnc-m4',
        teksBtn: 'Buka Tryout Premium'
      }
    ];

    slotFasilitas.innerHTML = `
      <div class="dnc-fasilitas-section">
        <div class="dnc-fasilitas-section-head">
          <h2 class="dnc-fasilitas-section-judul">Fasilitas Belajar Peserta</h2>
          <span class="dnc-tier-badge ${kelasBadgeTier(tier)}">Akses Anda: ${esc(tier)}</span>
        </div>
        <div class="dnc-fasilitas-grid">
          ${daftarFasilitas.map(f => {
            const terkunci = f.vip && !isPremium;
            const kelasKartu = terkunci ? 'dnc-fasilitas-kartu dnc-fasilitas-terkunci' : `dnc-fasilitas-kartu${f.vip ? ' is-vip' : ''}`;
            const badgeHtml = f.vip
              ? `<span class="dnc-tier-badge dnc-tier-premium">Premium</span>`
              : `<span class="dnc-tier-badge dnc-tier-gratis">Gratis</span>`;
            let aksiHtml = '';
            if (terkunci) {
              aksiHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-kecil" data-upgrade-fasilitas="${esc(f.judul)}">Upgrade untuk Buka</button>`;
            } else if (f.url) {
              aksiHtml = `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer" class="dnc-btn ${f.vip ? 'dnc-btn-primer' : 'dnc-btn-aksen'} dnc-btn-kecil">${esc(f.teksBtn)}</a>`;
            } else if (f.aksiMenu) {
              aksiHtml = `<button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-buka-menu-fasilitas="${esc(f.aksiMenu)}">${esc(f.teksBtn)}</button>`;
            } else {
              aksiHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" disabled>Tautan Belum Diatur Admin</button>`;
            }
            return `
              <article class="${kelasKartu}">
                <div>
                  <div class="dnc-fasilitas-header">
                    <span class="dnc-fasilitas-ikon"><svg class="dnc-ikon"><use href="${terkunci ? '#icon-lock' : f.ikon}"></use></svg></span>
                    ${badgeHtml}
                  </div>
                  <div class="dnc-fasilitas-judul">${esc(f.judul)}</div>
                  <p class="dnc-fasilitas-desc">${esc(f.desc)}</p>
                </div>
                <div class="dnc-fasilitas-aksi">${aksiHtml}</div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    slotFasilitas.querySelectorAll('[data-upgrade-fasilitas]').forEach(btn => {
      btn.addEventListener('click', () => {
        bukaModalUpgradePremium(`Fasilitas "${btn.dataset.upgradeFasilitas}" khusus peserta Premium. Upgrade akun Anda via QRIS untuk langsung membukanya.`);
      });
    });
    slotFasilitas.querySelectorAll('[data-buka-menu-fasilitas]').forEach(btn => {
      btn.addEventListener('click', () => bukaMenu(btn.dataset.bukaMenuFasilitas));
    });
  }

  const elGamif = document.getElementById('dnc-m1-gamifikasi');
  elGamif.classList.remove('dnc-disembunyikan');
  elGamif.className = 'dnc-gamifikasi-strip';
  elGamif.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="dnc-badge dnc-badge-primer">Level ${gamif.level}</span>
        <span class="dnc-tier-badge ${kelasBadgeTier(tier)}">${esc(tier)}</span>
        <strong>${esc(gamif.gelar)}</strong>
        <span class="dnc-kartu-sub">(${gamif.xp} XP)</span>
      </div>
      <div class="dnc-xp-track"><div class="dnc-xp-isi" style="width:${gamif.persen}%"></div></div>
    </div>
    <div style="font-size:12.5px;color:var(--text-muted);">
      Formasi: <strong>${esc(user.jenis_formasi || 'Umum')}</strong> • Target: <strong>${esc(user.instansi_tujuan || '-')}</strong>
    </div>
  `;

  // Tampilan Dashboard Peserta difokuskan pada Status Tier, Fasilitas Belajar, Program Referal, dan Level XP.
  // KPI, 2 Grafik, dan Tabel Dashboard disembunyikan khusus untuk role Peserta agar bersih & ringan.
  aturVisibilitasElemenDashboardM1(false);
  await renderKartuReferalM1Peserta();
}

async function renderDashboardPublik() {
  const s = stateMemori.pengaturan;
  const paketAktif = stateMemori.paketTryout.filter(p => p.status_paket === 'Aktif');
  const jmlGratis = paketAktif.filter(p => dapatkanAksesPaket(p) === 'Gratis').length;
  const jmlPremium = paketAktif.filter(p => dapatkanAksesPaket(p) === 'Premium').length;
  const pgTwk = Number(s.pg_twk_umum || 65);
  const pgTiu = Number(s.pg_tiu_umum || 80);
  const pgTkp = Number(s.pg_tkp_umum || 166);

  const subJudulEl = document.getElementById('dnc-m1-subjudul');
  if (subJudulEl) {
    subJudulEl.textContent = 'Jelajahi paket simulasi SKD CPNS dan fasilitas belajar. Masuk atau daftar akun gratis untuk mulai mengerjakan tryout.';
  }

  const slotRef = document.getElementById('dnc-m1-referal-slot');
  if (slotRef) {
    slotRef.classList.add('dnc-disembunyikan');
    slotRef.innerHTML = '';
  }

  const slotUpgrade = document.getElementById('dnc-m1-upgrade-slot');
  if (slotUpgrade) {
    const infoHarga = dapatkanInfoHargaUpgrade();
    if (infoHarga.nominal > 0) {
      slotUpgrade.classList.remove('dnc-disembunyikan');
      slotUpgrade.innerHTML = `
        <div class="dnc-banner-upgrade">
          <div class="dnc-banner-upgrade-konten">
            <div class="dnc-banner-upgrade-baris">
              <span class="dnc-tier-badge dnc-tier-premium">Akses Premium</span>
              <span class="dnc-banner-upgrade-judul">Buka Seluruh Paket Tryout, Pembahasan, Peringkat &amp; Sertifikat SKD</span>
            </div>
            <div class="dnc-banner-upgrade-sub">
              <div style="margin-bottom:6px;">${renderHtmlHargaUpgrade({ akhiran: '(Sekali Bayar)' })}</div>
              Daftar akun gratis terlebih dahulu, lalu aktifkan akses penuh kapan saja via QRIS.
            </div>
          </div>
          <div class="dnc-banner-upgrade-aksi">
            <button type="button" id="btn-m1-publik-daftar-upgrade" class="dnc-btn dnc-btn-upgrade">Daftar &amp; Upgrade Premium</button>
          </div>
        </div>
      `;
      document.getElementById('btn-m1-publik-daftar-upgrade')?.addEventListener('click', () => {
        bukaAuthOverlay('daftar', { bukaUpgradeSetelahDaftar: true });
      });
    } else {
      slotUpgrade.classList.add('dnc-disembunyikan');
      slotUpgrade.innerHTML = '';
    }
  }

  const slotGamif = document.getElementById('dnc-m1-gamifikasi');
  if (slotGamif) {
    slotGamif.classList.add('dnc-disembunyikan');
    slotGamif.innerHTML = '';
  }

  const slotFasilitas = document.getElementById('dnc-m1-fasilitas');
  if (slotFasilitas) {
    slotFasilitas.classList.remove('dnc-disembunyikan');
    const daftarFasilitas = [
      {
        vip: false,
        judul: s.ebook_gratis_judul || 'E-Book Ringkasan Materi SKD',
        desc: 'Materi ringkas TWK, TIU, dan TKP. Daftar akun gratis untuk membuka tautan.',
        teksBtn: 'Daftar untuk Akses'
      },
      {
        vip: false,
        judul: s.grup_gratis_judul || 'Grup Belajar CPNS Gratis',
        desc: 'Komunitas diskusi umum dan info jadwal tryout bagi peserta terdaftar.',
        teksBtn: 'Masuk / Daftar'
      },
      {
        vip: true,
        judul: s.ebook_vip_judul || 'Ebook Premium',
        desc: 'Kumpulan ebook materi & bank soal pilihan khusus peserta Premium.',
        teksBtn: 'Daftar & Upgrade Premium'
      },
      {
        vip: true,
        judul: s.grup_vip_judul || 'Tryout Premium',
        desc: 'Paket simulasi CAT SKD CPNS premium lengkap dengan pembahasan dan peringkat.',
        teksBtn: 'Daftar & Upgrade Premium'
      }
    ];

    slotFasilitas.innerHTML = `
      <div class="dnc-fasilitas-section">
        <div class="dnc-fasilitas-section-head">
          <h2 class="dnc-fasilitas-section-judul">Fasilitas Belajar Peserta</h2>
          <span class="dnc-guest-pill">Mode Publik</span>
        </div>
        <div class="dnc-fasilitas-grid">
          ${daftarFasilitas.map(f => `
            <article class="dnc-fasilitas-kartu is-guest-lock${f.vip ? ' is-vip' : ''}">
              <div>
                <div class="dnc-fasilitas-header">
                  <span class="dnc-fasilitas-ikon"><svg class="dnc-ikon"><use href="#icon-lock"></use></svg></span>
                  <span class="dnc-tier-badge ${f.vip ? 'dnc-tier-premium' : 'dnc-tier-gratis'}">${f.vip ? 'Premium' : 'Gratis'}</span>
                </div>
                <div class="dnc-fasilitas-judul">${esc(f.judul)}</div>
                <p class="dnc-fasilitas-desc">${esc(f.desc)}</p>
              </div>
              <div class="dnc-fasilitas-aksi">
                <button type="button" class="dnc-btn ${f.vip ? 'dnc-btn-upgrade' : 'dnc-btn-primer'} dnc-btn-kecil" data-guest-fasilitas="${f.vip ? 'vip' : 'gratis'}">${esc(f.teksBtn)}</button>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    slotFasilitas.querySelectorAll('[data-guest-fasilitas]').forEach(btn => {
      btn.addEventListener('click', () => {
        const isVip = btn.dataset.guestFasilitas === 'vip';
        bukaAuthOverlay('daftar', { bukaUpgradeSetelahDaftar: isVip });
      });
    });
  }

  // Tampilan Dashboard Publik difokuskan pada Fasilitas Belajar & Banner Promo tanpa KPI, Grafik, maupun Tabel.
  aturVisibilitasElemenDashboardM1(false);
}

async function gambarGrafikM1(konfig1, konfig2) {
  try {
    const Chart = await muatChartJs();
    if (stateMemori.charts.c1) stateMemori.charts.c1.destroy();
    if (stateMemori.charts.c2) stateMemori.charts.c2.destroy();
    const ctx1 = document.getElementById('chart-dnc-m1-1');
    const ctx2 = document.getElementById('chart-dnc-m1-2');
    if (ctx1) stateMemori.charts.c1 = new Chart(ctx1, konfig1);
    if (ctx2) stateMemori.charts.c2 = new Chart(ctx2, konfig2);
  } catch (_) {}
}
// ===== AKHIR BLOK: DNC_M1_DASHBOARD =====
// ===== BLOK: DNC_HELPER_CSV =====
function parseCsvSederhana(teksCsv) {
  const baris = [];
  let kolom = [];
  let sel = '';
  let dalamKutip = false;
  for (let i = 0; i < teksCsv.length; i++) {
    const ch = teksCsv[i];
    const next = teksCsv[i + 1];
    if (dalamKutip) {
      if (ch === '"' && next === '"') { sel += '"'; i++; }
      else if (ch === '"') dalamKutip = false;
      else sel += ch;
    } else {
      if (ch === '"') dalamKutip = true;
      else if (ch === ',' || ch === ';') { kolom.push(sel.trim()); sel = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        kolom.push(sel.trim());
        if (kolom.some(v => v !== '')) baris.push(kolom);
        kolom = [];
        sel = '';
      } else sel += ch;
    }
  }
  if (sel.length || kolom.length) {
    kolom.push(sel.trim());
    if (kolom.some(v => v !== '')) baris.push(kolom);
  }
  return baris;
}
// ===== AKHIR BLOK: DNC_HELPER_CSV =====

// ===== BLOK: DNC_M3_PAKET_TRYOUT =====
async function muatMenuM3(paksa = false) {
  if (!stateMemori.sudahDimuat.m3 || paksa) {
    const [paket, paketSoal, bankSoal] = await Promise.all([
      DB.daftarPaket(),
      DB.daftarPaketSoal(),
      DB.daftarBankSoal()
    ]);
    stateMemori.paketTryout = paket;
    stateMemori.paketSoal = paketSoal;
    stateMemori.bankSoal = bankSoal;
    stateMemori.sudahDimuat.m3 = true;
  }
  renderTabelM3();
  isiDropdownFilterPaketM3();
  renderTabelBankSoalM3();
}

function renderTabelM3() {
  const q = teks(document.getElementById('m3-cari')?.value.trim());
  const fJenis = document.getElementById('m3-filter-jenis')?.value || '';
  const fAkses = document.getElementById('m3-filter-akses')?.value || '';
  const fStat = document.getElementById('m3-filter-status')?.value || '';

  const filtered = stateMemori.paketTryout.filter(p => {
    if (fJenis && p.jenis_paket !== fJenis) return false;
    if (fAkses && dapatkanAksesPaket(p) !== fAkses) return false;
    if (fStat && p.status_paket !== fStat) return false;
    if (q && !teks(`${p.kode_paket} ${p.nama_paket} ${p.deskripsi}`).includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('m3-tbody');
  if (!tbody) return;
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="dnc-tabel-kosong">Belum ada paket tryout yang cocok dengan filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const soalTerpetakan = stateMemori.paketSoal.filter(ps => ps.paket_id === p.id);
    const jml = soalTerpetakan.length;
    const tokenInfo = p.token_akses ? ` • Token: <code>${esc(p.token_akses)}</code>` : '';
    return `
      <tr>
        <td data-label="Kode & Nama Paket">
          <strong>${esc(p.nama_paket)}</strong>
          <div style="font-size:12px;color:var(--text-muted);">${esc(p.kode_paket)}${tokenInfo}</div>
        </td>
        <td data-label="Jenis &amp; Akses">
          <div class="dnc-paket-meta-baris">
            <span class="dnc-badge dnc-badge-primer">${esc(p.jenis_paket)}</span>
            <span class="dnc-tier-badge ${kelasBadgeTier(dapatkanAksesPaket(p))}">${esc(dapatkanAksesPaket(p))}</span>
          </div>
        </td>
        <td data-label="Durasi & PG">
          <div>${esc(p.durasi_menit)} menit</div>
          <small style="color:var(--text-muted);">PG ${esc(p.batas_twk)}/${esc(p.batas_tiu)}/${esc(p.batas_tkp)}</small>
        </td>
        <td data-label="Jadwal Pelaksanaan">
          <small>${esc(formatTanggalWaktu(p.jadwal_mulai))}<br>s/d ${esc(formatTanggalWaktu(p.jadwal_selesai))}</small>
        </td>
        <td data-label="Jumlah Soal">
          <strong>${jml} soal</strong>
          ${p.jenis_paket === 'SKD Full' && jml < 110 ? `<div style="font-size:11.5px;color:#D97706;">Target 110 soal</div>` : ''}
        </td>
        <td data-label="Status"><span class="dnc-badge ${kelasBadgePaket(p.status_paket)}">${esc(p.status_paket)}</span></td>
        <td data-label="Aksi">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-m3-upload="${esc(p.id)}">Upload Soal</button>
            <button type="button" class="dnc-btn dnc-btn-aksen dnc-btn-kecil" data-m3-soal="${esc(p.id)}">Atur Soal</button>
            <button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-m3-edit="${esc(p.id)}">Edit</button>
            <button type="button" class="dnc-btn dnc-btn-bahaya dnc-btn-kecil" data-m3-hapus="${esc(p.id)}">Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-m3-upload]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = stateMemori.paketTryout.find(x => x.id === btn.dataset.m3Upload);
      if (p) bukaModalUploadPaketSoal(p);
    });
  });

  tbody.querySelectorAll('[data-m3-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = stateMemori.paketTryout.find(x => x.id === btn.dataset.m3Edit);
      if (p) bukaModalFormPaket(p);
    });
  });

  tbody.querySelectorAll('[data-m3-soal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = stateMemori.paketTryout.find(x => x.id === btn.dataset.m3Soal);
      if (p) bukaModalPemetaanSoal(p);
    });
  });

  tbody.querySelectorAll('[data-m3-hapus]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const p = stateMemori.paketTryout.find(x => x.id === btn.dataset.m3Hapus);
      if (!p) return;
      const ya = await konfirmasiAksi(
        'Hapus / Tutup Paket Tryout?',
        `Paket "${p.nama_paket}" akan dihapus jika belum memiliki riwayat sesi peserta, atau diubah statusnya menjadi Ditutup.`
      );
      if (!ya) return;
      try {
        const res = await DB.hapusAtauTutupPaket(p.id);
        tampilkanToast(res.mode === 'tutup' ? 'Paket sudah memiliki peserta, status diubah ke Ditutup.' : 'Paket berhasil dihapus.', 'sukses');
        stateMemori.sudahDimuat.m1 = false;
        stateMemori.sudahDimuat.m4 = false;
        await muatMenuM3(true);
      } catch (e) {
        tampilkanToast(e.message, 'error');
      }
    });
  });
}

function bukaModalFormPaket(dataEdit = null) {
  const isEdit = Boolean(dataEdit);
  const set = stateMemori.pengaturan;
  const mulaiDefault = dataEdit?.jadwal_mulai ? keInputDatetimeLocal(dataEdit.jadwal_mulai) : keInputDatetimeLocal(new Date().toISOString());
  const selesaiDefault = dataEdit?.jadwal_selesai ? keInputDatetimeLocal(dataEdit.jadwal_selesai) : keInputDatetimeLocal(new Date(Date.now() + 7 * 86400000).toISOString());

  bukaModal({
    judul: isEdit ? `Edit Paket (${dataEdit.kode_paket})` : 'Tambah Paket Tryout Baru',
    lebar: true,
    isiHtml: `
      <form id="form-m3-paket" novalidate>
        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fpk-kode" class="dnc-label dnc-label-wajib">Kode Paket</label>
            <input type="text" id="fpk-kode" class="dnc-input" value="${esc(dataEdit?.kode_paket || `TO-SKD-${String(stateMemori.paketTryout.length + 1).padStart(2, '0')}`)}" required>
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-akses" class="dnc-label dnc-label-wajib">Tingkat Akses Paket</label>
            <select id="fpk-akses" class="dnc-select">
              ${['Gratis', 'Premium'].map(a => `<option value="${a}" ${dapatkanAksesPaket(dataEdit) === a ? 'selected' : ''}>${a === 'Gratis' ? 'Gratis (Terbuka untuk Semua Peserta)' : 'Premium (Khusus Peserta Premium)'}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fpk-jenis" class="dnc-label dnc-label-wajib">Jenis Paket</label>
            <select id="fpk-jenis" class="dnc-select">
              ${['SKD Full', 'Mini Tryout', 'Latihan Subtes'].map(j => `<option value="${j}" ${(dataEdit?.jenis_paket || 'SKD Full') === j ? 'selected' : ''}>${j}</option>`).join('')}
            </select>
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-status" class="dnc-label dnc-label-wajib">Status Paket</label>
            <select id="fpk-status" class="dnc-select">
              ${['Draf', 'Aktif', 'Ditutup'].map(st => `<option value="${st}" ${(dataEdit?.status_paket || 'Aktif') === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="dnc-grup-form">
          <label for="fpk-nama" class="dnc-label dnc-label-wajib">Nama Paket Tryout</label>
          <input type="text" id="fpk-nama" class="dnc-input" value="${esc(dataEdit?.nama_paket || '')}" placeholder="Contoh: Tryout Akbar SKD CPNS Batch 02" required>
        </div>

        <div class="dnc-grup-form">
          <label for="fpk-deskripsi" class="dnc-label">Deskripsi Singkat</label>
          <textarea id="fpk-deskripsi" class="dnc-input" rows="2">${esc(dataEdit?.deskripsi || '')}</textarea>
        </div>

        <div class="dnc-form-grid-3">
          <div class="dnc-grup-form">
            <label for="fpk-durasi" class="dnc-label dnc-label-wajib">Durasi (Menit)</label>
            <input type="number" id="fpk-durasi" class="dnc-input" min="5" max="240" value="${esc(dataEdit?.durasi_menit ?? 100)}" required>
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-percobaan" class="dnc-label dnc-label-wajib">Maks. Percobaan</label>
            <input type="number" id="fpk-percobaan" class="dnc-input" min="1" max="99" value="${esc(dataEdit?.maksimal_percobaan ?? 1)}" required>
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-token" class="dnc-label">Token Akses (Opsional)</label>
            <input type="text" id="fpk-token" class="dnc-input" placeholder="Kosongkan jika terbuka" value="${esc(dataEdit?.token_akses || '')}">
          </div>
        </div>

        <div class="dnc-form-grid-3">
          <div class="dnc-grup-form">
            <label for="fpk-pg-twk" class="dnc-label">Batas PG TWK</label>
            <input type="number" id="fpk-pg-twk" class="dnc-input" min="0" value="${esc(dataEdit?.batas_twk ?? set.pg_twk_umum ?? 65)}">
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-pg-tiu" class="dnc-label">Batas PG TIU</label>
            <input type="number" id="fpk-pg-tiu" class="dnc-input" min="0" value="${esc(dataEdit?.batas_tiu ?? set.pg_tiu_umum ?? 80)}">
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-pg-tkp" class="dnc-label">Batas PG TKP</label>
            <input type="number" id="fpk-pg-tkp" class="dnc-input" min="0" value="${esc(dataEdit?.batas_tkp ?? set.pg_tkp_umum ?? 166)}">
          </div>
        </div>

        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fpk-mulai" class="dnc-label dnc-label-wajib">Jadwal Mulai</label>
            <input type="datetime-local" id="fpk-mulai" class="dnc-input" value="${esc(mulaiDefault)}" required>
          </div>
          <div class="dnc-grup-form">
            <label for="fpk-selesai" class="dnc-label dnc-label-wajib">Jadwal Selesai</label>
            <input type="datetime-local" id="fpk-selesai" class="dnc-input" value="${esc(selesaiDefault)}" required>
          </div>
        </div>

        <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:6px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
            <input type="checkbox" id="fpk-acak" ${dataEdit?.acak_soal ? 'checked' : ''}> Acak urutan soal
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
            <input type="checkbox" id="fpk-bahas" ${!dataEdit || dataEdit.tampilkan_pembahasan ? 'checked' : ''}> Tampilkan pembahasan
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
            <input type="checkbox" id="fpk-sertif" ${!dataEdit || dataEdit.terbitkan_sertifikat ? 'checked' : ''}> Terbitkan sertifikat
          </label>
        </div>
      </form>
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-fpk-batal">Batal</button>
      <button type="button" class="dnc-btn dnc-btn-primer" id="btn-fpk-simpan">${isEdit ? 'Simpan Perubahan' : 'Buat Paket'}</button>
    `
  });

  document.getElementById('btn-fpk-batal').addEventListener('click', tutupModal);
  document.getElementById('btn-fpk-simpan').addEventListener('click', async function () {
    const kode = document.getElementById('fpk-kode').value.trim();
    const nama = document.getElementById('fpk-nama').value.trim();
    const mulaiVal = document.getElementById('fpk-mulai').value;
    const selesaiVal = document.getElementById('fpk-selesai').value;
    if (!kode || !nama || !mulaiVal || !selesaiVal) {
      tampilkanToast('Kode, nama paket, dan jadwal mulai/selesai wajib diisi.', 'peringatan');
      return;
    }
    const tMulai = new Date(mulaiVal);
    const tSelesai = new Date(selesaiVal);
    if (tSelesai <= tMulai) {
      tampilkanToast('Jadwal selesai harus lebih akhir dari jadwal mulai.', 'peringatan');
      return;
    }

    const payload = {
      kode_paket: kode,
      nama_paket: nama,
      deskripsi: document.getElementById('fpk-deskripsi').value.trim(),
      jenis_paket: document.getElementById('fpk-jenis').value,
      durasi_menit: Math.max(5, Number(document.getElementById('fpk-durasi').value) || 100),
      batas_twk: Math.max(0, Number(document.getElementById('fpk-pg-twk').value) || 0),
      batas_tiu: Math.max(0, Number(document.getElementById('fpk-pg-tiu').value) || 0),
      batas_tkp: Math.max(0, Number(document.getElementById('fpk-pg-tkp').value) || 0),
      token_akses: document.getElementById('fpk-token').value.trim().toUpperCase(),
      jadwal_mulai: tMulai.toISOString(),
      jadwal_selesai: tSelesai.toISOString(),
      maksimal_percobaan: Math.max(1, Number(document.getElementById('fpk-percobaan').value) || 1),
      acak_soal: document.getElementById('fpk-acak').checked,
      tampilkan_pembahasan: document.getElementById('fpk-bahas').checked,
      terbitkan_sertifikat: document.getElementById('fpk-sertif').checked,
      tingkat_akses: document.getElementById('fpk-akses')?.value || 'Gratis',
      status_paket: document.getElementById('fpk-status').value,
      dibuat_oleh: dataEdit?.dibuat_oleh || stateMemori.userAktif?.id || null
    };

    await denganLoading(this, 'Menyimpan...', async () => {
      await DB.simpanPaket(payload, dataEdit?.id || null);
      tutupModal();
      tampilkanToast(isEdit ? 'Paket berhasil diperbarui.' : 'Paket baru berhasil dibuat.', 'sukses');
      stateMemori.sudahDimuat.m1 = false;
      stateMemori.sudahDimuat.m4 = false;
      await muatMenuM3(true);
    });
  });
}

function bukaModalPemetaanSoal(paket) {
  const soalAktif = stateMemori.bankSoal.filter(s => s.status_aktif);
  const terpilih = new Set(
    stateMemori.paketSoal
      .filter(ps => ps.paket_id === paket.id)
      .sort((a, b) => a.nomor_urut - b.nomor_urut)
      .map(ps => ps.soal_id)
  );

  bukaModal({
    judul: `Pemetaan Soal: ${paket.nama_paket}`,
    lebar: true,
    isiHtml: `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
        <input type="search" id="peta-cari" class="dnc-input" placeholder="Cari kode/topik soal..." style="flex:1;min-width:180px;">
        <select id="peta-subtes" class="dnc-select" style="width:auto;">
          <option value="">Semua Subtes</option>
          <option value="TWK">TWK</option>
          <option value="TIU">TIU</option>
          <option value="TKP">TKP</option>
        </select>
        <button type="button" id="btn-peta-pilih-semua" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Pilih Semua Aktif</button>
        <button type="button" id="btn-peta-kosongkan" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Kosongkan</button>
      </div>
      <div id="peta-ringkasan" style="margin-bottom:10px;font-size:13px;font-weight:600;color:var(--primary);"></div>
      <div id="peta-daftar-soal" class="dnc-paket-kelola-daftar"></div>
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-peta-batal">Batal</button>
      <button type="button" class="dnc-btn dnc-btn-primer" id="btn-peta-simpan">Simpan Pemetaan Soal</button>
    `
  });

  const renderDaftar = () => {
    const q = teks(document.getElementById('peta-cari').value.trim());
    const fSub = document.getElementById('peta-subtes').value;
    const list = soalAktif.filter(s => {
      if (fSub && s.subtes !== fSub) return false;
      if (q && !teks(`${s.kode_soal} ${s.topik_materi} ${s.pertanyaan}`).includes(q)) return false;
      return true;
    });

    let cTwk = 0, cTiu = 0, cTkp = 0;
    soalAktif.forEach(s => {
      if (!terpilih.has(s.id)) return;
      if (s.subtes === 'TWK') cTwk++;
      else if (s.subtes === 'TIU') cTiu++;
      else if (s.subtes === 'TKP') cTkp++;
    });
    document.getElementById('peta-ringkasan').textContent = `Terpilih: ${terpilih.size} soal (TWK: ${cTwk}, TIU: ${cTiu}, TKP: ${cTkp})`;

    const wadah = document.getElementById('peta-daftar-soal');
    if (!list.length) {
      wadah.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;">Tidak ada soal aktif yang cocok.</div>`;
      return;
    }
    wadah.innerHTML = list.map(s => `
      <label style="display:flex;align-items:flex-start;gap:10px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;cursor:pointer;background:${terpilih.has(s.id) ? '#EEF2FF' : 'var(--surface)'};">
        <input type="checkbox" data-pilih-soal="${esc(s.id)}" ${terpilih.has(s.id) ? 'checked' : ''} style="margin-top:3px;">
        <div style="font-size:13px;line-height:1.4;">
          <strong>${esc(s.kode_soal)}</strong> <span class="dnc-badge dnc-badge-netral">${esc(s.subtes)}</span>
          <span style="color:var(--text-muted);">— ${esc(s.topik_materi)}</span>
          <div style="color:var(--text-main);margin-top:2px;">${esc(String(s.pertanyaan).slice(0, 120))}</div>
        </div>
      </label>
    `).join('');

    wadah.querySelectorAll('[data-pilih-soal]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) terpilih.add(cb.dataset.pilihSoal);
        else terpilih.delete(cb.dataset.pilihSoal);
        renderDaftar();
      });
    });
  };

  renderDaftar();
  document.getElementById('peta-cari').addEventListener('input', renderDaftar);
  document.getElementById('peta-subtes').addEventListener('change', renderDaftar);
  document.getElementById('btn-peta-pilih-semua').addEventListener('click', () => {
    soalAktif.forEach(s => terpilih.add(s.id));
    renderDaftar();
  });
  document.getElementById('btn-peta-kosongkan').addEventListener('click', () => {
    terpilih.clear();
    renderDaftar();
  });
  document.getElementById('btn-peta-batal').addEventListener('click', tutupModal);
  document.getElementById('btn-peta-simpan').addEventListener('click', async function () {
    // Urutkan otomatis TWK -> TIU -> TKP agar rapi seperti CAT BKN
    const bobotSub = { TWK: 1, TIU: 2, TKP: 3 };
    const terurut = soalAktif
      .filter(s => terpilih.has(s.id))
      .sort((a, b) => (bobotSub[a.subtes] || 9) - (bobotSub[b.subtes] || 9) || String(a.kode_soal).localeCompare(String(b.kode_soal)))
      .map(s => s.id);

    await denganLoading(this, 'Menyimpan...', async () => {
      await DB.simpanPemetaanSoalPaket(paket.id, terurut);
      tutupModal();
      tampilkanToast(`Pemetaan ${terurut.length} soal tersimpan ke paket ${paket.kode_paket}.`, 'sukses');
      stateMemori.sudahDimuat.m1 = false;
      await muatMenuM3(true);
    });
  });
}

const HEADER_TEMPLATE_PAKET_SOAL = [
  'kode_soal', 'subtes', 'topik_materi', 'tingkat_kesulitan',
  'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'opsi_e',
  'kunci_atau_bobot', 'pembahasan'
];

const CONTOH_BARIS_PAKET_SOAL = [
  [
    'TWK-PKT-001', 'TWK', 'Pilar Negara', 'Mudah',
    'Rumusan Pancasila yang sah dan resmi sebagai dasar negara Indonesia tercantum dalam...',
    'Piagam Jakarta', 'Pembukaan UUD 1945 Alinea IV', 'Batang Tubuh UUD 1945', 'Keputusan Presiden', 'Tap MPR No. II/MPR/1978',
    'B', 'Rumusan Pancasila yang sah tercantum pada Pembukaan UUD 1945 Alinea IV.'
  ],
  [
    'TIU-PKT-001', 'TIU', 'Deret Angka', 'Sedang',
    'Lanjutan deret bilangan 3, 7, 13, 21, 31, ... adalah...',
    '40', '41', '42', '43', '45',
    'D', 'Selisih antar suku bertambah +4, +6, +8, +10, +12 sehingga 31 + 12 = 43.'
  ],
  [
    'TKP-PKT-001', 'TKP', 'Pelayanan Publik', 'Sedang',
    'Saat antrean loket panjang, seorang lansia tampak kebingungan mengisi formulir digital. Sikap Anda adalah...',
    'Memintanya membaca panduan di dinding', 'Menyuruhnya kembali besok', 'Membantunya mengisi dengan ramah tanpa mengganggu alur antrean', 'Menyerahkan ke petugas keamanan', 'Memintanya menunggu sampai antrean habis',
    '2-1-5-3-1', 'Respons proaktif, empatik, dan menjaga kelancaran layanan publik memperoleh poin tertinggi (5).'
  ]
];

async function unduhTemplateSoalPaket(format = 'csv') {
  if (format === 'xlsx') {
    const XLSX = await muatSheetJs();
    const aoa = [HEADER_TEMPLATE_PAKET_SOAL, ...CONTOH_BARIS_PAKET_SOAL];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 16 }, { wch: 8 }, { wch: 20 }, { wch: 16 },
      { wch: 48 }, { wch: 24 }, { wch: 24 }, { wch: 24 },
      { wch: 24 }, { wch: 24 }, { wch: 16 }, { wch: 44 }
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template_Soal_SKD');
    XLSX.writeFile(wb, 'template_upload_paket_soal_skd.xlsx');
    return;
  }
  const qCsv = v => `"${String(v === null || v === undefined ? '' : v).replace(/"/g, '""')}"`;
  const isi = [HEADER_TEMPLATE_PAKET_SOAL, ...CONTOH_BARIS_PAKET_SOAL]
    .map(r => r.map(qCsv).join(','))
    .join('\n');
  unduhFileTeks('template_upload_paket_soal_skd.csv', '\uFEFF' + isi, 'text/csv;charset=utf-8;');
}

async function bacaBarisFileSoalPaket(file) {
  const nama = teks(file?.name || '');
  if (nama.endsWith('.xlsx') || nama.endsWith('.xls')) {
    const XLSX = await muatSheetJs();
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const namaSheet = wb.SheetNames?.[0];
    if (!namaSheet) throw new Error('File Excel tidak memiliki lembar kerja (sheet).');
    const sheet = wb.Sheets[namaSheet];
    const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    return aoa
      .map(baris => (Array.isArray(baris) ? baris.map(sel => String(sel ?? '').trim()) : []))
      .filter(baris => baris.some(v => v !== ''));
  }
  const isiTeks = (await file.text()).replace(/^\uFEFF/, '');
  return parseCsvSederhana(isiTeks);
}

function validasiBarisSoalPaket(rows, prefixKode = 'PKT') {
  const hasil = {
    valid: [],
    galat: [],
    ringkasan: { total: 0, twk: 0, tiu: 0, tkp: 0 }
  };
  if (!Array.isArray(rows) || !rows.length) {
    hasil.galat.push('Data soal masih kosong. Unggah file CSV/Excel atau tempel teks CSV.');
    return hasil;
  }

  const normKey = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const barisPertama = rows[0].map(normKey);
  const petaKolom = {};
  const aliasKolom = {
    kode_soal: ['kode_soal', 'kode', 'no_soal', 'id_soal'],
    subtes: ['subtes', 'kategori', 'jenis_soal', 'tes'],
    topik_materi: ['topik_materi', 'topik', 'materi'],
    tingkat_kesulitan: ['tingkat_kesulitan', 'kesulitan', 'level'],
    pertanyaan: ['pertanyaan', 'soal', 'isi_pertanyaan', 'teks_soal'],
    opsi_a: ['opsi_a', 'pilihan_a', 'jawaban_a', 'a'],
    opsi_b: ['opsi_b', 'pilihan_b', 'jawaban_b', 'b'],
    opsi_c: ['opsi_c', 'pilihan_c', 'jawaban_c', 'c'],
    opsi_d: ['opsi_d', 'pilihan_d', 'jawaban_d', 'd'],
    opsi_e: ['opsi_e', 'pilihan_e', 'jawaban_e', 'e'],
    kunci_atau_bobot: ['kunci_atau_bobot', 'kunci_jawaban', 'kunci', 'bobot', 'bobot_tkp'],
    pembahasan: ['pembahasan', 'penjelasan', 'keterangan']
  };

  Object.entries(aliasKolom).forEach(([kunciStandar, daftarAlias]) => {
    const idx = barisPertama.findIndex(col => daftarAlias.includes(col));
    if (idx >= 0) petaKolom[kunciStandar] = idx;
  });

  const punyaHeader = petaKolom.pertanyaan !== undefined || petaKolom.subtes !== undefined || petaKolom.opsi_a !== undefined;
  const mulaiIdx = punyaHeader ? 1 : 0;
  const idxDefault = {
    kode_soal: 0, subtes: 1, topik_materi: 2, tingkat_kesulitan: 3,
    pertanyaan: 4, opsi_a: 5, opsi_b: 6, opsi_c: 7, opsi_d: 8, opsi_e: 9,
    kunci_atau_bobot: 10, pembahasan: 11
  };
  const ambil = (r, nama) => {
    const i = punyaHeader ? (petaKolom[nama] ?? -1) : idxDefault[nama];
    return i >= 0 && i < r.length ? String(r[i] ?? '').trim() : '';
  };

  const prefixBersih = String(prefixKode || 'PKT').toUpperCase().replace(/[^A-Z0-9-]+/g, '').slice(0, 14) || 'PKT';
  const kodeTerpakai = new Set();

  for (let i = mulaiIdx; i < rows.length; i++) {
    const r = rows[i];
    const noBaris = i + 1;
    if (!r || !r.some(v => String(v || '').trim() !== '')) continue;

    const subRaw = ambil(r, 'subtes').toUpperCase();
    const pertanyaan = ambil(r, 'pertanyaan');
    const opsiA = ambil(r, 'opsi_a');
    const opsiB = ambil(r, 'opsi_b');
    const opsiC = ambil(r, 'opsi_c');
    const opsiD = ambil(r, 'opsi_d');
    const opsiE = ambil(r, 'opsi_e');
    const kunciBobot = ambil(r, 'kunci_atau_bobot');
    const topik = ambil(r, 'topik_materi') || 'Umum';
    const kesRaw = ambil(r, 'tingkat_kesulitan');
    const pembahasan = ambil(r, 'pembahasan');

    if (!['TWK', 'TIU', 'TKP'].includes(subRaw)) {
      hasil.galat.push(`Baris ${noBaris}: Subtes "${subRaw || '-'}" tidak valid (harus TWK, TIU, atau TKP).`);
      continue;
    }
    if (!pertanyaan || !opsiA || !opsiB || !opsiC || !opsiD || !opsiE) {
      hasil.galat.push(`Baris ${noBaris}: Pertanyaan dan seluruh Opsi A–E wajib terisi.`);
      continue;
    }

    let kunci = '';
    let bobot = { bobot_a: 0, bobot_b: 0, bobot_c: 0, bobot_d: 0, bobot_e: 0 };
    if (subRaw === 'TKP') {
      const nums = String(kunciBobot || '').split(/[-|/,\s]+/).filter(Boolean).map(Number);
      if (nums.length !== 5 || nums.some(n => !Number.isFinite(n) || n < 1 || n > 5)) {
        hasil.galat.push(`Baris ${noBaris}: Bobot TKP harus 5 angka rentang 1–5 (contoh: 1-3-4-5-2).`);
        continue;
      }
      bobot = { bobot_a: nums[0], bobot_b: nums[1], bobot_c: nums[2], bobot_d: nums[3], bobot_e: nums[4] };
    } else {
      const huruf = String(kunciBobot || '').toUpperCase().replace(/^OPSI\s+/, '');
      if (!['A', 'B', 'C', 'D', 'E'].includes(huruf)) {
        hasil.galat.push(`Baris ${noBaris}: Kunci jawaban ${subRaw} harus huruf A, B, C, D, atau E.`);
        continue;
      }
      kunci = huruf;
      bobot[`bobot_${huruf.toLowerCase()}`] = 5;
    }

    let kodeSoal = ambil(r, 'kode_soal');
    if (!kodeSoal) {
      kodeSoal = `${prefixBersih}-${subRaw}-${String(hasil.valid.length + 1).padStart(3, '0')}`;
    }
    if (kodeTerpakai.has(teks(kodeSoal))) {
      kodeSoal = `${kodeSoal}-${hasil.valid.length + 1}`;
    }
    kodeTerpakai.add(teks(kodeSoal));

    const kesNorm = kesRaw.charAt(0).toUpperCase() + kesRaw.slice(1).toLowerCase();
    const kesulitan = ['Mudah', 'Sedang', 'Sulit'].includes(kesNorm) ? kesNorm : 'Sedang';

    hasil.valid.push({
      kode_soal: kodeSoal,
      subtes: subRaw,
      topik_materi: topik,
      tingkat_kesulitan: kesulitan,
      pertanyaan,
      url_gambar: '',
      opsi_a: opsiA,
      opsi_b: opsiB,
      opsi_c: opsiC,
      opsi_d: opsiD,
      opsi_e: opsiE,
      kunci_jawaban: kunci,
      ...bobot,
      pembahasan,
      dibuat_oleh: stateMemori.userAktif?.id || null,
      status_aktif: true
    });
    hasil.ringkasan.total++;
    if (subRaw === 'TWK') hasil.ringkasan.twk++;
    else if (subRaw === 'TIU') hasil.ringkasan.tiu++;
    else if (subRaw === 'TKP') hasil.ringkasan.tkp++;
  }

  return hasil;
}

function bukaModalUploadPaketSoal(paketTarget = null) {
  const set = stateMemori.pengaturan;
  const isTargetTetap = Boolean(paketTarget);
  const kodeDefault = `TO-SKD-${String(stateMemori.paketTryout.length + 1).padStart(2, '0')}`;
  const mulaiDefault = keInputDatetimeLocal(new Date().toISOString());
  const selesaiDefault = keInputDatetimeLocal(new Date(Date.now() + 7 * 86400000).toISOString());
  const opsiPaketAda = stateMemori.paketTryout.map(p =>
    `<option value="${esc(p.id)}" ${paketTarget?.id === p.id ? 'selected' : ''}>${esc(p.kode_paket)} — ${esc(p.nama_paket)}</option>`
  ).join('');

  bukaModal({
    judul: isTargetTetap ? `Upload Soal ke Paket: ${paketTarget.nama_paket}` : 'Upload Paket Soal Langsung (CSV / Excel)',
    lebar: true,
    isiHtml: `
      <form id="form-m3-upload-paket" novalidate style="display:flex;flex-direction:column;gap:12px;">
        ${isTargetTetap ? `
          <div class="dnc-paket-upload-file-info">
            <span>Paket Tujuan: <strong>${esc(paketTarget.kode_paket)}</strong> — ${esc(paketTarget.nama_paket)}</span>
            <span class="dnc-tier-badge ${kelasBadgeTier(dapatkanAksesPaket(paketTarget))}">${esc(dapatkanAksesPaket(paketTarget))}</span>
          </div>
          <div class="dnc-grup-form" style="margin-bottom:0;">
            <label for="upk-mode-peta" class="dnc-label">Mode Pemetaan ke Paket Ini</label>
            <select id="upk-mode-peta" class="dnc-select">
              <option value="tambah">Tambahkan ke daftar soal paket saat ini</option>
              <option value="ganti">Ganti seluruh daftar soal paket ini dengan file baru</option>
            </select>
          </div>
        ` : `
          <div class="dnc-form-grid-2">
            <div class="dnc-grup-form" style="margin-bottom:0;">
              <label for="upk-tujuan" class="dnc-label dnc-label-wajib">Tujuan Upload</label>
              <select id="upk-tujuan" class="dnc-select">
                <option value="baru">Buat Paket Tryout Baru + Petakan Soal</option>
                ${stateMemori.paketTryout.length ? '<option value="lama">Masukkan ke Paket Tryout yang Sudah Ada</option>' : ''}
              </select>
            </div>
            <div id="upk-blok-mode-lama" class="dnc-grup-form dnc-disembunyikan" style="margin-bottom:0;">
              <label for="upk-mode-peta" class="dnc-label">Mode Pemetaan</label>
              <select id="upk-mode-peta" class="dnc-select">
                <option value="tambah">Tambahkan ke soal paket saat ini</option>
                <option value="ganti">Ganti seluruh soal paket</option>
              </select>
            </div>
          </div>

          <div id="upk-blok-pilih-lama" class="dnc-grup-form dnc-disembunyikan" style="margin-bottom:0;">
            <label for="upk-paket-lama" class="dnc-label dnc-label-wajib">Pilih Paket Tujuan</label>
            <select id="upk-paket-lama" class="dnc-select">${opsiPaketAda}</select>
          </div>

          <div id="upk-blok-paket-baru" style="display:flex;flex-direction:column;gap:10px;">
            <div class="dnc-form-grid-2">
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-kode" class="dnc-label dnc-label-wajib">Kode Paket</label>
                <input type="text" id="upk-kode" class="dnc-input" value="${esc(kodeDefault)}" required>
              </div>
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-akses" class="dnc-label dnc-label-wajib">Tingkat Akses</label>
                <select id="upk-akses" class="dnc-select">
                  <option value="Gratis">Gratis (Semua Peserta)</option>
                  <option value="Premium">Premium (Khusus Premium)</option>
                </select>
              </div>
            </div>
            <div class="dnc-grup-form" style="margin-bottom:0;">
              <label for="upk-nama" class="dnc-label dnc-label-wajib">Nama Paket Tryout</label>
              <input type="text" id="upk-nama" class="dnc-input" placeholder="Contoh: Tryout SKD CPNS Paket 05" required>
            </div>
            <div class="dnc-form-grid-3">
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-jenis" class="dnc-label">Jenis Paket</label>
                <select id="upk-jenis" class="dnc-select">
                  <option value="SKD Full">SKD Full</option>
                  <option value="Mini Tryout">Mini Tryout</option>
                  <option value="Latihan Subtes">Latihan Subtes</option>
                </select>
              </div>
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-durasi" class="dnc-label">Durasi (Menit)</label>
                <input type="number" id="upk-durasi" class="dnc-input" min="5" max="240" value="100">
              </div>
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-status" class="dnc-label">Status</label>
                <select id="upk-status" class="dnc-select">
                  <option value="Aktif">Aktif</option>
                  <option value="Draf">Draf</option>
                </select>
              </div>
            </div>
            <div class="dnc-form-grid-2">
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-mulai" class="dnc-label">Jadwal Mulai</label>
                <input type="datetime-local" id="upk-mulai" class="dnc-input" value="${esc(mulaiDefault)}">
              </div>
              <div class="dnc-grup-form" style="margin-bottom:0;">
                <label for="upk-selesai" class="dnc-label">Jadwal Selesai</label>
                <input type="datetime-local" id="upk-selesai" class="dnc-input" value="${esc(selesaiDefault)}">
              </div>
            </div>
          </div>
        `}

        <div class="dnc-paket-upload-blok">
          <div class="dnc-paket-upload-header">
            <div class="dnc-paket-upload-judul">Berkas Soal Paket (.csv / .xlsx / .xls)</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" id="btn-upk-tpl-csv" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Template CSV</button>
              <button type="button" id="btn-upk-tpl-xlsx" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Template Excel</button>
            </div>
          </div>

          <label class="dnc-paket-upload-zona" id="upk-dropzona" for="inp-upk-file">
            <input type="file" id="inp-upk-file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel">
            <span class="dnc-paket-upload-ikon"><svg class="dnc-ikon"><use href="#icon-upload"></use></svg></span>
            <span class="dnc-paket-upload-teks-utama">Klik atau tarik file CSV / Excel ke sini</span>
            <span class="dnc-paket-upload-teks-sub">Format 12 kolom standar DNC • Otomatis simpan soal &amp; petakan ke paket</span>
          </label>

          <div id="upk-file-info" class="dnc-paket-upload-file-info dnc-disembunyikan"></div>

          <details class="dnc-paket-upload-manual">
            <summary>Atau tempel teks CSV secara manual</summary>
            <textarea id="txt-upk-csv" class="dnc-input" rows="4" placeholder="kode_soal,subtes,topik_materi,tingkat_kesulitan,pertanyaan,opsi_a,opsi_b,opsi_c,opsi_d,opsi_e,kunci_atau_bobot,pembahasan"></textarea>
            <div style="margin-top:8px;display:flex;justify-content:flex-end;">
              <button type="button" id="btn-upk-proses-teks" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Pratinjau Teks CSV</button>
            </div>
          </details>

          <div id="upk-ringkasan" class="dnc-paket-upload-ringkas dnc-disembunyikan"></div>
          <div id="upk-galat" class="dnc-paket-upload-galat dnc-disembunyikan"></div>
          <div id="upk-pratinjau" class="dnc-paket-upload-pratinjau dnc-disembunyikan"></div>
        </div>
      </form>
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-upk-batal">Batal</button>
      <button type="button" class="dnc-btn dnc-btn-primer" id="btn-upk-simpan" disabled>Simpan &amp; Petakan Soal</button>
    `
  });

  let hasilValidasi = { valid: [], galat: [], ringkasan: { total: 0, twk: 0, tiu: 0, tkp: 0 } };
  const btnSimpan = document.getElementById('btn-upk-simpan');
  const elFileInfo = document.getElementById('upk-file-info');
  const elRingkas = document.getElementById('upk-ringkasan');
  const elGalat = document.getElementById('upk-galat');
  const elPratinjau = document.getElementById('upk-pratinjau');
  const dropZona = document.getElementById('upk-dropzona');

  const ambilPrefixKode = () => {
    if (isTargetTetap) return paketTarget.kode_paket || 'PKT';
    const modeTujuan = document.getElementById('upk-tujuan')?.value || 'baru';
    if (modeTujuan === 'lama') {
      const idLama = document.getElementById('upk-paket-lama')?.value;
      const pLama = stateMemori.paketTryout.find(x => x.id === idLama);
      return pLama?.kode_paket || 'PKT';
    }
    return document.getElementById('upk-kode')?.value.trim() || 'PKT';
  };

  const renderHasilPratinjau = (namaSumber = '') => {
    if (namaSumber) {
      elFileInfo.innerHTML = `
        <span>Sumber: <strong>${esc(namaSumber)}</strong></span>
        <span>${hasilValidasi.ringkasan.total} soal valid</span>
      `;
      elFileInfo.classList.remove('dnc-disembunyikan');
    }

    const r = hasilValidasi.ringkasan;
    elRingkas.innerHTML = `
      <div class="dnc-paket-upload-stat is-total"><span class="dnc-paket-upload-stat-label">Total Valid</span><span class="dnc-paket-upload-stat-nilai">${r.total}</span></div>
      <div class="dnc-paket-upload-stat"><span class="dnc-paket-upload-stat-label">TWK</span><span class="dnc-paket-upload-stat-nilai">${r.twk}</span></div>
      <div class="dnc-paket-upload-stat"><span class="dnc-paket-upload-stat-label">TIU</span><span class="dnc-paket-upload-stat-nilai">${r.tiu}</span></div>
      <div class="dnc-paket-upload-stat"><span class="dnc-paket-upload-stat-label">TKP</span><span class="dnc-paket-upload-stat-nilai">${r.tkp}</span></div>
    `;
    elRingkas.classList.remove('dnc-disembunyikan');

    if (hasilValidasi.galat.length) {
      const daftarErr = hasilValidasi.galat.slice(0, 8).map(g => `<li>${esc(g)}</li>`).join('');
      const sisa = hasilValidasi.galat.length > 8 ? `<li>...dan ${hasilValidasi.galat.length - 8} peringatan baris lainnya.</li>` : '';
      elGalat.innerHTML = `<strong>Ditemukan ${hasilValidasi.galat.length} baris dilewati:</strong><ul>${daftarErr}${sisa}</ul>`;
      elGalat.classList.remove('dnc-disembunyikan');
    } else {
      elGalat.classList.add('dnc-disembunyikan');
      elGalat.innerHTML = '';
    }

    if (hasilValidasi.valid.length) {
      const contoh = hasilValidasi.valid.slice(0, 25).map((s, idx) => `
        <div class="dnc-paket-upload-item">
          <div class="dnc-paket-upload-item-atas">
            <span><strong>#${idx + 1} ${esc(s.kode_soal)}</strong> • ${esc(s.topik_materi)}</span>
            <span class="dnc-badge dnc-badge-netral">${esc(s.subtes)}</span>
          </div>
          <div class="dnc-paket-upload-item-tanya">${esc(String(s.pertanyaan).slice(0, 150))}${s.pertanyaan.length > 150 ? '…' : ''}</div>
        </div>
      `).join('');
      const infoLebih = hasilValidasi.valid.length > 25
        ? `<div style="text-align:center;font-size:12px;color:var(--text-muted);padding:6px;">Menampilkan 25 dari ${hasilValidasi.valid.length} soal valid siap disimpan.</div>`
        : '';
      elPratinjau.innerHTML = contoh + infoLebih;
      elPratinjau.classList.remove('dnc-disembunyikan');
    } else {
      elPratinjau.classList.add('dnc-disembunyikan');
      elPratinjau.innerHTML = '';
    }

    btnSimpan.disabled = !hasilValidasi.valid.length;
  };

  const prosesFileDipilih = async file => {
    if (!file) return;
    try {
      elFileInfo.innerHTML = `<span>Membaca file <strong>${esc(file.name)}</strong>...</span>`;
      elFileInfo.classList.remove('dnc-disembunyikan');
      const rows = await bacaBarisFileSoalPaket(file);
      hasilValidasi = validasiBarisSoalPaket(rows, ambilPrefixKode());
      renderHasilPratinjau(file.name);
      if (!isTargetTetap) {
        const inpNama = document.getElementById('upk-nama');
        if (inpNama && !inpNama.value.trim()) {
          inpNama.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        }
      }
      if (!hasilValidasi.valid.length) {
        tampilkanToast('Tidak ada baris soal valid ditemukan pada file.', 'peringatan');
      }
    } catch (err) {
      tampilkanToast(err.message || 'Gagal membaca file soal.', 'error');
      elFileInfo.classList.add('dnc-disembunyikan');
    }
  };

  const selTujuan = document.getElementById('upk-tujuan');
  if (selTujuan) {
    selTujuan.addEventListener('change', () => {
      const isLama = selTujuan.value === 'lama';
      document.getElementById('upk-blok-paket-baru')?.classList.toggle('dnc-disembunyikan', isLama);
      document.getElementById('upk-blok-pilih-lama')?.classList.toggle('dnc-disembunyikan', !isLama);
      document.getElementById('upk-blok-mode-lama')?.classList.toggle('dnc-disembunyikan', !isLama);
    });
  }

  document.getElementById('btn-upk-tpl-csv').addEventListener('click', () => {
    unduhTemplateSoalPaket('csv');
    tampilkanToast('Template CSV berhasil diunduh.', 'sukses');
  });
  document.getElementById('btn-upk-tpl-xlsx').addEventListener('click', async function () {
    await denganLoading(this, 'Menyiapkan...', async () => {
      await unduhTemplateSoalPaket('xlsx');
      tampilkanToast('Template Excel (.xlsx) berhasil diunduh.', 'sukses');
    });
  });

  document.getElementById('inp-upk-file').addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (f) prosesFileDipilih(f);
  });

  ['dragenter', 'dragover'].forEach(ev => {
    dropZona.addEventListener(ev, e => {
      e.preventDefault();
      dropZona.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach(ev => {
    dropZona.addEventListener(ev, e => {
      e.preventDefault();
      dropZona.classList.remove('is-dragover');
    });
  });
  dropZona.addEventListener('drop', e => {
    const f = e.dataTransfer?.files?.[0];
    if (f) prosesFileDipilih(f);
  });

  document.getElementById('btn-upk-proses-teks').addEventListener('click', () => {
    const mentah = document.getElementById('txt-upk-csv').value.trim();
    if (!mentah) {
      tampilkanToast('Tempel teks CSV terlebih dahulu.', 'peringatan');
      return;
    }
    const rows = parseCsvSederhana(mentah);
    hasilValidasi = validasiBarisSoalPaket(rows, ambilPrefixKode());
    renderHasilPratinjau('Teks CSV Manual');
  });

  document.getElementById('btn-upk-batal').addEventListener('click', tutupModal);
  btnSimpan.addEventListener('click', async function () {
    if (!hasilValidasi.valid.length) {
      tampilkanToast('Unggah dan validasi soal terlebih dahulu.', 'peringatan');
      return;
    }

    const modeTujuan = isTargetTetap ? 'lama' : (document.getElementById('upk-tujuan')?.value || 'baru');
    const modePeta = document.getElementById('upk-mode-peta')?.value || 'tambah';
    let paketFinal = paketTarget;
    let payloadPaketBaru = null;

    if (modeTujuan === 'baru') {
      const kode = document.getElementById('upk-kode').value.trim();
      const nama = document.getElementById('upk-nama').value.trim();
      const mulaiVal = document.getElementById('upk-mulai').value;
      const selesaiVal = document.getElementById('upk-selesai').value;
      if (!kode || !nama) {
        tampilkanToast('Kode paket dan nama paket wajib diisi.', 'peringatan');
        return;
      }
      const tMulai = mulaiVal ? new Date(mulaiVal) : new Date();
      const tSelesai = selesaiVal ? new Date(selesaiVal) : new Date(Date.now() + 7 * 86400000);
      if (tSelesai <= tMulai) {
        tampilkanToast('Jadwal selesai harus lebih akhir dari jadwal mulai.', 'peringatan');
        return;
      }
      payloadPaketBaru = {
        kode_paket: kode,
        nama_paket: nama,
        deskripsi: `Paket soal diunggah langsung (${hasilValidasi.ringkasan.total} soal: TWK ${hasilValidasi.ringkasan.twk}, TIU ${hasilValidasi.ringkasan.tiu}, TKP ${hasilValidasi.ringkasan.tkp}).`,
        jenis_paket: document.getElementById('upk-jenis').value,
        durasi_menit: Math.max(5, Number(document.getElementById('upk-durasi').value) || 100),
        batas_twk: Number(set.pg_twk_umum ?? 65),
        batas_tiu: Number(set.pg_tiu_umum ?? 80),
        batas_tkp: Number(set.pg_tkp_umum ?? 166),
        token_akses: '',
        jadwal_mulai: tMulai.toISOString(),
        jadwal_selesai: tSelesai.toISOString(),
        maksimal_percobaan: 1,
        acak_soal: false,
        tampilkan_pembahasan: true,
        terbitkan_sertifikat: true,
        tingkat_akses: document.getElementById('upk-akses')?.value || 'Gratis',
        status_paket: document.getElementById('upk-status')?.value || 'Aktif',
        dibuat_oleh: stateMemori.userAktif?.id || null
      };
    } else if (!paketFinal) {
      const idLama = document.getElementById('upk-paket-lama')?.value;
      paketFinal = stateMemori.paketTryout.find(x => x.id === idLama);
      if (!paketFinal) {
        tampilkanToast('Pilih paket tujuan terlebih dahulu.', 'peringatan');
        return;
      }
    }

    await denganLoading(this, 'Menyimpan...', async () => {
      if (payloadPaketBaru) {
        paketFinal = await DB.simpanPaket(payloadPaketBaru, null);
      }
      const soalTersimpan = await DB.imporBanyakSoal(hasilValidasi.valid, {
        kembalikanSemua: true,
        perbaruiDuplikat: true
      });
      if (!soalTersimpan.length) {
        throw new Error('Soal gagal disimpan ke sistem.');
      }

      const petaSoalObj = new Map();
      if (modeTujuan === 'lama' && modePeta === 'tambah') {
        const soalLamaMap = new Map(stateMemori.bankSoal.map(s => [s.id, s]));
        stateMemori.paketSoal
          .filter(ps => ps.paket_id === paketFinal.id)
          .forEach(ps => {
            const obj = soalLamaMap.get(ps.soal_id);
            if (obj) petaSoalObj.set(obj.id, obj);
          });
      }
      soalTersimpan.forEach(s => {
        if (s?.id) petaSoalObj.set(s.id, s);
      });

      const bobotSub = { TWK: 1, TIU: 2, TKP: 3 };
      const daftarTerurut = Array.from(petaSoalObj.values())
        .sort((a, b) => (bobotSub[a.subtes] || 9) - (bobotSub[b.subtes] || 9) || String(a.kode_soal).localeCompare(String(b.kode_soal)))
        .map(s => s.id);

      await DB.simpanPemetaanSoalPaket(paketFinal.id, daftarTerurut);
      tutupModal();
      tampilkanToast(
        `${soalTersimpan.length} soal berhasil diunggah & dipetakan ke paket "${paketFinal.nama_paket}" (total ${daftarTerurut.length} soal).`,
        'sukses'
      );
      stateMemori.sudahDimuat.m1 = false;
      stateMemori.sudahDimuat.m4 = false;
      await muatMenuM3(true);
    });
  });
}

function switchSubtabM3(tab = 'paket') {
  const target = tab === 'soal' ? 'soal' : 'paket';
  stateMemori.m3SubtabAktif = target;
  document.getElementById('tab-m3-paket')?.classList.toggle('aktif', target === 'paket');
  document.getElementById('tab-m3-soal')?.classList.toggle('aktif', target === 'soal');
  document.getElementById('m3-panel-paket')?.classList.toggle('dnc-disembunyikan', target !== 'paket');
  document.getElementById('m3-panel-soal')?.classList.toggle('dnc-disembunyikan', target !== 'soal');
  if (target === 'soal') {
    isiDropdownFilterPaketM3();
    renderTabelBankSoalM3();
  }
}

function isiDropdownFilterPaketM3() {
  const sel = document.getElementById('m3-soal-filter-paket');
  if (!sel) return;
  const nilaiLama = sel.value;
  sel.innerHTML = `<option value="">Semua Paket</option>` + stateMemori.paketTryout.map(p =>
    `<option value="${esc(p.id)}">${esc(p.kode_paket)} — ${esc(p.nama_paket)}</option>`
  ).join('');
  if (nilaiLama && stateMemori.paketTryout.some(p => p.id === nilaiLama)) {
    sel.value = nilaiLama;
  }
}

function renderTabelBankSoalM3() {
  const tbody = document.getElementById('m3-soal-tbody');
  if (!tbody) return;
  const q = teks(document.getElementById('m3-soal-cari')?.value.trim());
  const fPaket = document.getElementById('m3-soal-filter-paket')?.value || '';
  const fSubtes = document.getElementById('m3-soal-filter-subtes')?.value || '';
  const hanyaButuh = Boolean(stateMemori.m3FilterButuhGambar);

  const soalPaketSet = fPaket
    ? new Set(stateMemori.paketSoal.filter(ps => ps.paket_id === fPaket).map(ps => ps.soal_id))
    : null;
  const paketMap = new Map(stateMemori.paketTryout.map(p => [p.id, p]));
  const paketPerSoal = new Map();
  stateMemori.paketSoal.forEach(ps => {
    const pk = paketMap.get(ps.paket_id);
    if (!pk) return;
    if (!paketPerSoal.has(ps.soal_id)) paketPerSoal.set(ps.soal_id, []);
    paketPerSoal.get(ps.soal_id).push(pk.kode_paket);
  });

  const aktifList = stateMemori.bankSoal.filter(s => s.status_aktif !== false);
  const dasar = aktifList.filter(s => {
    if (soalPaketSet && !soalPaketSet.has(s.id)) return false;
    if (fSubtes && s.subtes !== fSubtes) return false;
    if (q) {
      const gab = teks(`${s.kode_soal} ${s.topik_materi || ''} ${s.pertanyaan || ''} ${s.opsi_a || ''} ${s.opsi_b || ''} ${s.opsi_c || ''} ${s.opsi_d || ''} ${s.opsi_e || ''}`);
      if (!gab.includes(q)) return false;
    }
    return true;
  });

  const jmlButuh = dasar.filter(apakahSoalButuhGambar).length;
  const btnChip = document.getElementById('btn-m3-soal-butuh-gambar');
  const badgeChip = document.getElementById('m3-soal-butuh-badge');
  if (badgeChip) badgeChip.textContent = String(jmlButuh);
  if (btnChip) {
    btnChip.classList.toggle('aktif', hanyaButuh);
    btnChip.setAttribute('aria-pressed', hanyaButuh ? 'true' : 'false');
  }

  const filtered = hanyaButuh ? dasar.filter(apakahSoalButuhGambar) : dasar;
  const ringkasEl = document.getElementById('m3-soal-ringkasan-teks');
  if (ringkasEl) {
    ringkasEl.textContent = `Menampilkan ${filtered.length} dari ${aktifList.length} soal aktif (${jmlButuh} terdeteksi butuh gambar).`;
  }

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="dnc-tabel-kosong">${hanyaButuh ? 'Tidak ada soal yang membutuhkan gambar pada filter saat ini.' : 'Belum ada soal yang cocok dengan filter.'}</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(s => {
    const media = hitungMediaSoal(s);
    const butuh = apakahSoalButuhGambar(s);
    const pkList = paketPerSoal.get(s.id) || [];
    const ringkasTeks = String(s.pertanyaan || '').trim();
    const potongTeks = ringkasTeks.length > 140 ? `${ringkasTeks.slice(0, 140)}...` : ringkasTeks;
    const infoKunci = s.subtes === 'TKP'
      ? `TKP (${s.bobot_a || 0}/${s.bobot_b || 0}/${s.bobot_c || 0}/${s.bobot_d || 0}/${s.bobot_e || 0})`
      : `Kunci: ${s.kunci_jawaban || '-'}`;

    const thumbHtml = media.total
      ? `<div class="dnc-soal-thumb-strip">${media.daftar.slice(0, 4).map(m =>
          `<img src="${esc(m.url)}" alt="${esc(m.label)}" title="${esc(m.label)} — klik untuk perbesar" class="dnc-soal-thumb-mini" loading="lazy" data-dnc-zoom-src="${esc(m.url)}" data-dnc-zoom-caption="${esc(s.kode_soal)} • ${esc(m.label)}">`
        ).join('')}${media.total > 4 ? `<span class="dnc-badge dnc-badge-netral">+${media.total - 4}</span>` : ''}</div>`
      : `<span style="font-size:12px;color:var(--text-muted);">Belum ada gambar</span>`;

    const statusHtml = butuh
      ? `<span class="dnc-soal-butuh-tag">Butuh Gambar</span>${media.total ? `<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${media.total} media terpasang</div>` : ''}`
      : (media.total > 0
        ? `<span class="dnc-badge dnc-badge-sukses">${media.total} Gambar Siap</span>`
        : `<span class="dnc-badge dnc-badge-netral">Teks Saja</span>`);

    return `
      <tr>
        <td data-label="Kode & Subtes">
          <strong>${esc(s.kode_soal)}</strong>
          <div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;">
            <span class="dnc-badge dnc-badge-primer">${esc(s.subtes)}</span>
            <span class="dnc-badge dnc-badge-netral">${esc(s.tingkat_kesulitan || 'Sedang')}</span>
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">${esc(s.topik_materi || '-')}</div>
        </td>
        <td data-label="Pertanyaan & Opsi">
          <div style="font-size:13px;line-height:1.45;color:var(--text-main);">${esc(potongTeks)}</div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">
            ${esc(infoKunci)}${pkList.length ? ` • Paket: <code>${esc(pkList.slice(0, 2).join(', '))}${pkList.length > 2 ? ` +${pkList.length - 2}` : ''}</code>` : ''}
          </div>
        </td>
        <td data-label="Pratinjau Media">${thumbHtml}</td>
        <td data-label="Status Gambar">${statusHtml}</td>
        <td data-label="Aksi">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-m3-soal-edit="${esc(s.id)}">Edit / Gambar</button>
            <button type="button" class="dnc-btn dnc-btn-bahaya dnc-btn-kecil" data-m3-soal-hapus="${esc(s.id)}">Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-m3-soal-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const soal = stateMemori.bankSoal.find(x => x.id === btn.dataset.m3SoalEdit);
      if (soal) bukaModalFormSoal(soal);
    });
  });

  tbody.querySelectorAll('[data-m3-soal-hapus]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const soal = stateMemori.bankSoal.find(x => x.id === btn.dataset.m3SoalHapus);
      if (!soal) return;
      const ya = await konfirmasiAksi(
        'Hapus / Arsipkan Soal?',
        `Soal "${soal.kode_soal}" akan dihapus permanen jika belum pernah dipakai sesi ujian, atau diarsipkan agar riwayat nilai peserta tetap utuh.`
      );
      if (!ya) return;
      try {
        const media = hitungMediaSoal(soal);
        const res = await DB.hapusAtauArsipSoal(soal.id);
        if (res.mode !== 'arsip' && media.daftar.length) {
          await Promise.allSettled(media.daftar.map(m => hapusGambarDariR2(m.url)));
        }
        tampilkanToast(res.mode === 'arsip' ? 'Soal sudah memiliki riwayat ujian, status diarsipkan.' : 'Soal berhasil dihapus.', 'sukses');
        stateMemori.sudahDimuat.m1 = false;
        stateMemori.sudahDimuat.m4 = false;
        await muatMenuM3(true);
      } catch (e) {
        tampilkanToast(e.message, 'error');
      }
    });
  });
}

function buatSlotEditorGambarHtml(kunci, label, urlSaatIni = '') {
  const url = sanitasiUrlGambarSoal(urlSaatIni);
  const isiPreview = url ? `
    <div class="dnc-img-preview-box">
      <img src="${esc(url)}" alt="${esc(label)}" class="dnc-img-preview-img" data-dnc-zoom-src="${esc(url)}" data-dnc-zoom-caption="${esc(label)}">
      <div class="dnc-img-preview-bar">
        <span class="dnc-img-preview-meta">${url.startsWith('data:') ? 'Pratinjau lokal (mode preview)' : 'Tersimpan di Cloudflare R2 • klik gambar untuk zoom'}</span>
        <div class="dnc-img-preview-aksi">
          <button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-img-pilih="${esc(kunci)}">Ganti</button>
          <button type="button" class="dnc-btn dnc-btn-bahaya dnc-btn-kecil" data-img-hapus="${esc(kunci)}">Hapus</button>
        </div>
      </div>
    </div>
  ` : `
    <div class="dnc-img-zona" tabindex="0" data-img-zona="${esc(kunci)}">
      <div class="dnc-img-zona-judul">${esc(label)}</div>
      <div class="dnc-img-zona-sub">Klik area ini lalu tekan <kbd class="dnc-img-zona-kbd">Ctrl+V</kbd> (Snipping Tool), seret file, atau pilih gambar</div>
      <div class="dnc-img-zona-aksi">
        <button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-img-pilih="${esc(kunci)}">
          <svg class="dnc-ikon dnc-ikon-sm" aria-hidden="true"><use href="#icon-upload"></use></svg>
          <span>Pilih Gambar</span>
        </button>
      </div>
    </div>
  `;
  return `
    <div data-img-slot="${esc(kunci)}">
      <input type="file" accept="image/*" class="dnc-disembunyikan" data-img-file="${esc(kunci)}">
      <div data-img-konten="${esc(kunci)}">${isiPreview}</div>
    </div>
  `;
}

function bukaModalFormSoal(dataEdit = null) {
  const isEdit = Boolean(dataEdit);
  const subtesAwal = dataEdit?.subtes || 'TIU';
  const mediaAwal = hitungMediaSoal(dataEdit || {});
  const adaGambarOpsiAwal = Object.values(mediaAwal.opsi).some(Boolean);
  const konfigR2 = ambilKonfigR2();

  const mediaState = {
    utama: mediaAwal.utama,
    a: mediaAwal.opsi.A || '',
    b: mediaAwal.opsi.B || '',
    c: mediaAwal.opsi.C || '',
    d: mediaAwal.opsi.D || '',
    e: mediaAwal.opsi.E || ''
  };
  const urlAsliSet = new Set(Object.values(mediaState).filter(Boolean));
  const urlBaruDiunggah = new Set();
  const urlLamaUntukDihapus = new Set();
  let zonaAktif = 'utama';
  let sedangUpload = 0;

  const peringatanR2 = (!IS_PREVIEW && !konfigR2.siap)
    ? `<div class="dnc-peringatan-box" style="margin-bottom:12px;padding:10px 12px;border-radius:8px;background:#FFFBEB;border:1px solid #F59E0B;color:#92400E;font-size:12.5px;">Konfigurasi URL Cloudflare Worker R2 belum diisi. Anda tetap dapat menyimpan teks soal, atau lengkapi URL Worker R2 di menu <strong>Pengaturan Sistem</strong> untuk mengunggah gambar (autentikasi otomatis via sesi Admin).</div>`
    : '';

  bukaModal({
    judul: isEdit ? `Edit Soal & Gambar — ${dataEdit.kode_soal}` : 'Tambah Soal & Media Gambar',
    lebar: true,
    isiHtml: `
      <form id="form-m3-soal" class="dnc-form">
        ${peringatanR2}
        <div class="dnc-form-baris" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
          <div class="dnc-grup-input">
            <label for="f-soal-kode" class="dnc-label dnc-label-wajib">Kode Soal</label>
            <input type="text" id="f-soal-kode" class="dnc-input" value="${esc(dataEdit?.kode_soal || '')}" placeholder="Misal: TIU-FIG-001" required>
          </div>
          <div class="dnc-grup-input">
            <label for="f-soal-subtes" class="dnc-label dnc-label-wajib">Subtes</label>
            <select id="f-soal-subtes" class="dnc-select">
              <option value="TWK" ${subtesAwal === 'TWK' ? 'selected' : ''}>TWK</option>
              <option value="TIU" ${subtesAwal === 'TIU' ? 'selected' : ''}>TIU</option>
              <option value="TKP" ${subtesAwal === 'TKP' ? 'selected' : ''}>TKP</option>
            </select>
          </div>
          <div class="dnc-grup-input">
            <label for="f-soal-kesulitan" class="dnc-label">Tingkat Kesulitan</label>
            <select id="f-soal-kesulitan" class="dnc-select">
              <option value="Mudah" ${(dataEdit?.tingkat_kesulitan || '') === 'Mudah' ? 'selected' : ''}>Mudah</option>
              <option value="Sedang" ${(dataEdit?.tingkat_kesulitan || 'Sedang') === 'Sedang' ? 'selected' : ''}>Sedang</option>
              <option value="Sulit" ${(dataEdit?.tingkat_kesulitan || '') === 'Sulit' ? 'selected' : ''}>Sulit</option>
            </select>
          </div>
        </div>

        <div class="dnc-form-baris">
          <div class="dnc-grup-input">
            <label for="f-soal-topik" class="dnc-label">Topik Materi</label>
            <input type="text" id="f-soal-topik" class="dnc-input" value="${esc(dataEdit?.topik_materi || '')}" placeholder="Contoh: Figural Rotasi / Silogisme / Pilar Negara">
          </div>
          <div class="dnc-grup-input" style="justify-content:flex-end;">
            <label class="dnc-img-opsi-toggle" for="f-soal-butuh-gambar">
              <input type="checkbox" id="f-soal-butuh-gambar" ${apakahSoalButuhGambar(dataEdit) ? 'checked' : ''}>
              <span>Tandai soal ini masih <strong>Butuh Gambar</strong></span>
            </label>
          </div>
        </div>

        <div class="dnc-grup-input">
          <label for="f-soal-pertanyaan" class="dnc-label dnc-label-wajib">Teks Pertanyaan</label>
          <textarea id="f-soal-pertanyaan" class="dnc-textarea" rows="3" placeholder="Tulis pertanyaan soal di sini..." required>${esc(dataEdit?.pertanyaan || '')}</textarea>
        </div>

        <div class="dnc-img-editor-blok">
          <label class="dnc-label">Gambar Utama Soal (Opsional — Otomatis Kompres WebP ke R2)</label>
          ${buatSlotEditorGambarHtml('utama', 'Gambar Utama Soal', mediaState.utama)}
        </div>

        <div class="dnc-grup-input">
          <label class="dnc-label">Teks Opsi Jawaban (A–E)</label>
          <div class="dnc-form-baris" style="grid-template-columns:1fr;gap:8px;">
            ${['A', 'B', 'C', 'D', 'E'].map(h => `
              <div style="display:flex;gap:8px;align-items:center;">
                <span class="dnc-badge dnc-badge-netral" style="min-width:28px;justify-content:center;">${h}</span>
                <input type="text" id="f-soal-opsi-${h.toLowerCase()}" class="dnc-input" value="${esc(dataEdit?.[`opsi_${h.toLowerCase()}`] || '')}" placeholder="Teks opsi ${h} (boleh kosong jika opsi memakai gambar)">
              </div>
            `).join('')}
          </div>
        </div>

        <div class="dnc-img-editor-blok">
          <label class="dnc-img-opsi-toggle" for="f-soal-toggle-img-opsi">
            <input type="checkbox" id="f-soal-toggle-img-opsi" ${adaGambarOpsiAwal ? 'checked' : ''}>
            <span>Tambahkan <strong>Gambar pada Opsi Jawaban (A–E)</strong> — cocok untuk soal TIU Figural</span>
          </label>
          <div id="f-soal-grid-img-opsi" class="dnc-img-opsi-grid ${adaGambarOpsiAwal ? '' : 'dnc-disembunyikan'}" style="margin-top:10px;">
            ${['a', 'b', 'c', 'd', 'e'].map(k => `
              <div class="dnc-img-opsi-item">
                ${buatSlotEditorGambarHtml(k, `Gambar Opsi ${k.toUpperCase()}`, mediaState[k])}
              </div>
            `).join('')}
          </div>
        </div>

        <div id="f-soal-blok-kunci" class="dnc-grup-input ${subtesAwal === 'TKP' ? 'dnc-disembunyikan' : ''}">
          <label for="f-soal-kunci" class="dnc-label dnc-label-wajib">Kunci Jawaban (TWK / TIU)</label>
          <select id="f-soal-kunci" class="dnc-select" style="max-width:220px;">
            ${['A', 'B', 'C', 'D', 'E'].map(h => `<option value="${h}" ${(dataEdit?.kunci_jawaban || 'A') === h ? 'selected' : ''}>Opsi ${h}</option>`).join('')}
          </select>
        </div>

        <div id="f-soal-blok-bobot" class="dnc-grup-input ${subtesAwal === 'TKP' ? '' : 'dnc-disembunyikan'}">
          <label class="dnc-label dnc-label-wajib">Bobot Nilai Opsi TKP (1 sampai 5)</label>
          <div class="dnc-form-baris" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;">
            ${['a', 'b', 'c', 'd', 'e'].map((k, idx) => `
              <div>
                <label for="f-soal-bobot-${k}" class="dnc-label">Opsi ${k.toUpperCase()}</label>
                <input type="number" id="f-soal-bobot-${k}" class="dnc-input" min="0" max="5" value="${esc(dataEdit?.[`bobot_${k}`] ?? (idx === 0 ? 5 : 5 - idx))}">
              </div>
            `).join('')}
          </div>
        </div>

        <div class="dnc-grup-input">
          <label for="f-soal-pembahasan" class="dnc-label">Pembahasan Jawaban</label>
          <textarea id="f-soal-pembahasan" class="dnc-textarea" rows="3" placeholder="Tulis penjelasan langkah atau dasar hukum jawaban...">${esc(dataEdit?.pembahasan || '')}</textarea>
        </div>
      </form>
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-m3-soal-batal">Batal</button>
      <button type="submit" form="form-m3-soal" class="dnc-btn dnc-btn-primer" id="btn-m3-soal-simpan">${isEdit ? 'Simpan Perubahan' : 'Simpan Soal'}</button>
    `
  });

  const modalEl = document.getElementById('dnc-modal-isi');
  const labelSlot = k => (k === 'utama' ? 'Gambar Utama Soal' : `Gambar Opsi ${k.toUpperCase()}`);

  const tandaiZonaAktif = kunci => {
    zonaAktif = kunci;
    modalEl.querySelectorAll('[data-img-zona]').forEach(z => {
      z.classList.toggle('dnc-img-zona-fokus', z.dataset.imgZona === kunci);
    });
  };

  const renderSlot = (kunci, loadingPesan = '') => {
    const konten = modalEl.querySelector(`[data-img-konten="${kunci}"]`);
    if (!konten) return;
    if (loadingPesan) {
      konten.innerHTML = `<div class="dnc-img-loading"><span class="dnc-img-spinner" aria-hidden="true"></span><span>${esc(loadingPesan)}</span></div>`;
      return;
    }
    const url = mediaState[kunci];
    const tmp = document.createElement('div');
    tmp.innerHTML = buatSlotEditorGambarHtml(kunci, labelSlot(kunci), url);
    const baru = tmp.querySelector(`[data-img-konten="${kunci}"]`);
    konten.innerHTML = baru ? baru.innerHTML : '';
    ikatEventSlot(kunci);
  };

  const prosesFileSlot = async (kunci, file) => {
    if (!file) return;
    sedangUpload++;
    renderSlot(kunci, 'Mengompresi WebP & mengunggah ke R2...');
    try {
      const folder = kunci === 'utama' ? 'soal' : 'opsi';
      const hasil = await uploadGambarKeR2(file, folder);
      const urlLama = mediaState[kunci];
      if (urlLama && urlLama !== hasil.url) {
        if (urlBaruDiunggah.has(urlLama)) {
          hapusGambarDariR2(urlLama);
          urlBaruDiunggah.delete(urlLama);
        } else if (urlAsliSet.has(urlLama)) {
          urlLamaUntukDihapus.add(urlLama);
        }
      }
      mediaState[kunci] = hasil.url;
      urlBaruDiunggah.add(hasil.url);
      const cbButuh = document.getElementById('f-soal-butuh-gambar');
      if (cbButuh && cbButuh.checked) cbButuh.checked = false;
      const kb = Math.max(1, Math.round((hasil.size || 0) / 1024));
      tampilkanToast(`${labelSlot(kunci)} siap (${kb} KB WebP). Klik Simpan untuk menerapkan.`, 'sukses');
    } catch (err) {
      tampilkanToast(err.message || 'Gagal mengunggah gambar.', 'error');
    } finally {
      sedangUpload = Math.max(0, sedangUpload - 1);
      renderSlot(kunci);
    }
  };

  const ikatEventSlot = kunci => {
    const slot = modalEl.querySelector(`[data-img-slot="${kunci}"]`);
    if (!slot) return;
    const inputEl = slot.querySelector(`[data-img-file="${kunci}"]`);
    const zona = slot.querySelector(`[data-img-zona="${kunci}"]`);

    slot.querySelectorAll(`[data-img-pilih="${kunci}"]`).forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        tandaiZonaAktif(kunci);
        if (inputEl) {
          inputEl.value = '';
          inputEl.click();
        }
      });
    });

    slot.querySelectorAll(`[data-img-hapus="${kunci}"]`).forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const urlLama = mediaState[kunci];
        if (urlLama) {
          if (urlBaruDiunggah.has(urlLama)) {
            hapusGambarDariR2(urlLama);
            urlBaruDiunggah.delete(urlLama);
          } else if (urlAsliSet.has(urlLama)) {
            urlLamaUntukDihapus.add(urlLama);
          }
        }
        mediaState[kunci] = '';
        renderSlot(kunci);
        tandaiZonaAktif(kunci);
      });
    });

    if (zona) {
      zona.addEventListener('click', () => tandaiZonaAktif(kunci));
      zona.addEventListener('focus', () => tandaiZonaAktif(kunci));
      zona.addEventListener('dragover', e => {
        e.preventDefault();
        zona.classList.add('is-dragover');
      });
      zona.addEventListener('dragleave', () => zona.classList.remove('is-dragover'));
      zona.addEventListener('drop', e => {
        e.preventDefault();
        zona.classList.remove('is-dragover');
        tandaiZonaAktif(kunci);
        const file = e.dataTransfer?.files?.[0];
        if (file) prosesFileSlot(kunci, file);
      });
    }
  };

  ['utama', 'a', 'b', 'c', 'd', 'e'].forEach(k => {
    const inputEl = modalEl.querySelector(`[data-img-file="${k}"]`);
    if (inputEl) {
      inputEl.addEventListener('change', () => {
        const file = inputEl.files?.[0];
        if (file) prosesFileSlot(k, file);
      });
    }
    ikatEventSlot(k);
  });
  tandaiZonaAktif('utama');

  const onModalPaste = e => {
    const items = e.clipboardData?.items;
    if (!items) return;
    let fileGambar = null;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        fileGambar = item.getAsFile();
        break;
      }
    }
    if (!fileGambar) return;
    e.preventDefault();
    const gridOpsi = document.getElementById('f-soal-grid-img-opsi');
    const targetKunci = (zonaAktif !== 'utama' && gridOpsi && !gridOpsi.classList.contains('dnc-disembunyikan'))
      ? zonaAktif
      : 'utama';
    prosesFileSlot(targetKunci, fileGambar);
  };
  document.addEventListener('paste', onModalPaste);
  stateMemori.modalPasteCleanup = () => document.removeEventListener('paste', onModalPaste);

  document.getElementById('f-soal-subtes').addEventListener('change', e => {
    const isTkp = e.target.value === 'TKP';
    document.getElementById('f-soal-blok-kunci').classList.toggle('dnc-disembunyikan', isTkp);
    document.getElementById('f-soal-blok-bobot').classList.toggle('dnc-disembunyikan', !isTkp);
  });

  document.getElementById('f-soal-toggle-img-opsi').addEventListener('change', e => {
    document.getElementById('f-soal-grid-img-opsi').classList.toggle('dnc-disembunyikan', !e.target.checked);
    if (!e.target.checked && zonaAktif !== 'utama') tandaiZonaAktif('utama');
  });

  document.getElementById('btn-m3-soal-batal').addEventListener('click', () => {
    if (urlBaruDiunggah.size) {
      urlBaruDiunggah.forEach(u => { hapusGambarDariR2(u); });
    }
    tutupModal();
  });

  document.getElementById('form-m3-soal').addEventListener('submit', async e => {
    e.preventDefault();
    if (sedangUpload > 0) {
      tampilkanToast('Tunggu proses unggah gambar selesai sebelum menyimpan.', 'peringatan');
      return;
    }
    const kode = document.getElementById('f-soal-kode').value.trim();
    const subtes = document.getElementById('f-soal-subtes').value;
    const kesulitan = document.getElementById('f-soal-kesulitan').value;
    const topik = document.getElementById('f-soal-topik').value.trim();
    const pertanyaan = document.getElementById('f-soal-pertanyaan').value.trim();
    const pembahasan = document.getElementById('f-soal-pembahasan').value.trim();
    const butuhGambar = document.getElementById('f-soal-butuh-gambar').checked;
    const pakaiImgOpsi = document.getElementById('f-soal-toggle-img-opsi').checked;

    const opsiTeks = {};
    for (const k of ['a', 'b', 'c', 'd', 'e']) {
      opsiTeks[k] = document.getElementById(`f-soal-opsi-${k}`).value.trim();
      const imgOpsi = pakaiImgOpsi ? mediaState[k] : '';
      if (!opsiTeks[k] && !imgOpsi) {
        tampilkanToast(`Opsi ${k.toUpperCase()} harus memiliki teks atau gambar.`, 'peringatan');
        return;
      }
    }
    if (!kode || !pertanyaan) {
      tampilkanToast('Kode soal dan teks pertanyaan wajib diisi.', 'peringatan');
      return;
    }

    let kunci = '';
    const bobot = { bobot_a: 0, bobot_b: 0, bobot_c: 0, bobot_d: 0, bobot_e: 0 };
    if (subtes === 'TKP') {
      for (const k of ['a', 'b', 'c', 'd', 'e']) {
        bobot[`bobot_${k}`] = Math.max(0, Math.min(5, Number(document.getElementById(`f-soal-bobot-${k}`).value || 0)));
      }
    } else {
      kunci = document.getElementById('f-soal-kunci').value || 'A';
      bobot[`bobot_${kunci.toLowerCase()}`] = 5;
    }

    if (!pakaiImgOpsi) {
      for (const k of ['a', 'b', 'c', 'd', 'e']) {
        const u = mediaState[k];
        if (u) {
          if (urlBaruDiunggah.has(u)) {
            hapusGambarDariR2(u);
            urlBaruDiunggah.delete(u);
          } else if (urlAsliSet.has(u)) {
            urlLamaUntukDihapus.add(u);
          }
          mediaState[k] = '';
        }
      }
    }

    const payload = {
      kode_soal: kode,
      subtes,
      topik_materi: topik,
      tingkat_kesulitan: kesulitan,
      pertanyaan,
      url_gambar: mediaState.utama || '',
      opsi_a: opsiTeks.a,
      opsi_b: opsiTeks.b,
      opsi_c: opsiTeks.c,
      opsi_d: opsiTeks.d,
      opsi_e: opsiTeks.e,
      opsi_a_gambar: mediaState.a || '',
      opsi_b_gambar: mediaState.b || '',
      opsi_c_gambar: mediaState.c || '',
      opsi_d_gambar: mediaState.d || '',
      opsi_e_gambar: mediaState.e || '',
      butuh_gambar: butuhGambar,
      kunci_jawaban: kunci,
      ...bobot,
      pembahasan,
      status_aktif: dataEdit ? dataEdit.status_aktif !== false : true,
      ...(isEdit ? {} : { dibuat_oleh: stateMemori.userAktif?.id || null })
    };

    const btn = document.getElementById('btn-m3-soal-simpan');
    await denganLoading(btn, 'Menyimpan...', async () => {
      await DB.simpanSoal(payload, isEdit ? dataEdit.id : null);
      urlBaruDiunggah.clear();
      if (urlLamaUntukDihapus.size) {
        await Promise.allSettled(Array.from(urlLamaUntukDihapus).map(u => hapusGambarDariR2(u)));
      }
      tutupModal();
      tampilkanToast(isEdit ? 'Perubahan soal & gambar berhasil disimpan.' : 'Soal baru berhasil ditambahkan ke Bank Soal.', 'sukses');
      stateMemori.sudahDimuat.m1 = false;
      stateMemori.sudahDimuat.m4 = false;
      await muatMenuM3(true);
    });
  });
}
// ===== AKHIR BLOK: DNC_M3_PAKET_TRYOUT =====

// ===== BLOK: DNC_M4_RUANG_CAT =====
async function muatMenuM4(paksa = false) {
  if (stateMemori.catAktif.sesi) {
    document.getElementById('m4-tampilan-daftar').classList.add('dnc-disembunyikan');
    document.getElementById('m4-tampilan-ujian').classList.remove('dnc-disembunyikan');
    return;
  }
  document.getElementById('m4-tampilan-ujian').classList.add('dnc-disembunyikan');
  document.getElementById('m4-tampilan-daftar').classList.remove('dnc-disembunyikan');

  const user = stateMemori.userAktif;
  if (!stateMemori.sudahDimuat.m4 || paksa) {
    if (!user) {
      const [paket, paketSoal] = await Promise.all([
        DB.daftarPaket().catch(err => {
          console.warn('Akses publik paket_tryout terbatas:', err?.message || err);
          return [];
        }),
        DB.daftarPaketSoal().catch(() => [])
      ]);
      stateMemori.paketTryout = paket;
      stateMemori.paketSoal = paketSoal;
      stateMemori.sesiUjian = [];
    } else {
      const [paket, paketSoal, sesiPribadi] = await Promise.all([
        DB.daftarPaket(),
        DB.daftarPaketSoal(),
        DB.daftarSesi(user.id)
      ]);
      stateMemori.paketTryout = paket;
      stateMemori.paketSoal = paketSoal;
      stateMemori.sesiUjian = sesiPribadi;
    }
    stateMemori.sudahDimuat.m4 = true;
  }
  renderDaftarPaketCAT();
}

function renderDaftarPaketCAT() {
  const wadah = document.getElementById('m4-daftar-paket');
  if (!wadah) return;
  const sekarang = Date.now();
  const paketAktif = stateMemori.paketTryout.filter(p => p.status_paket === 'Aktif');

  if (!paketAktif.length) {
    wadah.innerHTML = `<div class="dnc-kartu"><p class="dnc-tabel-kosong">Belum ada paket tryout aktif yang dibuka penyelenggara.</p></div>`;
    return;
  }

  const user = stateMemori.userAktif;
  const isGuest = !user;
  const isPremium = !isGuest && isPesertaPremium(user);

  wadah.innerHTML = paketAktif.map(p => {
    const jmlSoal = stateMemori.paketSoal.filter(ps => ps.paket_id === p.id).length;
    const sesiPaket = isGuest ? [] : stateMemori.sesiUjian.filter(s => s.paket_id === p.id && s.status_sesi !== 'Direset');
    const sesiBerlangsung = sesiPaket.find(s => s.status_sesi === 'Berlangsung');
    const percobaanTerpakai = sesiPaket.length;
    const akses = dapatkanAksesPaket(p);
    const terkunciPremium = akses === 'Premium' && !isPremium;
    const maksEfektif = isGuest ? Math.min(Math.max(1, Number(p.maksimal_percobaan || 1)), 3) : maksPercobaanEfektif(p, user);
    const kuotaGratisTerbatas = !isGuest && !isPremium && Number(p.maksimal_percobaan || 1) > 3;
    const dalamJadwal = sekarang >= new Date(p.jadwal_mulai).getTime() && sekarang <= new Date(p.jadwal_selesai).getTime();

    let tombolHtml = '';
    if (isGuest) {
      if (!dalamJadwal) {
        tombolHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-penuh" disabled>Di Luar Jadwal Pelaksanaan</button>`;
      } else if (akses === 'Premium') {
        tombolHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-penuh" data-guest-upgrade-paket="${esc(p.nama_paket)}">Daftar &amp; Upgrade untuk Mulai</button>`;
      } else {
        tombolHtml = `<button type="button" class="dnc-btn dnc-btn-primer dnc-btn-penuh" data-guest-mulai-paket="${esc(p.nama_paket)}">Masuk / Daftar untuk Mulai</button>`;
      }
    } else if (sesiBerlangsung) {
      tombolHtml = `<button type="button" class="dnc-btn dnc-btn-peringatan dnc-btn-penuh" data-lanjut-sesi="${esc(sesiBerlangsung.id)}">Lanjutkan Sesi Berlangsung</button>`;
    } else if (terkunciPremium) {
      tombolHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-penuh" data-upgrade-paket="${esc(p.nama_paket)}" data-upgrade-jenis="premium">Upgrade ke Premium untuk Mulai</button>`;
    } else if (!dalamJadwal) {
      tombolHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-penuh" disabled>Di Luar Jadwal Pelaksanaan</button>`;
    } else if (percobaanTerpakai >= maksEfektif) {
      if (!isPremium && Number(p.maksimal_percobaan || 1) > maksEfektif) {
        tombolHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-penuh" data-upgrade-paket="${esc(p.nama_paket)}" data-upgrade-jenis="kuota">Kuota Gratis Habis (${percobaanTerpakai}/${maksEfektif}) • Upgrade Premium</button>`;
      } else {
        tombolHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-penuh" disabled>Kuota Percobaan Habis (${percobaanTerpakai}/${maksEfektif})</button>`;
      }
    } else if (jmlSoal === 0) {
      tombolHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-penuh" disabled>Soal Belum Dipetakan</button>`;
    } else {
      tombolHtml = `<button type="button" class="dnc-btn dnc-btn-primer dnc-btn-penuh" data-mulai-paket="${esc(p.id)}">Mulai Simulasi CAT</button>`;
    }

    const labelJumlahSoal = isGuest && jmlSoal === 0 ? 'Sesuai paket' : `${jmlSoal} soal`;
    const labelPercobaan = isGuest ? `Maks. ${esc(maksEfektif)}x` : `${percobaanTerpakai}/${esc(maksEfektif)}`;

    return `
      <article class="dnc-kartu${terkunciPremium ? ' dnc-paket-terkunci' : ''}" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <div class="dnc-paket-meta-baris">
              <span class="dnc-badge dnc-badge-primer">${esc(p.jenis_paket)}</span>
              <span class="dnc-tier-badge ${kelasBadgeTier(akses)}">${esc(akses)}</span>
            </div>
            ${p.token_akses ? `<span class="dnc-badge dnc-badge-peringatan">Perlu Token</span>` : `<span class="dnc-badge dnc-badge-sukses">Terbuka</span>`}
          </div>
          <h3 class="dnc-kartu-judul" style="margin-bottom:4px;">${esc(p.nama_paket)}</h3>
          <p class="dnc-kartu-sub">${esc(p.deskripsi || 'Simulasi SKD CPNS berbasis CAT.')}</p>
          ${terkunciPremium ? `<div class="dnc-paket-terkunci-pita"><svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-lock"></use></svg><span>Khusus Peserta Premium</span></div>` : ''}
          <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12.5px;color:var(--text-muted);">
            <div>Durasi: <strong>${esc(p.durasi_menit)} menit</strong></div>
            <div>Jumlah Soal: <strong>${labelJumlahSoal}</strong></div>
            <div>Percobaan: <strong>${labelPercobaan}</strong>${kuotaGratisTerbatas ? ' <small>(Gratis)</small>' : ''}</div>
            <div>PG: <strong>${esc(p.batas_twk)}/${esc(p.batas_tiu)}/${esc(p.batas_tkp)}</strong></div>
          </div>
          <div style="margin-top:8px;font-size:12px;color:var(--text-muted);">
            Jadwal: ${esc(formatTanggalWaktu(p.jadwal_mulai))} – ${esc(formatTanggalWaktu(p.jadwal_selesai))}
          </div>
        </div>
        <div>${tombolHtml}</div>
      </article>
    `;
  }).join('');

  wadah.querySelectorAll('[data-guest-mulai-paket]').forEach(btn => {
    btn.addEventListener('click', () => {
      bukaAuthOverlay('masuk');
      tampilkanToast('Masuk atau daftar akun gratis untuk mulai mengerjakan simulasi CAT.', 'info');
    });
  });

  wadah.querySelectorAll('[data-guest-upgrade-paket]').forEach(btn => {
    btn.addEventListener('click', () => {
      bukaAuthOverlay('daftar', { bukaUpgradeSetelahDaftar: true });
      tampilkanToast(`Daftar akun gratis terlebih dahulu untuk melanjutkan upgrade paket "${btn.dataset.guestUpgradePaket}".`, 'info');
    });
  });

  wadah.querySelectorAll('[data-mulai-paket]').forEach(btn => {
    btn.addEventListener('click', () => {
      const paket = stateMemori.paketTryout.find(p => p.id === btn.dataset.mulaiPaket);
      if (paket) konfirmasiMulaiCAT(paket);
    });
  });

  wadah.querySelectorAll('[data-upgrade-paket]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nama = btn.dataset.upgradePaket || 'ini';
      const jenis = btn.dataset.upgradeJenis;
      const pesan = jenis === 'kuota'
        ? `Kuota percobaan Gratis Anda pada paket "${nama}" sudah terpakai (maks. 3x). Upgrade ke Premium untuk membuka kuota penuh.`
        : `Paket Tryout "${nama}" khusus untuk peserta Premium. Upgrade akun Anda via QRIS untuk langsung mengerjakannya.`;
      bukaModalUpgradePremium(pesan);
    });
  });

  wadah.querySelectorAll('[data-lanjut-sesi]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const sesi = stateMemori.sesiUjian.find(s => s.id === btn.dataset.lanjutSesi);
      const paket = stateMemori.paketTryout.find(p => p.id === sesi?.paket_id);
      if (!sesi || !paket) return;
      if (Date.now() >= new Date(sesi.batas_waktu).getTime()) {
        await denganLoading(btn, 'Menilai...', async () => {
          await DB.selesaikanDanNilaiSesi(sesi.id, 'Waktu Habis');
          tampilkanToast('Batas waktu sesi telah habis. Nilai berhasil dihitung otomatis.', 'peringatan');
          stateMemori.sudahDimuat.m1 = false;
          stateMemori.sudahDimuat.m6 = false;
          await muatMenuM4(true);
        });
        return;
      }
      await bukaRuangUjianAktif(sesi, paket);
    });
  });
}

function konfirmasiMulaiCAT(paket) {
  if (!stateMemori.userAktif) {
    bukaAuthOverlay('masuk');
    tampilkanToast('Silakan masuk atau daftar akun gratis terlebih dahulu untuk memulai simulasi CAT.', 'info');
    return;
  }
  if (dapatkanAksesPaket(paket) === 'Premium' && !isPesertaPremium(stateMemori.userAktif)) {
    bukaModalUpgradePremium(`Paket Tryout "${paket.nama_paket}" khusus untuk peserta Premium.`);
    return;
  }
  const butuhToken = Boolean(paket.token_akses);
  bukaModal({
    judul: 'Konfirmasi Mulai Ujian CAT',
    isiHtml: `
      <p style="font-size:14px;margin-bottom:10px;">Anda akan memulai simulasi <strong>${esc(paket.nama_paket)}</strong>.</p>
      <ul style="font-size:13px;color:var(--text-muted);padding-left:18px;margin-bottom:14px;line-height:1.6;">
        <li>Durasi pengerjaan <strong>${esc(paket.durasi_menit)} menit</strong> berjalan terus sejak dimulai.</li>
        <li>Setiap klik opsi otomatis tersimpan ke server (Autosave).</li>
        <li>Hindari berpindah tab atau menutup browser selama ujian berlangsung.</li>
      </ul>
      ${butuhToken ? `
        <div class="dnc-grup-form">
          <label for="inp-token-cat" class="dnc-label dnc-label-wajib">Masukkan Token Akses Paket</label>
          <input type="text" id="inp-token-cat" class="dnc-input" placeholder="Ketik token dari panitia..." autocomplete="off">
        </div>
      ` : ''}
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-mulai-cat-batal">Batal</button>
      <button type="button" class="dnc-btn dnc-btn-primer" id="btn-mulai-cat-ya">Mulai Kerjakan</button>
    `
  });

  document.getElementById('btn-mulai-cat-batal').addEventListener('click', tutupModal);
  document.getElementById('btn-mulai-cat-ya').addEventListener('click', async function () {
    if (butuhToken) {
      const inp = document.getElementById('inp-token-cat').value.trim().toUpperCase();
      if (inp !== String(paket.token_akses).trim().toUpperCase()) {
        tampilkanToast('Token akses tidak sesuai.', 'error');
        return;
      }
    }
    await denganLoading(this, 'Menyiapkan Soal...', async () => {
      const sesiBaru = await DB.mulaiSesiBaru(paket, stateMemori.userAktif);
      tutupModal();
      await bukaRuangUjianAktif(sesiBaru, paket);
    });
  });
}

async function bukaRuangUjianAktif(sesi, paket) {
  const [daftarSoal, jawabanAda] = await Promise.all([
    DB.ambilSoalSesiAktif(sesi.id, paket.id, paket.acak_soal),
    DB.daftarJawabanSesi(sesi.id)
  ]);

  if (!daftarSoal.length) {
    tampilkanToast('Paket ini belum memiliki soal aktif.', 'error');
    return;
  }

  const mapJawab = {};
  for (const j of jawabanAda) {
    mapJawab[j.soal_id] = {
      jawaban_dipilih: j.jawaban_dipilih || '',
      tandai_ragu: Boolean(j.tandai_ragu)
    };
  }

  stateMemori.catAktif = {
    sesi,
    paket,
    daftarSoal,
    jawabanMap: mapJawab,
    indeks: 0,
    timerId: null,
    autosaveId: null
  };

  document.getElementById('m4-tampilan-daftar').classList.add('dnc-disembunyikan');
  document.getElementById('m4-tampilan-ujian').classList.remove('dnc-disembunyikan');
  document.getElementById('m4-ujian-nama-paket').textContent = paket.nama_paket;
  document.getElementById('m4-catatan-tab').textContent = `Peringatan pindah tab: ${sesi.jumlah_pelanggaran_tab || 0} kali`;

  renderSoalCATAktif();
  mulaiTimerCAT();
}

function hentikanTimerCAT() {
  if (stateMemori.catAktif.timerId) {
    clearInterval(stateMemori.catAktif.timerId);
    stateMemori.catAktif.timerId = null;
  }
  stateMemori.catAktif.sesi = null;
  stateMemori.catAktif.paket = null;
  stateMemori.catAktif.daftarSoal = [];
  stateMemori.catAktif.jawabanMap = {};
}

function mulaiTimerCAT() {
  if (stateMemori.catAktif.timerId) clearInterval(stateMemori.catAktif.timerId);
  const elTimer = document.getElementById('m4-ujian-timer');
  const tick = async () => {
    const sesi = stateMemori.catAktif.sesi;
    if (!sesi) return;
    const sisaDetik = Math.floor((new Date(sesi.batas_waktu).getTime() - Date.now()) / 1000);
    if (sisaDetik <= 0) {
      elTimer.textContent = '00:00:00';
      await eksekusiSelesaiCAT('Waktu Habis');
      return;
    }
    elTimer.textContent = formatDurasi(sisaDetik);
    elTimer.classList.toggle('kritis', sisaDetik <= 180);
  };
  tick();
  stateMemori.catAktif.timerId = setInterval(tick, 1000);
}

function renderSoalCATAktif() {
  const cat = stateMemori.catAktif;
  if (!cat.sesi || !cat.daftarSoal.length) return;
  const soal = cat.daftarSoal[cat.indeks];
  const jwb = cat.jawabanMap[soal.soal_id] || { jawaban_dipilih: '', tandai_ragu: false };

  const totalTerjawab = Object.values(cat.jawabanMap).filter(x => x.jawaban_dipilih).length;
  document.getElementById('m4-ujian-progres').textContent = `${totalTerjawab} / ${cat.daftarSoal.length} Terjawab`;
  document.getElementById('m4-soal-nomor-label').textContent = `Soal No. ${cat.indeks + 1}`;
  document.getElementById('m4-soal-subtes-label').textContent = soal.subtes;
  document.getElementById('m4-soal-topik-label').textContent = soal.topik_materi || '';

  const btnRagu = document.getElementById('btn-m4-ragu');
  btnRagu.textContent = jwb.tandai_ragu ? 'Batalkan Ragu-ragu' : 'Tandai Ragu-ragu';

  const slotGbr = document.getElementById('m4-soal-gambar-slot');
  const urlSoalUtama = soal.url_gambar || soal.gambar_url || '';
  slotGbr.innerHTML = renderMediaSoalHtml(urlSoalUtama, `Gambar Soal No. ${cat.indeks + 1}`);

  document.getElementById('m4-soal-pertanyaan').textContent = soal.pertanyaan;

  const daftarOpsi = [
    { h: 'A', t: soal.opsi_a, g: soal.opsi_a_gambar },
    { h: 'B', t: soal.opsi_b, g: soal.opsi_b_gambar },
    { h: 'C', t: soal.opsi_c, g: soal.opsi_c_gambar },
    { h: 'D', t: soal.opsi_d, g: soal.opsi_d_gambar },
    { h: 'E', t: soal.opsi_e, g: soal.opsi_e_gambar }
  ];

  const wadahOpsi = document.getElementById('m4-soal-opsi');
  wadahOpsi.innerHTML = daftarOpsi.map(op => {
    const aktif = jwb.jawaban_dipilih === op.h;
    const mediaOpsiHtml = renderMediaOpsiHtml(op.g, op.h);
    const teksOpsiHtml = op.t ? `<span class="dnc-opsi-teks">${esc(op.t)}</span>` : '';
    return `
      <button type="button" class="dnc-cat-opsi ${aktif ? 'terpilih' : ''}" data-opsi="${op.h}">
        <span class="dnc-cat-opsi-huruf">${op.h}</span>
        <span class="dnc-opsi-isi-bungkus">${teksOpsiHtml}${mediaOpsiHtml}</span>
      </button>
    `;
  }).join('');

  wadahOpsi.querySelectorAll('[data-opsi]').forEach(btn => {
    btn.addEventListener('click', async e => {
      if (e.target.closest('[data-dnc-zoom-src]')) return;
      const huruf = btn.dataset.opsi;
      const sekarang = cat.jawabanMap[soal.soal_id] || { jawaban_dipilih: '', tandai_ragu: false };
      sekarang.jawaban_dipilih = huruf;
      cat.jawabanMap[soal.soal_id] = sekarang;
      renderSoalCATAktif();
      await simpanAutosaveSekarang(soal.soal_id);
    });
  });

  document.getElementById('btn-m4-sebelumnya').disabled = cat.indeks === 0;
  const isAkhir = cat.indeks === cat.daftarSoal.length - 1;
  document.getElementById('btn-m4-simpan-lanjut').textContent = isAkhir ? 'Simpan Jawaban' : 'Simpan & Lanjutkan';

  // Render Grid Navigasi Nomor
  const nav = document.getElementById('m4-nav-nomor');
  nav.innerHTML = cat.daftarSoal.map((item, idx) => {
    const st = cat.jawabanMap[item.soal_id];
    let cls = 'dnc-cat-nomor';
    if (idx === cat.indeks) cls += ' aktif';
    if (st?.tandai_ragu) cls += ' ragu';
    else if (st?.jawaban_dipilih) cls += ' terjawab';
    return `<button type="button" class="${cls}" data-ke-nomor="${idx}">${idx + 1}</button>`;
  }).join('');

  nav.querySelectorAll('[data-ke-nomor]').forEach(btn => {
    btn.addEventListener('click', () => {
      cat.indeks = Number(btn.dataset.keNomor);
      renderSoalCATAktif();
    });
  });
}

async function simpanAutosaveSekarang(soalId) {
  const cat = stateMemori.catAktif;
  if (!cat.sesi) return;
  const elInfo = document.getElementById('m4-ujian-info-status');
  const st = cat.jawabanMap[soalId] || { jawaban_dipilih: '', tandai_ragu: false };
  try {
    if (elInfo) elInfo.textContent = 'Menyimpan jawaban...';
    await DB.simpanJawabanAutosave(cat.sesi.id, soalId, st.jawaban_dipilih, st.tandai_ragu);
    if (elInfo) elInfo.textContent = `Tersimpan otomatis pada ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  } catch (e) {
    if (elInfo) elInfo.textContent = 'Gagal sinkronisasi, coba klik ulang jawaban.';
    tampilkanToast(e.message, 'error');
  }
}

async function eksekusiSelesaiCAT(statusAkhir = 'Selesai') {
  const sesi = stateMemori.catAktif.sesi;
  if (!sesi) return;
  const sesiId = sesi.id;
  hentikanTimerCAT();
  try {
    const hasil = await DB.selesaikanDanNilaiSesi(sesiId, statusAkhir);
    stateMemori.sudahDimuat.m1 = false;
    stateMemori.sudahDimuat.m4 = false;
    stateMemori.sudahDimuat.m5 = false;
    stateMemori.sudahDimuat.m6 = false;
    document.getElementById('m4-tampilan-ujian').classList.add('dnc-disembunyikan');
    document.getElementById('m4-tampilan-daftar').classList.remove('dnc-disembunyikan');

    bukaModal({
      judul: statusAkhir === 'Waktu Habis' ? 'Waktu Ujian Telah Habis' : 'Ujian CAT Selesai Dinilai',
      isiHtml: `
        <div style="text-align:center;padding:8px 0;">
          <span class="dnc-badge ${kelasBadgePG(hasil?.status_passing_grade)}" style="font-size:13px;padding:6px 14px;">${esc(hasil?.status_passing_grade || '-')}</span>
          <div style="font-size:36px;font-weight:800;color:var(--primary);margin:10px 0 4px;">${esc(hasil?.total_skor ?? 0)}</div>
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">Total Skor SKD</div>
          <div class="dnc-form-grid-3" style="text-align:center;">
            <div class="dnc-kartu" style="padding:10px;"><div style="font-size:12px;color:var(--text-muted);">TWK</div><strong>${esc(hasil?.skor_twk ?? 0)}</strong></div>
            <div class="dnc-kartu" style="padding:10px;"><div style="font-size:12px;color:var(--text-muted);">TIU</div><strong>${esc(hasil?.skor_tiu ?? 0)}</strong></div>
            <div class="dnc-kartu" style="padding:10px;"><div style="font-size:12px;color:var(--text-muted);">TKP</div><strong>${esc(hasil?.skor_tkp ?? 0)}</strong></div>
          </div>
        </div>
      `,
      aksiHtml: `
        <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-hasil-tutup">Tutup</button>
        <button type="button" class="dnc-btn dnc-btn-primer" id="btn-hasil-pembahasan">Lihat Pembahasan &amp; Peringkat</button>
      `
    });
    document.getElementById('btn-hasil-tutup').addEventListener('click', tutupModal);
    document.getElementById('btn-hasil-pembahasan').addEventListener('click', () => {
      tutupModal();
      bukaMenu('dnc-m6');
    });
    await muatMenuM4(true);
  } catch (e) {
    tampilkanToast(e.message || 'Gagal menyelesaikan ujian.', 'error');
    await muatMenuM4(true);
  }
}
// ===== AKHIR BLOK: DNC_M4_RUANG_CAT =====

// ===== BLOK: DNC_M5_MONITORING_REKAP =====
let subtabM5 = 'monitoring';

async function muatMenuM5(paksa = false) {
  if (!stateMemori.sudahDimuat.m5 || paksa) {
    const [sesi, pengguna, paket, paketSoal] = await Promise.all([
      DB.daftarSesi(),
      DB.daftarPengguna(),
      DB.daftarPaket(),
      DB.daftarPaketSoal()
    ]);
    stateMemori.sesiUjian = sesi;
    stateMemori.pengguna = pengguna;
    stateMemori.paketTryout = paket;
    stateMemori.paketSoal = paketSoal;
    isiDropdownPaketFilter('m5-filter-paket', 'Semua Paket');
    stateMemori.sudahDimuat.m5 = true;
  }
  renderTabelM5();
}

function isiDropdownPaketFilter(idSelect, labelDefault) {
  const el = document.getElementById(idSelect);
  if (!el) return;
  const nilaiLama = el.value;
  el.innerHTML = `<option value="">${esc(labelDefault)}</option>` + stateMemori.paketTryout
    .map(p => `<option value="${esc(p.id)}">${esc(p.nama_paket)}</option>`)
    .join('');
  if (nilaiLama) el.value = nilaiLama;
}

function dapatkanSesiM5Terfilter() {
  const q = teks(document.getElementById('m5-cari')?.value.trim());
  const fPaket = document.getElementById('m5-filter-paket')?.value || '';
  const fFormasi = document.getElementById('m5-filter-formasi')?.value || '';
  const fStat = document.getElementById('m5-filter-status')?.value || '';

  return stateMemori.sesiUjian.filter(s => {
    const u = stateMemori.pengguna.find(x => x.id === s.peserta_id);
    if (fPaket && s.paket_id !== fPaket) return false;
    if (fFormasi && (u?.jenis_formasi || '') !== fFormasi) return false;
    if (fStat && s.status_sesi !== fStat) return false;
    if (q) {
      const gab = `${u?.nama_lengkap || ''} ${u?.email || ''} ${u?.instansi_tujuan || ''}`;
      if (!teks(gab).includes(q)) return false;
    }
    return true;
  });
}

function renderTabelM5() {
  const data = dapatkanSesiM5Terfilter();

  const tbMon = document.getElementById('m5-tbody-monitoring');
  if (tbMon) {
    if (!data.length) {
      tbMon.innerHTML = `<tr><td colspan="7" class="dnc-tabel-kosong">Belum ada sesi ujian yang sesuai filter.</td></tr>`;
    } else {
      tbMon.innerHTML = data.map(s => {
        const u = stateMemori.pengguna.find(x => x.id === s.peserta_id);
        const pk = stateMemori.paketTryout.find(x => x.id === s.paket_id);
        const totalSoal = stateMemori.paketSoal.filter(ps => ps.paket_id === s.paket_id).length;
        const sisa = s.status_sesi === 'Berlangsung'
          ? `Sisa: ${formatDurasi(Math.max(0, Math.floor((new Date(s.batas_waktu).getTime() - Date.now()) / 1000)))}`
          : `Durasi: ${formatDurasi(s.durasi_pengerjaan_detik)}`;
        return `
          <tr>
            <td data-label="Peserta">
              <strong>${esc(u?.nama_lengkap || 'Peserta')}</strong>
              <div style="font-size:12px;color:var(--text-muted);">${esc(u?.email || '-')}</div>
            </td>
            <td data-label="Paket Tryout">${esc(pk?.nama_paket || '-')} <small>(#${esc(s.percobaan_ke)})</small></td>
            <td data-label="Status Sesi"><span class="dnc-badge ${kelasBadgeSesi(s.status_sesi)}">${esc(s.status_sesi)}</span></td>
            <td data-label="Progres"><small>${totalSoal} soal • ${esc(sisa)}</small></td>
            <td data-label="Pelanggaran Tab">
              <span class="dnc-badge ${(s.jumlah_pelanggaran_tab || 0) > 0 ? 'dnc-badge-bahaya' : 'dnc-badge-netral'}">${esc(s.jumlah_pelanggaran_tab || 0)}x</span>
            </td>
            <td data-label="Waktu Mulai"><small>${esc(formatTanggalWaktu(s.waktu_mulai))}</small></td>
            <td data-label="Kontrol Panitia">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${s.status_sesi === 'Berlangsung'
                  ? `<button type="button" class="dnc-btn dnc-btn-peringatan dnc-btn-kecil" data-m5-paksa="${esc(s.id)}">Selesaikan</button>`
                  : ''}
                ${s.status_sesi !== 'Direset'
                  ? `<button type="button" class="dnc-btn dnc-btn-bahaya dnc-btn-kecil" data-m5-reset="${esc(s.id)}">Reset</button>`
                  : '<small style="color:var(--text-muted);">Direset</small>'}
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbMon.querySelectorAll('[data-m5-paksa]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const ya = await konfirmasiAksi('Selesaikan Paksa Sesi?', 'Sistem akan menghentikan sesi peserta dan langsung menghitung nilai dari jawaban yang sudah masuk.');
          if (!ya) return;
          await denganLoading(btn, 'Memproses...', async () => {
            await DB.selesaikanDanNilaiSesi(btn.dataset.m5Paksa, 'Selesai');
            tampilkanToast('Sesi berhasil diselesaikan dan dinilai.', 'sukses');
            stateMemori.sudahDimuat.m1 = false;
            stateMemori.sudahDimuat.m6 = false;
            await muatMenuM5(true);
          });
        });
      });

      tbMon.querySelectorAll('[data-m5-reset]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const ya = await konfirmasiAksi('Reset Sesi Peserta?', 'Sesi ini ditandai Direset sehingga peserta dapat mengulang pengerjaan sesuai kuota percobaan.');
          if (!ya) return;
          await denganLoading(btn, 'Mereset...', async () => {
            await DB.resetSesi(btn.dataset.m5Reset);
            tampilkanToast('Sesi peserta berhasil direset.', 'sukses');
            stateMemori.sudahDimuat.m1 = false;
            await muatMenuM5(true);
          });
        });
      });
    }
  }

  const tbRekap = document.getElementById('m5-tbody-rekap');
  if (tbRekap) {
    const selesai = data.filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
    if (!selesai.length) {
      tbRekap.innerHTML = `<tr><td colspan="8" class="dnc-tabel-kosong">Belum ada nilai selesai untuk direkap.</td></tr>`;
    } else {
      tbRekap.innerHTML = selesai.map(s => {
        const u = stateMemori.pengguna.find(x => x.id === s.peserta_id);
        const pk = stateMemori.paketTryout.find(x => x.id === s.paket_id);
        return `
          <tr>
            <td data-label="Peserta"><strong>${esc(u?.nama_lengkap || 'Peserta')}</strong></td>
            <td data-label="Formasi & Instansi">
              <div>${esc(u?.jenis_formasi || 'Umum')}</div>
              <small style="color:var(--text-muted);">${esc(u?.instansi_tujuan || '-')}</small>
            </td>
            <td data-label="Paket">${esc(pk?.nama_paket || '-')}</td>
            <td data-label="TWK">${esc(s.skor_twk)}</td>
            <td data-label="TIU">${esc(s.skor_tiu)}</td>
            <td data-label="TKP">${esc(s.skor_tkp)}</td>
            <td data-label="Total"><strong>${esc(s.total_skor)}</strong></td>
            <td data-label="Status PG"><span class="dnc-badge ${kelasBadgePG(s.status_passing_grade)}">${esc(s.status_passing_grade)}</span></td>
          </tr>
        `;
      }).join('');
    }
  }
}

function eksporRekapCsvM5() {
  const selesai = dapatkanSesiM5Terfilter().filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
  if (!selesai.length) {
    tampilkanToast('Tidak ada data nilai selesai untuk diekspor.', 'peringatan');
    return;
  }
  const qCsv = v => `"${String(v === null || v === undefined ? '' : v).replace(/"/g, '""')}"`;
  const header = ['Nama Peserta', 'Email', 'Formasi', 'Instansi Tujuan', 'Paket Tryout', 'Waktu Selesai', 'TWK', 'TIU', 'TKP', 'Total Skor', 'Status PG', 'Nomor Sertifikat'];
  const rows = selesai.map(s => {
    const u = stateMemori.pengguna.find(x => x.id === s.peserta_id);
    const pk = stateMemori.paketTryout.find(x => x.id === s.paket_id);
    return [
      u?.nama_lengkap || 'Peserta',
      u?.email || '-',
      u?.jenis_formasi || 'Umum',
      u?.instansi_tujuan || '-',
      pk?.nama_paket || '-',
      formatTanggalWaktu(s.waktu_selesai),
      s.skor_twk,
      s.skor_tiu,
      s.skor_tkp,
      s.total_skor,
      s.status_passing_grade,
      s.nomor_sertifikat || '-'
    ].map(qCsv).join(',');
  });
  unduhFileTeks(`rekap_nilai_skd_${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + [header.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
  tampilkanToast('File CSV rekap nilai berhasil diunduh.', 'sukses');
}

function unduhFileTeks(namaFile, isi, mime) {
  const blob = new Blob([isi], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// ===== AKHIR BLOK: DNC_M5_MONITORING_REKAP =====

// ===== BLOK: DNC_M6_PEMBAHASAN_PERINGKAT =====
let dataPeringkatM6 = [];

function renderPanelKunciM6(wadahId, kontenId, judul, deskripsi, alasanUpgrade) {
  const user = stateMemori.userAktif;
  const kunciEl = document.getElementById(wadahId);
  const kontenEl = document.getElementById(kontenId);

  if (!user) {
    if (kontenEl) kontenEl.classList.add('dnc-disembunyikan');
    if (kunciEl) {
      kunciEl.classList.remove('dnc-disembunyikan');
      kunciEl.innerHTML = `
        <div class="dnc-kunci-panel">
          <div class="dnc-kunci-ikon">
            <svg class="dnc-ikon"><use href="#icon-lock"></use></svg>
          </div>
          <span class="dnc-guest-pill">Perlu Masuk Akun</span>
          <div class="dnc-kunci-judul">${esc(judul)}</div>
          <p class="dnc-kunci-teks">Masuk atau daftar akun gratis terlebih dahulu untuk mengakses riwayat, papan peringkat, pembahasan soal, dan sertifikat.</p>
          <div class="dnc-kunci-aksi">
            <button type="button" class="dnc-btn dnc-btn-primer" data-m6-guest-masuk="1">Masuk ke Akun</button>
            <button type="button" class="dnc-btn dnc-btn-sekunder" data-m6-guest-daftar="1">Daftar Gratis</button>
          </div>
        </div>
      `;
      kunciEl.querySelector('[data-m6-guest-masuk]')?.addEventListener('click', () => bukaAuthOverlay('masuk'));
      kunciEl.querySelector('[data-m6-guest-daftar]')?.addEventListener('click', () => bukaAuthOverlay('daftar'));
    }
    return false;
  }

  const isPengelola = user.role === 'admin' || user.role === 'panitia';
  const aksesTerbuka = isPengelola || isPesertaPremium(user);

  if (aksesTerbuka) {
    if (kunciEl) {
      kunciEl.classList.add('dnc-disembunyikan');
      kunciEl.innerHTML = '';
    }
    if (kontenEl) kontenEl.classList.remove('dnc-disembunyikan');
    return true;
  }

  if (kontenEl) kontenEl.classList.add('dnc-disembunyikan');
  if (kunciEl) {
    const sedangMenunggu = user?.status_pembayaran === 'Menunggu Konfirmasi';
    kunciEl.classList.remove('dnc-disembunyikan');
    kunciEl.innerHTML = `
      <div class="dnc-kunci-panel">
        <div class="dnc-kunci-ikon">
          <svg class="dnc-ikon"><use href="#icon-lock"></use></svg>
        </div>
        <span class="dnc-tier-badge dnc-tier-premium">Fitur Khusus Premium</span>
        <div class="dnc-kunci-judul">${esc(judul)}</div>
        <p class="dnc-kunci-teks">${esc(deskripsi)}</p>
        <div class="dnc-kunci-aksi">
          <button type="button" class="dnc-btn dnc-btn-upgrade" data-m6-buka-upgrade="1">
            ${sedangMenunggu ? 'Lihat Status Upgrade Premium' : 'Upgrade ke Premium Sekarang'}
          </button>
        </div>
      </div>
    `;
    kunciEl.querySelector('[data-m6-buka-upgrade]')?.addEventListener('click', () => {
      bukaModalUpgradePremium(alasanUpgrade);
    });
  }
  return false;
}

async function muatMenuM6(paksa = false) {
  const user = stateMemori.userAktif;
  if (!user) {
    stateMemori.sudahDimuat.m6 = true;
    renderRiwayatM6();
    renderPeringkatM6();
    isiDropdownSertifikatM6();
    return;
  }
  const isPengelola = user.role === 'admin' || user.role === 'panitia';
  const aksesPremiumM6 = isPengelola || isPesertaPremium(user);

  if (!stateMemori.sudahDimuat.m6 || paksa) {
    const [sesi, paket, peringkat, pengguna] = await Promise.all([
      DB.daftarSesi(isPengelola ? null : user.id),
      DB.daftarPaket(),
      aksesPremiumM6 ? DB.ambilPapanPeringkat() : Promise.resolve([]),
      isPengelola ? DB.daftarPengguna() : Promise.resolve([user])
    ]);
    stateMemori.sesiUjian = sesi;
    stateMemori.paketTryout = paket;
    if (isPengelola) stateMemori.pengguna = pengguna;
    dataPeringkatM6 = peringkat;
    isiDropdownPaketFilter('m6-rank-paket', 'Akumulasi Skor Terbaik');
    stateMemori.sudahDimuat.m6 = true;
  }
  renderRiwayatM6();
  renderPeringkatM6();
  isiDropdownSertifikatM6();
}

function renderRiwayatM6() {
  const user = stateMemori.userAktif;
  if (!user) {
    const wadahBahas = document.getElementById('m6-detail-pembahasan');
    if (wadahBahas) {
      wadahBahas.classList.add('dnc-disembunyikan');
      wadahBahas.innerHTML = '';
    }
    const tbodyGuest = document.getElementById('m6-tbody-riwayat');
    if (tbodyGuest) {
      tbodyGuest.innerHTML = `
        <tr>
          <td colspan="7" class="dnc-tabel-kosong">
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 6px;">
              <span class="dnc-guest-pill">Mode Publik</span>
              <strong>Masuk atau daftar akun gratis untuk melihat riwayat tryout &amp; pembahasan soal Anda.</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                <button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-m6-riwayat-masuk="1">Masuk ke Akun</button>
                <button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-m6-riwayat-daftar="1">Daftar Gratis</button>
              </div>
            </div>
          </td>
        </tr>
      `;
      tbodyGuest.querySelector('[data-m6-riwayat-masuk]')?.addEventListener('click', () => bukaAuthOverlay('masuk'));
      tbodyGuest.querySelector('[data-m6-riwayat-daftar]')?.addEventListener('click', () => bukaAuthOverlay('daftar'));
    }
    return;
  }
  const isPengelola = user.role === 'admin' || user.role === 'panitia';
  const aksesPremium = isPengelola || isPesertaPremium(user);
  const sesiSelesai = stateMemori.sesiUjian.filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
  const tbody = document.getElementById('m6-tbody-riwayat');
  if (!tbody) return;

  if (!aksesPremium) {
    const wadahBahas = document.getElementById('m6-detail-pembahasan');
    if (wadahBahas) {
      wadahBahas.classList.add('dnc-disembunyikan');
      wadahBahas.innerHTML = '';
    }
  }

  if (!sesiSelesai.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="dnc-tabel-kosong">Belum ada riwayat tryout yang selesai.</td></tr>`;
    return;
  }

  tbody.innerHTML = sesiSelesai.map(s => {
    const pk = stateMemori.paketTryout.find(p => p.id === s.paket_id);
    const u = isPengelola ? stateMemori.pengguna.find(x => x.id === s.peserta_id) : user;
    const aksesPk = dapatkanAksesPaket(pk);
    const bolehBahasPaket = isPengelola || Boolean(pk?.tampilkan_pembahasan);
    let aksiHtml = `<span class="dnc-badge dnc-badge-netral">Ditutup</span>`;
    if (bolehBahasPaket && aksesPremium) {
      aksiHtml = `<button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-m6-bahas="${esc(s.id)}">Pembahasan</button>`;
    } else if (bolehBahasPaket && !aksesPremium) {
      aksiHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-kecil" data-m6-upgrade-bahas="1"><svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-lock"></use></svg> Pembahasan VIP</button>`;
    }
    return `
      <tr>
        <td data-label="Paket Tryout">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong>${esc(pk?.nama_paket || '-')}</strong>
            <span class="dnc-tier-badge ${kelasBadgeTier(aksesPk)}">${esc(aksesPk)}</span>
          </div>
        </td>
        <td data-label="Peserta">${esc(u?.nama_lengkap || 'Peserta')}</td>
        <td data-label="Tanggal"><small>${esc(formatTanggalWaktu(s.waktu_selesai || s.waktu_mulai))}</small></td>
        <td data-label="TWK / TIU / TKP">${esc(s.skor_twk)} / ${esc(s.skor_tiu)} / ${esc(s.skor_tkp)}</td>
        <td data-label="Total Skor"><strong>${esc(s.total_skor)}</strong></td>
        <td data-label="Status PG"><span class="dnc-badge ${kelasBadgePG(s.status_passing_grade)}">${esc(s.status_passing_grade)}</span></td>
        <td data-label="Aksi">${aksiHtml}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-m6-bahas]').forEach(btn => {
    btn.addEventListener('click', () => tampilkanPembahasanSesi(btn.dataset.m6Bahas, btn));
  });
  tbody.querySelectorAll('[data-m6-upgrade-bahas]').forEach(btn => {
    btn.addEventListener('click', () => {
      bukaModalUpgradePremium('Pembahasan soal & kunci jawaban lengkap khusus untuk Peserta Premium. Upgrade sekarang untuk membuka seluruh pembahasan riwayat tryout Anda.');
    });
  });
}

async function tampilkanPembahasanSesi(sesiId, btn) {
  const user = stateMemori.userAktif;
  if (!user) {
    bukaAuthOverlay('masuk');
    tampilkanToast('Silakan masuk terlebih dahulu untuk membuka pembahasan soal.', 'info');
    return;
  }
  const isPengelola = user && (user.role === 'admin' || user.role === 'panitia');
  if (!isPengelola && !isPesertaPremium(user)) {
    bukaModalUpgradePremium('Pembahasan soal & kunci jawaban lengkap khusus untuk Peserta Premium.');
    return;
  }
  await denganLoading(btn, 'Memuat...', async () => {
    const items = await DB.ambilPembahasanSesi(sesiId);
    const sesi = stateMemori.sesiUjian.find(s => s.id === sesiId);
    const pk = stateMemori.paketTryout.find(p => p.id === sesi?.paket_id);
    const wadah = document.getElementById('m6-detail-pembahasan');
    wadah.classList.remove('dnc-disembunyikan');

    if (!items.length) {
      wadah.innerHTML = `<div class="dnc-kartu"><p class="dnc-tabel-kosong">Data pembahasan tidak tersedia untuk sesi ini.</p></div>`;
      return;
    }

    const renderList = (filterSub = '') => {
      const list = filterSub ? items.filter(it => it.subtes === filterSub) : items;
      return list.map(it => {
        const isTkp = it.subtes === 'TKP';
        const benar = isTkp ? Number(it.skor_diperoleh) >= 4 : (it.jawaban_dipilih && it.jawaban_dipilih === it.kunci_jawaban);
        const badgeNilai = benar ? 'dnc-badge-sukses' : (it.jawaban_dipilih ? 'dnc-badge-bahaya' : 'dnc-badge-netral');
        const opsiMap = { A: it.opsi_a, B: it.opsi_b, C: it.opsi_c, D: it.opsi_d, E: it.opsi_e };
        const mediaItem = hitungMediaSoal(it);
        const adaGambarOpsi = Object.values(mediaItem.opsi).some(Boolean);
        const mediaSoalBahas = renderMediaSoalHtml(mediaItem.utama, `Gambar Pembahasan No. ${it.nomor_urut}`);
        const bobotMap = { A: it.bobot_a, B: it.bobot_b, C: it.bobot_c, D: it.bobot_d, E: it.bobot_e };
        const infoKunci = isTkp
          ? `Bobot Opsi — A:${it.bobot_a}, B:${it.bobot_b}, C:${it.bobot_c}, D:${it.bobot_d}, E:${it.bobot_e}`
          : `Kunci Jawaban: ${it.kunci_jawaban}${opsiMap[it.kunci_jawaban] ? ` (${opsiMap[it.kunci_jawaban]})` : ''}`;

        const opsiBahasHtml = adaGambarOpsi ? `
          <div class="dnc-bahas-opsi-list">
            ${['A', 'B', 'C', 'D', 'E'].map(h => {
              const isKunci = isTkp ? Number(bobotMap[h]) === 5 : it.kunci_jawaban === h;
              const isDipilih = it.jawaban_dipilih === h;
              const clsItem = isKunci ? 'is-kunci' : (isDipilih && !benar ? 'is-pilihan-salah' : '');
              const labelTag = isKunci
                ? `<span class="dnc-badge dnc-badge-sukses">${isTkp ? 'Bobot 5' : 'Kunci'}</span>`
                : (isDipilih ? `<span class="dnc-badge dnc-badge-bahaya">Pilihan Anda</span>` : (isTkp ? `<span class="dnc-badge dnc-badge-netral">Bobot ${esc(bobotMap[h] || 0)}</span>` : ''));
              return `
                <div class="dnc-bahas-opsi-item ${clsItem}">
                  <span class="dnc-cat-opsi-huruf">${h}</span>
                  <div class="dnc-opsi-isi-bungkus">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      ${opsiMap[h] ? `<span class="dnc-opsi-teks">${esc(opsiMap[h])}</span>` : ''}
                      ${labelTag}
                    </div>
                    ${renderMediaOpsiHtml(mediaItem.opsi[h], h)}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : '';

        return `
          <div class="dnc-kartu" style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <div>
                <span class="dnc-badge dnc-badge-primer">No. ${esc(it.nomor_urut)}</span>
                <span class="dnc-badge dnc-badge-netral">${esc(it.subtes)}</span>
                <small style="color:var(--text-muted);margin-left:4px;">${esc(it.topik_materi || '')}</small>
              </div>
              <span class="dnc-badge ${badgeNilai}">Skor: +${esc(it.skor_diperoleh || 0)}</span>
            </div>
            ${mediaSoalBahas}
            <p style="font-size:14px;font-weight:500;margin-bottom:10px;line-height:1.55;">${esc(it.pertanyaan)}</p>
            ${opsiBahasHtml}
            <div style="font-size:13px;display:grid;gap:4px;margin-bottom:10px;">
              <div>Jawaban Anda: <strong>${it.jawaban_dipilih ? `${esc(it.jawaban_dipilih)}${opsiMap[it.jawaban_dipilih] ? `. ${esc(opsiMap[it.jawaban_dipilih])}` : ''}` : 'Tidak dijawab'}</strong></div>
              <div style="color:#047857;">${esc(infoKunci)}</div>
            </div>
            <div style="background:var(--bg-soft, #F8FAFC);border-left:3px solid var(--primary);padding:10px 12px;border-radius:6px;font-size:13px;line-height:1.5;">
              <strong>Pembahasan:</strong> ${esc(it.pembahasan || 'Belum ada catatan pembahasan.')}
            </div>
          </div>
        `;
      }).join('');
    };

    wadah.innerHTML = `
      <div class="dnc-kartu" style="margin-bottom:14px;">
        <div class="dnc-kartu-kepala" style="margin-bottom:0;">
          <div>
            <h3 class="dnc-kartu-judul">Pembahasan: ${esc(pk?.nama_paket || 'Tryout')}</h3>
            <p class="dnc-kartu-sub">TWK ${esc(sesi?.skor_twk)} • TIU ${esc(sesi?.skor_tiu)} • TKP ${esc(sesi?.skor_tkp)} • Total ${esc(sesi?.total_skor)} (${esc(sesi?.status_passing_grade)})</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="m6-bahas-filter-sub" class="dnc-select" style="width:auto;">
              <option value="">Semua Subtes</option>
              <option value="TWK">TWK</option>
              <option value="TIU">TIU</option>
              <option value="TKP">TKP</option>
            </select>
            <button type="button" id="btn-m6-tutup-bahas" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Tutup</button>
          </div>
        </div>
      </div>
      <div id="m6-bahas-list">${renderList('')}</div>
    `;

    document.getElementById('m6-bahas-filter-sub').addEventListener('change', e => {
      document.getElementById('m6-bahas-list').innerHTML = renderList(e.target.value);
    });
    document.getElementById('btn-m6-tutup-bahas').addEventListener('click', () => {
      wadah.classList.add('dnc-disembunyikan');
      wadah.innerHTML = '';
    });
    wadah.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderPeringkatM6() {
  const boleh = renderPanelKunciM6(
    'm6-peringkat-kunci',
    'm6-peringkat-konten',
    'Papan Peringkat Nasional Terkunci',
    'Bandingkan skor SKD Anda dengan peserta lain berdasarkan paket tryout, jenis formasi, dan instansi tujuan. Fitur ini terbuka otomatis untuk akun Peserta Premium.',
    'Upgrade ke Paket Premium untuk melihat Papan Peringkat Nasional & perbandingan skor antar peserta.'
  );
  if (!boleh) return;

  const fPaket = document.getElementById('m6-rank-paket')?.value || '';
  const fFormasi = document.getElementById('m6-rank-formasi')?.value || '';
  const qInst = teks(document.getElementById('m6-rank-instansi')?.value.trim());

  let sumber = dataPeringkatM6.filter(r => {
    if (fPaket && r.paket_id !== fPaket) return false;
    if (fFormasi && r.jenis_formasi !== fFormasi) return false;
    if (qInst && !teks(`${r.instansi_tujuan} ${r.nama_lengkap}`).includes(qInst)) return false;
    return true;
  });

  // Ambil capaian terbaik per peserta agar 1 peserta = 1 baris peringkat
  const terurutSemua = urutkanPeringkatSKD(sumber);
  const unikMap = new Map();
  for (const r of terurutSemua) {
    if (!unikMap.has(r.peserta_id)) unikMap.set(r.peserta_id, r);
  }
  const finalRank = Array.from(unikMap.values());

  const tbody = document.getElementById('m6-tbody-peringkat');
  if (!tbody) return;
  if (!finalRank.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="dnc-tabel-kosong">Belum ada data papan peringkat untuk filter ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = finalRank.map((r, i) => {
    const isSaya = stateMemori.userAktif && r.peserta_id === stateMemori.userAktif.id;
    const medali = i === 0 ? '🥇 #1' : (i === 1 ? '🥈 #2' : (i === 2 ? '🥉 #3' : `#${i + 1}`));
    return `
      <tr style="${isSaya ? 'background:#EEF2FF;' : ''}">
        <td data-label="Peringkat"><strong>${medali}</strong></td>
        <td data-label="Peserta"><strong>${esc(r.nama_lengkap)}</strong> ${isSaya ? '<span class="dnc-badge dnc-badge-primer">Anda</span>' : ''}</td>
        <td data-label="Formasi & Instansi">
          <div>${esc(r.jenis_formasi)}</div>
          <small style="color:var(--text-muted);">${esc(r.instansi_tujuan || '-')}</small>
        </td>
        <td data-label="TWK">${esc(r.skor_twk)}</td>
        <td data-label="TIU">${esc(r.skor_tiu)}</td>
        <td data-label="TKP">${esc(r.skor_tkp)}</td>
        <td data-label="Total"><strong>${esc(r.total_skor)}</strong></td>
        <td data-label="Durasi"><small>${esc(formatDurasi(r.durasi_pengerjaan_detik))}</small></td>
        <td data-label="Status PG"><span class="dnc-badge ${kelasBadgePG(r.status_passing_grade)}">${esc(r.status_passing_grade)}</span></td>
      </tr>
    `;
  }).join('');
}

function isiDropdownSertifikatM6() {
  const boleh = renderPanelKunciM6(
    'm6-sertifikat-kunci',
    'm6-sertifikat-konten',
    'Sertifikat & Transkrip Nilai SKD Terkunci',
    'Unduh dan cetak sertifikat serta transkrip nilai resmi TWK, TIU, TKP lengkap dengan nomor sertifikat dan status Passing Grade setelah Anda upgrade ke Paket Premium.',
    'Upgrade ke Paket Premium untuk membuka dan mencetak Sertifikat & Transkrip Nilai SKD.'
  );
  if (!boleh) {
    const prev = document.getElementById('m6-pratinjau-sertifikat');
    if (prev) prev.innerHTML = '';
    return;
  }

  const sel = document.getElementById('m6-sertifikat-sesi');
  if (!sel) return;
  const sesiLayak = stateMemori.sesiUjian.filter(s => {
    if (s.status_sesi !== 'Selesai' && s.status_sesi !== 'Waktu Habis') return false;
    const pk = stateMemori.paketTryout.find(p => p.id === s.paket_id);
    return Boolean(pk?.terbitkan_sertifikat || s.nomor_sertifikat);
  });

  sel.innerHTML = `<option value="">Pilih riwayat sesi selesai...</option>` + sesiLayak.map(s => {
    const pk = stateMemori.paketTryout.find(p => p.id === s.paket_id);
    const u = stateMemori.pengguna.find(x => x.id === s.peserta_id) || stateMemori.userAktif;
    return `<option value="${esc(s.id)}">${esc(u?.nama_lengkap || 'Peserta')} — ${esc(pk?.nama_paket || 'Paket')} (Skor ${s.total_skor})</option>`;
  }).join('');

  if (sesiLayak.length) {
    sel.value = sesiLayak[0].id;
    renderPratinjauSertifikat(sesiLayak[0].id);
  } else {
    document.getElementById('m6-pratinjau-sertifikat').innerHTML = `<div class="dnc-kartu"><p class="dnc-tabel-kosong">Belum ada sertifikat yang diterbitkan.</p></div>`;
  }
}

function renderPratinjauSertifikat(sesiId) {
  const user = stateMemori.userAktif;
  const isPengelola = user && (user.role === 'admin' || user.role === 'panitia');
  if (!isPengelola && !isPesertaPremium(user)) return;

  const wadah = document.getElementById('m6-pratinjau-sertifikat');
  if (!wadah) return;
  const sesi = stateMemori.sesiUjian.find(s => s.id === sesiId);
  if (!sesi) {
    wadah.innerHTML = `<div class="dnc-kartu"><p class="dnc-tabel-kosong">Pilih salah satu sesi selesai di atas untuk melihat pratinjau transkrip.</p></div>`;
    return;
  }
  const pk = stateMemori.paketTryout.find(p => p.id === sesi.paket_id);
  const u = stateMemori.pengguna.find(x => x.id === sesi.peserta_id) || stateMemori.userAktif;
  const lembaga = stateMemori.pengaturan.nama_lembaga || 'Sistem Tryout CAT CPNS';

  wadah.innerHTML = `
    <div id="dnc-area-cetak-sertifikat" class="dnc-sertifikat-lembar" style="background:#FFFFFF;border:2px solid #4F46E5;border-radius:16px;padding:32px;max-width:780px;margin:0 auto;box-shadow:0 8px 28px rgba(15,23,42,0.08);">
      <div style="text-align:center;border-bottom:2px solid #E2E8F0;padding-bottom:18px;margin-bottom:20px;">
        <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#4F46E5;font-weight:700;">${esc(lembaga)}</div>
        <h2 style="font-size:24px;margin:6px 0 4px;color:#0F172A;">SERTIFIKAT &amp; TRANSKRIP NILAI SKD</h2>
        <div style="font-size:13px;color:#64748B;">Nomor: <strong>${esc(sesi.nomor_sertifikat || `CAT-${new Date().getFullYear()}-${sesi.id.slice(0, 6).toUpperCase()}`)}</strong></div>
      </div>

      <div style="text-align:center;margin-bottom:22px;">
        <div style="font-size:13px;color:#64748B;">Diberikan kepada:</div>
        <div style="font-size:24px;font-weight:800;color:#0F172A;margin:6px 0;">${esc(u?.nama_lengkap || 'Peserta')}</div>
        <div style="font-size:13.5px;color:#475569;">Formasi: <strong>${esc(u?.jenis_formasi || 'Umum')}</strong> • Instansi Tujuan: <strong>${esc(u?.instansi_tujuan || '-')}</strong></div>
        <div style="font-size:13.5px;color:#475569;margin-top:4px;">Telah menyelesaikan simulasi <strong>${esc(pk?.nama_paket || 'Tryout CAT CPNS')}</strong> pada ${esc(formatTanggal(sesi.waktu_selesai || sesi.waktu_mulai))}.</div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px;">
        <div style="border:1px solid #E2E8F0;border-radius:10px;padding:12px;text-align:center;">
          <div style="font-size:12px;color:#64748B;">TWK</div>
          <div style="font-size:22px;font-weight:800;color:#0F172A;">${esc(sesi.skor_twk)}</div>
        </div>
        <div style="border:1px solid #E2E8F0;border-radius:10px;padding:12px;text-align:center;">
          <div style="font-size:12px;color:#64748B;">TIU</div>
          <div style="font-size:22px;font-weight:800;color:#0F172A;">${esc(sesi.skor_tiu)}</div>
        </div>
        <div style="border:1px solid #E2E8F0;border-radius:10px;padding:12px;text-align:center;">
          <div style="font-size:12px;color:#64748B;">TKP</div>
          <div style="font-size:22px;font-weight:800;color:#0F172A;">${esc(sesi.skor_tkp)}</div>
        </div>
        <div style="border:1px solid #4F46E5;background:#EEF2FF;border-radius:10px;padding:12px;text-align:center;">
          <div style="font-size:12px;color:#4F46E5;font-weight:600;">TOTAL SKOR</div>
          <div style="font-size:22px;font-weight:800;color:#4F46E5;">${esc(sesi.total_skor)}</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-top:1px dashed #CBD5E1;padding-top:16px;">
        <div>
          <div style="font-size:12px;color:#64748B;">Status Ambang Batas (Passing Grade):</div>
          <span class="dnc-badge ${kelasBadgePG(sesi.status_passing_grade)}" style="margin-top:4px;">${esc(sesi.status_passing_grade)}</span>
        </div>
        <div style="text-align:right;font-size:12.5px;color:#475569;">
          <div>Durasi Pengerjaan: <strong>${esc(formatDurasi(sesi.durasi_pengerjaan_detik))}</strong></div>
          <div style="margin-top:2px;">Diterbitkan otomatis oleh ${esc(lembaga)}</div>
        </div>
      </div>
    </div>
  `;
}
// ===== AKHIR BLOK: DNC_M6_PEMBAHASAN_PERINGKAT =====

// ===== BLOK: DNC_M7_PENGGUNA_SISTEM =====
async function muatMenuM7(paksa = false) {
  if (!stateMemori.sudahDimuat.m7 || paksa) {
    const [pengguna] = await Promise.all([
      DB.daftarPengguna(),
      muatPengaturanSistem(),
      muatCuacaBMKG(),
      muatRiwayatBMKG()
    ]);
    stateMemori.pengguna = pengguna;
    stateMemori.sudahDimuat.m7 = true;
  }
  renderKartuQrisM7(true);
  renderTabelPenggunaM7();
  isiFormPengaturanM7();
  renderTabelRiwayatBMKG();
  isiFormPengaturanReferalM7();
  const panelRef = document.getElementById('m7-panel-referal');
  if (panelRef && !panelRef.classList.contains('dnc-disembunyikan')) {
    await muatPanelReferalM7(paksa);
  }
}

function perbaruiPratinjauPromoQrisM7() {
  const box = document.getElementById('m7-qris-promo-preview');
  if (!box) return;
  const nominal = Math.max(0, Math.round(Number(document.getElementById('m7-qris-nominal')?.value) || 0));
  const hargaAsli = Math.max(0, Math.round(Number(document.getElementById('m7-qris-harga-asli')?.value) || 0));
  const labelPromo = String(document.getElementById('m7-qris-label-promo')?.value || '').trim();
  const htmlHarga = renderHtmlHargaUpgrade({
    sumber: { qris_nominal: nominal, qris_harga_asli: hargaAsli, qris_label_promo: labelPromo },
    akhiran: '(Sekali Bayar)',
    teksKosong: 'Upgrade via QRIS (Nominal belum diatur)'
  });
  box.innerHTML = `<div style="font-size:11.5px;color:var(--text-muted);font-weight:600;margin-bottom:4px;">Pratinjau Tampilan Harga Upgrade:</div>${htmlHarga}`;
}

function renderKartuQrisM7(sinkronInput = true) {
  const prevEl = document.getElementById('m7-qris-preview');
  const nomEl = document.getElementById('m7-qris-nominal');
  const asliEl = document.getElementById('m7-qris-harga-asli');
  const labelEl = document.getElementById('m7-qris-label-promo');
  const waEl = document.getElementById('m7-qris-wa-admin');
  const instEl = document.getElementById('m7-qris-instruksi');
  const btnHapus = document.getElementById('btn-m7-hapus-qris');
  const s = stateMemori.pengaturan;
  const srcAktif = stateMemori.qrisDraftDataUrl !== undefined
    ? stateMemori.qrisDraftDataUrl
    : (s.qris_gambar_data || '').trim();

  if (prevEl) {
    if (srcAktif) {
      prevEl.innerHTML = `<img src="${esc(srcAktif)}" alt="Pratinjau Barcode QRIS">`;
    } else {
      prevEl.innerHTML = `<div class="dnc-qris-preview-kosong">Belum ada gambar barcode QRIS terunggah.</div>`;
    }
  }
  if (sinkronInput) {
    if (nomEl) nomEl.value = s.qris_nominal || '0';
    if (asliEl) asliEl.value = s.qris_harga_asli || '0';
    if (labelEl) labelEl.value = s.qris_label_promo || '';
    if (waEl) waEl.value = s.qris_wa_admin || '';
    if (instEl) instEl.value = s.qris_instruksi || '';
  }
  if (btnHapus) btnHapus.disabled = !((s.qris_gambar_data || '').trim()) && !stateMemori.qrisDraftDataUrl;
  perbaruiPratinjauPromoQrisM7();
}

function renderTabelPenggunaM7() {
  const q = teks(document.getElementById('m7-cari')?.value.trim());
  const fRole = document.getElementById('m7-filter-role')?.value || '';
  const fTier = document.getElementById('m7-filter-tier')?.value || '';

  const filtered = stateMemori.pengguna.filter(u => {
    if (fRole && u.role !== fRole) return false;
    const tierU = dapatkanTierPengguna(u);
    const stBayarU = u.status_pembayaran || (tierU === 'Premium' ? 'Lunas' : 'Gratis');
    if (fTier === 'Menunggu Konfirmasi') {
      if (u.role !== 'peserta' || tierU === 'Premium' || (stBayarU !== 'Menunggu Konfirmasi' && stBayarU !== 'Menunggu Pembayaran')) return false;
    } else if (fTier === 'Gratis') {
      if (u.role !== 'peserta' || tierU !== 'Gratis') return false;
    } else if (fTier === 'Premium') {
      if (u.role !== 'peserta' || tierU !== 'Premium') return false;
    }
    if (q && !teks(`${u.nama_lengkap} ${u.email} ${u.instansi_tujuan} ${u.asal_provinsi || ''} ${u.kode_ref_daftar || ''} ${stBayarU} ${tierU}`).includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById('m7-tbody-pengguna');
  if (!tbody) return;
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="dnc-tabel-kosong">Tidak ada pengguna ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(u => {
    const badgeRole = u.role === 'admin' ? 'dnc-badge-primer' : (u.role === 'panitia' ? 'dnc-badge-peringatan' : 'dnc-badge-netral');
    const isPeserta = u.role === 'peserta';
    const tier = dapatkanTierPengguna(u);
    const stBayar = u.status_pembayaran || (tier === 'Premium' ? 'Lunas' : 'Gratis');
    const perluKonfirmasi = isPeserta && tier !== 'Premium' && (stBayar === 'Menunggu Pembayaran' || stBayar === 'Menunggu Konfirmasi');
    const bolehHapus = u.role !== 'admin' && (!stateMemori.userAktif || u.id !== stateMemori.userAktif.id);
    const labelAktif = u.status_aktif ? 'Aktif' : 'Nonaktif';

    let tombolTierHtml = '';
    if (isPeserta) {
      if (perluKonfirmasi) {
        tombolTierHtml = `<button type="button" class="dnc-btn dnc-btn-aksen dnc-btn-kecil" data-m7-lunas="${esc(u.id)}">Setujui Premium</button>`;
      } else if (tier === 'Gratis') {
        tombolTierHtml = `<button type="button" class="dnc-btn dnc-btn-upgrade dnc-btn-kecil" data-m7-tier="${esc(u.id)}" data-tier-target="Premium">Jadikan Premium</button>`;
      } else {
        tombolTierHtml = `<button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-m7-tier="${esc(u.id)}" data-tier-target="Gratis">Turunkan ke Gratis</button>`;
      }
    }

    return `
      <tr>
        <td data-label="Nama Lengkap"><strong>${esc(u.nama_lengkap)}</strong></td>
        <td data-label="Email">${esc(u.email)}</td>
        <td data-label="Role"><span class="dnc-badge ${badgeRole}">${esc(u.role)}</span></td>
        <td data-label="Formasi & Instansi">
          <div>${esc(u.jenis_formasi || 'Umum')}</div>
          <small style="color:var(--text-muted);">${esc(u.instansi_tujuan || '-')}${u.asal_provinsi ? ` • ${esc(u.asal_provinsi)}` : ''}</small>
        </td>
        <td data-label="Total XP">${esc(u.total_xp || 0)} XP</td>
        <td data-label="Tier & Status">
          <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">
            <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
              ${isPeserta ? `<span class="dnc-tier-badge ${kelasBadgeTier(tier)}">${esc(tier)}</span>` : ''}
              <span class="dnc-badge ${u.status_aktif ? 'dnc-badge-sukses' : 'dnc-badge-bahaya'}">${esc(labelAktif)}</span>
              ${perluKonfirmasi ? `<span class="dnc-badge dnc-badge-peringatan">Pengajuan Upgrade</span>` : ''}
            </div>
            ${u.kode_ref_daftar ? `<small class="dnc-qris-kode">Ref: ${esc(u.kode_ref_daftar)}</small>` : ''}
            ${u.catatan_pembayaran ? `<small style="color:var(--text-muted);">Catatan: ${esc(u.catatan_pembayaran)}</small>` : ''}
          </div>
        </td>
        <td data-label="Aksi">
          <div class="dnc-m7-aksi-grup">
            ${tombolTierHtml}
            <button type="button" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" data-m7-edit="${esc(u.id)}">Edit</button>
            <button type="button" class="dnc-btn ${u.status_aktif ? 'dnc-btn-bahaya' : 'dnc-btn-primer'} dnc-btn-kecil" data-m7-toggle="${esc(u.id)}">${u.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
            ${bolehHapus ? `<button type="button" class="dnc-btn dnc-btn-bahaya-halus dnc-btn-kecil" data-m7-hapus="${esc(u.id)}">Hapus</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-m7-lunas]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const u = stateMemori.pengguna.find(x => x.id === btn.dataset.m7Lunas);
      if (!u) return;
      const ya = await konfirmasiAksi('Setujui Upgrade ke Premium?', `Konfirmasi pembayaran dari ${u.nama_lengkap} (${u.kode_ref_daftar || u.email}) dan aktifkan status Peserta Premium?`, 'Ya, Setujui Premium');
      if (!ya) return;
      await denganLoading(btn, 'Mengaktifkan...', async () => {
        await DB.konfirmasiLunasPengguna(u.id);
        stateMemori.sudahDimuat.m1 = false;
        stateMemori.sudahDimuat.m6 = false;
        tampilkanToast(`Akun ${u.nama_lengkap} berhasil ditingkatkan menjadi Peserta Premium.`, 'sukses');
        await muatMenuM7(true);
      });
    });
  });

  tbody.querySelectorAll('[data-m7-tier]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const u = stateMemori.pengguna.find(x => x.id === btn.dataset.m7Tier);
      const targetTier = btn.dataset.tierTarget === 'Premium' ? 'Premium' : 'Gratis';
      if (!u) return;
      const judul = targetTier === 'Premium' ? 'Aktifkan Tier Premium?' : 'Turunkan ke Tier Gratis?';
      const pesan = targetTier === 'Premium'
        ? `Ubah tier akun ${u.nama_lengkap} (${u.email}) menjadi Peserta Premium? Seluruh paket Premium, Pembahasan, Peringkat, Sertifikat, dan Fasilitas Premium akan langsung terbuka.`
        : `Turunkan tier akun ${u.nama_lengkap} (${u.email}) kembali menjadi Peserta Gratis? Akses paket Premium, Pembahasan, Peringkat, Sertifikat, dan Fasilitas Premium akan terkunci kembali.`;
      const ya = await konfirmasiAksi(judul, pesan, targetTier === 'Premium' ? 'Ya, Jadikan Premium' : 'Ya, Turunkan ke Gratis');
      if (!ya) return;
      await denganLoading(btn, 'Menyimpan...', async () => {
        await DB.ubahTierPengguna(u.id, targetTier);
        stateMemori.sudahDimuat.m1 = false;
        stateMemori.sudahDimuat.m6 = false;
        tampilkanToast(`Tier akun ${u.nama_lengkap} berhasil diubah ke ${targetTier}.`, 'sukses');
        await muatMenuM7(true);
      });
    });
  });

  tbody.querySelectorAll('[data-m7-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const u = stateMemori.pengguna.find(x => x.id === btn.dataset.m7Edit);
      if (u) bukaModalFormPengguna(u);
    });
  });

  tbody.querySelectorAll('[data-m7-toggle]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const u = stateMemori.pengguna.find(x => x.id === btn.dataset.m7Toggle);
      if (!u) return;
      if (stateMemori.userAktif && u.id === stateMemori.userAktif.id) {
        tampilkanToast('Anda tidak dapat menonaktifkan akun Anda sendiri.', 'peringatan');
        return;
      }
      await denganLoading(btn, '...', async () => {
        await DB.simpanPengguna({ status_aktif: !u.status_aktif }, u.id);
        tampilkanToast(`Status akun ${u.nama_lengkap} berhasil diperbarui.`, 'sukses');
        await muatMenuM7(true);
      });
    });
  });

  tbody.querySelectorAll('[data-m7-hapus]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const u = stateMemori.pengguna.find(x => x.id === btn.dataset.m7Hapus);
      if (!u) return;
      const ya = await konfirmasiAksi('Hapus Akun Pengguna?', `Hapus permanen akun ${u.nama_lengkap} (${u.email}) beserta riwayat sesi ujian terkait? Tindakan ini tidak dapat dibatalkan.`, 'Ya, Hapus');
      if (!ya) return;
      await denganLoading(btn, 'Menghapus...', async () => {
        await DB.hapusPengguna(u.id);
        stateMemori.sudahDimuat.m1 = false;
        stateMemori.sudahDimuat.m5 = false;
        stateMemori.sudahDimuat.m6 = false;
        tampilkanToast(`Akun ${u.nama_lengkap} berhasil dihapus.`, 'sukses');
        await muatMenuM7(true);
      });
    });
  });
}

function bukaModalFormPengguna(dataEdit = null) {
  const isEdit = Boolean(dataEdit);
  const roleAwal = dataEdit?.role || 'peserta';
  const tierAwal = isEdit ? dapatkanTierPengguna(dataEdit) : 'Gratis';
  bukaModal({
    judul: isEdit ? `Edit Pengguna (${dataEdit.nama_lengkap})` : 'Tambah Pengguna Baru',
    isiHtml: `
      <form id="form-m7-user" novalidate>
        <div class="dnc-grup-form">
          <label for="fusr-nama" class="dnc-label dnc-label-wajib">Nama Lengkap</label>
          <input type="text" id="fusr-nama" class="dnc-input" value="${esc(dataEdit?.nama_lengkap || '')}" required>
        </div>
        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fusr-email" class="dnc-label dnc-label-wajib">Email</label>
            <input type="email" id="fusr-email" class="dnc-input" value="${esc(dataEdit?.email || '')}" required>
          </div>
          <div class="dnc-grup-form">
            <label for="fusr-hp" class="dnc-label">Nomor HP</label>
            <input type="tel" id="fusr-hp" class="dnc-input" value="${esc(dataEdit?.nomor_hp || '')}">
          </div>
        </div>
        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fusr-role" class="dnc-label dnc-label-wajib">Role Akses</label>
            <select id="fusr-role" class="dnc-select">
              <option value="peserta" ${roleAwal === 'peserta' ? 'selected' : ''}>Peserta</option>
              <option value="panitia" ${roleAwal === 'panitia' ? 'selected' : ''}>Panitia</option>
              <option value="admin" ${roleAwal === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
          </div>
          <div class="dnc-grup-form">
            <label for="fusr-formasi" class="dnc-label">Jenis Formasi</label>
            <select id="fusr-formasi" class="dnc-select">
              ${['Umum', 'Cumlaude', 'Disabilitas', 'Putra-Putri Papua', 'Diaspora'].map(f => `<option value="${f}" ${(dataEdit?.jenis_formasi || 'Umum') === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="fusr-tier-wrap" class="dnc-grup-form ${roleAwal === 'peserta' ? '' : 'dnc-disembunyikan'}">
          <label for="fusr-tier" class="dnc-label">Tier Akses Peserta</label>
          <select id="fusr-tier" class="dnc-select">
            <option value="Gratis" ${tierAwal === 'Gratis' ? 'selected' : ''}>Gratis (Paket Gratis maks. 3x, E-Book &amp; Grup Gratis)</option>
            <option value="Premium" ${tierAwal === 'Premium' ? 'selected' : ''}>Premium (Akses Penuh Semua Paket, Pembahasan, Peringkat, Sertifikat &amp; Fasilitas Premium)</option>
          </select>
        </div>
        <div class="dnc-form-grid-2">
          <div class="dnc-grup-form">
            <label for="fusr-instansi" class="dnc-label">Instansi Tujuan</label>
            <input type="text" id="fusr-instansi" class="dnc-input" value="${esc(dataEdit?.instansi_tujuan || '')}">
          </div>
          <div class="dnc-grup-form">
            <label for="fusr-provinsi" class="dnc-label">Asal Provinsi</label>
            <select id="fusr-provinsi" class="dnc-select">
              <option value="">-- Pilih Provinsi --</option>
              ${[...PRESET_WILAYAH_BMKG].sort((a, b) => a.pn.localeCompare(b.pn, 'id')).map(p => `<option value="${esc(p.p)}" ${(dataEdit?.kode_provinsi || '') === p.p ? 'selected' : ''}>${esc(p.pn)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="dnc-grup-form">
          <label for="fusr-sandi" class="dnc-label ${isEdit ? '' : 'dnc-label-wajib'}">Kata Sandi ${isEdit ? '(Kosongkan jika tidak diubah)' : ''}</label>
          <input type="password" id="fusr-sandi" class="dnc-input" placeholder="Minimal 6 karakter">
          <span class="dnc-bantuan-input">Untuk akun Panitia &amp; Peserta, sandi di-hash SHA-256 otomatis. Akun Admin login melalui Supabase Auth.</span>
        </div>
      </form>
    `,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" id="btn-fusr-batal">Batal</button>
      <button type="button" class="dnc-btn dnc-btn-primer" id="btn-fusr-simpan">${isEdit ? 'Simpan Perubahan' : 'Simpan Pengguna'}</button>
    `
  });

  const selRole = document.getElementById('fusr-role');
  const wrapTier = document.getElementById('fusr-tier-wrap');
  selRole?.addEventListener('change', () => {
    wrapTier?.classList.toggle('dnc-disembunyikan', selRole.value !== 'peserta');
  });

  document.getElementById('btn-fusr-batal').addEventListener('click', tutupModal);
  document.getElementById('btn-fusr-simpan').addEventListener('click', async function () {
    const nama = document.getElementById('fusr-nama').value.trim();
    const email = document.getElementById('fusr-email').value.trim().toLowerCase();
    const sandi = document.getElementById('fusr-sandi').value;
    if (!nama || !email) {
      tampilkanToast('Nama lengkap dan email wajib diisi.', 'peringatan');
      return;
    }
    if (!isEdit && sandi.length < 6) {
      tampilkanToast('Kata sandi pengguna baru minimal 6 karakter.', 'peringatan');
      return;
    }

    const roleDipilih = document.getElementById('fusr-role').value;
    const tierDipilih = document.getElementById('fusr-tier')?.value === 'Premium' ? 'Premium' : 'Gratis';
    const kodeProvUsr = (document.getElementById('fusr-provinsi')?.value || '').trim().slice(0, 2);
    const asalProvUsr = cariPresetProvinsi(kodeProvUsr)?.pn || '';
    const payload = {
      nama_lengkap: nama,
      email,
      nomor_hp: document.getElementById('fusr-hp').value.trim(),
      role: roleDipilih,
      jenis_formasi: document.getElementById('fusr-formasi').value,
      instansi_tujuan: document.getElementById('fusr-instansi').value.trim(),
      status_aktif: dataEdit ? dataEdit.status_aktif : true
    };
    if (roleDipilih === 'peserta') {
      payload.tier_akses = tierDipilih;
      if (tierDipilih === 'Premium') {
        payload.status_pembayaran = 'Lunas';
        payload.dikonfirmasi_pada = dataEdit?.dikonfirmasi_pada || new Date().toISOString();
      } else {
        payload.status_pembayaran = 'Gratis';
        payload.dikonfirmasi_pada = null;
      }
    }
    if (kodeProvUsr) {
      payload.kode_provinsi = kodeProvUsr;
      payload.asal_provinsi = asalProvUsr;
    }
    if (sandi) payload.password_hash = await hashTeks(sandi);

    await denganLoading(this, 'Menyimpan...', async () => {
      try {
        await DB.simpanPengguna(payload, dataEdit?.id || null);
      } catch (err) {
        const msg = String(err?.message || '').toLowerCase();
        if (msg.includes('tier_akses') || msg.includes('column') || msg.includes('does not exist')) {
          const { tier_akses, ...tanpaTier } = payload;
          await DB.simpanPengguna(tanpaTier, dataEdit?.id || null);
        } else {
          throw err;
        }
      }
      tutupModal();
      tampilkanToast(isEdit ? 'Data pengguna diperbarui.' : 'Pengguna baru berhasil ditambahkan.', 'sukses');
      stateMemori.sudahDimuat.m1 = false;
      await muatMenuM7(true);
    });
  });
}

async function sinkronkanDropdownWilayahM7DariAdm4(adm4Raw) {
  const selProv = document.getElementById('set-bmkg-provinsi');
  const selKab = document.getElementById('set-bmkg-kabkota');
  const selKec = document.getElementById('set-bmkg-kecamatan');
  const selDesa = document.getElementById('set-bmkg-desa');
  if (!selProv || !selKab || !selKec || !selDesa) return;

  const adm4 = String(adm4Raw || '').trim();
  const kodeProv = formatKodeKemendagri(adm4, 'provinsi');
  const kodeKab = formatKodeKemendagri(adm4, 'kabkota');
  const kodeKec = formatKodeKemendagri(adm4, 'kecamatan');
  const kodeDesa = formatKodeKemendagri(adm4, 'desa');

  try {
    const daftarProv = await ambilDaftarWilayahBMKG('provinsi');
    isiOpsiSelectWilayah(selProv, daftarProv, 'Pilih Provinsi...', kodeProv);

    if (selProv.value) {
      const daftarKab = await ambilDaftarWilayahBMKG('kabkota', selProv.value);
      isiOpsiSelectWilayah(selKab, daftarKab, 'Pilih Kabupaten / Kota...', kodeKab);
    } else {
      isiOpsiSelectWilayah(selKab, [], 'Pilih provinsi dahulu...');
    }

    if (selKab.value) {
      const daftarKec = await ambilDaftarWilayahBMKG('kecamatan', selKab.value);
      isiOpsiSelectWilayah(selKec, daftarKec, 'Pilih Kecamatan...', kodeKec);
    } else {
      isiOpsiSelectWilayah(selKec, [], 'Pilih kab/kota dahulu...');
    }

    if (selKec.value) {
      const daftarDesa = await ambilDaftarWilayahBMKG('desa', selKec.value);
      isiOpsiSelectWilayah(selDesa, daftarDesa, 'Pilih Kelurahan / Desa...', kodeDesa);
    } else {
      isiOpsiSelectWilayah(selDesa, [], 'Pilih kecamatan dahulu...');
    }
  } catch (_) {}
}

function isiFormPengaturanM7(muatDropdownWilayah = true) {
  const s = stateMemori.pengaturan;
  document.getElementById('set-nama-lembaga').value = s.nama_lembaga || 'Sistem Tryout CAT CPNS';
  document.getElementById('set-pg-twk').value = s.pg_twk_umum || '65';
  document.getElementById('set-pg-tiu').value = s.pg_tiu_umum || '80';
  document.getElementById('set-pg-tkp').value = s.pg_tkp_umum || '166';
  document.getElementById('set-pg-cumlaude-tiu').value = s.pg_cumlaude_tiu || '85';
  document.getElementById('set-pg-cumlaude-total').value = s.pg_cumlaude_total || '311';
  const elGas = document.getElementById('set-gas-url');
  if (elGas) elGas.value = s.gas_reset_sandi_url || '';
  const elR2Url = document.getElementById('set-r2-worker-url');
  if (elR2Url) elR2Url.value = s.r2_worker_url || '';

  const petaFasilitas = [
    ['set-ebook-gratis-judul', s.ebook_gratis_judul || 'E-Book Ringkasan Materi SKD'],
    ['set-ebook-gratis-url', s.ebook_gratis_url || ''],
    ['set-grup-gratis-judul', s.grup_gratis_judul || 'Grup Belajar CPNS Gratis'],
    ['set-grup-gratis-url', s.grup_gratis_url || ''],
    ['set-ebook-vip-judul', s.ebook_vip_judul || 'Ebook Premium'],
    ['set-ebook-vip-url', s.ebook_vip_url || ''],
    ['set-grup-vip-judul', s.grup_vip_judul || 'Tryout Premium'],
    ['set-grup-vip-url', s.grup_vip_url || '']
  ];
  for (const [idEl, val] of petaFasilitas) {
    const el = document.getElementById(idEl);
    if (el) el.value = val;
  }

  const adm4Aktif = s.bmkg_kode_adm4 || '34.71.01.1001';
  document.getElementById('set-bmkg-adm4').value = adm4Aktif;

  const autoAktif = String(s.bmkg_auto_aktif) === 'true';
  const jamTarik = String(s.bmkg_jam_tarik || '06:00');
  const cekAuto = document.getElementById('set-bmkg-auto-aktif');
  const inpJam = document.getElementById('set-bmkg-jam-tarik');
  if (cekAuto) cekAuto.checked = autoAktif;
  if (inpJam) inpJam.value = jamTarik;

  const infoAuto = autoAktif
    ? `Auto-Sync 38 Provinsi Aktif (Harian ${jamTarik} WIB)`
    : 'Auto-Sync Harian Nonaktif';

  const statusEl = document.getElementById('m7-bmkg-status');
  const prevEl = document.getElementById('m7-bmkg-pratinjau');
  if (stateMemori.cuaca.length) {
    const provUnik = new Set(
      stateMemori.cuaca.map(c => String(c.kode_provinsi || String(c.kode_wilayah_adm4 || '').slice(0, 2)).trim().slice(0, 2)).filter(Boolean)
    );
    const pratinjauBaris = ambilBarisCuacaUntukProvinsi(stateMemori.cuaca, adm4Aktif.slice(0, 2)).slice(0, 3);
    const c0 = pratinjauBaris[0] || stateMemori.cuaca[0];
    const waktuTerbaru = stateMemori.cuaca.reduce((maks, item) => {
      const t = new Date(item.disinkronkan_pada || 0).getTime() || 0;
      return t > maks ? t : maks;
    }, 0);
    const labelWaktu = waktuTerbaru ? formatTanggalWaktu(new Date(waktuTerbaru).toISOString()) : formatTanggalWaktu(c0.disinkronkan_pada);
    statusEl.className = 'dnc-badge dnc-badge-sukses';
    statusEl.textContent = `Tersinkron (${labelWaktu}) • ${provUnik.size} provinsi tersedia • Default: ${c0.nama_wilayah} • ${infoAuto}`;
    prevEl.innerHTML = pratinjauBaris.map(c => `
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;font-size:13px;">
        <span><strong>${esc(formatTanggal(c.tanggal_prakiraan))}</strong> (${esc(c.slot_waktu)})</span>
        <span>${esc(c.kondisi_cuaca)} • ${esc(c.suhu_celcius)}°C • RH ${esc(c.kelembapan_persen)}%</span>
      </div>
    `).join('');
  } else {
    statusEl.className = 'dnc-badge dnc-badge-peringatan';
    statusEl.textContent = `Belum ada data prakiraan cuaca di database • ${infoAuto}`;
    prevEl.innerHTML = '';
  }

  const autoInfoEl = document.getElementById('m7-bmkg-auto-info');
  if (autoInfoEl) {
    const wib = waktuSekarangWIB();
    const riwAutoHariIni = cariRiwayatAutoSyncHariIni(jamTarik, wib.tanggal);
    const sudahAutoHariIni = apakahAutoSyncSudahJalanHariIni(jamTarik, wib.tanggal);
    const logAuto = stateMemori.bmkgAutoLog || {};
    autoInfoEl.className = 'dnc-bmkg-auto-info';

    if (!autoAktif) {
      autoInfoEl.innerHTML = `<strong>Penarikan Otomatis Harian Nonaktif.</strong> Centang <em>Tarik Otomatis 38 Provinsi Harian</em>, atur jam WIB, lalu klik <strong>Simpan Jadwal</strong>.`;
    } else if (logAuto.status === 'proses') {
      autoInfoEl.innerHTML = `<strong>Sedang Berjalan (${esc(wib.jamMenit)} WIB):</strong> ${esc(logAuto.pesan)}`;
    } else if (logAuto.status === 'error') {
      autoInfoEl.classList.add('is-error');
      autoInfoEl.innerHTML = `<strong>Eksekusi Otomatis Terakhir Gagal (${esc(formatTanggalWaktu(logAuto.waktu))}):</strong> ${esc(logAuto.pesan)}`;
    } else if (sudahAutoHariIni) {
      autoInfoEl.classList.add('is-sukses');
      const waktuRiw = riwAutoHariIni ? formatTanggalWaktu(riwAutoHariIni.waktu_tarik || riwAutoHariIni.dibuat_pada) : `${wib.tanggal} ${jamTarik} WIB`;
      const pemicuRiw = riwAutoHariIni?.pemicu || 'Otomatis';
      autoInfoEl.innerHTML = `<strong>Jadwal Hari Ini Sudah Terpenuhi (${esc(jamTarik)} WIB).</strong> Terakhir ditarik: ${esc(waktuRiw)} (${esc(pemicuRiw)}). Jadwal berikutnya berjalan besok pukul ${esc(jamTarik)} WIB.`;
    } else if (wib.jamMenit < jamTarik) {
      autoInfoEl.innerHTML = `<strong>Menunggu Jadwal Hari Ini (${esc(jamTarik)} WIB).</strong> Waktu server WIB saat ini: <strong>${esc(wib.jamMenit)} WIB</strong>. Penarikan berjalan otomatis saat tab Admin aktif (atau otomatis 24 jam tanpa buka browser bila Trigger GAS harian diaktifkan).`;
    } else {
      autoInfoEl.innerHTML = `<strong>Jadwal ${esc(jamTarik)} WIB Telah Tiba (WIB sekarang: ${esc(wib.jamMenit)}).</strong> Sistem sedang menjadwalkan penarikan otomatis 38 provinsi (dicek setiap 30 detik).`;
    }
  }

  if (muatDropdownWilayah) {
    sinkronkanDropdownWilayahM7DariAdm4(adm4Aktif);
  }
}

function kelasBadgeKlaimRef(status) {
  if (status === 'Disetujui') return 'dnc-badge-sukses';
  if (status === 'Ditolak') return 'dnc-badge-bahaya';
  return 'dnc-badge-peringatan';
}

function kelasBadgeKomisiRef(status) {
  if (status === 'Siap Klaim') return 'dnc-badge-sukses';
  if (status === 'Sudah Diklaim') return 'dnc-badge-primer';
  if (status === 'Diajukan') return 'dnc-badge-peringatan';
  return 'dnc-badge-netral';
}

function isiFormPengaturanReferalM7() {
  const cfg = dapatkanPengaturanReferal();
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
  setVal('m7-ref-aktif', cfg.aktif ? 'true' : 'false');
  setVal('m7-ref-komisi', cfg.komisiNominal);
  setVal('m7-ref-min-klaim', cfg.minKlaim);
  setVal('m7-ref-tgl-mulai', cfg.tglMulai);
  setVal('m7-ref-tgl-selesai', cfg.tglSelesai);
  setVal('m7-ref-syarat-tier', cfg.syaratTier);
  setVal('m7-ref-catatan', cfg.catatan);
}

async function muatPanelReferalM7(paksa = false) {
  isiFormPengaturanReferalM7();
  if (!stateMemori.pengguna.length) {
    try { stateMemori.pengguna = await DB.daftarPengguna(); } catch (_) {}
  }
  const sudahAda = Array.isArray(stateMemori.referalAdmin?.klaim) && stateMemori.referalAdmin?.dimuat;
  if (!sudahAda || paksa) {
    try {
      const data = await DB.ambilDataReferalAdmin();
      stateMemori.referalAdmin = {
        komisi: data.komisi || [],
        klaim: data.klaim || [],
        migrasi_siap: data.migrasi_siap !== false,
        dimuat: true
      };
    } catch (err) {
      tampilkanToast(err.message || 'Gagal memuat data referal & klaim komisi.', 'error');
      stateMemori.referalAdmin = { komisi: [], klaim: [], migrasi_siap: true, dimuat: true };
    }
  }
  renderKpiDanTabelReferalM7();
}

function renderKpiDanTabelReferalM7() {
  const data = stateMemori.referalAdmin || { komisi: [], klaim: [], migrasi_siap: true };
  const komisi = Array.isArray(data.komisi) ? data.komisi : [];
  const klaim = Array.isArray(data.klaim) ? data.klaim : [];
  const kpiEl = document.getElementById('m7-ref-kpi');
  const tbodyKlaim = document.getElementById('m7-tbody-ref-klaim');
  const tbodyPerforma = document.getElementById('m7-tbody-ref-performa');

  const klaimMenunggu = klaim.filter(k => k.status_klaim === 'Menunggu');
  const nomMenunggu = klaimMenunggu.reduce((a, b) => a + (Number(b.nominal_klaim) || 0), 0);
  const totalCair = klaim.filter(k => k.status_klaim === 'Disetujui').reduce((a, b) => a + (Number(b.nominal_klaim) || 0), 0);
  const saldoBelumKlaim = komisi.filter(k => k.status_komisi === 'Siap Klaim').reduce((a, b) => a + (Number(b.nominal_komisi) || 0), 0);
  const jendela = cekJendelaKlaimReferal();

  if (kpiEl) {
    const peringatanMigrasi = data.migrasi_siap === false
      ? `<div style="grid-column:1 / -1;padding:12px 14px;border-radius:var(--radius-sm);background:var(--warning-soft);border:1px solid #FCD34D;color:#92400E;font-size:13px;"><strong>Migrasi SQL Belum Dijalankan:</strong> Jalankan file <code>migrasi-supabase.sql</code> di Supabase SQL Editor untuk mengaktifkan tabel komisi &amp; klaim referal.</div>`
      : '';
    kpiEl.innerHTML = `${peringatanMigrasi}
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Konversi Referal Premium</div>
        <div class="dnc-ref-kpi-nilai is-primer">${komisi.length}</div>
        <div class="dnc-ref-kpi-sub">${jendela.dibuka ? `Klaim DIBUKA (${esc(jendela.namaBulan)})` : `Klaim tgl ${jendela.tglMulai}–${jendela.tglSelesai}/bulan`}</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Pengajuan Menunggu</div>
        <div class="dnc-ref-kpi-nilai">${klaimMenunggu.length}</div>
        <div class="dnc-ref-kpi-sub">Total ${esc(formatRupiah(nomMenunggu))}</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Komisi Telah Dicairkan</div>
        <div class="dnc-ref-kpi-nilai is-aksen">${esc(formatRupiah(totalCair))}</div>
        <div class="dnc-ref-kpi-sub">${klaim.filter(k => k.status_klaim === 'Disetujui').length} pengajuan disetujui</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Saldo Siap Klaim Peserta</div>
        <div class="dnc-ref-kpi-nilai">${esc(formatRupiah(saldoBelumKlaim))}</div>
        <div class="dnc-ref-kpi-sub">Akumulasi komisi aktif</div>
      </div>`;
  }

  const petaUser = new Map((stateMemori.pengguna || []).map(u => [u.id, u]));

  if (tbodyKlaim) {
    const q = teks(document.getElementById('m7-ref-cari')?.value.trim());
    const fStatus = document.getElementById('m7-ref-filter-status')?.value || '';
    const filtered = klaim.filter(k => {
      if (fStatus && k.status_klaim !== fStatus) return false;
      if (q && !teks(`${k.nama_referrer} ${k.email_referrer} ${k.kode_referal} ${k.periode_bulan} ${k.nama_channel} ${k.nomor_rekening} ${k.nama_pemilik} ${k.status_klaim}`).includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      tbodyKlaim.innerHTML = `<tr><td colspan="6" class="dnc-tabel-kosong">Belum ada pengajuan klaim komisi referal yang sesuai filter.</td></tr>`;
    } else {
      tbodyKlaim.innerHTML = filtered.map(k => {
        const refUser = petaUser.get(k.referrer_id);
        const waPeserta = normalisasiNomorWa(refUser?.nomor_hp || '');
        const pesanWaPeserta = `Halo ${k.nama_referrer || 'Peserta'}, informasi terkait pengajuan klaim komisi referal periode ${k.periode_bulan || '-'} sebesar ${formatRupiah(k.nominal_klaim || 0)} (${k.nama_channel || ''} ${k.nomor_rekening || ''}). Status saat ini: ${k.status_klaim || 'Menunggu'}.`;
        const linkWa = waPeserta ? buatUrlWhatsapp(waPeserta, pesanWaPeserta) : '';
        const tombolAksi = k.status_klaim === 'Menunggu'
          ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="dnc-btn dnc-btn-aksen dnc-btn-kecil" data-aksi="setujui-klaim" data-id="${esc(k.id)}">Setujui / Cair</button>
              <button type="button" class="dnc-btn dnc-btn-bahaya-halus dnc-btn-kecil" data-aksi="tolak-klaim" data-id="${esc(k.id)}">Tolak</button>
              ${linkWa ? `<a href="${esc(linkWa)}" target="_blank" rel="noopener noreferrer" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">WA</a>` : ''}
            </div>`
          : `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span style="font-size:12px;color:var(--text-muted);">${esc(k.diproses_oleh ? `Oleh ${k.diproses_oleh}` : 'Selesai')}</span>
              ${linkWa ? `<a href="${esc(linkWa)}" target="_blank" rel="noopener noreferrer" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">WA</a>` : ''}
            </div>`;
        return `
          <tr>
            <td data-label="Peserta & Kode Ref">
              <strong>${esc(k.nama_referrer || 'Peserta')}</strong>
              <div style="font-size:12px;color:var(--text-muted);">${esc(k.email_referrer || '-')} • <code>${esc(k.kode_referal || '-')}</code></div>
            </td>
            <td data-label="Periode & Tanggal">
              <strong>${esc(k.periode_bulan || '-')}</strong>
              <div style="font-size:12px;color:var(--text-muted);">${esc(formatTanggalWaktu(k.dibuat_pada))}</div>
            </td>
            <td data-label="Nominal Klaim"><strong>${esc(formatRupiah(k.nominal_klaim || 0))}</strong></td>
            <td data-label="Tujuan Pencairan">
              <div><strong>${esc(k.metode_pencairan || 'Bank')} — ${esc(k.nama_channel || '-')}</strong></div>
              <div style="font-size:12px;color:var(--text-muted);">${esc(k.nomor_rekening || '-')} (a.n. ${esc(k.nama_pemilik || '-')})</div>
            </td>
            <td data-label="Status">
              <span class="dnc-badge ${kelasBadgeKlaimRef(k.status_klaim)}">${esc(k.status_klaim || 'Menunggu')}</span>
              ${k.catatan_admin ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${esc(k.catatan_admin)}</div>` : ''}
            </td>
            <td data-label="Aksi">${tombolAksi}</td>
          </tr>`;
      }).join('');
    }
  }

  if (tbodyPerforma) {
    const petaPerf = new Map();
    const pastikanEntry = (uid) => {
      if (!uid) return null;
      if (!petaPerf.has(uid)) {
        const u = petaUser.get(uid);
        petaPerf.set(uid, {
          id: uid,
          nama: u?.nama_lengkap || 'Peserta',
          email: u?.email || '',
          kode: u?.kode_referal || '-',
          totalDaftar: 0,
          totalUpgrade: 0,
          totalKomisi: 0,
          saldoSiap: 0
        });
      }
      return petaPerf.get(uid);
    };

    (stateMemori.pengguna || []).forEach(u => {
      if (u.direferensikan_oleh) {
        const ent = pastikanEntry(u.direferensikan_oleh);
        if (ent) ent.totalDaftar += 1;
      }
    });
    komisi.forEach(km => {
      const ent = pastikanEntry(km.referrer_id);
      if (!ent) return;
      if (km.kode_referal && ent.kode === '-') ent.kode = km.kode_referal;
      if (ent.nama === 'Peserta' && km.nama_referrer) ent.nama = km.nama_referrer;
      ent.totalUpgrade += 1;
      const nom = Number(km.nominal_komisi) || 0;
      ent.totalKomisi += nom;
      if (km.status_komisi === 'Siap Klaim') ent.saldoSiap += nom;
    });

    const daftarPerf = Array.from(petaPerf.values())
      .map(x => ({ ...x, totalDaftar: Math.max(x.totalDaftar, x.totalUpgrade) }))
      .sort((a, b) => (b.totalKomisi - a.totalKomisi) || (b.totalDaftar - a.totalDaftar));

    if (!daftarPerf.length) {
      tbodyPerforma.innerHTML = `<tr><td colspan="6" class="dnc-tabel-kosong">Belum ada aktivitas referal tercatat.</td></tr>`;
    } else {
      tbodyPerforma.innerHTML = daftarPerf.map(p => `
        <tr>
          <td data-label="Pengajak (Referrer)">
            <strong>${esc(p.nama)}</strong>
            ${p.email ? `<div style="font-size:12px;color:var(--text-muted);">${esc(p.email)}</div>` : ''}
          </td>
          <td data-label="Kode Referal"><code>${esc(p.kode)}</code></td>
          <td data-label="Total Daftar">${p.totalDaftar}</td>
          <td data-label="Upgrade Premium"><span class="dnc-badge dnc-badge-primer">${p.totalUpgrade}</span></td>
          <td data-label="Total Komisi"><strong>${esc(formatRupiah(p.totalKomisi))}</strong></td>
          <td data-label="Saldo Siap Klaim"><strong style="color:var(--accent);">${esc(formatRupiah(p.saldoSiap))}</strong></td>
        </tr>`).join('');
    }
  }
}

function bukaModalProsesKlaimRefM7(klaimId, statusBaru) {
  const klaim = (stateMemori.referalAdmin?.klaim || []).find(k => k.id === klaimId);
  if (!klaim) return;
  const isSetuju = statusBaru === 'Disetujui';
  bukaModal({
    judul: isSetuju ? 'Setujui & Tandai Klaim Cair' : 'Tolak Pengajuan Klaim Komisi',
    isiHtml: `
      <form id="form-m7-proses-klaim-ref" novalidate>
        <div style="padding:12px;border-radius:var(--radius-sm);background:var(--bg-body);border:1px solid var(--border);margin-bottom:14px;font-size:13px;line-height:1.5;">
          <div><strong>Peserta:</strong> ${esc(klaim.nama_referrer || 'Peserta')} (<code>${esc(klaim.kode_referal || '-')}</code>)</div>
          <div><strong>Periode / Nominal:</strong> ${esc(klaim.periode_bulan || '-')} • <strong>${esc(formatRupiah(klaim.nominal_klaim || 0))}</strong></div>
          <div><strong>Tujuan:</strong> ${esc(klaim.metode_pencairan || 'Bank')} ${esc(klaim.nama_channel || '-')} • ${esc(klaim.nomor_rekening || '-')} (a.n. ${esc(klaim.nama_pemilik || '-')})</div>
        </div>
        <div class="dnc-grup-form">
          <label for="m7-ref-catatan-proses" class="dnc-label ${isSetuju ? '' : 'dnc-label-wajib'}">${isSetuju ? 'Catatan Transfer / Nomor Referensi (Opsional)' : 'Alasan Penolakan (Wajib Diisi)'}</label>
          <textarea id="m7-ref-catatan-proses" class="dnc-textarea" rows="3" placeholder="${isSetuju ? 'Contoh: Transfer sukses via BCA a.n. Admin pada tanggal ...' : 'Contoh: Nomor rekening tidak sesuai nama pemilik, silakan ajukan ulang.'}" ${isSetuju ? '' : 'required'}></textarea>
        </div>
        <div style="font-size:12px;color:var(--text-muted);">${isSetuju ? 'Saldo komisi yang terhubung akan berubah menjadi Sudah Diklaim.' : 'Saldo komisi peserta akan dikembalikan ke status Siap Klaim agar dapat diajukan kembali.'}</div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" onclick="tutupModal()">Batal</button>
      <button type="submit" form="form-m7-proses-klaim-ref" id="btn-m7-submit-proses-klaim" class="dnc-btn ${isSetuju ? 'dnc-btn-aksen' : 'dnc-btn-bahaya'}">${isSetuju ? 'Ya, Tandai Cair' : 'Tolak Pengajuan'}</button>`
  });

  document.getElementById('form-m7-proses-klaim-ref')?.addEventListener('submit', async e => {
    e.preventDefault();
    const catatan = (document.getElementById('m7-ref-catatan-proses')?.value || '').trim();
    if (!isSetuju && !catatan) {
      tampilkanToast('Mohon isi alasan penolakan klaim.', 'peringatan');
      return;
    }
    const btn = document.getElementById('btn-m7-submit-proses-klaim');
    await denganLoading(btn, 'Memproses...', async () => {
      await DB.prosesKlaimReferalAdmin(klaimId, statusBaru, catatan);
      tutupModal();
      await muatPanelReferalM7(true);
      tampilkanToast(isSetuju ? 'Pengajuan klaim berhasil disetujui & ditandai cair.' : 'Pengajuan klaim ditolak dan saldo dikembalikan ke Siap Klaim.', 'sukses');
    });
  });
}
// ===== AKHIR BLOK: DNC_M7_PENGGUNA_SISTEM =====

// ===== BLOK: DNC_M8_PROFIL_SANDI =====
async function muatMenuM8() {
  const user = stateMemori.userAktif;
  if (!user) return;

  const ringkasanEl = document.getElementById('m8-profil-ringkasan');
  if (ringkasanEl) {
    const inisial = (user.nama_lengkap || user.email || 'US')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0] || '')
      .join('')
      .toUpperCase() || 'US';

    const labelRole = user.role === 'admin'
      ? 'Administrator'
      : (user.role === 'panitia' ? 'Panitia Ujian' : 'Peserta CAT');
    const kelasBadgeRole = user.role === 'admin'
      ? 'dnc-badge-primer'
      : (user.role === 'panitia' ? 'dnc-badge-peringatan' : 'dnc-badge-sukses');
    const isPeserta = user.role === 'peserta';
    const tier = dapatkanTierPengguna(user);
    const sedangMenunggu = isPeserta && tier !== 'Premium' && user.status_pembayaran === 'Menunggu Konfirmasi';

    ringkasanEl.innerHTML = `
      <div class="dnc-profil-kartu-akun">
        <div class="dnc-avatar-besar">${esc(inisial)}</div>
        <div class="dnc-profil-teks">
          <div class="dnc-profil-nama">${esc(user.nama_lengkap || '-')}</div>
          <div style="margin-top:4px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="dnc-badge ${kelasBadgeRole}">${esc(labelRole)}</span>
            ${isPeserta ? `<span class="dnc-tier-badge ${kelasBadgeTier(tier)}">${esc(tier)}</span>` : ''}
            <span class="dnc-badge dnc-badge-sukses">Akun Aktif</span>
            ${sedangMenunggu ? `<span class="dnc-badge dnc-badge-peringatan">Menunggu Konfirmasi Upgrade</span>` : ''}
          </div>
        </div>
      </div>
      <div class="dnc-profil-meta-list">
        ${isPeserta ? `
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Tier &amp; Paket Akses</span>
          <span class="dnc-profil-meta-nilai">${tier === 'Premium' ? 'Paket Premium (Akses Penuh)' : (sedangMenunggu ? 'Paket Gratis — Pengajuan Upgrade Diproses' : 'Paket Gratis (Akses Dasar)')}</span>
        </div>` : ''}
        ${isPeserta && user.kode_ref_daftar ? `
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Kode Referensi</span>
          <span class="dnc-profil-meta-nilai">${esc(user.kode_ref_daftar)}</span>
        </div>` : ''}
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Email Akun</span>
          <span class="dnc-profil-meta-nilai">${esc(user.email || '-')}</span>
        </div>
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Nomor HP / WhatsApp</span>
          <span class="dnc-profil-meta-nilai">${esc(user.nomor_hp || '-')}</span>
        </div>
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Instansi Tujuan</span>
          <span class="dnc-profil-meta-nilai">${esc(user.instansi_tujuan || '-')}</span>
        </div>
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Jenis Formasi</span>
          <span class="dnc-profil-meta-nilai">${esc(user.jenis_formasi || 'Umum')}</span>
        </div>
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Asal Provinsi</span>
          <span class="dnc-profil-meta-nilai">${esc(user.asal_provinsi || '-')}</span>
        </div>
        <div class="dnc-profil-meta-item">
          <span class="dnc-profil-meta-label">Total XP</span>
          <span class="dnc-profil-meta-nilai">${Number(user.total_xp || 0).toLocaleString('id-ID')} XP</span>
        </div>
      </div>
      ${isPeserta && tier !== 'Premium' ? `
      <div style="margin-top:14px;padding:14px;border-radius:var(--radius-sm);background:${sedangMenunggu ? 'var(--warning-soft)' : 'var(--primary-soft)'};border:1px solid ${sedangMenunggu ? '#FCD34D' : 'rgba(79,70,229,0.22)'};display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:13.5px;font-weight:700;color:var(--text-main);">
          ${sedangMenunggu ? 'Pengajuan Upgrade Premium Sedang Diverifikasi' : 'Tingkatkan Akun ke Paket Premium'}
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">
          ${sedangMenunggu
            ? 'Setelah Admin mengonfirmasi pembayaran QRIS Anda, klik tombol di bawah untuk memeriksa status aktivasi secara langsung.'
            : 'Buka seluruh paket Tryout Premium, Pembahasan soal lengkap, Papan Peringkat Nasional, Sertifikat SKD, serta Ebook Premium &amp; Tryout Premium.'}
        </div>
        <div>
          <button type="button" id="btn-m8-upgrade-premium" class="dnc-btn dnc-btn-upgrade dnc-btn-penuh">
            ${sedangMenunggu ? 'Cek Status Upgrade Premium' : 'Upgrade ke Paket Premium'}
          </button>
        </div>
      </div>` : ''}
      ${isPeserta && tier === 'Premium' ? `
      <div style="margin-top:14px;padding:12px 14px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid #A7F3D0;font-size:12.5px;color:#065F46;line-height:1.45;">
        <strong>Status Premium Aktif:</strong> Seluruh paket Tryout, Pembahasan lengkap, Papan Peringkat Nasional, Sertifikat SKD, Ebook Premium, dan Tryout Premium sudah terbuka di akun Anda.
      </div>` : ''}
    `;

    document.getElementById('btn-m8-upgrade-premium')?.addEventListener('click', () => {
      bukaModalUpgradePremium('Tingkatkan akun Anda ke Paket Premium untuk membuka seluruh fitur Tryout CAT CPNS.');
    });
  }

  const form = document.getElementById('form-m8-ganti-sandi');
  if (form) form.reset();
  for (const [inpId, btnId] of [
    ['m8-sandi-lama', 'btn-eye-m8-lama'],
    ['m8-sandi-baru', 'btn-eye-m8-baru'],
    ['m8-sandi-konfirmasi', 'btn-eye-m8-konfirmasi']
  ]) {
    const inp = document.getElementById(inpId);
    const btn = document.getElementById(btnId);
    if (inp) inp.type = 'password';
    const useEl = btn?.querySelector('use');
    if (useEl) useEl.setAttribute('href', '#icon-eye');
  }

  await renderPanelReferalM8(false);
}

async function renderPanelReferalM8(paksa = false) {
  const card = document.getElementById('card-m8-referal');
  const user = stateMemori.userAktif;
  if (!card) return;
  const cfg = dapatkanPengaturanReferal();
  if (!user || user.role !== 'peserta' || !cfg.aktif) {
    card.classList.add('dnc-disembunyikan');
    return;
  }
  card.classList.remove('dnc-disembunyikan');

  let dataRef = stateMemori.referalSaya;
  if (!dataRef || paksa) {
    try {
      dataRef = await DB.ambilRingkasanReferalPeserta(user.id);
      stateMemori.referalSaya = dataRef;
    } catch (err) {
      tampilkanToast(err.message || 'Gagal memuat ringkasan referal Anda.', 'error');
      dataRef = dataRef || {
        kode_referal: user.kode_referal || '',
        total_terundang: 0,
        total_upgrade: 0,
        saldo_siap_klaim: 0,
        total_klaim_menunggu: 0,
        total_komisi_cair: 0,
        daftar_undangan: [],
        riwayat_klaim: [],
        migrasi_siap: true
      };
    }
  }

  const kode = dataRef?.kode_referal || user.kode_referal || '';
  const tautan = buatTautanReferal(kode);
  const jendela = cekJendelaKlaimReferal();
  const saldo = Number(dataRef?.saldo_siap_klaim || 0);
  const menunggu = Number(dataRef?.total_klaim_menunggu || 0);
  const cair = Number(dataRef?.total_komisi_cair || 0);
  const undangan = Array.isArray(dataRef?.daftar_undangan) ? dataRef.daftar_undangan : [];
  const riwayatKlaim = Array.isArray(dataRef?.riwayat_klaim) ? dataRef.riwayat_klaim : [];

  const subEl = document.getElementById('m8-ref-subjudul');
  if (subEl) {
    subEl.innerHTML = `Bagikan kode atau tautan undangan Anda. Setiap teman yang upgrade ke Premium menghasilkan komisi <strong>${esc(formatRupiah(cfg.komisiNominal))}</strong> yang dapat diklaim tiap tanggal <strong>${cfg.tglMulai}–${cfg.tglSelesai}</strong> awal bulan (min. ${esc(formatRupiah(cfg.minKlaim))}).`;
  }

  const kodeBox = document.getElementById('m8-ref-kode-box');
  if (kodeBox) {
    const pesanBagikan = `Yuk persiapan Tryout CAT CPNS bareng! Daftar pakai kode referal saya (${kode}) lewat tautan ini: ${tautan}`;
    const urlBagikanWa = `https://wa.me/?text=${encodeURIComponent(pesanBagikan)}`;
    kodeBox.innerHTML = `
      <div class="dnc-ref-box">
        <div class="dnc-ref-kode-row">
          <div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;margin-bottom:4px;">Kode Referal Pribadi Anda</div>
            <span class="dnc-ref-kode-pill">${esc(kode || 'Menunggu Migrasi SQL')}</span>
          </div>
          <div class="dnc-ref-aksi-bar">
            <button type="button" id="btn-m8-salin-kode-ref" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil" ${kode ? '' : 'disabled'}>
              <svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-copy"></use></svg>
              <span>Salin Kode</span>
            </button>
            <button type="button" id="btn-m8-salin-link-ref" class="dnc-btn dnc-btn-primer dnc-btn-kecil" ${kode ? '' : 'disabled'}>
              <svg class="dnc-ikon dnc-ikon-sm"><use href="#icon-share"></use></svg>
              <span>Salin Tautan</span>
            </button>
            ${kode ? `<a href="${esc(urlBagikanWa)}" target="_blank" rel="noopener noreferrer" class="dnc-btn dnc-btn-aksen dnc-btn-kecil">Bagikan ke WA</a>` : ''}
          </div>
        </div>
        ${kode ? `<div class="dnc-ref-link-preview">${esc(tautan)}</div>` : ''}
      </div>`;
    document.getElementById('btn-m8-salin-kode-ref')?.addEventListener('click', () => salinTeksKeClipboard(kode, `Kode referal ${kode} berhasil disalin!`));
    document.getElementById('btn-m8-salin-link-ref')?.addEventListener('click', () => salinTeksKeClipboard(tautan, 'Tautan undangan referal berhasil disalin!'));
  }

  const kpiEl = document.getElementById('m8-ref-kpi');
  if (kpiEl) {
    kpiEl.innerHTML = `
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Teman Terundang</div>
        <div class="dnc-ref-kpi-nilai">${Number(dataRef?.total_terundang || 0)}</div>
        <div class="dnc-ref-kpi-sub">Daftar dengan kode Anda</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Upgrade Premium</div>
        <div class="dnc-ref-kpi-nilai is-primer">${Number(dataRef?.total_upgrade || 0)}</div>
        <div class="dnc-ref-kpi-sub">Komisi ${esc(formatRupiah(cfg.komisiNominal))}/upgrade</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Saldo Siap Klaim</div>
        <div class="dnc-ref-kpi-nilai is-aksen">${esc(formatRupiah(saldo))}</div>
        <div class="dnc-ref-kpi-sub">Minimal klaim ${esc(formatRupiah(cfg.minKlaim))}</div>
      </div>
      <div class="dnc-ref-kpi-kartu">
        <div class="dnc-ref-kpi-label">Total Komisi Cair</div>
        <div class="dnc-ref-kpi-nilai">${esc(formatRupiah(cair))}</div>
        <div class="dnc-ref-kpi-sub">${menunggu > 0 ? `Menunggu: ${esc(formatRupiah(menunggu))}` : 'Belum ada klaim tertunda'}</div>
      </div>`;
  }

  const klaimSlot = document.getElementById('m8-ref-klaim-slot');
  if (klaimSlot) {
    const syaratTierOk = cfg.syaratTier !== 'Premium' || isPesertaPremium(user);
    const klaimPeriodeIni = riwayatKlaim.find(k => k.periode_bulan === jendela.periodeBulan && k.status_klaim !== 'Ditolak');
    const saldoCukup = saldo >= cfg.minKlaim && saldo > 0;
    const migrasiOk = dataRef?.migrasi_siap !== false;
    const bisaKlaim = migrasiOk && jendela.dibuka && syaratTierOk && !klaimPeriodeIni && saldoCukup;

    let alasanTambahan = '';
    if (!migrasiOk) {
      alasanTambahan = 'Sistem database referal sedang disiapkan oleh Admin.';
    } else if (!syaratTierOk) {
      alasanTambahan = 'Pengajuan klaim khusus untuk peserta berstatus akun Premium.';
    } else if (klaimPeriodeIni) {
      alasanTambahan = `Anda sudah mengajukan klaim periode ${jendela.namaBulan} (${formatRupiah(klaimPeriodeIni.nominal_klaim || 0)} — Status: ${klaimPeriodeIni.status_klaim}).`;
    } else if (!saldoCukup) {
      alasanTambahan = `Saldo siap klaim saat ini ${formatRupiah(saldo)}. Kumpulkan minimal ${formatRupiah(cfg.minKlaim)} untuk mencairkan komisi.`;
    } else if (jendela.dibuka) {
      alasanTambahan = `Saldo Anda (${formatRupiah(saldo)}) memenuhi syarat dan siap dicairkan sekarang.`;
    }

    const klaimAktifWa = riwayatKlaim.find(k => k.status_klaim === 'Menunggu') || klaimPeriodeIni || riwayatKlaim[0];
    const waAdmin = normalisasiNomorWa(stateMemori.pengaturan?.qris_wa_admin || '');
    const pesanWaAdmin = klaimAktifWa
      ? `Halo Admin ${stateMemori.pengaturan?.nama_lembaga || 'CAT CPNS'}, saya ingin konfirmasi pengajuan klaim komisi referal.
Nama: ${user.nama_lengkap || '-'}
Email: ${user.email || '-'}
Kode Referal: ${kode || '-'}
Periode: ${klaimAktifWa.periode_bulan || jendela.periodeBulan}
Nominal: ${formatRupiah(klaimAktifWa.nominal_klaim || saldo)}
Tujuan: ${klaimAktifWa.metode_pencairan || 'Bank'} ${klaimAktifWa.nama_channel || '-'} - ${klaimAktifWa.nomor_rekening || '-'} (a.n. ${klaimAktifWa.nama_pemilik || user.nama_lengkap || '-'})
Terima kasih.`
      : `Halo Admin ${stateMemori.pengaturan?.nama_lembaga || 'CAT CPNS'}, saya ingin menanyakan pencairan komisi referal.
Nama: ${user.nama_lengkap || '-'}
Email: ${user.email || '-'}
Kode Referal: ${kode || '-'}
Saldo Siap Klaim: ${formatRupiah(saldo)}.`;
    const linkWaAdmin = waAdmin ? buatUrlWhatsapp(waAdmin, pesanWaAdmin) : '';

    klaimSlot.innerHTML = `
      <div class="dnc-ref-klaim-box ${bisaKlaim ? 'dnc-ref-klaim-aktif' : 'dnc-ref-klaim-tunggu'}">
        <div class="dnc-ref-klaim-info">
          <div class="dnc-ref-klaim-judul">${jendela.dibuka ? `Jendela Klaim Awal Bulan Dibuka (${esc(jendela.namaBulan)})` : `Klaim Komisi Awal Bulan (Tgl ${cfg.tglMulai}–${cfg.tglSelesai} WIB)`}</div>
          <div class="dnc-ref-klaim-teks">${esc(jendela.pesanJendela)} ${alasanTambahan ? `<strong>${esc(alasanTambahan)}</strong>` : ''}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">${esc(cfg.catatan)}</div>
        </div>
        <div class="dnc-ref-klaim-aksi">
          <button type="button" id="btn-m8-ajukan-klaim" class="dnc-btn dnc-btn-primer dnc-btn-kecil" ${bisaKlaim ? '' : 'disabled'}>Ajukan Klaim Komisi</button>
          ${linkWaAdmin
            ? `<a href="${esc(linkWaAdmin)}" target="_blank" rel="noopener noreferrer" id="btn-m8-wa-klaim-admin" class="dnc-btn dnc-btn-aksen dnc-btn-kecil">Konfirmasi WA Admin</a>`
            : `<button type="button" id="btn-m8-wa-klaim-admin" class="dnc-btn dnc-btn-sekunder dnc-btn-kecil">Konfirmasi WA Admin</button>`}
        </div>
      </div>`;

    document.getElementById('btn-m8-ajukan-klaim')?.addEventListener('click', bukaModalKlaimReferalM8);
    if (!linkWaAdmin) {
      document.getElementById('btn-m8-wa-klaim-admin')?.addEventListener('click', () => {
        tampilkanToast('Nomor WhatsApp Admin belum diatur di Pengaturan QRIS.', 'info');
      });
    }
  }

  const tbodyUndangan = document.getElementById('m8-ref-tbody-undangan');
  if (tbodyUndangan) {
    if (!undangan.length) {
      tbodyUndangan.innerHTML = `<tr><td colspan="5" class="dnc-tabel-kosong">Belum ada teman yang mendaftar menggunakan kode referal Anda.</td></tr>`;
    } else {
      tbodyUndangan.innerHTML = undangan.map(u => {
        const tierT = u.tier_teman === 'Premium' ? 'Premium' : 'Gratis';
        return `
          <tr>
            <td data-label="Nama Teman"><strong>${esc(u.nama_teman || 'Peserta')}</strong></td>
            <td data-label="Tanggal Daftar">${esc(formatTanggal(u.tanggal_daftar || u.dibuat_pada))}</td>
            <td data-label="Status Akun"><span class="dnc-tier-badge ${kelasBadgeTier(tierT)}">${esc(tierT)}</span></td>
            <td data-label="Komisi"><strong>${esc(formatRupiah(u.nominal_komisi || 0))}</strong></td>
            <td data-label="Status Komisi"><span class="dnc-badge ${kelasBadgeKomisiRef(u.status_komisi)}">${esc(u.status_komisi || 'Menunggu Upgrade')}</span></td>
          </tr>`;
      }).join('');
    }
  }

  const tbodyKlaim = document.getElementById('m8-ref-tbody-klaim');
  if (tbodyKlaim) {
    if (!riwayatKlaim.length) {
      tbodyKlaim.innerHTML = `<tr><td colspan="5" class="dnc-tabel-kosong">Belum ada riwayat pengajuan klaim komisi.</td></tr>`;
    } else {
      tbodyKlaim.innerHTML = riwayatKlaim.map(k => `
        <tr>
          <td data-label="Tanggal & Periode">
            <strong>${esc(k.periode_bulan || '-')}</strong>
            <div style="font-size:12px;color:var(--text-muted);">${esc(formatTanggalWaktu(k.dibuat_pada))}</div>
          </td>
          <td data-label="Nominal Klaim"><strong>${esc(formatRupiah(k.nominal_klaim || 0))}</strong></td>
          <td data-label="Tujuan Pencairan">
            <div><strong>${esc(k.metode_pencairan || 'Bank')} — ${esc(k.nama_channel || '-')}</strong></div>
            <div style="font-size:12px;color:var(--text-muted);">${esc(k.nomor_rekening || '-')} (a.n. ${esc(k.nama_pemilik || '-')})</div>
          </td>
          <td data-label="Status"><span class="dnc-badge ${kelasBadgeKlaimRef(k.status_klaim)}">${esc(k.status_klaim || 'Menunggu')}</span></td>
          <td data-label="Catatan Admin">${esc(k.catatan_admin || '-')}</td>
        </tr>`).join('');
    }
  }
}

function bukaModalKlaimReferalM8() {
  const user = stateMemori.userAktif;
  const dataRef = stateMemori.referalSaya;
  if (!user || !dataRef) return;
  const cfg = dapatkanPengaturanReferal();
  const jendela = cekJendelaKlaimReferal();
  const saldo = Number(dataRef.saldo_siap_klaim || 0);
  if (!jendela.dibuka) {
    tampilkanToast(jendela.pesanJendela, 'peringatan');
    return;
  }
  if (saldo < cfg.minKlaim) {
    tampilkanToast(`Saldo siap klaim (${formatRupiah(saldo)}) belum mencapai minimal ${formatRupiah(cfg.minKlaim)}.`, 'peringatan');
    return;
  }

  bukaModal({
    judul: `Ajukan Klaim Komisi (${jendela.namaBulan})`,
    isiHtml: `
      <form id="form-m8-ajukan-klaim" novalidate>
        <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid #A7F3D0;color:#065F46;margin-bottom:14px;font-size:13px;">
          <div><strong>Nominal Pencairan:</strong> ${esc(formatRupiah(saldo))}</div>
          <div><strong>Periode Klaim:</strong> ${esc(jendela.namaBulan)} (Tanggal ${cfg.tglMulai}–${cfg.tglSelesai} WIB)</div>
        </div>
        <div class="dnc-grup-form">
          <label for="m8-klaim-metode" class="dnc-label dnc-label-wajib">Metode Pencairan</label>
          <select id="m8-klaim-metode" class="dnc-select" required>
            <option value="Bank">Transfer Bank</option>
            <option value="E-Wallet">E-Wallet (DANA / OVO / GoPay / ShopeePay)</option>
          </select>
        </div>
        <div class="dnc-grup-form">
          <label for="m8-klaim-channel" class="dnc-label dnc-label-wajib">Nama Bank / E-Wallet</label>
          <input type="text" id="m8-klaim-channel" class="dnc-input" maxlength="40" placeholder="Contoh: BCA, BRI, Mandiri, DANA, OVO, GoPay" required>
        </div>
        <div class="dnc-grup-form">
          <label for="m8-klaim-norek" class="dnc-label dnc-label-wajib">Nomor Rekening / Nomor HP E-Wallet</label>
          <input type="text" id="m8-klaim-norek" class="dnc-input" maxlength="40" placeholder="Masukkan nomor rekening atau nomor HP terdaftar" required>
        </div>
        <div class="dnc-grup-form">
          <label for="m8-klaim-pemilik" class="dnc-label dnc-label-wajib">Nama Pemilik Rekening / Akun</label>
          <input type="text" id="m8-klaim-pemilik" class="dnc-input" maxlength="80" value="${esc(user.nama_lengkap || '')}" required>
        </div>
      </form>`,
    aksiHtml: `
      <button type="button" class="dnc-btn dnc-btn-sekunder" onclick="tutupModal()">Batal</button>
      <button type="submit" form="form-m8-ajukan-klaim" id="btn-m8-submit-klaim" class="dnc-btn dnc-btn-primer">Kirim Pengajuan Klaim</button>`
  });

  document.getElementById('form-m8-ajukan-klaim')?.addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      metode_pencairan: document.getElementById('m8-klaim-metode')?.value || 'Bank',
      nama_channel: (document.getElementById('m8-klaim-channel')?.value || '').trim(),
      nomor_rekening: (document.getElementById('m8-klaim-norek')?.value || '').trim(),
      nama_pemilik: (document.getElementById('m8-klaim-pemilik')?.value || '').trim()
    };
    if (!payload.nama_channel || !payload.nomor_rekening || !payload.nama_pemilik) {
      tampilkanToast('Lengkapi Nama Bank/E-Wallet, Nomor Rekening/HP, dan Nama Pemilik.', 'peringatan');
      return;
    }
    const btn = document.getElementById('btn-m8-submit-klaim');
    await denganLoading(btn, 'Mengirim...', async () => {
      await DB.ajukanKlaimReferal(user.id, payload);
      tutupModal();
      await renderPanelReferalM8(true);
      await renderKartuReferalM1Peserta();
      tampilkanToast('Pengajuan klaim komisi berhasil dikirim! Silakan klik Konfirmasi WA Admin bila diperlukan.', 'sukses');
    });
  });
}

async function prosesGantiKataSandi(e) {
  e.preventDefault();
  const sandiLama = document.getElementById('m8-sandi-lama')?.value || '';
  const sandiBaru = document.getElementById('m8-sandi-baru')?.value || '';
  const sandiKonfirmasi = document.getElementById('m8-sandi-konfirmasi')?.value || '';
  const btn = document.getElementById('btn-m8-simpan-sandi');

  if (!sandiLama || !sandiBaru || !sandiKonfirmasi) {
    tampilkanToast('Seluruh kolom kata sandi wajib diisi.', 'peringatan');
    return;
  }
  if (sandiBaru.length < 6) {
    tampilkanToast('Kata sandi baru minimal 6 karakter.', 'peringatan');
    return;
  }
  if (sandiBaru !== sandiKonfirmasi) {
    tampilkanToast('Konfirmasi kata sandi baru tidak cocok.', 'peringatan');
    return;
  }
  if (sandiBaru === sandiLama) {
    tampilkanToast('Kata sandi baru harus berbeda dari kata sandi saat ini.', 'peringatan');
    return;
  }

  await denganLoading(btn, 'Menyimpan...', async () => {
    await DB.gantiSandiSendiri({ sandiLama, sandiBaru });
    await muatMenuM8();
    tampilkanToast('Kata sandi berhasil diperbarui. Gunakan kata sandi baru saat login berikutnya.', 'sukses');
  });
}
// ===== AKHIR BLOK: DNC_M8_PROFIL_SANDI =====

// ===== BLOK: DNC_BOOT =====
function pasangSemuaEvent() {
  // Mode Publik (Guest) & Overlay Auth
  document.getElementById('btn-tutup-auth-overlay')?.addEventListener('click', tutupAuthOverlay);
  ['btn-guest-masuk-desktop', 'btn-guest-masuk-hp', 'btn-guest-masuk-bar'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => bukaAuthOverlay('masuk'));
  });
  ['btn-guest-daftar-desktop', 'btn-guest-daftar-hp', 'btn-guest-daftar-bar'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => bukaAuthOverlay('daftar'));
  });

  // Auth & Login
  document.getElementById('btn-buka-lupa-sandi')?.addEventListener('click', () => {
    const emailLogin = document.getElementById('login-email')?.value.trim() || '';
    const elLupa = document.getElementById('lupa-email');
    if (elLupa && emailLogin) elLupa.value = emailLogin;
    alihkanTabAuth('lupa');
  });
  document.getElementById('btn-lupa-kembali-login')?.addEventListener('click', () => alihkanTabAuth('masuk'));
  document.getElementById('form-lupa-sandi')?.addEventListener('submit', prosesLupaKataSandi);
  document.getElementById('btn-buka-daftar').addEventListener('click', () => {
    stateMemori.bukaUpgradeSetelahDaftar = false;
    alihkanTabAuth('daftar');
  });
  document.getElementById('btn-login-daftar-gratis')?.addEventListener('click', () => {
    stateMemori.bukaUpgradeSetelahDaftar = false;
    alihkanTabAuth('daftar');
    document.getElementById('daftar-nama')?.focus();
  });
  document.getElementById('btn-login-mulai-upgrade')?.addEventListener('click', () => {
    stateMemori.bukaUpgradeSetelahDaftar = true;
    alihkanTabAuth('daftar');
    tampilkanToast('Daftar akun Gratis terlebih dahulu, lalu modal Upgrade Premium QRIS akan terbuka otomatis.', 'info');
    document.getElementById('daftar-nama')?.focus();
  });
  document.getElementById('btn-kembali-login').addEventListener('click', () => {
    stateMemori.bukaUpgradeSetelahDaftar = false;
    alihkanTabAuth('masuk');
  });
  document.getElementById('daftar-provinsi')?.addEventListener('change', function () {
    if (this.value) {
      const nama = cariPresetProvinsi(this.value)?.pn || '';
      stateMemori.lokasiCuacaLogin = { kode_provinsi: this.value, nama_provinsi: nama, sumber: 'Pilihan Pendaftaran' };
      simpanProvinsiTerakhirLokal(this.value, nama);
      renderWidgetCuacaLogin(this.value);
    }
  });
  document.getElementById('btn-cuaca-deteksi-lokasi')?.addEventListener('click', () => {
    deteksiLokasiCuacaPerangkat(true).catch(() => {});
  });
  document.getElementById('dnc-cuaca-pilih-prov')?.addEventListener('change', function () {
    const kode = String(this.value || '').trim().slice(0, 2);
    if (!kode) {
      stateMemori.lokasiCuacaLogin = { kode_provinsi: '', nama_provinsi: '', sumber: '' };
      deteksiLokasiCuacaPerangkat(true).catch(() => {});
      return;
    }
    const nama = cariPresetProvinsi(kode)?.pn || '';
    stateMemori.lokasiCuacaLogin = { kode_provinsi: kode, nama_provinsi: nama, sumber: 'Pilihan Manual' };
    simpanProvinsiTerakhirLokal(kode, nama);
    renderWidgetCuacaLogin(kode);
  });
  document.getElementById('qris-catatan-bayar')?.addEventListener('input', perbaruiTautanWaPanelQris);
  document.getElementById('qris-wa-nomor-tampil')?.addEventListener('click', bukaWhatsappKonfirmasiQris);
  document.getElementById('btn-qris-kirim-wa')?.addEventListener('click', bukaWhatsappKonfirmasiQris);
  document.getElementById('btn-qris-konfirmasi-bayar')?.addEventListener('click', prosesKonfirmasiBayarQris);
  document.getElementById('btn-qris-cek-status')?.addEventListener('click', prosesCekStatusQris);
  document.getElementById('btn-qris-ke-login')?.addEventListener('click', () => {
    stateMemori.pendaftaranPending = null;
    const catEl = document.getElementById('qris-catatan-bayar');
    if (catEl) catEl.value = '';
    alihkanTabAuth('masuk');
  });
  document.getElementById('form-login').addEventListener('submit', prosesLogin);
  document.getElementById('form-daftar').addEventListener('submit', prosesDaftarPeserta);
  document.getElementById('btn-eye-login').addEventListener('click', function () { togglePassword('login-password', this); });
  document.getElementById('btn-eye-daftar').addEventListener('click', function () { togglePassword('daftar-password', this); });
  document.getElementById('btn-profil-desktop')?.addEventListener('click', () => bukaMenu('dnc-m8'));
  document.getElementById('btn-profil-hp')?.addEventListener('click', () => bukaMenu('dnc-m8'));
  document.getElementById('form-m8-ganti-sandi')?.addEventListener('submit', prosesGantiKataSandi);
  document.getElementById('btn-eye-m8-lama')?.addEventListener('click', function () { togglePassword('m8-sandi-lama', this); });
  document.getElementById('btn-eye-m8-baru')?.addEventListener('click', function () { togglePassword('m8-sandi-baru', this); });
  document.getElementById('btn-eye-m8-konfirmasi')?.addEventListener('click', function () { togglePassword('m8-sandi-konfirmasi', this); });
  document.getElementById('btn-keluar-desktop').addEventListener('click', prosesKeluar);
  document.getElementById('btn-keluar-hp').addEventListener('click', prosesKeluar);

  // Overlay, Modal & Lightbox Zoom Gambar
  document.getElementById('btn-lightbox-tutup')?.addEventListener('click', tutupLightboxGambar);
  document.getElementById('dnc-lightbox')?.addEventListener('click', e => {
    if (e.target.id === 'dnc-lightbox') tutupLightboxGambar();
  });
  document.addEventListener('click', e => {
    const imgZoom = e.target.closest('[data-dnc-zoom-src]');
    if (!imgZoom) return;
    const src = imgZoom.getAttribute('data-dnc-zoom-src') || '';
    if (!src) return;
    e.preventDefault();
    e.stopPropagation();
    bukaLightboxGambar(src, imgZoom.getAttribute('data-dnc-zoom-caption') || '');
  });
  document.getElementById('btn-modal-tutup').addEventListener('click', tutupModal);
  document.getElementById('dnc-modal').addEventListener('click', e => {
    if (e.target.id === 'dnc-modal') tutupModal();
  });
  document.getElementById('btn-sheet-tutup').addEventListener('click', () => {
    document.getElementById('dnc-sheet-lainnya').classList.add('dnc-disembunyikan');
  });
  document.getElementById('dnc-sheet-lainnya').addEventListener('click', e => {
    if (e.target.id === 'dnc-sheet-lainnya') e.target.classList.add('dnc-disembunyikan');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const lightboxEl = document.getElementById('dnc-lightbox');
      const modalEl = document.getElementById('dnc-modal');
      const sheetEl = document.getElementById('dnc-sheet-lainnya');
      if (lightboxEl && !lightboxEl.classList.contains('dnc-disembunyikan')) {
        tutupLightboxGambar();
      } else if (modalEl && !modalEl.classList.contains('dnc-disembunyikan')) {
        tutupModal();
      } else if (sheetEl && !sheetEl.classList.contains('dnc-disembunyikan')) {
        sheetEl.classList.add('dnc-disembunyikan');
      } else if (stateMemori.authOverlayTerbuka) {
        tutupAuthOverlay();
      }
    }
  });

  // M1 Dashboard
  document.getElementById('btn-m1-muat-ulang').addEventListener('click', async function () {
    await denganLoading(this, 'Memuat...', () => muatMenuM1(true));
  });

  // M3 Paket Tryout & Subtab Bank Soal / Gambar
  document.getElementById('btn-m3-tambah').addEventListener('click', () => bukaModalFormPaket(null));
  const btnM3UploadPaket = document.getElementById('btn-m3-upload-paket');
  if (btnM3UploadPaket) btnM3UploadPaket.addEventListener('click', () => bukaModalUploadPaketSoal(null));
  ['m3-cari', 'm3-filter-jenis', 'm3-filter-akses', 'm3-filter-status'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'm3-cari' ? 'input' : 'change', renderTabelM3);
  });
  document.getElementById('tab-m3-paket')?.addEventListener('click', () => switchSubtabM3('paket'));
  document.getElementById('tab-m3-soal')?.addEventListener('click', () => switchSubtabM3('soal'));
  ['m3-soal-cari', 'm3-soal-filter-paket', 'm3-soal-filter-subtes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'm3-soal-cari' ? 'input' : 'change', renderTabelBankSoalM3);
  });
  document.getElementById('btn-m3-soal-butuh-gambar')?.addEventListener('click', () => {
    stateMemori.m3FilterButuhGambar = !stateMemori.m3FilterButuhGambar;
    renderTabelBankSoalM3();
  });
  document.getElementById('btn-m3-soal-tambah')?.addEventListener('click', () => bukaModalFormSoal(null));

  // M4 Ruang Ujian CAT
  document.getElementById('btn-m4-muat-ulang').addEventListener('click', async function () {
    await denganLoading(this, 'Menyegarkan...', () => muatMenuM4(true));
  });
  document.getElementById('btn-m4-ragu').addEventListener('click', async () => {
    const cat = stateMemori.catAktif;
    const soal = cat.daftarSoal[cat.indeks];
    if (!soal) return;
    const st = cat.jawabanMap[soal.soal_id] || { jawaban_dipilih: '', tandai_ragu: false };
    st.tandai_ragu = !st.tandai_ragu;
    cat.jawabanMap[soal.soal_id] = st;
    renderSoalCATAktif();
    await simpanAutosaveSekarang(soal.soal_id);
  });
  document.getElementById('btn-m4-sebelumnya').addEventListener('click', () => {
    if (stateMemori.catAktif.indeks > 0) {
      stateMemori.catAktif.indeks--;
      renderSoalCATAktif();
    }
  });
  document.getElementById('btn-m4-lewati').addEventListener('click', () => {
    const cat = stateMemori.catAktif;
    if (cat.indeks < cat.daftarSoal.length - 1) {
      cat.indeks++;
      renderSoalCATAktif();
    }
  });
  document.getElementById('btn-m4-simpan-lanjut').addEventListener('click', async () => {
    const cat = stateMemori.catAktif;
    const soal = cat.daftarSoal[cat.indeks];
    if (soal) await simpanAutosaveSekarang(soal.soal_id);
    if (cat.indeks < cat.daftarSoal.length - 1) {
      cat.indeks++;
      renderSoalCATAktif();
    } else {
      tampilkanToast('Anda berada di nomor soal terakhir. Klik Selesai Ujian jika sudah yakin.', 'info');
    }
  });
  document.getElementById('btn-m4-selesai').addEventListener('click', async () => {
    const cat = stateMemori.catAktif;
    if (!cat.sesi) return;
    const total = cat.daftarSoal.length;
    const terjawab = Object.values(cat.jawabanMap).filter(x => x.jawaban_dipilih).length;
    const ragu = Object.values(cat.jawabanMap).filter(x => x.tandai_ragu).length;
    const belum = total - terjawab;
    const ya = await konfirmasiAksi(
      'Selesaikan Ujian Sekarang?',
      `Ringkasan: ${terjawab} terjawab, ${belum} belum dijawab, dan ${ragu} ditandai ragu-ragu. Setelah dikirim, jawaban tidak dapat diubah lagi.`,
      'Ya, Kirim & Nilai'
    );
    if (ya) await eksekusiSelesaiCAT('Selesai');
  });

  // Anti pindah tab saat CAT berlangsung
  document.addEventListener('visibilitychange', () => {
    const sesi = stateMemori.catAktif.sesi;
    if (document.hidden && sesi) {
      sesi.jumlah_pelanggaran_tab = (Number(sesi.jumlah_pelanggaran_tab) || 0) + 1;
      const elCat = document.getElementById('m4-catatan-tab');
      if (elCat) elCat.textContent = `Peringatan pindah tab: ${sesi.jumlah_pelanggaran_tab} kali`;
      DB.catatPelanggaranTab(sesi.id, sesi.jumlah_pelanggaran_tab).catch(() => {});
      tampilkanToast(`Peringatan: Perpindahan tab terdeteksi (${sesi.jumlah_pelanggaran_tab}x).`, 'peringatan');
    }
  });

  // M5 Monitoring & Rekap
  const setSubtabM5 = mode => {
    subtabM5 = mode;
    document.getElementById('tab-m5-monitoring').classList.toggle('aktif', mode === 'monitoring');
    document.getElementById('tab-m5-rekap').classList.toggle('aktif', mode === 'rekap');
    document.getElementById('m5-panel-monitoring').classList.toggle('dnc-disembunyikan', mode !== 'monitoring');
    document.getElementById('m5-panel-rekap').classList.toggle('dnc-disembunyikan', mode !== 'rekap');
  };
  document.getElementById('tab-m5-monitoring').addEventListener('click', () => setSubtabM5('monitoring'));
  document.getElementById('tab-m5-rekap').addEventListener('click', () => setSubtabM5('rekap'));
  document.getElementById('btn-m5-muat-ulang').addEventListener('click', async function () {
    await denganLoading(this, 'Memuat...', () => muatMenuM5(true));
  });
  document.getElementById('btn-m5-ekspor-csv').addEventListener('click', eksporRekapCsvM5);
  ['m5-cari', 'm5-filter-paket', 'm5-filter-formasi', 'm5-filter-status'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'm5-cari' ? 'input' : 'change', renderTabelM5);
  });

  // M6 Pembahasan, Peringkat & Sertifikat
  const setSubtabM6 = mode => {
    ['riwayat', 'peringkat', 'sertifikat'].forEach(k => {
      document.getElementById(`tab-m6-${k}`).classList.toggle('aktif', k === mode);
      document.getElementById(`m6-panel-${k}`).classList.toggle('dnc-disembunyikan', k !== mode);
    });
  };
  document.getElementById('tab-m6-riwayat').addEventListener('click', () => setSubtabM6('riwayat'));
  document.getElementById('tab-m6-peringkat').addEventListener('click', () => setSubtabM6('peringkat'));
  document.getElementById('tab-m6-sertifikat').addEventListener('click', () => setSubtabM6('sertifikat'));
  document.getElementById('btn-m6-muat-ulang').addEventListener('click', async function () {
    await denganLoading(this, 'Memuat...', () => muatMenuM6(true));
  });
  ['m6-rank-paket', 'm6-rank-formasi', 'm6-rank-instansi'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener(id === 'm6-rank-instansi' ? 'input' : 'change', renderPeringkatM6);
  });
  document.getElementById('m6-sertifikat-sesi').addEventListener('change', e => renderPratinjauSertifikat(e.target.value));
  document.getElementById('btn-m6-cetak-sertifikat').addEventListener('click', () => {
    const user = stateMemori.userAktif;
    if (!user) {
      bukaAuthOverlay('masuk');
      tampilkanToast('Silakan masuk terlebih dahulu untuk mencetak sertifikat.', 'info');
      return;
    }
    if (user.role === 'peserta' && !isPesertaPremium(user)) {
      bukaModalUpgradePremium('Cetak Sertifikat & Transkrip Nilai SKD khusus untuk akun Peserta Premium.');
      return;
    }
    if (!document.getElementById('m6-sertifikat-sesi').value) {
      tampilkanToast('Pilih sesi selesai terlebih dahulu.', 'peringatan');
      return;
    }
    window.print();
  });

  // M7 Pengguna, Sistem & Referal
  const setSubtabM7 = mode => {
    document.getElementById('tab-m7-pengguna')?.classList.toggle('aktif', mode === 'pengguna');
    document.getElementById('tab-m7-sistem')?.classList.toggle('aktif', mode === 'sistem');
    document.getElementById('tab-m7-referal')?.classList.toggle('aktif', mode === 'referal');
    document.getElementById('m7-panel-pengguna')?.classList.toggle('dnc-disembunyikan', mode !== 'pengguna');
    document.getElementById('m7-panel-sistem')?.classList.toggle('dnc-disembunyikan', mode !== 'sistem');
    document.getElementById('m7-panel-referal')?.classList.toggle('dnc-disembunyikan', mode !== 'referal');
    if (mode === 'referal') muatPanelReferalM7(false);
  };
  document.getElementById('tab-m7-pengguna')?.addEventListener('click', () => setSubtabM7('pengguna'));
  document.getElementById('tab-m7-sistem')?.addEventListener('click', () => setSubtabM7('sistem'));
  document.getElementById('tab-m7-referal')?.addEventListener('click', () => setSubtabM7('referal'));
  document.getElementById('btn-m7-tambah-pengguna').addEventListener('click', () => bukaModalFormPengguna(null));
  document.getElementById('m7-cari').addEventListener('input', renderTabelPenggunaM7);
  document.getElementById('m7-filter-role').addEventListener('change', renderTabelPenggunaM7);
  document.getElementById('m7-filter-tier')?.addEventListener('change', renderTabelPenggunaM7);
  ['m7-qris-nominal', 'm7-qris-harga-asli', 'm7-qris-label-promo'].forEach(idEl => {
    document.getElementById(idEl)?.addEventListener('input', perbaruiPratinjauPromoQrisM7);
  });
  document.getElementById('m7-qris-file')?.addEventListener('change', async function () {
    const file = this.files && this.files[0];
    if (!file) return;
    try {
      const dataUrl = await kompresGambarKeDataUrl(file);
      stateMemori.qrisDraftDataUrl = dataUrl;
      renderKartuQrisM7(false);
      tampilkanToast('Pratinjau gambar QRIS siap. Klik Simpan Pengaturan QRIS.', 'info');
    } catch (err) {
      this.value = '';
      tampilkanToast(err.message || 'Gagal memproses gambar QRIS.', 'error');
    }
  });
  document.getElementById('btn-m7-simpan-qris')?.addEventListener('click', async function () {
    const nominal = String(Math.max(0, Math.round(Number(document.getElementById('m7-qris-nominal')?.value) || 0)));
    const hargaAsli = String(Math.max(0, Math.round(Number(document.getElementById('m7-qris-harga-asli')?.value) || 0)));
    const labelPromo = (document.getElementById('m7-qris-label-promo')?.value || '').trim();
    const waAdminRaw = (document.getElementById('m7-qris-wa-admin')?.value || '').trim();
    const waAdmin = waAdminRaw ? normalisasiNomorWa(waAdminRaw) : '';
    const instruksi = (document.getElementById('m7-qris-instruksi')?.value || '').trim();
    const gambarFinal = stateMemori.qrisDraftDataUrl !== undefined
      ? stateMemori.qrisDraftDataUrl
      : (stateMemori.pengaturan.qris_gambar_data || '');
    await denganLoading(this, 'Menyimpan...', async () => {
      await DB.simpanBanyakPengaturan({
        qris_gambar_data: gambarFinal,
        qris_nominal: nominal,
        qris_harga_asli: hargaAsli,
        qris_label_promo: labelPromo,
        qris_wa_admin: waAdmin,
        qris_instruksi: instruksi || 'Scan barcode QRIS sesuai nominal, kirim bukti transfer ke WhatsApp Admin, lalu klik Saya Sudah Transfer untuk aktivasi akun Premium.'
      });
      stateMemori.qrisDraftDataUrl = undefined;
      const inpFile = document.getElementById('m7-qris-file');
      if (inpFile) inpFile.value = '';
      renderKartuQrisM7(true);
      perbaruiHargaPremiumLogin();
      tampilkanToast(gambarFinal ? 'Pengaturan QRIS & harga promo berhasil disimpan dan langsung aktif.' : 'Pengaturan harga promo & instruksi Upgrade Premium disimpan.', 'sukses');
    });
  });

  // Event Sub-tab Referal & Klaim Komisi (M7 Admin)
  document.getElementById('form-m7-ref-pengaturan')?.addEventListener('submit', async e => {
    e.preventDefault();
    const aktif = document.getElementById('m7-ref-aktif')?.value === 'false' ? 'false' : 'true';
    const komisi = Math.max(0, Math.round(Number(document.getElementById('m7-ref-komisi')?.value) || 0));
    const minKlaim = Math.max(0, Math.round(Number(document.getElementById('m7-ref-min-klaim')?.value) || 0));
    const tglMulai = Math.min(28, Math.max(1, Math.round(Number(document.getElementById('m7-ref-tgl-mulai')?.value) || 1)));
    const tglSelesai = Math.min(28, Math.max(1, Math.round(Number(document.getElementById('m7-ref-tgl-selesai')?.value) || 5)));
    if (tglSelesai < tglMulai) {
      tampilkanToast('Tanggal selesai klaim tidak boleh lebih kecil dari tanggal mulai.', 'peringatan');
      return;
    }
    const syaratTier = document.getElementById('m7-ref-syarat-tier')?.value === 'Premium' ? 'Premium' : 'Semua';
    const catatan = (document.getElementById('m7-ref-catatan')?.value || '').trim();
    const btn = document.getElementById('btn-m7-simpan-ref');
    await denganLoading(btn, 'Menyimpan...', async () => {
      await DB.simpanBanyakPengaturan({
        ref_aktif: aktif,
        ref_komisi_nominal: String(komisi),
        ref_min_klaim: String(minKlaim),
        ref_klaim_tgl_mulai: String(tglMulai),
        ref_klaim_tgl_selesai: String(tglSelesai),
        ref_syarat_tier: syaratTier,
        ref_catatan: catatan
      });
      isiFormPengaturanReferalM7();
      renderKpiDanTabelReferalM7();
      tampilkanToast('Pengaturan Program Referal & jendela klaim berhasil disimpan.', 'sukses');
    });
  });
  document.getElementById('btn-m7-ref-muat-ulang')?.addEventListener('click', async function () {
    await denganLoading(this, 'Memuat...', async () => {
      await muatPanelReferalM7(true);
      tampilkanToast('Data referal & klaim komisi diperbarui.', 'info');
    });
  });
  document.getElementById('m7-ref-cari')?.addEventListener('input', renderKpiDanTabelReferalM7);
  document.getElementById('m7-ref-filter-status')?.addEventListener('change', renderKpiDanTabelReferalM7);
  document.getElementById('m7-tbody-ref-klaim')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-aksi]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const aksi = btn.getAttribute('data-aksi');
    if (aksi === 'setujui-klaim') bukaModalProsesKlaimRefM7(id, 'Disetujui');
    else if (aksi === 'tolak-klaim') bukaModalProsesKlaimRefM7(id, 'Ditolak');
  });

  // Event Panel Referal & Komisi Saya (M8 Peserta) + Input Daftar Kode Referal
  document.getElementById('btn-m8-ref-muat-ulang')?.addEventListener('click', async function () {
    await denganLoading(this, 'Menyegarkan...', async () => {
      await renderPanelReferalM8(true);
      tampilkanToast('Ringkasan referal & komisi diperbarui.', 'info');
    });
  });
  const setSubtabM8Ref = mode => {
    document.getElementById('tab-m8-ref-undangan')?.classList.toggle('aktif', mode === 'undangan');
    document.getElementById('tab-m8-ref-klaim')?.classList.toggle('aktif', mode === 'klaim');
    document.getElementById('m8-ref-panel-undangan')?.classList.toggle('dnc-disembunyikan', mode !== 'undangan');
    document.getElementById('m8-ref-panel-klaim')?.classList.toggle('dnc-disembunyikan', mode !== 'klaim');
  };
  document.getElementById('tab-m8-ref-undangan')?.addEventListener('click', () => setSubtabM8Ref('undangan'));
  document.getElementById('tab-m8-ref-klaim')?.addEventListener('click', () => setSubtabM8Ref('klaim'));
  document.getElementById('daftar-kode-referal')?.addEventListener('input', function () {
    const bersih = normalisasiKodeReferal(this.value);
    if (this.value !== bersih) this.value = bersih;
    sinkronkanInputReferalDaftar();
  });
  document.getElementById('btn-m7-hapus-qris')?.addEventListener('click', async function () {
    const ya = await konfirmasiAksi('Hapus Barcode QRIS Upgrade?', 'Gambar barcode QRIS akan dihapus dari modal Upgrade Premium (peserta tetap dapat melihat instruksi & menghubungi WhatsApp Admin).', 'Ya, Hapus');
    if (!ya) return;
    await denganLoading(this, 'Menghapus...', async () => {
      await DB.simpanBanyakPengaturan({ qris_gambar_data: '' });
      stateMemori.qrisDraftDataUrl = undefined;
      const inpFile = document.getElementById('m7-qris-file');
      if (inpFile) inpFile.value = '';
      renderKartuQrisM7(true);
      tampilkanToast('Barcode QRIS Upgrade berhasil dihapus.', 'sukses');
    });
  });

  document.getElementById('form-m7-pengaturan').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('btn-m7-simpan-set');
    const nama = document.getElementById('set-nama-lembaga').value.trim();
    if (!nama) {
      tampilkanToast('Nama lembaga penyelenggara wajib diisi.', 'peringatan');
      return;
    }

    const daftarUrlFasilitas = [
      ['URL Cloudflare Worker R2', 'set-r2-worker-url'],
      ['Tautan E-Book Gratis', 'set-ebook-gratis-url'],
      ['Tautan Grup Gratis', 'set-grup-gratis-url'],
      ['Tautan Ebook Premium', 'set-ebook-vip-url'],
      ['Tautan Tryout Premium', 'set-grup-vip-url']
    ];
    for (const [labelUrl, idUrl] of daftarUrlFasilitas) {
      const mentah = (document.getElementById(idUrl)?.value || '').trim();
      if (mentah && !sanitasiUrlEksternal(mentah)) {
        tampilkanToast(`${labelUrl} harus diawali http:// atau https://.`, 'peringatan');
        document.getElementById(idUrl)?.focus();
        return;
      }
    }

    await denganLoading(btn, 'Menyimpan...', async () => {
      const gasUrl = (document.getElementById('set-gas-url')?.value || '').trim();
      const r2WorkerUrl = sanitasiUrlEksternal(document.getElementById('set-r2-worker-url')?.value || '').replace(/\/+$/, '');
      await DB.simpanBanyakPengaturan({
        nama_lembaga: nama,
        pg_twk_umum: document.getElementById('set-pg-twk').value || '65',
        pg_tiu_umum: document.getElementById('set-pg-tiu').value || '80',
        pg_tkp_umum: document.getElementById('set-pg-tkp').value || '166',
        pg_cumlaude_tiu: document.getElementById('set-pg-cumlaude-tiu').value || '85',
        pg_cumlaude_total: document.getElementById('set-pg-cumlaude-total').value || '311',
        gas_reset_sandi_url: gasUrl,
        r2_worker_url: r2WorkerUrl,
        ebook_gratis_judul: (document.getElementById('set-ebook-gratis-judul')?.value || '').trim() || 'E-Book Ringkasan Materi SKD',
        ebook_gratis_url: sanitasiUrlEksternal(document.getElementById('set-ebook-gratis-url')?.value || ''),
        grup_gratis_judul: (document.getElementById('set-grup-gratis-judul')?.value || '').trim() || 'Grup Belajar CPNS Gratis',
        grup_gratis_url: sanitasiUrlEksternal(document.getElementById('set-grup-gratis-url')?.value || ''),
        ebook_vip_judul: (document.getElementById('set-ebook-vip-judul')?.value || '').trim() || 'Ebook Premium',
        ebook_vip_url: sanitasiUrlEksternal(document.getElementById('set-ebook-vip-url')?.value || ''),
        grup_vip_judul: (document.getElementById('set-grup-vip-judul')?.value || '').trim() || 'Tryout Premium',
        grup_vip_url: sanitasiUrlEksternal(document.getElementById('set-grup-vip-url')?.value || '')
      });
      stateMemori.sudahDimuat.m1 = false;
      tampilkanToast('Pengaturan sistem & fasilitas peserta berhasil disimpan.', 'sukses');
    });
  });

  // M7 Pemilih Wilayah Berjenjang BMKG (Provinsi -> Kab/Kota -> Kecamatan -> Kelurahan/Desa)
  document.getElementById('set-bmkg-provinsi')?.addEventListener('change', async function () {
    const selKab = document.getElementById('set-bmkg-kabkota');
    const selKec = document.getElementById('set-bmkg-kecamatan');
    const selDesa = document.getElementById('set-bmkg-desa');
    isiOpsiSelectWilayah(selKec, [], 'Pilih kab/kota dahulu...');
    isiOpsiSelectWilayah(selDesa, [], 'Pilih kecamatan dahulu...');
    if (!this.value) {
      isiOpsiSelectWilayah(selKab, [], 'Pilih provinsi dahulu...');
      return;
    }
    isiOpsiSelectWilayah(selKab, [], 'Memuat kab/kota...');
    const daftarKab = await ambilDaftarWilayahBMKG('kabkota', this.value);
    isiOpsiSelectWilayah(selKab, daftarKab, 'Pilih Kabupaten / Kota...');
  });

  document.getElementById('set-bmkg-kabkota')?.addEventListener('change', async function () {
    const selKec = document.getElementById('set-bmkg-kecamatan');
    const selDesa = document.getElementById('set-bmkg-desa');
    isiOpsiSelectWilayah(selDesa, [], 'Pilih kecamatan dahulu...');
    if (!this.value) {
      isiOpsiSelectWilayah(selKec, [], 'Pilih kab/kota dahulu...');
      return;
    }
    isiOpsiSelectWilayah(selKec, [], 'Memuat kecamatan...');
    const daftarKec = await ambilDaftarWilayahBMKG('kecamatan', this.value);
    isiOpsiSelectWilayah(selKec, daftarKec, 'Pilih Kecamatan...');
  });

  document.getElementById('set-bmkg-kecamatan')?.addEventListener('change', async function () {
    const selDesa = document.getElementById('set-bmkg-desa');
    if (!this.value) {
      isiOpsiSelectWilayah(selDesa, [], 'Pilih kecamatan dahulu...');
      return;
    }
    isiOpsiSelectWilayah(selDesa, [], 'Memuat kelurahan/desa...');
    const daftarDesa = await ambilDaftarWilayahBMKG('desa', this.value);
    isiOpsiSelectWilayah(selDesa, daftarDesa, 'Pilih Kelurahan / Desa...');
  });

  document.getElementById('set-bmkg-desa')?.addEventListener('change', function () {
    if (this.value) {
      document.getElementById('set-bmkg-adm4').value = this.value;
    }
  });

  document.getElementById('btn-m7-simpan-auto-bmkg')?.addEventListener('click', async function () {
    const adm4 = document.getElementById('set-bmkg-adm4').value.trim();
    if (!adm4) {
      tampilkanToast('Pilih wilayah atau isi Kode Wilayah ADM4 BMKG terlebih dahulu.', 'peringatan');
      return;
    }
    const autoAktif = document.getElementById('set-bmkg-auto-aktif')?.checked ? 'true' : 'false';
    const jamTarik = normalisasiJamTarikBMKG(document.getElementById('set-bmkg-jam-tarik')?.value || '06:00');
    const prevAktif = String(stateMemori.pengaturan?.bmkg_auto_aktif || 'false');
    const prevJam = normalisasiJamTarikBMKG(stateMemori.pengaturan?.bmkg_jam_tarik || '06:00');
    const jadwalBerubah = (autoAktif !== prevAktif) || (jamTarik !== prevJam);

    await denganLoading(this, 'Menyimpan...', async () => {
      const payloadSet = {
        bmkg_kode_adm4: adm4,
        bmkg_auto_aktif: autoAktif,
        bmkg_jam_tarik: jamTarik
      };
      if (jadwalBerubah) {
        payloadSet.bmkg_terakhir_auto_tgl = '';
        try { localStorage.removeItem('dnc_bmkg_auto_tgl'); } catch (_) {}
        stateMemori.bmkgAutoLog = { status: '', waktu: '', pesan: '' };
      }
      await DB.simpanBanyakPengaturan(payloadSet);
      isiFormPengaturanM7(false);
      aturJadwalAutoSyncBMKG();
      tampilkanToast(
        autoAktif === 'true'
          ? `Jadwal penarikan otomatis 38 provinsi aktif setiap hari pukul ${jamTarik} WIB.`
          : 'Penarikan otomatis harian BMKG dinonaktifkan.',
        'sukses'
      );
    });
  });

  document.getElementById('btn-m7-sync-semua-prov')?.addEventListener('click', async function () {
    await denganLoading(this, 'Menarik 38 Provinsi...', async () => {
      const res = await sinkronkanCuaca38Provinsi({
        pemicu: 'Manual',
        jadwalJam: '',
        tampilkanProgres: true
      });
      isiFormPengaturanM7(false);
      tampilkanToast(
        res.gagalProv === 0
          ? `Berhasil menarik cuaca 38/38 provinsi (${res.totalBaris} baris • ${res.sumberLabel || 'tersimpan'}).`
          : `Penarikan selesai: ${res.berhasilProv}/38 provinsi berhasil (${res.gagalProv} gagal • ${res.sumberLabel || 'fallback'}).`,
        res.gagalProv === 0 ? 'sukses' : 'peringatan'
      );
    });
  });

  document.getElementById('btn-m7-sync-bmkg').addEventListener('click', async function () {
    const adm4 = document.getElementById('set-bmkg-adm4').value.trim();
    await denganLoading(this, 'Menarik 1 Wilayah...', async () => {
      const hasil = await sinkronkanCuacaBMKGManual(adm4);
      isiFormPengaturanM7(false);
      tampilkanToast(`Sinkronisasi 1 wilayah default berhasil (${hasil.length} hari prakiraan disimpan).`, 'sukses');
    });
  });

  document.getElementById('m7-bmkg-pilih-semua')?.addEventListener('change', function () {
    stateMemori.bmkgRiwayatDipilih.clear();
    if (this.checked) {
      for (const r of stateMemori.bmkgRiwayat) {
        if (r.id) stateMemori.bmkgRiwayatDipilih.add(r.id);
      }
    }
    renderTabelRiwayatBMKG();
  });

  document.getElementById('m7-tbody-riwayat-bmkg')?.addEventListener('change', function (e) {
    const cb = e.target.closest('.cek-riwayat-bmkg');
    if (!cb) return;
    const id = cb.dataset.id;
    if (!id) return;
    if (cb.checked) stateMemori.bmkgRiwayatDipilih.add(id);
    else stateMemori.bmkgRiwayatDipilih.delete(id);
    perbaruiBarAksiRiwayatBMKG();
  });

  document.getElementById('btn-m7-hapus-riwayat-bmkg')?.addEventListener('click', async function () {
    await denganLoading(this, 'Menghapus...', async () => {
      await hapusRiwayatBMKGTerpilih();
    });
  });

  // Hash navigation
  window.addEventListener('hashchange', () => {
    const target = (location.hash || '').replace('#', '') || 'dnc-m1';
    if (target !== stateMemori.menuAktif) bukaMenu(target);
  });
}

async function jalankanAplikasi() {
  renderIndikatorPreview();
  isiDropdownProvinsiDaftar();
  isiDropdownProvinsiCuacaLogin();
  pasangSemuaEvent();
  deteksiKodeReferalDariUrl();
  sinkronkanInputReferalDaftar();
  try {
    await inisialisasiSupabase();
    await Promise.all([muatPengaturanSistem(), muatCuacaBMKG()]);
    deteksiLokasiCuacaPerangkat(false).catch(() => {});

    // Pulihkan sesi Admin Supabase Auth otomatis saat mode produksi sebelum menjalankan auto-sync
    let adminDipulihkan = false;
    if (!IS_PREVIEW && supabaseClient) {
      const { data } = await supabaseClient.auth.getSession();
      const authUser = data?.session?.user;
      if (authUser) {
        const { data: profil } = await supabaseClient
          .from('pengguna')
          .select('*')
          .or(`id.eq.${authUser.id},email.eq.${authUser.email}`)
          .maybeSingle();
        if (profil && profil.role === 'admin' && profil.status_aktif) {
          adminDipulihkan = true;
          masukKeAplikasi(profil);
        }
      }
    }
    if (!adminDipulihkan) {
      await masukModePublik();
      aturJadwalAutoSyncBMKG();
    }
  } catch (e) {
    tampilkanToast(e.message || 'Gagal menginisialisasi koneksi aplikasi.', 'error');
  }
}

document.addEventListener('DOMContentLoaded', jalankanAplikasi);
// ===== AKHIR BLOK: DNC_BOOT =====
