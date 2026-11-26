// data.js — data contoh Dompet Keluarga + simpan/muat lokal.
// Semua angka adalah contoh realistis keluarga Indonesia; tidak ada
// data nyata siapa pun. Disimpan di localStorage (dengan fallback
// ke data seed di memori bila penyimpanan gagal).

(function () {
  'use strict';

  var CATEGORIES = [
    { id: 'belanja',    name: 'Belanja Harian',        color: '#16a34a', icon: '🛒' },
    { id: 'tagihan',    name: 'Listrik, Air & Internet', color: '#0284c7', icon: '💡' },
    { id: 'transport',  name: 'Transportasi',          color: '#d97706', icon: '🚌' },
    { id: 'pendidikan', name: 'Pendidikan Anak',       color: '#7c3aed', icon: '🎒' },
    { id: 'kesehatan',  name: 'Kesehatan',             color: '#db2777', icon: '💊' },
    { id: 'hiburan',    name: 'Hiburan',               color: '#ea580c', icon: '🎬' },
    { id: 'tabungan',   name: 'Tabungan',              color: '#0d9488', icon: '🐷' },
    { id: 'lain',       name: 'Lainnya',               color: '#64748b', icon: '📦' },
  ];

  var INCOME_SOURCES = [
    { id: 'gaji-ayah', name: 'Gaji Ayah',       amount: 7500000 },
    { id: 'gaji-ibu',  name: 'Gaji Ibu',        amount: 4000000 },
    { id: 'usaha',     name: 'Usaha Sampingan', amount: 1000000 },
  ];

  // Anggaran bulanan per kategori (rupiah).
  var BUDGETS = {
    belanja: 3500000, tagihan: 850000, transport: 1200000,
    pendidikan: 2000000, kesehatan: 600000, hiburan: 800000,
    tabungan: 2500000, lain: 400000,
  };

  // Transaksi November 2026: 3 pemasukan + 37 pengeluaran.
  var SEED_TRANSACTIONS = [
    { id: 't01', date: '2026-11-01', desc: 'Gaji Ayah (November)', cat: 'income', src: 'gaji-ayah', amount: 7500000, type: 'in' },
    { id: 't02', date: '2026-11-01', desc: 'Gaji Ibu (November)', cat: 'income', src: 'gaji-ibu', amount: 4000000, type: 'in' },
    { id: 't03', date: '2026-11-01', desc: 'Belanja pasar pagi', cat: 'belanja', amount: 185000, type: 'out' },
    { id: 't04', date: '2026-11-02', desc: 'Beras 10 kg + minyak goreng', cat: 'belanja', amount: 212000, type: 'out' },
    { id: 't05', date: '2026-11-02', desc: 'Bensin motor', cat: 'transport', amount: 50000, type: 'out' },
    { id: 't06', date: '2026-11-03', desc: 'SPP sekolah anak', cat: 'pendidikan', amount: 850000, type: 'out' },
    { id: 't07', date: '2026-11-03', desc: 'Token listrik 200 ribu', cat: 'tagihan', amount: 200000, type: 'out' },
    { id: 't08', date: '2026-11-04', desc: 'Sayur & lauk harian', cat: 'belanja', amount: 142000, type: 'out' },
    { id: 't09', date: '2026-11-05', desc: 'Ongkos bus sekolah (mingguan)', cat: 'transport', amount: 75000, type: 'out' },
    { id: 't10', date: '2026-11-05', desc: 'Bayar internet rumah', cat: 'tagihan', amount: 350000, type: 'out' },
    { id: 't11', date: '2026-11-06', desc: 'Les matematika anak', cat: 'pendidikan', amount: 400000, type: 'out' },
    { id: 't12', date: '2026-11-06', desc: 'Belanja mingguan supermarket', cat: 'belanja', amount: 486000, type: 'out' },
    { id: 't13', date: '2026-11-07', desc: 'Nonton bioskop keluarga', cat: 'hiburan', amount: 180000, type: 'out' },
    { id: 't14', date: '2026-11-07', desc: 'Makan di luar (akhir pekan)', cat: 'hiburan', amount: 235000, type: 'out' },
    { id: 't15', date: '2026-11-08', desc: 'Pindah ke tabungan', cat: 'tabungan', amount: 1500000, type: 'out' },
    { id: 't16', date: '2026-11-09', desc: 'Beli obat & vitamin', cat: 'kesehatan', amount: 165000, type: 'out' },
    { id: 't17', date: '2026-11-09', desc: 'Belanja pasar pagi', cat: 'belanja', amount: 168000, type: 'out' },
    { id: 't18', date: '2026-11-10', desc: 'Air galon & gas LPG', cat: 'tagihan', amount: 95000, type: 'out' },
    { id: 't19', date: '2026-11-10', desc: 'Bensin motor', cat: 'transport', amount: 50000, type: 'out' },
    { id: 't20', date: '2026-11-11', desc: 'Buku & alat tulis anak', cat: 'pendidikan', amount: 275000, type: 'out' },
    { id: 't21', date: '2026-11-12', desc: 'Hasil jualan kue (usaha sampingan)', cat: 'income', src: 'usaha', amount: 1000000, type: 'in' },
    { id: 't22', date: '2026-11-12', desc: 'Belanja harian', cat: 'belanja', amount: 154000, type: 'out' },
    { id: 't23', date: '2026-11-13', desc: 'Servis motor berkala', cat: 'transport', amount: 320000, type: 'out' },
    { id: 't24', date: '2026-11-14', desc: 'Belanja mingguan supermarket', cat: 'belanja', amount: 512000, type: 'out' },
    { id: 't25', date: '2026-11-14', desc: 'Langganan streaming keluarga', cat: 'hiburan', amount: 149000, type: 'out' },
    { id: 't26', date: '2026-11-15', desc: 'Pindah ke tabungan', cat: 'tabungan', amount: 1000000, type: 'out' },
    { id: 't27', date: '2026-11-16', desc: 'Periksa gigi anak', cat: 'kesehatan', amount: 250000, type: 'out' },
    { id: 't28', date: '2026-11-17', desc: 'Belanja pasar pagi', cat: 'belanja', amount: 176000, type: 'out' },
    { id: 't29', date: '2026-11-18', desc: 'Bensin motor', cat: 'transport', amount: 50000, type: 'out' },
    { id: 't30', date: '2026-11-19', desc: 'Uang saku & bekal anak (2 minggu)', cat: 'pendidikan', amount: 300000, type: 'out' },
    { id: 't31', date: '2026-11-20', desc: 'Belanja harian', cat: 'belanja', amount: 148000, type: 'out' },
    { id: 't32', date: '2026-11-20', desc: 'Tagihan air PDAM', cat: 'tagihan', amount: 175000, type: 'out' },
    { id: 't33', date: '2026-11-21', desc: 'Belanja mingguan supermarket', cat: 'belanja', amount: 468000, type: 'out' },
    { id: 't34', date: '2026-11-22', desc: 'Makan di luar (akhir pekan)', cat: 'hiburan', amount: 198000, type: 'out' },
    { id: 't35', date: '2026-11-23', desc: 'Beli sabun & kebutuhan rumah', cat: 'lain', amount: 132000, type: 'out' },
    { id: 't36', date: '2026-11-24', desc: 'Bensin motor + parkir', cat: 'transport', amount: 62000, type: 'out' },
    { id: 't37', date: '2026-11-24', desc: 'Belanja pasar pagi', cat: 'belanja', amount: 161000, type: 'out' },
    { id: 't38', date: '2026-11-25', desc: 'Kursus renang anak (bulanan)', cat: 'pendidikan', amount: 350000, type: 'out' },
    { id: 't39', date: '2026-11-25', desc: 'Belanja harian', cat: 'belanja', amount: 139000, type: 'out' },
    { id: 't40', date: '2026-11-26', desc: 'Beli pulsa & paket data', cat: 'lain', amount: 100000, type: 'out' },
  ];

  // Seri 12 bulan (Des 2025 – Nov 2026): pemasukan, pengeluaran, dan
  // rincian pengeluaran per kategori. Dipakai halaman Laporan dan
  // pemilih bulan di Beranda.
  var MONTHLY = [
    { m: '2025-12', label: 'Des 2025', income: 11800000, byCat: { belanja: 3350000, tagihan: 820000, transport: 1080000, pendidikan: 1950000, kesehatan: 480000, hiburan: 920000, tabungan: 2200000, lain: 260000 } },
    { m: '2026-01', label: 'Jan 2026', income: 12500000, byCat: { belanja: 3480000, tagihan: 860000, transport: 1150000, pendidikan: 2100000, kesehatan: 610000, hiburan: 640000, tabungan: 2500000, lain: 310000 } },
    { m: '2026-02', label: 'Feb 2026', income: 12100000, byCat: { belanja: 3200000, tagihan: 830000, transport: 1020000, pendidikan: 1850000, kesehatan: 540000, hiburan: 580000, tabungan: 2400000, lain: 280000 } },
    { m: '2026-03', label: 'Mar 2026', income: 12500000, byCat: { belanja: 3560000, tagihan: 880000, transport: 1180000, pendidikan: 2050000, kesehatan: 720000, hiburan: 760000, tabungan: 2500000, lain: 340000 } },
    { m: '2026-04', label: 'Apr 2026', income: 12300000, byCat: { belanja: 3420000, tagihan: 840000, transport: 1100000, pendidikan: 1980000, kesehatan: 390000, hiburan: 610000, tabungan: 2400000, lain: 290000 } },
    { m: '2026-05', label: 'Mei 2026', income: 12700000, byCat: { belanja: 3610000, tagihan: 870000, transport: 1220000, pendidikan: 2150000, kesehatan: 580000, hiburan: 880000, tabungan: 2600000, lain: 330000 } },
    { m: '2026-06', label: 'Jun 2026', income: 12500000, byCat: { belanja: 3380000, tagihan: 850000, transport: 1090000, pendidikan: 2300000, kesehatan: 650000, hiburan: 1240000, tabungan: 2500000, lain: 420000 } },
    { m: '2026-07', label: 'Jul 2026', income: 12400000, byCat: { belanja: 3520000, tagihan: 890000, transport: 1160000, pendidikan: 2450000, kesehatan: 510000, hiburan: 720000, tabungan: 2500000, lain: 300000 } },
    { m: '2026-08', label: 'Agu 2026', income: 12200000, byCat: { belanja: 3310000, tagihan: 830000, transport: 1040000, pendidikan: 1900000, kesehatan: 430000, hiburan: 690000, tabungan: 2300000, lain: 270000 } },
    { m: '2026-09', label: 'Sep 2026', income: 12500000, byCat: { belanja: 3470000, tagihan: 860000, transport: 1130000, pendidikan: 2000000, kesehatan: 590000, hiburan: 660000, tabungan: 2500000, lain: 310000 } },
    { m: '2026-10', label: 'Okt 2026', income: 12600000, byCat: { belanja: 3590000, tagihan: 880000, transport: 1210000, pendidikan: 2080000, kesehatan: 470000, hiburan: 810000, tabungan: 2500000, lain: 350000 } },
    { m: '2026-11', label: 'Nov 2026', income: 12500000, byCat: { belanja: 2951000, tagihan: 820000, transport: 607000, pendidikan: 2175000, kesehatan: 415000, hiburan: 762000, tabungan: 2500000, lain: 232000 } },
  ];

  var SEED_GOALS = [
    { id: 'g1', name: 'Dana Darurat', desc: 'Cadangan 6 bulan pengeluaran pokok, untuk keadaan tak terduga.', target: 15000000, saved: 9250000, color: '#0d9488' },
    { id: 'g2', name: 'Liburan Keluarga', desc: 'Liburan akhir tahun ke pantai bersama anak-anak.', target: 6000000, saved: 3400000, color: '#0284c7' },
    { id: 'g3', name: 'Renovasi Dapur', desc: 'Ganti kompor, meja dapur, dan rak piring baru.', target: 12000000, saved: 4800000, color: '#d97706' },
  ];

  var STORE_KEY = 'dompetKeluarga.v1';

  function deepCopy(obj) { return JSON.parse(JSON.stringify(obj)); }

  function seedState() {
    return {
      transactions: deepCopy(SEED_TRANSACTIONS),
      budgets: deepCopy(BUDGETS),
      goals: deepCopy(SEED_GOALS),
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return seedState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) {
        return seedState();
      }
      return parsed;
    } catch (e) {
      return seedState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetState() {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* abaikan */ }
    return seedState();
  }

  function monthExpense(monthRow) {
    var total = 0;
    var k;
    for (k in monthRow.byCat) { total += monthRow.byCat[k]; }
    return total;
  }

  // Sisa anggaran = anggaran - realisasi (dari transaksi bulan berjalan
  // bila ada, kalau tidak dari seri bulanan).
  window.DompetData = {
    CATEGORIES: CATEGORIES,
    INCOME_SOURCES: INCOME_SOURCES,
    MONTHLY: MONTHLY,
    monthExpense: monthExpense,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    seedState: seedState,
  };
})();
