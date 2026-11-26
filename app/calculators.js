// calculators.js — kalkulator anggaran: aturan 50/30/20 dan dana darurat.
// Semua hitungan jalan langsung di browser saat input berubah.

(function () {
  'use strict';

  function rupiah(n) {
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  }

  // Aturan 50/30/20: kebutuhan 50%, keinginan 30%, tabungan 20%.
  // Pengguna boleh mengubah persentasenya; total harus 100%.
  function split503020(income, needPct, wantPct, savePct) {
    return {
      need: income * needPct / 100,
      want: income * wantPct / 100,
      save: income * savePct / 100,
    };
  }

  // Dana darurat: pengeluaran bulanan x jumlah bulan cadangan.
  // Bandingkan dengan tabungan dana darurat yang sudah ada.
  function emergencyFund(monthlyExpense, months, alreadySaved) {
    if (!months || months <= 0 || !monthlyExpense || monthlyExpense <= 0) {
      return { target: 0, gap: 0, pct: 100 };
    }
    var target = monthlyExpense * months;
    var gap = Math.max(0, target - alreadySaved);
    var pct = target > 0 ? Math.min(100, Math.round(alreadySaved / target * 100)) : 100;
    return { target: target, gap: gap, pct: pct };
  }

  // Saran nominal menabung per bulan agar dana darurat penuh dalam N bulan.
  function monthlySavingToReach(gap, monthsToReach) {
    if (monthsToReach <= 0) return 0;
    return Math.ceil(gap / monthsToReach / 1000) * 1000;
  }

  window.DompetCalc = {
    rupiah: rupiah,
    split503020: split503020,
    emergencyFund: emergencyFund,
    monthlySavingToReach: monthlySavingToReach,
  };
})();
