// main.js — router hash + pengikat event Dompet Keluarga.
// Route: #/ beranda, #/transaksi, #/anggaran, #/tujuan, #/laporan,
// #/kalkulator, #/tentang. Setiap render membaca state terbaru,
// jadi perubahan data langsung terlihat di semua halaman.

(function () {
  'use strict';

  var D = window.DompetData;
  var V = window.DompetViews;
  var K = window.DompetCalc;

  var state = D.loadState();
  var month = '2026-11';
  var txQuery = '', txFilter = '';
  var app = document.getElementById('app');

  function route() {
    var hash = window.location.hash || '#/';
    var path = hash.replace(/^#\/?/, '').split('?')[0];
    return path || '';
  }

  function render() {
    var r = route();
    var html = '';
    if (r === '' ) html = V.home(state, month);
    else if (r === 'transaksi') html = V.transactions(state);
    else if (r === 'anggaran') html = V.budget(state, month);
    else if (r === 'tujuan') html = V.goals(state);
    else if (r === 'laporan') html = V.report(state);
    else if (r === 'kalkulator') html = V.calculator(state);
    else if (r === 'tentang') html = V.about();
    else html = '<h1>Halaman tidak ditemukan</h1><p class="lede">Tautan yang Anda buka tidak ada. <a href="#/">Kembali ke Beranda</a>.</p>';
    app.innerHTML = html;
    markNav(r);
    afterRender(r);
    window.__shotReady = true;
    window.scrollTo(0, 0);
  }

  function markNav(r) {
    var links = document.querySelectorAll('.nav a');
    var i;
    for (i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      var p = href.replace(/^#\/?/, '');
      links[i].classList.toggle('active', p === r);
      if (r === '' && p === '') links[i].classList.add('active');
    }
  }

  function afterRender(r) {
    if (r === 'transaksi') {
      refreshTxTable();
      var s = document.getElementById('txSearch');
      if (s) s.addEventListener('input', function () { txQuery = s.value; refreshTxTable(); });
      var f = document.getElementById('txFilter');
      if (f) f.addEventListener('change', function () { txFilter = f.value; refreshTxTable(); });
      var form = document.getElementById('addTxForm');
      if (form) form.addEventListener('submit', onAddTx);
    }
    if (r === '' || r === 'anggaran') {
      var sel = document.getElementById('monthSelect');
      if (sel) sel.addEventListener('change', function () { month = sel.value; render(); });
    }
    if (r === 'anggaran') {
      var bf = document.getElementById('editBudgetForm');
      if (bf) bf.addEventListener('submit', onEditBudget);
    }
    if (r === 'tujuan') {
      var forms = document.querySelectorAll('.deposit-form');
      var i;
      for (i = 0; i < forms.length; i++) forms[i].addEventListener('submit', onDeposit);
    }
    if (r === 'kalkulator') bindCalculators();
  }

  function refreshTxTable() {
    var body = document.getElementById('txTableBody');
    if (!body) return;
    var res = V.txTableRows(state, txQuery, txFilter);
    body.innerHTML = res.html;
    var count = document.getElementById('txCount');
    if (count) count.textContent = res.count + ' transaksi ditampilkan';
  }

  function onAddTx(e) {
    e.preventDefault();
    var form = e.target;
    var amount = parseInt(form.amount.value, 10);
    var msg = document.getElementById('addTxMsg');
    if (!amount || amount <= 0) { if (msg) msg.textContent = 'Jumlah harus lebih dari Rp 0.'; return; }
    var tx = {
      id: 'u' + Date.now().toString(36),
      date: form.date.value || '2026-11-26',
      desc: form.desc.value.trim(),
      cat: form.cat.value,
      amount: amount,
      type: form.type.value,
    };
    state.transactions.push(tx);
    D.saveState(state);
    render();
    // Pesan ditulis SETELAH render, karena render membangun ulang DOM.
    var msg2 = document.getElementById('addTxMsg');
    if (msg2) msg2.textContent = 'Transaksi "' + tx.desc + '" (' + V.rp(tx.amount) + ') ditambahkan.';
    form.reset();
    form.date.value = '2026-11-26';
  }

  function onEditBudget(e) {
    e.preventDefault();
    var form = e.target;
    var amount = parseInt(form.amount.value, 10);
    var msg = document.getElementById('budgetMsg');
    if (isNaN(amount) || amount < 0) { if (msg) msg.textContent = 'Batas anggaran tidak valid.'; return; }
    state.budgets[form.cat.value] = amount;
    D.saveState(state);
    render();
    // Pesan ditulis SETELAH render, karena render membangun ulang DOM.
    var msg2 = document.getElementById('budgetMsg');
    if (msg2) msg2.textContent = 'Anggaran diperbarui.';
  }

  function onDeposit(e) {
    e.preventDefault();
    var form = e.target;
    var amount = parseInt(form.amount.value, 10);
    if (!amount || amount <= 0) return;
    var goalId = form.getAttribute('data-goal');
    var i;
    for (i = 0; i < state.goals.length; i++) {
      if (state.goals[i].id === goalId) state.goals[i].saved += amount;
    }
    D.saveState(state);
    render();
    var msg = document.getElementById('goalMsg');
    if (msg) msg.textContent = 'Setoran ' + V.rp(amount) + ' ditambahkan. Terima kasih sudah menabung!';
  }

  // Kalkulator: hitung ulang tiap kali input berubah.
  function bindCalculators() {
    var ids = ['cIncome', 'cNeed', 'cWant', 'cSave'];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', updateSplit);
    });
    var eids = ['eExpense', 'eMonths', 'eReach'];
    eids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', updateEmergency);
      if (el) el.addEventListener('change', updateEmergency);
    });
    updateSplit();
    updateEmergency();
  }

  function updateSplit() {
    var income = parseFloat(document.getElementById('cIncome').value) || 0;
    var need = parseFloat(document.getElementById('cNeed').value) || 0;
    var want = parseFloat(document.getElementById('cWant').value) || 0;
    var save = parseFloat(document.getElementById('cSave').value) || 0;
    var out = document.getElementById('splitResult');
    var warn = document.getElementById('splitWarn');
    if (!out) return;
    var total = need + want + save;
    if (total !== 100) {
      if (warn) warn.textContent = 'Total persentase sekarang ' + total + '% — harus 100% agar pembagian valid.';
    } else if (warn) warn.textContent = '';
    var s = K.split503020(income, need, want, save);
    out.innerHTML = '<div class="split-row"><span>Kebutuhan (' + need + '%)</span><b>' + K.rupiah(s.need) + '</b></div>' +
      '<div class="split-row"><span>Keinginan (' + want + '%)</span><b>' + K.rupiah(s.want) + '</b></div>' +
      '<div class="split-row"><span>Tabungan (' + save + '%)</span><b>' + K.rupiah(s.save) + '</b></div>' +
      '<p class="hint">Dari penghasilan ' + K.rupiah(income) + ' per bulan.</p>';
  }

  function updateEmergency() {
    var expense = parseFloat(document.getElementById('eExpense').value) || 0;
    var months = parseFloat(document.getElementById('eMonths').value) || 6;
    var reach = parseFloat(document.getElementById('eReach').value) || 12;
    var emergency = state.goals.filter(function (g) { return g.id === 'g1'; })[0];
    var saved = emergency ? emergency.saved : 0;
    var res = K.emergencyFund(expense, months, saved);
    var perMonth = K.monthlySavingToReach(res.gap, reach);
    var out = document.getElementById('emergencyResult');
    if (!out) return;
    out.innerHTML = '<div class="split-row"><span>Target dana darurat (' + months + ' bulan)</span><b>' + K.rupiah(res.target) + '</b></div>' +
      '<div class="split-row"><span>Sudah terkumpul</span><b>' + K.rupiah(saved) + ' (' + res.pct + '%)</b></div>' +
      '<div class="split-row"><span>Masih kurang</span><b>' + K.rupiah(res.gap) + '</b></div>' +
      '<p class="hint">Menabung ' + K.rupiah(perMonth) + ' per bulan selama ' + reach + ' bulan akan menutup kekurangannya.</p>';
  }

  // Klik terdelegasi: hapus transaksi & reset data.
  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.getAttribute && t.getAttribute('data-action') === 'del-tx') {
        var id = t.getAttribute('data-id');
        state.transactions = state.transactions.filter(function (tx) { return tx.id !== id; });
        D.saveState(state);
        render();
        return;
      }
      if (t.getAttribute && t.getAttribute('data-action') === 'reset-data') {
        state = D.resetState();
        month = '2026-11';
        render();
        return;
      }
      t = t.parentNode;
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
