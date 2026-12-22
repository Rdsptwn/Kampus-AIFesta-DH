// Tempat Pembuangan Sampah (TPS) dan truk sampah berjadwal. Truk datang lewat jalan timur, petugas TPS memilah dan memuat sampah,
// OB sampah mengantar kumpulan sampah dari bak-bak taman ke TPS. Semua petugas lapangan bermarkas di gedung Outsourcing.
const JADWAL_TRUK = [7.5, 15];   // jam datang, Senin sampai Sabtu
const TRUK = { fase: 'tunggu', x: 66, muat: 0, kunci: '', stopX: 47.2 };   // truk lewat jalan utara dari timur ke barat
const trukLibur = () => mingguan();
function trukMulai() { TRUK.fase = 'datang'; TRUK.x = 66; TRUK.muat = 0; }
function trukUpdate(dt, j) {
  if (TRUK.fase !== 'muat') TPS.isi = Math.min(1, TPS.isi + dt * .0000007);
  if (TRUK.fase === 'tunggu') {
    const hari = QS.get('hari') || (typeof FMT_HARI !== 'undefined' ? FMT_HARI.format(new Date()) : '');
    if (QS.get('truk')) { if (TRUK.kunci !== 'uji') { TRUK.kunci = 'uji'; trukMulai(); } return; }
    if (trukLibur()) return;
    for (const s of JADWAL_TRUK) if (j >= s && j < s + .4 && TRUK.kunci !== hari + s) { TRUK.kunci = hari + s; trukMulai(); }
    return;
  }
  if (TRUK.fase === 'datang') { TRUK.x -= dt * .003; if (TRUK.x <= TRUK.stopX) { TRUK.x = TRUK.stopX; TRUK.fase = 'muat'; TRUK.muat = 0; } }
  else if (TRUK.fase === 'muat') {
    TRUK.muat += dt; const awal = TRUK.awal ?? (TRUK.awal = TPS.isi);
    TPS.isi = Math.max(0, awal * (1 - TRUK.muat / 9000));
    if (TRUK.muat >= 9000) { TPS.isi = 0; TPS.diangkut++; TRUK.awal = undefined; TRUK.fase = 'pergi'; }
  } else if (TRUK.fase === 'pergi') { TRUK.x -= dt * .0035; if (TRUK.x < 24) { TRUK.fase = 'tunggu'; TRUK.x = 66; } }
}
const trukAktif = () => TRUK.fase !== 'tunggu';

// ---------- petugas TPS dan satpam siang
const TITIK_TPS = [[45, 4], [48, 4], [49, 5], [45, 6], [48, 6]];
function mulaiKebersihan() {
  const d = pintu(GEDUNG.outsource);
  NPC.push({ jenis: 'ob', tugas: 'tps', id: 'obtps', nama: 'Petugas TPS Bambang', no: 36, p: false, baju: '#6b6f3a', px: d[0] + 2, py: d[1], rute: [], diam: 1000, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 });
  NPC.push({ jenis: 'ob', tugas: 'patroli', id: 'satpampagi', nama: 'Satpam Anto', no: 37, p: false, baju: '#1d3557', px: d[0] + 3, py: d[1], rute: [], diam: 2000, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 });
}
function tpsKerja(n, t) {   // dipanggil dari obUpdate saat petugas TPS sedang tidak berjalan
  const dari = [Math.round(n.px), Math.round(n.py)];
  if (n.fase === 'kerja') { if (t < n.sampai) return; n.fase = 'jaga'; n.diam = 800; }
  if (TRUK.fase === 'muat' && TPS.isi > 0) {
    if (n.fase !== 'muatTruk') { const r = jalur(dari, [47, 2]); n.rute = r; n.fase = 'muatTruk'; if (!ucap.has(n)) ucap.set(n, { teks: 'Truknya sudah datang, angkut semua!', sampai: t + 3000 }); return; }
    n.menyapu = t + 500; return;   // gerakan mengangkat kantong
  }
  if (n.fase === 'muatTruk') n.fase = 'jaga';
  if ((n.diam -= 16) > 0) return;
  const c = TITIK_TPS[acak(TITIK_TPS.length)], r = jalur(dari, c);
  if (r.length || (dari[0] === c[0] && dari[1] === c[1])) { n.rute = r; n.fase = 'ke_pilah'; n.diam = 3500 + acak(4000); n.menyapu = t + 3000; if (!ucap.has(n) && Math.random() < .35) ucap.set(n, { teks: pilihAcak(['Dipilah dulu: organik, plastik, kertas.', 'Sampah yang bisa didaur ulang dipisah ya.', 'Truk datang jam setengah delapan dan jam tiga.', 'Jangan campur sampah basah dan kering.']), sampai: t + 3400 }); } else n.diam = 1500;
}
function patroli(n, t) {
  if ((n.diam -= 16) > 0) return;
  const ids = Object.keys(GEDUNG).filter(k => k !== 'dpr'), b = GEDUNG[ids[acak(ids.length)]], c = pintu(b), r = jalur([Math.round(n.px), Math.round(n.py)], c);
  if (r.length) { n.rute = r; n.fase = 'patroli'; if (!ucap.has(n) && Math.random() < .3) ucap.set(n, { teks: pilihAcak(['Patroli siang, semua aman.', 'Pintu dan parkiran dicek dulu.', 'Selamat siang, ada yang bisa dibantu?']), sampai: t + 3200 }); }
  n.diam = 4000 + acak(6000);
}

