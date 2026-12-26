// DigitalNetCare@copyright
// ===== BLOK: DNC_CONFIG =====
const IS_PREVIEW = true; // Ubah menjadi false SAAT DEPLOY PRODUKSI agar terhubung murni ke Supabase tanpa data dummy

// PASTE KREDENSIAL SUPABASE ANDA DI SINI (HANYA URL & ANON PUBLIC KEY, JANGAN PERNAH SERVICE_ROLE KEY)
const SUPABASE_URL = "https://PROJECT_REF_ANDA.supabase.co";
const SUPABASE_ANON_KEY = "ANON_PUBLIC_KEY_ANDA";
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
        const CACHE_DNC = 'dnc-cat-cpns-v1';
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

const DAFTAR_MENU = [
  { id: 'dnc-m1', label: 'Dashboard', pendek: 'Beranda', ikon: '#icon-dashboard', roles: ['admin', 'panitia', 'peserta'] },
  { id: 'dnc-m2', label: 'Bank Soal SKD', pendek: 'Bank Soal', ikon: '#icon-book', roles: ['admin', 'panitia'] },
  { id: 'dnc-m3', label: 'Paket & Jadwal', pendek: 'Paket', ikon: '#icon-package', roles: ['admin', 'panitia'] },
  { id: 'dnc-m4', label: 'Ruang Ujian CAT', pendek: 'Ujian CAT', ikon: '#icon-cat', roles: ['admin', 'peserta'] },
  { id: 'dnc-m5', label: 'Monitoring & Rekap', pendek: 'Monitoring', ikon: '#icon-monitor', roles: ['admin', 'panitia'] },
  { id: 'dnc-m6', label: 'Hasil & Peringkat', pendek: 'Peringkat', ikon: '#icon-award', roles: ['admin', 'panitia', 'peserta'] },
  { id: 'dnc-m7', label: 'Pengguna & Sistem', pendek: 'Sistem', ikon: '#icon-settings', roles: ['admin'] }
];

