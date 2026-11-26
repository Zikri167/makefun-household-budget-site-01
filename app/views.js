// views.js — semua halaman Dompet Keluarga sebagai string HTML.
// Router (main.js) memilih halaman lewat hash; tiap halaman dirender
// dari state terbaru, jadi tambah/hapus transaksi langsung mengubah
// angka di Beranda, Anggaran, dan Laporan.

(function () {
  'use strict';

  var D = window.DompetData;
  var C = window.DompetCharts;
  var K = window.DompetCalc;

  function rp(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID'); }

  function catById(id) {
    var i;
    for (i = 0; i < D.CATEGORIES.length; i++) if (D.CATEGORIES[i].id === id) return D.CATEGORIES[i];
    return { id: id, name: 'Lainnya', color: '#64748b', icon: '📦' };
  }

  function monthLabel(m) {
    var i;
    for (i = 0; i < D.MONTHLY.length; i++) if (D.MONTHLY[i].m === m) return D.MONTHLY[i].label;
    return m;
  }

  function monthRow(m) {
    var i;
    for (i = 0; i < D.MONTHLY.length; i++) if (D.MONTHLY[i].m === m) return D.MONTHLY[i];
    return D.MONTHLY[D.MONTHLY.length - 1];
  }

  // Ringkasan bulan: bila bulan berjalan (Nov 2026) pakai transaksi live
  // dari state, supaya tambah/hapus langsung terlihat; bulan lain pakai
  // seri bulanan yang tersimpan.
  function monthSummary(state, m) {
    var row = monthRow(m);
    if (m === '2026-11') {
      var income = 0, byCat = {}, i, tx;
      for (i = 0; i < D.CATEGORIES.length; i++) byCat[D.CATEGORIES[i].id] = 0;
      for (i = 0; i < state.transactions.length; i++) {
        tx = state.transactions[i];
        if (tx.date.slice(0, 7) !== m) continue;
        if (tx.type === 'in') income += tx.amount;
        else if (byCat[tx.cat] !== undefined) byCat[tx.cat] += tx.amount;
      }
      var expense = 0, k;
      for (k in byCat) expense += byCat[k];
      return { income: income, expense: expense, byCat: byCat, live: true };
    }
    return { income: row.income, expense: D.monthExpense(row), byCat: row.byCat, live: false };
  }

  function monthOptions(selected) {
    return D.MONTHLY.map(function (row) {
      return '<option value="' + row.m + '"' + (row.m === selected ? ' selected' : '') + '>' + row.label + '</option>';
    }).join('');
  }

  function progressBar(pct, color) {
    var p = Math.max(0, Math.min(100, pct));
    return '<div class="bar"><div class="bar-fill" style="width:' + p + '%;background:' + color + '"></div></div>';
  }

  // ---------- BERANDA ----------
  function home(state, month) {
    var s = monthSummary(state, month);
    var left = s.income - s.expense;
    var items = D.CATEGORIES.map(function (c) {
      return { label: c.name, value: s.byCat[c.id] || 0, color: c.color };
    }).filter(function (it) { return it.value > 0; });
    var recent = state.transactions.slice().sort(function (a, b) {
      return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0);
    }).slice(0, 8);
    var budgetUsed = 0, budgetTotal = 0, k;
    for (k in state.budgets) { budgetTotal += state.budgets[k]; budgetUsed += (s.byCat[k] || 0); }
    var budgetPct = budgetTotal ? Math.round(budgetUsed / budgetTotal * 100) : 0;

    var html = '<section class="hero"><div><p class="eyebrow">Anggaran keluarga · ' + monthLabel(month) + '</p>' +
      '<h1>Uang keluarga terkendali, tanpa ribet.</h1>' +
      '<p class="lede">Dompet Keluarga mencatat pemasukan, pengeluaran, anggaran, dan tujuan tabungan dalam satu tempat — semua tersimpan di browser Anda sendiri.</p></div>' +
      '<div class="month-pick"><label for="monthSelect">Lihat bulan</label>' +
      '<select id="monthSelect">' + monthOptions(month) + '</select>' +
      (s.live ? '<p class="hint">Bulan berjalan — angka ikut transaksi terbaru.</p>' : '<p class="hint">Ringkasan bulan lalu dari catatan tersimpan.</p>') +
      '</div>' +
      '<svg class="hero-decor" viewBox="0 0 300 150" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="#f2a007" stroke-width="3" stroke-linecap="round">' +
      '<path d="M20 140 A 130 130 0 0 1 280 140" opacity="0.85"/>' +
      '<path d="M55 140 A 95 95 0 0 1 245 140" opacity="0.55"/>' +
      '<path d="M90 140 A 60 60 0 0 1 210 140" opacity="0.35"/></g>' +
      '<g fill="#f2a007"><circle cx="150" cy="52" r="7"/><circle cx="38" cy="118" r="4" opacity="0.7"/>' +
      '<circle cx="262" cy="118" r="4" opacity="0.7"/><circle cx="105" cy="28" r="3" opacity="0.55"/>' +
      '<circle cx="198" cy="28" r="3" opacity="0.55"/></g>' +
      '<circle cx="150" cy="104" r="16" fill="none" stroke="#f7f3e8" stroke-width="3"/>' +
      '<circle cx="150" cy="104" r="6" fill="#f7f3e8"/></svg></section>';

    html += '<section class="cards">' +
      card('Pemasukan', rp(s.income), 'Gaji + usaha sampingan', 'in') +
      card('Pengeluaran', rp(s.expense), 'Semua kategori bulan ini', 'out') +
      card('Sisa Uang', rp(left), left >= 0 ? 'Siap ditabung atau dipakai' : 'Pengeluaran melebihi pemasukan!', left >= 0 ? 'save' : 'warn') +
      card('Anggaran Terpakai', budgetPct + '%', rp(budgetUsed) + ' dari ' + rp(budgetTotal), 'budget') +
      '</section>';

    html += '<section class="grid-2"><div class="panel"><h2>Belanja per kategori</h2>' +
      '<div class="donut-wrap">' + C.donut(items) +
      '<ul class="legend">' + items.map(function (it) {
        return '<li><span class="dot" style="background:' + it.color + '"></span>' + it.label + ' <b>' + rp(it.value) + '</b></li>';
      }).join('') + '</ul></div></div>' +
      '<div class="panel"><h2>Transaksi terbaru</h2><ul class="tx-list">' +
      recent.map(txRow).join('') +
      '</ul><p><a class="btn" href="#/transaksi">Lihat semua transaksi →</a></p></div></section>';

    html += '<section class="panel"><h2>Tips bulan ini</h2><p>' + monthlyTip(s, state) + '</p></section>';
    return html;
  }

  function card(label, value, sub, kind) {
    return '<article class="stat stat-' + kind + '"><p class="stat-label">' + label + '</p>' +
      '<p class="stat-value">' + value + '</p><p class="stat-sub">' + sub + '</p></article>';
  }

  function monthlyTip(s, state) {
    var over = [];
    var k;
    for (k in state.budgets) {
      if ((s.byCat[k] || 0) > state.budgets[k]) over.push(catById(k).name);
    }
    if (over.length) return 'Perhatian: ' + over.join(', ') + ' sudah melewati anggaran bulan ini. Coba tahan belanja kategori itu sampai gajian berikutnya, atau geser dari pos hiburan.';
    if (s.income - s.expense > 0) return 'Sisa uang bulan ini ' + rp(s.income - s.expense) + '. Pindahkan ke tabungan sekarang selagi masih ada — lihat halaman Tujuan untuk menaruhnya ke Dana Darurat.';
    return 'Pengeluaran bulan ini sudah seimbang dengan pemasukan. Pertahankan, dan cek halaman Laporan untuk melihat tren 12 bulan terakhir.';
  }

  function txRow(tx) {
    var isIn = tx.type === 'in';
    var cat = isIn ? { name: tx.src === 'usaha' ? 'Usaha Sampingan' : (tx.src === 'gaji-ibu' ? 'Gaji Ibu' : 'Gaji Ayah'), color: '#177245', icon: '💰' } : catById(tx.cat);
    return '<li><span class="tx-icon" style="background:' + cat.color + '22;color:' + cat.color + '">' + cat.icon + '</span>' +
      '<span class="tx-main"><b>' + esc(tx.desc) + '</b><small>' + tx.date + ' · ' + cat.name + '</small></span>' +
      '<span class="tx-amt ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '+' : '−') + rp(tx.amount) + '</span></li>';
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // ---------- TRANSAKSI ----------
  function transactions(state) {
    var opts = D.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + c.name + '</option>';
    }).join('');
    var html = '<h1>Transaksi</h1><p class="lede">Semua pemasukan dan pengeluaran. Cari, saring per kategori, tambah yang baru, atau hapus yang salah catat.</p>';
    html += '<section class="panel"><h2>Tambah transaksi</h2>' +
      '<form id="addTxForm" class="form-grid">' +
      '<label>Tanggal<input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>Deskripsi<input type="text" name="desc" placeholder="cth: Belanja pasar pagi" required maxlength="80"></label>' +
      '<label>Kategori<select name="cat">' + opts + '</select></label>' +
      '<label>Jenis<select name="type"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
      '<label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="500" placeholder="150000" required></label>' +
      '<button class="btn primary" type="submit">+ Tambah</button></form>' +
      '<p class="hint" id="addTxMsg" role="status"></p></section>';

    html += '<section class="panel"><div class="toolbar">' +
      '<input type="search" id="txSearch" placeholder="Cari deskripsi…" aria-label="Cari transaksi">' +
      '<select id="txFilter" aria-label="Saring kategori"><option value="">Semua kategori</option>' +
      '<option value="in">Pemasukan</option>' + opts + '</select>' +
      '<span class="hint" id="txCount"></span></div>' +
      '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>' +
      '<tbody id="txTableBody"></tbody></table></div></section>';
    return html;
  }

  function txTableRows(state, q, filter) {
    q = (q || '').toLowerCase();
    var rows = state.transactions.slice().sort(function (a, b) {
      return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0);
    }).filter(function (tx) {
      if (q && tx.desc.toLowerCase().indexOf(q) === -1) return false;
      if (filter === 'in') return tx.type === 'in';
      if (filter && tx.type !== 'in' && tx.cat !== filter) return false;
      if (filter && tx.type === 'in') return false;
      return true;
    });
    if (!rows.length) return { html: '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok. Ubah pencarian atau tambahkan transaksi baru di atas.</td></tr>', count: 0 };
    return {
      count: rows.length,
      html: rows.map(function (tx) {
        var isIn = tx.type === 'in';
        var cat = isIn ? { name: 'Pemasukan', color: '#177245' } : catById(tx.cat);
        return '<tr><td>' + tx.date + '</td><td>' + esc(tx.desc) + '</td>' +
          '<td><span class="chip" style="border-color:' + cat.color + ';color:' + cat.color + '">' + cat.name + '</span></td>' +
          '<td class="num ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '+' : '−') + rp(tx.amount) + '</td>' +
          '<td><button class="btn small danger" data-action="del-tx" data-id="' + tx.id + '">Hapus</button></td></tr>';
      }).join(''),
    };
  }

  // ---------- ANGGARAN ----------
  function budget(state, month) {
    var s = monthSummary(state, month);
    var totalBudget = 0, totalSpent = 0, k;
    for (k in state.budgets) { totalBudget += state.budgets[k]; totalSpent += (s.byCat[k] || 0); }
    var html = '<h1>Anggaran ' + monthLabel(month) + '</h1>' +
      '<p class="lede">Batas belanja tiap kategori. Bar berubah mengikuti transaksi — kalau melewati batas, muncul peringatan.</p>' +
      '<div class="month-pick inline"><label for="monthSelect2">Bulan</label><select id="monthSelect">' + monthOptions(month) + '</select></div>';
    html += '<section class="cards">' + card('Total Anggaran', rp(totalBudget), 'Semua kategori', 'budget') +
      card('Sudah Dipakai', rp(totalSpent), Math.round(totalSpent / totalBudget * 100) + '% dari anggaran', totalSpent <= totalBudget ? 'save' : 'warn') +
      card('Sisa Anggaran', rp(Math.max(0, totalBudget - totalSpent)), totalSpent <= totalBudget ? 'Masih aman bulan ini' : 'Anggaran terlampaui!', totalSpent <= totalBudget ? 'in' : 'warn') + '</section>';
    html += '<section class="panel"><h2>Per kategori</h2><ul class="budget-list">' +
      D.CATEGORIES.map(function (c) {
        var spent = s.byCat[c.id] || 0, limit = state.budgets[c.id] || 0;
        var pct = limit ? Math.round(spent / limit * 100) : 0;
        var over = spent > limit;
        return '<li><div class="budget-head"><span><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</span>' +
          '<span><b>' + rp(spent) + '</b> / ' + rp(limit) + ' · ' + pct + '%</span></div>' +
          progressBar(pct, over ? '#c22727' : c.color) +
          (over ? '<p class="warn">⚠ Melewati anggaran sebesar ' + rp(spent - limit) + '.</p>' : (pct >= 85 ? '<p class="warn soft">Mendekati batas — sisa ' + rp(limit - spent) + '.</p>' : '<p class="hint">Sisa ' + rp(limit - spent) + '.</p>')) + '</li>';
      }).join('') + '</ul></section>';
    html += '<section class="panel"><h2>Ubah anggaran</h2><p class="hint">Pilih kategori dan batas baru, lalu simpan. Perubahan tersimpan di browser Anda.</p>' +
      '<form id="editBudgetForm" class="form-grid"><label>Kategori<select name="cat">' +
      D.CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('') + '</select></label>' +
      '<label>Batas baru (Rp)<input type="number" name="amount" min="0" step="50000" required></label>' +
      '<button class="btn primary" type="submit">Simpan anggaran</button></form>' +
      '<p class="hint" id="budgetMsg" role="status"></p></section>';
    return html;
  }

  // ---------- TUJUAN ----------
  function goals(state) {
    var totalSaved = 0, totalTarget = 0;
    state.goals.forEach(function (g) { totalSaved += g.saved; totalTarget += g.target; });
    var html = '<h1>Tujuan Tabungan</h1><p class="lede">Tiga tujuan keluarga: dana darurat, liburan, dan renovasi dapur. Tambah setoran kapan pun ada sisa uang.</p>';
    html += '<section class="cards">' + card('Total Terkumpul', rp(totalSaved), 'Dari ' + rp(totalTarget) + ' target', 'save') +
      card('Sisa Menuju Target', rp(totalTarget - totalSaved), Math.round(totalSaved / totalTarget * 100) + '% tercapai', 'in') + '</section>';
    html += '<section class="goal-grid">' + state.goals.map(function (g) {
      var pct = Math.round(g.saved / g.target * 100);
      return '<article class="panel goal-card"><h2>' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p>' +
        '<p class="goal-nums"><b>' + rp(g.saved) + '</b> dari ' + rp(g.target) + ' · ' + pct + '%</p>' +
        progressBar(pct, g.color) +
        '<form class="deposit-form" data-goal="' + g.id + '"><label>Tambah setoran (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label>' +
        '<button class="btn primary" type="submit">+ Setor</button></form></article>';
    }).join('') + '</section>';
    html += '<p class="hint" id="goalMsg" role="status"></p>';
    return html;
  }

  // ---------- LAPORAN ----------
  function report(state) {
    var months = D.MONTHLY.map(function (row) {
      return { label: row.label, income: row.income, expense: D.monthExpense(row) };
    });
    var totalIn = 0, totalOut = 0, i;
    for (i = 0; i < months.length; i++) { totalIn += months[i].income; totalOut += months[i].expense; }
    var avgIn = Math.round(totalIn / 12), avgOut = Math.round(totalOut / 12);
    var best = months.slice().sort(function (a, b) { return (b.income - b.expense) - (a.income - a.expense); })[0];
    var worst = months.slice().sort(function (a, b) { return (a.income - a.expense) - (b.income - b.expense); })[0];
    // Kategori terbesar 12 bulan terakhir (dari seri, bukan transaksi live).
    var catTotals = {};
    D.CATEGORIES.forEach(function (c) { catTotals[c.id] = 0; });
    D.MONTHLY.forEach(function (row) { var k; for (k in row.byCat) catTotals[k] += row.byCat[k]; });
    var topCat = D.CATEGORIES.slice().sort(function (a, b) { return catTotals[b.id] - catTotals[a.id]; })[0];

    var html = '<h1>Laporan 12 Bulan</h1><p class="lede">Desember 2025 sampai November 2026: pemasukan melawan pengeluaran, tren sisa uang, dan kategori yang paling banyak menyedot dana.</p>';
    html += '<section class="cards">' + card('Rata-rata Pemasukan', rp(avgIn), 'per bulan', 'in') +
      card('Rata-rata Pengeluaran', rp(avgOut), 'per bulan', 'out') +
      card('Rata-rata Sisa', rp(avgIn - avgOut), 'per bulan untuk ditabung', 'save') +
      card('Kategori Terbesar', topCat.name, rp(catTotals[topCat.id]) + ' dalam setahun', 'budget') + '</section>';
    html += '<section class="panel"><h2>Pemasukan vs pengeluaran</h2>' + C.bars(months) +
      '<p class="legend-line"><span class="dot" style="background:#177245"></span>Pemasukan &nbsp; <span class="dot" style="background:#c22727"></span>Pengeluaran</p></section>';
    html += '<section class="panel"><h2>Tren sisa uang bulanan</h2>' + C.line(months) +
      '<p class="hint">Bulan paling hemat: <b>' + best.label + '</b> (sisa ' + rp(best.income - best.expense) + '). Bulan paling boros: <b>' + worst.label + '</b> (sisa ' + rp(worst.income - worst.expense) + ').</p></section>';
    html += '<section class="panel"><h2>Rincian per bulan</h2><div class="table-wrap"><table class="tx-table"><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead><tbody>' +
      months.map(function (m) {
        var net = m.income - m.expense;
        return '<tr><td>' + m.label + '</td><td class="num in">+' + rp(m.income) + '</td><td class="num out">−' + rp(m.expense) + '</td><td class="num ' + (net >= 0 ? 'in' : 'out') + '">' + rp(net) + '</td></tr>';
      }).join('') +
      '<tr class="total-row"><td><b>Total 12 bulan</b></td><td class="num in"><b>+' + rp(totalIn) + '</b></td><td class="num out"><b>−' + rp(totalOut) + '</b></td><td class="num in"><b>' + rp(totalIn - totalOut) + '</b></td></tr>' +
      '</tbody></table></div></section>';
    return html;
  }

  // ---------- KALKULATOR ----------
  function calculator(state) {
    var income = 12500000;
    var emergency = state.goals.filter(function (g) { return g.id === 'g1'; })[0];
    var saved = emergency ? emergency.saved : 0;
    var html = '<h1>Kalkulator Anggaran</h1><p class="lede">Dua alat bantu: bagi penghasilan dengan aturan 50/30/20, dan hitung berapa dana darurat yang ideal untuk keluarga Anda. Semua angka menghitung langsung saat Anda mengubah input.</p>';
    html += '<section class="grid-2"><div class="panel"><h2>Aturan 50 / 30 / 20</h2>' +
      '<p class="hint">Kebutuhan 50% · Keinginan 30% · Tabungan 20%. Ubah persentasenya sesuka Anda — total harus 100%.</p>' +
      '<form id="calc503020" class="form-grid">' +
      '<label>Penghasilan bulanan (Rp)<input type="number" id="cIncome" min="0" step="100000" value="' + income + '"></label>' +
      '<label>Kebutuhan (%)<input type="number" id="cNeed" min="0" max="100" value="50"></label>' +
      '<label>Keinginan (%)<input type="number" id="cWant" min="0" max="100" value="30"></label>' +
      '<label>Tabungan (%)<input type="number" id="cSave" min="0" max="100" value="20"></label></form>' +
      '<div id="splitResult" class="split-result"></div>' +
      '<p class="hint" id="splitWarn" role="status"></p></div>' +
      '<div class="panel"><h2>Kalkulator Dana Darurat</h2>' +
      '<p class="hint">Idealnya 3–6 bulan pengeluaran. Dana darurat keluarga saat ini: <b>' + rp(saved) + '</b>.</p>' +
      '<form id="calcEmergency" class="form-grid">' +
      '<label>Pengeluaran bulanan (Rp)<input type="number" id="eExpense" min="0" step="100000" value="10462000"></label>' +
      '<label>Bulan cadangan<select id="eMonths"><option value="3">3 bulan</option><option value="6" selected>6 bulan</option><option value="12">12 bulan</option></select></label>' +
      '<label>Target tercapai dalam (bulan)<input type="number" id="eReach" min="1" max="60" value="12"></label></form>' +
      '<div id="emergencyResult" class="split-result"></div></div></section>';
    html += '<section class="panel"><h2>Cara membaca hasilnya</h2><p>Aturan 50/30/20 adalah titik awal, bukan hukum. Keluarga dengan cicilan besar mungkin butuh kebutuhan 60%; keluarga tanpa cicilan bisa menabung lebih dari 20%. Dana darurat disimpan terpisah — di tabungan biasa, bukan diinvestasikan — supaya bisa dipakai kapan pun tanpa menunggu.</p></section>';
    return html;
  }

  // ---------- TENTANG ----------
  function about() {
    return '<h1>Tentang Dompet Keluarga</h1><p class="lede">Situs anggaran rumah tangga berbahasa Indonesia, dibuat untuk keluarga yang ingin tahu ke mana perginya uang setiap bulan — tanpa aplikasi berbayar dan tanpa akun.</p>' +
      '<section class="panel"><h2>Cara memakai</h2><ol class="steps">' +
      '<li><b>Beranda</b> — lihat ringkasan bulan ini, sisa anggaran, dan transaksi terbaru. Ganti bulan lewat pemilih bulan.</li>' +
      '<li><b>Transaksi</b> — catat pemasukan dan pengeluaran baru, cari, atau saring per kategori.</li>' +
      '<li><b>Anggaran</b> — pantau tiap kategori terhadap batasnya; kategori yang lewat batas diberi peringatan.</li>' +
      '<li><b>Tujuan</b> — tambah setoran ke dana darurat, liburan, atau renovasi dapur.</li>' +
      '<li><b>Laporan</b> — bandingkan pemasukan dan pengeluaran 12 bulan terakhir.</li>' +
      '<li><b>Kalkulator</b> — bagi penghasilan dengan 50/30/20 dan hitung dana darurat ideal.</li></ol></section>' +
      '<section class="panel"><h2>Dari mana angka contoh berasal?</h2>' +
      '<p>Semua angka di situs ini adalah <b>data contoh</b> yang dibuat untuk keperluan demo: penghasilan gabungan Rp 12.500.000 per bulan, sekitar 40 transaksi November 2026, seri 12 bulan Desember 2025–November 2026, dan tiga tujuan tabungan. Angka-angka itu realistis untuk keluarga Indonesia berpenghasilan menengah, tapi bukan data keluarga nyata mana pun. Ganti dengan angka keluarga Anda sendiri lewat form yang tersedia.</p></section>' +
      '<section class="panel"><h2>Privasi</h2><p>Data yang Anda ubah tersimpan <b>lokal di browser Anda</b> (localStorage) dan tidak pernah dikirim ke mana pun — situs ini tidak memanggil server apa pun. Ada tombol “Kembalikan data contoh” di bawah untuk menghapus perubahan Anda dan kembali ke angka contoh.</p>' +
      '<p><button class="btn danger" data-action="reset-data">Kembalikan data contoh</button></p>' +
      '<p class="hint">Situs ini dibuat dari nol untuk kompetisi make.fun “Make the best household budget site”. Tidak ada cookie dan tidak ada service worker.</p></section>';
  }

  window.DompetViews = {
    home: home, transactions: transactions, txTableRows: txTableRows,
    budget: budget, goals: goals, report: report,
    calculator: calculator, about: about, monthSummary: monthSummary, rp: rp,
  };
})();