// ---------- gambar
function kebersihanGambar(T, t, malam) {
  const { x, y, w, h } = TPS;
  T(x, y, w, h, () => {
    lantai(x, y, w, h, '#8d9298', 1); lantai(x + .15, y + .15, w - .3, h - .3, '#9da3a9', 1);
    balok(x - .1, y + h - .1, w + .2, .1, 0, 7, '#6b7280');
    for (let i = 0; i <= 6; i++) balok(x + i * (w - .12) / 6, y + h - .1, .12, .12, 0, 10, '#4b5563');
    const [sx, sy] = P(x + 3, y + h - .1, 22); g.fillStyle = '#fbf3df'; g.fillRect(sx - 15, sy - 6, 30, 9); g.fillStyle = '#2d6a4f'; g.font = 'bold 6px sans-serif'; g.fillText('TPS KAMPUS', sx - 13.5, sy + 1);
  });
  for (const [cx, nama, wr, lebar] of [[45, 'ORGANIK', '#2e7d32', 2], [47, 'ANORGANIK', '#f4b400', 2], [49, 'B3', '#d62839', 1]])
    T(cx, 3, lebar, 1, () => { balok(cx + .05, 3.05, lebar - .1, .9, 0, 13, wr); balok(cx, 3, lebar, 1, 13, 15, '#3a3f4a'); const [a, b] = P(cx + lebar / 2, 3.95, 9); g.fillStyle = '#fff'; g.font = 'bold 4px sans-serif'; g.fillText(nama, a - nama.length * 1.2, b); });
  const f = Math.min(1, TPS.isi), r = 4 + f * 15;
  if (f > .02) T(46, 5, 2, 1, () => { const [a, b] = P(47, 5.6, 0); lonjong(a, b + 1, r * 1.3, r * .5, '#0003'); for (const [dx, dz, c, k] of [[-.6, 0, '#4b5563', 1], [.5, 0, '#3f7a52', .9], [0, .5, '#c9a24a', .8], [-.2, 1, '#8c5a3c', .7]]) { const aa = a + dx * r * .9, bb = b - dz * r * .5; lonjong(aa, bb - r * .4 * k, r * .9 * k, r * .65 * k, c); } });
  if (trukAktif()) {
    const x = TRUK.x, y = .35;
    T(x - 1.2, y, 4.4, 1.2, () => {   // menghadap barat: kabin di barat, bak sampah di timur
      balok(x + 1.1, y, 2.1, 1.1, 0, 15, '#2f9e55'); balok(x + 1.15, y + .05, 2, 1, 15, 19, '#3fb868'); kanan(x + 3.2, y, 1.1, .6, 6, 9, '#ffffff');
      balok(x, y, 1.1, 1.1, 0, 16, '#f08a24'); kanan(x, y + .1, .9, .5, 10, 15, '#9fd8f0'); balok(x - .1, y + .1, .1, .9, 2, 6, '#c9ccd8');
      for (const dx of [.3, 2.4]) { const [a, b] = P(x + dx, y + 1.1, 1); g.fillStyle = '#1b1b2f'; g.fillRect(a - 2, b - 3, 4, 4); }
      if (TRUK.fase === 'muat') for (let i = 0; i < 3; i++) { const u = ((TRUK.muat / 500) + i / 3) % 1, [a, b] = P(47 + u * 3.2, 2.5 - u * 1.6, 6 + Math.sin(u * Math.PI) * 14); g.fillStyle = '#1f3a2a'; g.beginPath(); g.arc(a, b, 2.4, 0, 7); g.fill(); }
    });
  }
}