const stateMemori = {
  userAktif: null,
  menuAktif: 'dnc-m1',
  sudahDimuat: {},
  pengaturan: {
    nama_lembaga: 'Sistem Tryout CAT CPNS',
    pg_twk_umum: '65',
    pg_tiu_umum: '80',
    pg_tkp_umum: '166',
    pg_cumlaude_tiu: '85',
    pg_cumlaude_total: '311',
    bmkg_kode_adm4: '34.71.01.1001'
  },
  cuaca: [],
  pengguna: [],
  bankSoal: [],
  paketTryout: [],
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
        status_aktif: true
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
        status_aktif: true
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
    prakiraan_cuaca: [
      {
        id: buatUUID(),
        dibuat_pada: sekarang.toISOString(),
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
    pengaturan_sistem: [
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'nama_lembaga', nilai_pengaturan: 'Sistem Tryout CAT CPNS', keterangan: 'Nama lembaga penyelenggara', diperbarui_pada: kemarin.toISOString() },
      { id: buatUUID(), dibuat_pada: kemarin.toISOString(), kunci_pengaturan: 'bmkg_kode_adm4', nilai_pengaturan: '34.71.01.1001', keterangan: 'Kode wilayah ADM4 BMKG', diperbarui_pada: kemarin.toISOString() }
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

async function muatPengaturanSistem() {
  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    for (const row of memoriPreview.pengaturan_sistem) {
      stateMemori.pengaturan[row.kunci_pengaturan] = row.nilai_pengaturan;
    }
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
}

async function muatCuacaBMKG() {
  let rows = [];
  if (IS_PREVIEW) {
    await inisialisasiSupabase();
    rows = [...memoriPreview.prakiraan_cuaca].sort((a, b) => String(a.tanggal_prakiraan).localeCompare(String(b.tanggal_prakiraan)));
  } else {
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb
      .from('prakiraan_cuaca')
      .select('*')
      .order('tanggal_prakiraan', { ascending: true })
      .limit(10);
    if (!error && Array.isArray(data)) rows = data;
  }
  stateMemori.cuaca = rows;
  renderWidgetCuacaLogin();
  return rows;
}

function renderWidgetCuacaLogin() {
  const elWil = document.getElementById('dnc-cuaca-wilayah');
  const elIsi = document.getElementById('dnc-widget-cuaca-isi');
  const elSync = document.getElementById('dnc-cuaca-sinkron');
  if (!elIsi) return;

  const data = stateMemori.cuaca || [];
  if (!data.length) {
    if (elWil) elWil.textContent = 'Belum tersinkron';
    elIsi.innerHTML = `<div class="dnc-cuaca-kartu" style="grid-column:1/-1;"><div class="dnc-cuaca-kondisi">Prakiraan cuaca BMKG belum tersedia.</div><div class="dnc-cuaca-meta">Admin dapat menarik data dari Pengaturan Sistem.</div></div>`;
    if (elSync) elSync.textContent = '-';
    return;
  }

  const hariIniIso = new Date().toISOString().slice(0, 10);
  const besokIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const cariHariIni = data.find(r => r.tanggal_prakiraan === hariIniIso) || data[0];
  const cariBesok = data.find(r => r.tanggal_prakiraan === besokIso) || data[1] || data[0];

  if (elWil) elWil.textContent = cariHariIni.nama_wilayah || cariHariIni.kode_wilayah_adm4;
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

async function sinkronkanCuacaBMKGManual(adm4) {
  const kode = String(adm4 || '').trim();
  if (!kode) throw new Error('Kode wilayah ADM4 BMKG wajib diisi.');

  const url = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(kode)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal menghubungi API BMKG (HTTP ${res.status}). Periksa kode ADM4.`);
  const json = await res.json();
  const lokasi = json?.lokasi || {};
  const namaWilayah = [lokasi.desa || lokasi.kecamatan, lokasi.kotkab].filter(Boolean).join(', ') || kode;
  const blokCuaca = json?.data?.[0]?.cuaca || [];
  const flat = blokCuaca.flat();
  if (!flat.length) throw new Error('Data prakiraan cuaca BMKG kosong untuk kode wilayah tersebut.');

  const perTanggal = new Map();
  for (const item of flat) {
    const tgl = String(item.local_datetime || item.datetime || '').slice(0, 10);
    if (!tgl) continue;
    const jam = Number(String(item.local_datetime || '').slice(11, 13)) || 12;
    const slot = jam < 11 ? 'Pagi' : (jam < 16 ? 'Siang' : 'Malam');
    if (!perTanggal.has(tgl) || (jam >= 9 && jam <= 14)) {
      perTanggal.set(tgl, {
        kode_wilayah_adm4: kode,
        nama_wilayah: namaWilayah,
        tanggal_prakiraan: tgl,
        slot_waktu: slot,
        kondisi_cuaca: item.weather_desc || 'Cerah Berawan',
        kode_ikon_cuaca: String(item.weather ?? ''),
        suhu_celcius: Number(item.t) || 28,
        kelembapan_persen: Number(item.hu) || 75,
        disinkronkan_pada: new Date().toISOString()
      });
    }
  }
  const hasil = Array.from(perTanggal.values()).slice(0, 3);

  if (IS_PREVIEW) {
    memoriPreview.prakiraan_cuaca = hasil.map(r => ({ id: buatUUID(), dibuat_pada: new Date().toISOString(), ...r }));
    const idxSet = memoriPreview.pengaturan_sistem.findIndex(x => x.kunci_pengaturan === 'bmkg_kode_adm4');
    if (idxSet >= 0) memoriPreview.pengaturan_sistem[idxSet].nilai_pengaturan = kode;
    else memoriPreview.pengaturan_sistem.push({ id: buatUUID(), dibuat_pada: new Date().toISOString(), kunci_pengaturan: 'bmkg_kode_adm4', nilai_pengaturan: kode, keterangan: 'Kode ADM4 BMKG', diperbarui_pada: new Date().toISOString() });
    stateMemori.pengaturan.bmkg_kode_adm4 = kode;
    await muatCuacaBMKG();
    return hasil;
  }

  const sb = await inisialisasiSupabase();
  const { error: errSet } = await sb.from('pengaturan_sistem').upsert({
    kunci_pengaturan: 'bmkg_kode_adm4',
    nilai_pengaturan: kode,
    keterangan: 'Kode wilayah ADM4 BMKG harian',
    diperbarui_pada: new Date().toISOString()
  }, { onConflict: 'kunci_pengaturan' });
  if (errSet) throw new Error(terjemahkanErrorPg(errSet));

  const { error: errDel } = await sb.from('prakiraan_cuaca').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (errDel) throw new Error(terjemahkanErrorPg(errDel));

  const { error: errIns } = await sb.from('prakiraan_cuaca').insert(hasil);
  if (errIns) throw new Error(terjemahkanErrorPg(errIns));

  stateMemori.pengaturan.bmkg_kode_adm4 = kode;
  await muatCuacaBMKG();
  return hasil;
}

const DB = {
  async daftarPengguna() {
    if (IS_PREVIEW) return [...memoriPreview.pengguna];
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('pengguna').select('id,dibuat_pada,email,nama_lengkap,nomor_hp,role,instansi_tujuan,jenis_formasi,total_xp,status_aktif').order('dibuat_pada', { ascending: false }).limit(200);
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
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

  async imporBanyakSoal(daftarPayload) {
    if (IS_PREVIEW) {
      const kodeAda = new Set(memoriPreview.bank_soal.map(s => teks(s.kode_soal)));
      const masuk = [];
      for (const p of daftarPayload) {
        if (kodeAda.has(teks(p.kode_soal))) continue;
        kodeAda.add(teks(p.kode_soal));
        const item = { id: buatUUID(), dibuat_pada: new Date().toISOString(), ...p };
        memoriPreview.bank_soal.unshift(item);
        masuk.push(item);
      }
      return masuk;
    }
    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.from('bank_soal').insert(daftarPayload).select();
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data || [];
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
    if (idEdit) {
      const { data, error } = await sb.from('paket_tryout').update(payload).eq('id', idEdit).select().single();
      if (error) throw new Error(terjemahkanErrorPg(error));
      return data;
    }
    const { data, error } = await sb.from('paket_tryout').insert(payload).select().single();
    if (error) throw new Error(terjemahkanErrorPg(error));
    return data;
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
          url_gambar: s.url_gambar,
          opsi_a: s.opsi_a,
          opsi_b: s.opsi_b,
          opsi_c: s.opsi_c,
          opsi_d: s.opsi_d,
          opsi_e: s.opsi_e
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
    const sekarang = new Date();
    const batas = new Date(sekarang.getTime() + Number(paket.durasi_menit || 100) * 60000);
    const sesiSebelumnya = (await this.daftarSesi(peserta.id)).filter(s => s.paket_id === paket.id && s.status_sesi !== 'Direset');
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
        <span>Admin: <code>admin@catcpns.dnc</code> / <code>admin123</code> (pilih Admin Sistem)</span>
        <span>Peserta: <code>nadia.putri@email.id</code> / <code>peserta123</code> (pilih Peserta Tryout)</span>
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
  const formDaftar = document.getElementById('form-daftar');
  const btnMasuk = document.getElementById('btn-tab-masuk');
  const btnDaftar = document.getElementById('btn-tab-daftar');
  const isMasuk = mode === 'masuk';
  formMasuk.classList.toggle('dnc-disembunyikan', !isMasuk);
  formDaftar.classList.toggle('dnc-disembunyikan', isMasuk);
  btnMasuk.classList.toggle('aktif', isMasuk);
  btnDaftar.classList.toggle('aktif', !isMasuk);
  btnMasuk.setAttribute('aria-selected', String(isMasuk));
  btnDaftar.setAttribute('aria-selected', String(!isMasuk));
}

async function prosesLogin(e) {
  e.preventDefault();
  const peran = document.getElementById('login-peran').value;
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
        u => teks(u.email) === email && u.role === peran && u.password_hash === sandiHash
      );
      if (!user) throw new Error('Email, kata sandi, atau peran tidak cocok.');
      if (!user.status_aktif) throw new Error('Akun ini sedang dinonaktifkan.');
      masukKeAplikasi(user);
      return;
    }

    const sb = await inisialisasiSupabase();
    if (peran === 'admin') {
      const { data, error } = await sb.auth.signInWithPassword({ email, password: sandi });
      if (error) throw new Error(terjemahkanErrorPg(error));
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
    } else {
      const { data, error } = await sb.rpc('dnc_login_non_admin', {
        p_email: email,
        p_password_hash: sandiHash,
        p_role: peran
      });
      if (error) throw new Error(terjemahkanErrorPg(error));
      const user = Array.isArray(data) ? data[0] : data;
      if (!user || !user.id) throw new Error('Email, kata sandi, atau peran tidak sesuai.');
      if (!user.status_aktif) throw new Error('Akun Anda sedang dinonaktifkan.');
      masukKeAplikasi(user);
    }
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
  const btn = document.getElementById('btn-submit-daftar');

  if (!nama || !email || sandi.length < 6) {
    tampilkanToast('Nama, email, dan kata sandi (minimal 6 karakter) wajib diisi.', 'peringatan');
    return;
  }

  await denganLoading(btn, 'Mendaftarkan...', async () => {
    const sandiHash = await hashTeks(sandi);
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
        total_xp: 0,
        status_aktif: true
      };
      memoriPreview.pengguna.unshift(baru);
      tampilkanToast('Pendaftaran berhasil. Selamat datang!', 'sukses');
      masukKeAplikasi(baru);
      return;
    }

    const sb = await inisialisasiSupabase();
    const { data, error } = await sb.rpc('dnc_daftar_peserta', {
      p_nama_lengkap: nama,
      p_email: email,
      p_password_hash: sandiHash,
      p_nomor_hp: hp,
      p_instansi_tujuan: instansi,
      p_jenis_formasi: formasi
    });
    if (error) throw new Error(terjemahkanErrorPg(error));
    const user = Array.isArray(data) ? data[0] : data;
    tampilkanToast('Pendaftaran peserta berhasil!', 'sukses');
    masukKeAplikasi(user);
  });
}

function masukKeAplikasi(user) {
  stateMemori.userAktif = user;
  stateMemori.sudahDimuat = {};
  document.getElementById('dnc-halaman-login').classList.add('dnc-disembunyikan');
  document.getElementById('dnc-aplikasi').classList.remove('dnc-disembunyikan');

  const inisial = (user.nama_lengkap || 'US')
    .split(' ')
    .slice(0, 2)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase();
  document.getElementById('dnc-avatar-inisial').textContent = inisial || 'US';
  document.getElementById('dnc-sidebar-nama-user').textContent = user.nama_lengkap || user.email;
  document.getElementById('dnc-sidebar-role-user').textContent = user.role;
  document.getElementById('dnc-hp-nama-user').textContent = user.nama_lengkap || user.email;

  renderNavigasi();
  const hashTarget = (location.hash || '').replace('#', '');
  const menuDiizinkan = menuUntukRole(user.role);
  const awal = menuDiizinkan.some(m => m.id === hashTarget) ? hashTarget : 'dnc-m1';
  bukaMenu(awal);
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
  stateMemori.userAktif = null;
  stateMemori.sudahDimuat = {};
  document.getElementById('dnc-aplikasi').classList.add('dnc-disembunyikan');
  document.getElementById('dnc-halaman-login').classList.remove('dnc-disembunyikan');
  document.getElementById('form-login').reset();
  location.hash = '';
  muatCuacaBMKG();
}

function menuUntukRole(role) {
  return DAFTAR_MENU.filter(m => m.roles.includes(role));
}

function renderNavigasi() {
  const user = stateMemori.userAktif;
  if (!user) return;
  const menus = menuUntukRole(user.role);

  const sidebar = document.getElementById('dnc-sidebar-nav');
  sidebar.innerHTML = menus.map(m => `
    <button type="button" class="dnc-nav-item" data-menu="${m.id}">
      <svg class="dnc-ikon"><use href="${m.ikon}"></use></svg>
      <span>${esc(m.label)}</span>
    </button>
  `).join('');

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

async function bukaMenu(menuId) {
  const user = stateMemori.userAktif;
  if (!user) return;
  const diizinkan = menuUntukRole(user.role);
  if (!diizinkan.some(m => m.id === menuId)) {
    menuId = 'dnc-m1';
  }
  stateMemori.menuAktif = menuId;
  location.hash = menuId;

  document.querySelectorAll('.dnc-seksi').forEach(sec => {
    sec.classList.toggle('dnc-disembunyikan', sec.id !== `sec-${menuId}`);
  });
  document.querySelectorAll('.dnc-nav-item[data-menu], .dnc-tab-hp-btn[data-menu]').forEach(btn => {
    btn.classList.toggle('aktif', btn.dataset.menu === menuId);
  });

  window.scrollTo({ top: 0, behavior: 'instant' });

  try {
    if (menuId === 'dnc-m1') await muatMenuM1();
    else if (menuId === 'dnc-m2') await muatMenuM2();
    else if (menuId === 'dnc-m3') await muatMenuM3();
    else if (menuId === 'dnc-m4') await muatMenuM4();
    else if (menuId === 'dnc-m5') await muatMenuM5();
    else if (menuId === 'dnc-m6') await muatMenuM6();
    else if (menuId === 'dnc-m7') await muatMenuM7();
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
  document.getElementById('dnc-modal').classList.add('dnc-disembunyikan');
  document.getElementById('dnc-modal-isi').innerHTML = '';
  document.getElementById('dnc-modal-aksi').innerHTML = '';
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
// ===== AKHIR BLOK: DNC_MODAL_DINAMIS =====

// ===== BLOK: DNC_M1_DASHBOARD =====
async function muatMenuM1(paksa = false) {
  const user = stateMemori.userAktif;
  if (!user) return;
  if (stateMemori.sudahDimuat.m1 && !paksa) return;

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

async function renderDashboardPengelola() {
  const pengguna = stateMemori.pengguna;
  const soalAktif = stateMemori.bankSoal.filter(s => s.status_aktif);
  const paket = stateMemori.paketTryout;
  const paketSoal = stateMemori.paketSoal;
  const sesi = stateMemori.sesiUjian;

  const totalPeserta = pengguna.filter(u => u.role === 'peserta').length;
  const jmlTwk = soalAktif.filter(s => s.subtes === 'TWK').length;
  const jmlTiu = soalAktif.filter(s => s.subtes === 'TIU').length;
  const jmlTkp = soalAktif.filter(s => s.subtes === 'TKP').length;
  const paketAktif = paket.filter(p => p.status_paket === 'Aktif').length;
  const sesiSelesai = sesi.filter(s => s.status_sesi === 'Selesai' || s.status_sesi === 'Waktu Habis');
  const lulusPg = sesiSelesai.filter(s => s.status_passing_grade === 'Lulus PG').length;
  const persenPg = sesiSelesai.length ? Math.round((lulusPg / sesiSelesai.length) * 100) : 0;

  document.getElementById('dnc-m1-subjudul').textContent = 'Ringkasan operasional Bank Soal, Paket Tryout, dan kelulusan Passing Grade SKD.';
  document.getElementById('dnc-m1-gamifikasi').classList.add('dnc-disembunyikan');

  document.getElementById('dnc-m1-kpi').innerHTML = `
    <div class="dnc-kpi-kartu aksen-primer">
      <div class="dnc-kpi-label">Total Peserta Terdaftar</div>
      <div class="dnc-kpi-nilai">${totalPeserta}</div>
      <div class="dnc-kpi-ket">Dari ${pengguna.length} total akun sistem</div>
    </div>
    <div class="dnc-kpi-kartu">
      <div class="dnc-kpi-label">Bank Soal Aktif</div>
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
  if (peringatan.length) {
    slotPeringatan.innerHTML = `
      <div class="dnc-banner-preview" style="margin-bottom:14px;">
        <strong>Peringatan Kuota Soal Paket (${peringatan.length} paket):</strong>
        ${peringatan.slice(0, 4).map(p => {
          const jml = paketSoal.filter(ps => ps.paket_id === p.id).length;
          const target = p.jenis_paket === 'SKD Full' ? 110 : 1;
          return `<span>• <b>${esc(p.nama_paket)}</b> (${esc(p.jenis_paket)}): terpetakan ${jml} dari target minimal ${target} soal.</span>`;
        }).join('')}
      </div>
    `;
  } else {
    slotPeringatan.innerHTML = '';
  }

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
  const idxRank = terurutRank.findIndex(r => r.peserta_id === user.id);
  const rankTerbaik = idxRank >= 0 ? `#${idxRank + 1}` : '-';
  const gamif = hitungLevelXp(user.total_xp);

  document.getElementById('dnc-m1-subjudul').textContent = `Selamat datang, ${user.nama_lengkap}. Pantau progres skor SKD dan paket tryout aktif Anda.`;

  const elGamif = document.getElementById('dnc-m1-gamifikasi');
  elGamif.classList.remove('dnc-disembunyikan');
  elGamif.className = 'dnc-gamifikasi-strip';
  elGamif.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="dnc-badge dnc-badge-primer">Level ${gamif.level}</span>
        <strong>${esc(gamif.gelar)}</strong>
        <span class="dnc-kartu-sub">(${gamif.xp} XP)</span>
      </div>
      <div class="dnc-xp-track"><div class="dnc-xp-isi" style="width:${gamif.persen}%"></div></div>
    </div>
    <div style="font-size:12.5px;color:var(--text-muted);">
      Formasi: <strong>${esc(user.jenis_formasi || 'Umum')}</strong> • Target: <strong>${esc(user.instansi_tujuan || '-')}</strong>
    </div>
  `;

  document.getElementById('dnc-m1-kpi').innerHTML = `
    <div class="dnc-kpi-kartu aksen-primer">
      <div class="dnc-kpi-label">Tryout Diikuti</div>
      <div class="dnc-kpi-nilai">${sesiSelesai.length}</div>
      <div class="dnc-kpi-ket">Sesi selesai dinilai</div>
    </div>
    <div class="dnc-kpi-kartu aksen-sukses">
      <div class="dnc-kpi-label">Skor SKD Tertinggi</div>
      <div class="dnc-kpi-nilai">${skorTertinggi}</div>
      <div class="dnc-kpi-ket">Maksimal SKD Full 550</div>
    </div>
    <div class="dnc-kpi-kartu">
      <div class="dnc-kpi-label">Status PG Terakhir</div>
      <div class="dnc-kpi-nilai" style="font-size:17px;">${esc(terakhir?.status_passing_grade || 'Belum Ada')}</div>
      <div class="dnc-kpi-ket">${terakhir ? `TWK ${terakhir.skor_twk} / TIU ${terakhir.skor_tiu} / TKP ${terakhir.skor_tkp}` : 'Ikuti simulasi pertama'}</div>
    </div>
    <div class="dnc-kpi-kartu aksen-peringatan">
      <div class="dnc-kpi-label">Peringkat Terbaik</div>
      <div class="dnc-kpi-nilai">${esc(rankTerbaik)}</div>
      <div class="dnc-kpi-ket">Total ${gamif.xp} XP terkumpul</div>
    </div>
  `;

  document.getElementById('dnc-m1-peringatan-slot').innerHTML = '';
  document.getElementById('dnc-m1-tabel-judul').textContent = 'Paket Tryout Aktif Siap Dikerjakan';
  document.getElementById('dnc-m1-tabel-sub').textContent = 'Klik Mulai untuk menuju Ruang Ujian CAT';
  document.getElementById('dnc-m1-thead').innerHTML = `
    <tr><th>Paket Tryout</th><th>Jenis</th><th>Durasi</th><th>Jadwal Penutupan</th><th>Aksi</th></tr>
  `;
  const paketAktif = stateMemori.paketTryout.filter(p => p.status_paket === 'Aktif');
  const tbody = document.getElementById('dnc-m1-tbody');
  if (!paketAktif.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="dnc-tabel-kosong">Belum ada paket tryout aktif saat ini.</td></tr>`;
  } else {
    tbody.innerHTML = paketAktif.map(p => `
      <tr>
        <td data-label="Paket Tryout"><strong>${esc(p.nama_paket)}</strong></td>
        <td data-label="Jenis"><span class="dnc-badge dnc-badge-primer">${esc(p.jenis_paket)}</span></td>
        <td data-label="Durasi">${esc(p.durasi_menit)} menit</td>
        <td data-label="Jadwal Penutupan">${esc(formatTanggalWaktu(p.jadwal_selesai))}</td>
        <td data-label="Aksi"><button type="button" class="dnc-btn dnc-btn-primer dnc-btn-kecil" data-ke-cat="${esc(p.id)}">Ke Ruang CAT</button></td>
      </tr>
    `).join('');
    tbody.querySelectorAll('[data-ke-cat]').forEach(btn => {
      btn.addEventListener('click', () => bukaMenu('dnc-m4'));
    });
  }

  document.getElementById('dnc-m1-grafik1-judul').textContent = 'Tren Perkembangan Skor SKD';
  document.getElementById('dnc-m1-grafik1-sub').textContent = 'Riwayat total skor dari seluruh tryout Anda';
  document.getElementById('dnc-m1-grafik2-judul').textContent = 'Rincian Subtes Tryout Terakhir';
  document.getElementById('dnc-m1-grafik2-sub').textContent = 'Perbandingan skor TWK, TIU, dan TKP terbaru';

  const urutKronologis = [...sesiSelesai].reverse();
  await gambarGrafikM1(
    {
      type: 'line',
      data: {
        labels: urutKronologis.length ? urutKronologis.map((_, i) => `Tryout #${i + 1}`) : ['Belum ada'],
        datasets: [{
          label: 'Total Skor',
          data: urutKronologis.length ? urutKronologis.map(s => s.total_skor) : [0],
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.12)',
          fill: true,
          tension: 0.3
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
    },
    {
      type: 'bar',
      data: {
        labels: ['TWK', 'TIU', 'TKP'],
        datasets: [{
          label: 'Skor Terakhir',
          data: terakhir ? [terakhir.skor_twk, terakhir.skor_tiu, terakhir.skor_tkp] : [0, 0, 0],
          backgroundColor: ['#4F46E5', '#6366F1', '#10B981'],
          borderRadius: 6
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    }
  );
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