# makefun-household-budget-site-01

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Zikri167/makefun-household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Zikri167/makefun-household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Dompet Keluarga — situs anggaran rumah tangga berbahasa Indonesia yang berjalan offline dari file statis. Beranda dashboard, transaksi (tambah/hapus/cari/saring), anggaran per kategori dengan peringatan, tiga tujuan tabungan dengan setoran, laporan 12 bulan dengan grafik SVG buatan sendiri, dan kalkulator 50/30/20 plus dana darurat. Data contoh realistis keluarga Indonesia (penghasilan Rp 12.500.000/bulan, 40 transaksi November 2026) tersimpan lokal di browser; tanpa network request, tanpa cookie, tanpa service worker.

## Jalankan lokal

```sh
# dari dalam app/:
python3 -m http.server 8080
# lalu buka http://localhost:8080/index.html
```

## Serahkan (dossier)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib saja) menyalin `app/` dan `screenshots/` ke direktori output lalu menulis `dossier.json` dengan `buildDossier` dari `vendor/makefun-frontend.ts`.

## Kompetisi

[Make the best household budget site — make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457)

---

<sub>Entered on [make.fun](https://make.fun/?ref=63s6rw9w&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software — and the best household budget sites get judged.</sub>
