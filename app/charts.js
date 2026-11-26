// charts.js — grafik SVG yang digambar sendiri dari data (tanpa library,
// tanpa network). Donat kategori, batang pemasukan vs pengeluaran,
// dan garis tren sisa uang bulanan.

(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmt(n) {
    if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
    if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
    return 'Rp ' + n;
  }

  // Donat: items = [{label, value, color}]. Mengembalikan string SVG.
  function donut(items, size) {
    size = size || 220;
    var total = 0, i;
    for (i = 0; i < items.length; i++) total += items[i].value;
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r * 0.62;
    var svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Grafik donat pengeluaran per kategori" class="chart-svg">';
    if (total <= 0) {
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e2e8f0"/>';
      svg += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" class="chart-empty">Belum ada data</text>';
      return svg + '</svg>';
    }
    var start = -Math.PI / 2;
    for (i = 0; i < items.length; i++) {
      var frac = items[i].value / total;
      if (frac <= 0) continue;
      var end = start + frac * Math.PI * 2;
      var large = (end - start) > Math.PI ? 1 : 0;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var xi1 = cx + inner * Math.cos(end), yi1 = cy + inner * Math.sin(end);
      var xi2 = cx + inner * Math.cos(start), yi2 = cy + inner * Math.sin(start);
      svg += '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
        ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi2.toFixed(1) + ' ' + yi2.toFixed(1) +
        ' Z" fill="' + items[i].color + '"><title>' + esc(items[i].label) + ': ' + fmt(items[i].value) + '</title></path>';
      start = end;
    }
    svg += '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="chart-center-num">' + fmt(total) + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="chart-center-lbl">total belanja</text>';
    return svg + '</svg>';
  }

  // Batang ganda: months = [{label, income, expense}].
  function bars(months, width, height) {
    width = width || 640; height = height || 260;
    var max = 0, i;
    for (i = 0; i < months.length; i++) max = Math.max(max, months[i].income, months[i].expense);
    max = Math.ceil(max / 5000000) * 5000000;
    var padL = 52, padB = 28, padT = 12;
    var plotW = width - padL - 12, plotH = height - padT - padB;
    var slot = plotW / months.length, bw = Math.min(16, (slot - 10) / 2);
    var svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 12 bulan" class="chart-svg">';
    var g;
    for (g = 0; g <= 2; g++) {
      var v = max * g / 2, y = padT + plotH - (v / max) * plotH;
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 12) + '" y2="' + y.toFixed(1) + '" class="chart-grid"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="chart-axis">' + fmt(v) + '</text>';
    }
    for (i = 0; i < months.length; i++) {
      var x0 = padL + i * slot + (slot - bw * 2 - 4) / 2;
      var hi = (months[i].income / max) * plotH, he = (months[i].expense / max) * plotH;
      svg += '<rect x="' + x0.toFixed(1) + '" y="' + (padT + plotH - hi).toFixed(1) + '" width="' + bw + '" height="' + hi.toFixed(1) + '" rx="2" fill="#16a34a"><title>' + esc(months[i].label) + ' masuk: ' + fmt(months[i].income) + '</title></rect>';
      svg += '<rect x="' + (x0 + bw + 4).toFixed(1) + '" y="' + (padT + plotH - he).toFixed(1) + '" width="' + bw + '" height="' + he.toFixed(1) + '" rx="2" fill="#dc2626"><title>' + esc(months[i].label) + ' keluar: ' + fmt(months[i].expense) + '</title></rect>';
      svg += '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="chart-axis">' + esc(months[i].label.split(' ')[0]) + '</text>';
    }
    return svg + '</svg>';
  }

  // Garis tren sisa uang (pemasukan - pengeluaran) per bulan.
  function line(months, width, height) {
    width = width || 640; height = height || 200;
    var vals = [], i, min = 0, max = 0;
    for (i = 0; i < months.length; i++) {
      var net = months[i].income - months[i].expense;
      vals.push(net);
      if (net < min) min = net;
      if (net > max) max = net;
    }
    if (max === min) max = min + 1000000;
    var padL = 52, padB = 26, padT = 14;
    var plotW = width - padL - 12, plotH = height - padT - padB;
    function X(i2) { return padL + (i2 / (vals.length - 1)) * plotW; }
    function Y(v) { return padT + (1 - (v - min) / (max - min)) * plotH; }
    var svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik garis sisa uang bulanan" class="chart-svg">';
    svg += '<line x1="' + padL + '" y1="' + Y(0).toFixed(1) + '" x2="' + (width - 12) + '" y2="' + Y(0).toFixed(1) + '" class="chart-zero"/>';
    var pts = '';
    for (i = 0; i < vals.length; i++) pts += X(i).toFixed(1) + ',' + Y(vals[i]).toFixed(1) + ' ';
    svg += '<polyline points="' + pts.trim() + '" fill="none" stroke="#0d9488" stroke-width="2.5" stroke-linejoin="round"/>';
    for (i = 0; i < vals.length; i++) {
      svg += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(vals[i]).toFixed(1) + '" r="4" fill="#0d9488" stroke="#ffffff" stroke-width="1.5"><title>' + esc(months[i].label) + ': sisa ' + fmt(vals[i]) + '</title></circle>';
      if (i % 3 === 0 || i === vals.length - 1) {
        svg += '<text x="' + X(i).toFixed(1) + '" y="' + (height - 6) + '" text-anchor="middle" class="chart-axis">' + esc(months[i].label.split(' ')[0]) + '</text>';
      }
    }
    svg += '<text x="' + (padL - 6) + '" y="' + (Y(max) + 4).toFixed(1) + '" text-anchor="end" class="chart-axis">' + fmt(max) + '</text>';
    svg += '<text x="' + (padL - 6) + '" y="' + (Y(min) + 4).toFixed(1) + '" text-anchor="end" class="chart-axis">' + fmt(min) + '</text>';
    return svg + '</svg>';
  }

  window.DompetCharts = { donut: donut, bars: bars, line: line, fmt: fmt, esc: esc };
})();
