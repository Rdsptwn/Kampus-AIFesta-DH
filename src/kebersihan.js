// Pengelolaan sampah kampus. Alurnya: OB memungut sampah -> tong kecil -> kontainer di pinggir jalan -> tiga truk sampah keliling
// mengangkut kontainer -> TPS di pojok tenggara (jauh dari keramaian). Di TPS petugas memilah dan mendaur ulang, beko memindahkan
// tumpukan ke tempat pembakaran. Semua petugas lapangan bermarkas di gedung Outsourcing.
const JADWAL_TRUK = [7, 13];     // jam berangkat putaran pertama dan kedua, Senin sampai Sabtu
const JEDA_TRUK = [0, .25, .5];  // truk kedua dan ketiga berangkat menyusul
const GERBANG_MASUK = [108, 101], GERBANG_KELUAR = [110, 101];   // petak aspal di jalan raya depan gerbang TPS
const LAJU_TRUK = .0034;
const BAY = [[111.5, 111], [112.9, 111], [114.3, 111]];
const KONT = [];     // kontainer sampah di pinggir jalan: {x, y, isi, stop:[x,y], ambil}
const TRUKS = BAY.map((b, i) => ({ id: i, nama: ['Truk 1', 'Truk 2', 'Truk 3'][i], fase: 'parkir', x: b[0], y: b[1], ax: 'y', sg: -1, rute: [], bak: 0, tugas: [], kunci: '', t: 0, warna: ['#2f9e55', '#2f7fb8', '#d6a21f'][i], tipping: 0 }));
const BEKO = { x: 108, y: 111, fase: 'diam', t: 0, siklus: 0 };
const TPS_TITIK = { pilah: [[105, 109], [106, 109], [107, 109], [111, 109]], bakar: [[114, 107], [114, 108], [112, 109], [113, 109]] };
const trukLibur = () => mingguan();

// ---------- kontainer pinggir jalan: ditempatkan sekali, di dekat bangunan, menempel ke jalan, jauh dari pintu
function aspalDekat(x, y) { for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, -2], [2, 0], [-2, 0]]) if (ASPAL_CELL.has((x + dx) + ',' + (y + dy))) return [x + dx, y + dy]; return null; }
function siapkanKontainer() {
  if (KONT.length) return;
  const pintus = Object.values(GEDUNG).map(pintu), terlarang = [TH, PLAZA, PARKIR, LAP, PARKIR_STAF, AIR, AIR2, KOLAM, BURUNG, TPS, PARKIR_BELAKANG, { x: 12, y: 2, w: 16, h: 8 }, { x: 65, y: 101, w: 16, h: 11 }, ...ZONA_BERSIH.map(([x, y, w, h]) => ({ x, y, w, h }))];
  const bebasLahan = (x, y) => x > 1 && y > 2 && x < W - 2 && y < RING - 1 && !padat.has(x + ',' + y) && !dalamJalan(x, y) && !ASPAL_CELL.has(x + ',' + y) && !terlarang.some(r => dlm(x, y, r, 1)) && !pintus.some(d => Math.hypot(d[0] - x, d[1] - y) < 4);
  const nyambung = new Set([GERBANG_KELUAR.join(',')]), antre = [GERBANG_KELUAR];
  for (let n = 0; n < antre.length; n++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [antre[n][0] + dx, antre[n][1] + dy], kk = q.join(','); if (ASPAL_CELL.has(kk) && !nyambung.has(kk)) { nyambung.add(kk); antre.push(q); } }
  const calon = [];
  for (const b of semuaBangunan()) {
    for (let x = b.x - 5; x <= b.x + b.w + 5; x++) for (let y = b.y - 5; y <= b.y + b.h + 5; y++) {
      if (dlm(x, y, b, 1) || !bebasLahan(x, y)) continue;
      const stop = aspalDekat(x, y); if (!stop) continue;
      if (!nyambung.has(stop.join(','))) continue;
      calon.push({ x, y, stop, h: hash(x * 31 + y * 17 + 5) });
    }
  }
  calon.sort((a, b) => a.h - b.h);
  for (const c of calon) {
    if (KONT.length >= 10) break;
    if (KONT.some(k => Math.hypot(k.x - c.x, k.y - c.y) < 16)) continue;
    KONT.push({ x: c.x, y: c.y, isi: .15 + (c.h % 40) / 100, stop: [c.stop[0], c.stop[1]], ambil: false });
    padat.add(c.x + ',' + c.y);
  }
}
const kontTerdekat = (px, py) => KONT.slice().sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];

// ---------- truk: rute berupa titik-titik (x, y) pusat truk
const pusat = c => [c[0] + .5, c[1] + .5];
const rutePetak = (a, b) => jalurMobil(a, b).map(pusat);
function trukPergi(k, tujuan) { k.rute = tujuan; }
function trukMulai(k, paksa) {
  siapkanKontainer();
  const sisa = KONT.filter(q => !q.ambil && q.isi >= (paksa ? 0 : .12));
  if (!sisa.length) return false;
  let dari = GERBANG_KELUAR, pilih = [];
  while (pilih.length < 3) {
    const q = sisa.filter(s => !pilih.includes(s)).sort((a, b) => Math.hypot(a.stop[0] - dari[0], a.stop[1] - dari[1]) - Math.hypot(b.stop[0] - dari[0], b.stop[1] - dari[1]))[0];
    if (!q) break; pilih.push(q); q.ambil = true; dari = q.stop;
  }
  k.tugas = pilih; k.bak = 0; k.fase = 'keluar';
  k.rute = [[k.x, 109.1], [110.1, 109.1], [110.1, 102.6], pusat(GERBANG_KELUAR)];
  return true;
}
function trukLangkah(k, dt) {
  const tujuan = k.rute[0]; if (!tujuan) return true;
  if (typeof lalinTunggu === 'function' && lalinTunggu(k, k.x, k.y, k.ax, k.sg, 1.4, dt)) return false;
  const dx = tujuan[0] - k.x, dy = tujuan[1] - k.y, d = Math.hypot(dx, dy), s = LAJU_TRUK * dt;
  if (d <= s) { k.x = tujuan[0]; k.y = tujuan[1]; k.rute.shift(); return !k.rute.length; }
  k.x += dx / d * s; k.y += dy / d * s;
  if (Math.abs(dx) > Math.abs(dy)) { k.ax = 'x'; k.sg = dx > 0 ? 1 : -1; } else { k.ax = 'y'; k.sg = dy > 0 ? 1 : -1; }
  return false;
}
function trukRuteKe(k, stop) {
  const dari = [Math.floor(k.x), Math.floor(k.y)];
  let a = dari; if (!ASPAL_CELL.has(a[0] + ',' + a[1])) a = GERBANG_KELUAR;
  return rutePetak(a, stop);
}
function trukUpdate(dt, j) {
  KONT.length || (typeof padat !== 'undefined' && siapkanKontainer());
  for (const q of KONT) if (!q.ambil) q.isi = Math.min(1, q.isi + dt * .0000002);
  // jadwal
  const hari = QS.get('hari') || (typeof FMT_HARI !== 'undefined' ? FMT_HARI.format(new Date()) : '');
  if (QS.get('truk') && !TRUKS.uji) { TRUKS.uji = true; TRUKS.forEach((k, i) => { k.kunci = 'uji'; k.tunggu = i * 6000 + 1; k.paksa = true; }); }
  for (const k of TRUKS) {
    if (k.fase === 'parkir') {
      if (k.tunggu > 0) { k.tunggu -= dt; if (k.tunggu <= 0) trukMulai(k, k.paksa); continue; }
      if (trukLibur() && !QS.get('truk')) continue;
      for (const s of JADWAL_TRUK) { const mulai = s + JEDA_TRUK[k.id]; if (j >= mulai && j < mulai + .2 && k.kunci !== hari + s) { k.kunci = hari + s; trukMulai(k, false); } }
      continue;
    }
    if (k.fase === 'ambil') {
      k.t -= dt; const q = k.sasaran; if (q) q.isi = Math.max(0, q.isi - dt * .00025);
      if (k.t <= 0) { if (q) { k.bak += (q.awal || .3); q.isi = 0; q.ambil = false; q.awal = 0; } k.sasaran = null; k.fase = 'jalan'; }
      continue;
    }
    if (k.fase === 'bongkar') {
      k.t -= dt; const f = Math.max(0, k.t) / 4500; k.tipping = Math.sin(Math.min(1, (1 - f) * 3) * Math.PI / 2) * (f > .15 ? 1 : f / .15);
      if (k.t <= 0) { TPS.isi = Math.min(1, TPS.isi + k.bak * .45); TPS.diangkut++; k.bak = 0; k.tipping = 0; k.fase = 'kembali'; k.rute = [[108.4, 109.1], [k.id === 0 ? 111.5 : k.id === 1 ? 112.9 : 114.3, 109.1], [BAY[k.id][0], BAY[k.id][1]]]; }
      continue;
    }
    if (!trukLangkah(k, dt)) continue;
    if (k.fase === 'jalan' && k.sasaran) { k.fase = 'ambil'; k.t = 3000; continue; }
    if (k.fase === 'keluar' || k.fase === 'jalan') {
      const q = k.tugas.shift();
      if (q) {
        const r = trukRuteKe(k, q.stop);
        if (!r.length && !(Math.floor(k.x) === q.stop[0] && Math.floor(k.y) === q.stop[1])) { q.ambil = false; k.fase = 'jalan'; continue; }
        k.rute = r; k.fase = 'jalan'; k.sasaran = q; q.awal = q.isi; continue;
      }
      // semua kontainer sudah dikunjungi: pulang ke TPS
      const r = trukRuteKe(k, GERBANG_MASUK); k.rute = [...r, [108.4, 102.6], [108.4, 108.4]]; k.fase = 'pulang'; continue;
    }
    if (k.fase === 'pulang') { k.fase = 'bongkar'; k.t = 4500; k.ax = 'y'; k.sg = 1; continue; }
    if (k.fase === 'kembali') { k.fase = 'parkir'; k.ax = 'y'; k.sg = -1; }
  }
  // beko dan pembakaran
  const jam = j >= 7 && j < 17 && !trukLibur();
  const kerja = (jam || QS.get('truk')) && TPS.isi > .03;
  BEKO.t += dt;
  if (!kerja) { BEKO.fase = 'diam'; BEKO.t = 0; return; }
  BEKO.fase = 'kerja'; const sk = Math.floor(BEKO.t / 8000);
  if (sk !== BEKO.siklus) { BEKO.siklus = sk; TPS.isi = Math.max(0, TPS.isi - .015); TPS.bakar++; }
}
const trukAktif = () => TRUKS.some(k => k.fase !== 'parkir');
const trukSemua = () => TRUKS.length;

// ---------- petugas TPS (pemilah dan penjaga pembakaran) dan satpam siang
function mulaiKebersihan() {
  const d = pintu(GEDUNG.outsource);
  NPC.push({ jenis: 'ob', tugas: 'tps', zona: 'pilah', id: 'obtps', nama: 'Petugas TPS Bambang', no: 36, p: false, baju: '#6b6f3a', px: d[0] + 2, py: d[1], rute: [], diam: 1000, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 });
  NPC.push({ jenis: 'ob', tugas: 'tps', zona: 'bakar', id: 'obbakar', nama: 'Petugas Pembakaran Dedi', no: 38, p: false, baju: '#8a4b38', px: d[0] + 4, py: d[1], rute: [], diam: 1500, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 });
  NPC.push({ jenis: 'ob', tugas: 'patroli', id: 'satpampagi', nama: 'Satpam Anto', no: 37, p: false, baju: '#1d3557', px: d[0] + 3, py: d[1], rute: [], diam: 2000, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 });
  siapkanKontainer();
}
const KATA_TPS = {
  pilah: ['Dipilah dulu: organik, plastik, kertas.', 'Sampah yang bisa didaur ulang dipisah ya.', 'Truk berangkat jam tujuh dan jam satu siang.', 'Jangan campur sampah basah dan kering.'],
  bakar: ['Tungku menyala, pakai alat pelindung.', 'Yang dibakar hanya sisa yang tidak bisa didaur ulang.', 'Asapnya sudah disaring, tenang saja.', 'Beko, tolong geser tumpukannya.']
};
function tpsKerja(n, t) {   // dipanggil dari obUpdate saat petugas TPS sedang tidak berjalan
  const dari = [Math.round(n.px), Math.round(n.py)];
  if (n.fase === 'kerja') { if (t < n.sampai) return; n.fase = 'jaga'; n.diam = 800; }
  if (TRUKS.some(k => k.fase === 'bongkar') && n.zona === 'pilah') { n.menyapu = t + 500; if (!ucap.has(n)) ucap.set(n, { teks: 'Truknya bongkar muatan, kita pilah!', sampai: t + 3000 }); return; }
  if ((n.diam -= 16) > 0) return;
  const titik = TPS_TITIK[n.zona || 'pilah'], c = titik[acak(titik.length)], r = jalur(dari, c);
  if (r.length || (dari[0] === c[0] && dari[1] === c[1])) { n.rute = r; n.fase = 'ke_pilah'; n.diam = 3500 + acak(4000); n.menyapu = t + 3000; if (!ucap.has(n) && Math.random() < .35) ucap.set(n, { teks: pilihAcak(KATA_TPS[n.zona || 'pilah']), sampai: t + 3400 }); } else n.diam = 1500;
}
function patroli(n, t) {
  if ((n.diam -= 16) > 0) return;
  const ids = Object.keys(GEDUNG).filter(k => k !== 'dpr' && k !== 'lapas'), b = GEDUNG[ids[acak(ids.length)]], c = pintu(b), r = jalur([Math.round(n.px), Math.round(n.py)], c);
  if (r.length) { n.rute = r; n.fase = 'patroli'; if (!ucap.has(n) && Math.random() < .3) ucap.set(n, { teks: pilihAcak(['Patroli siang, semua aman.', 'Pintu dan parkiran dicek dulu.', 'Selamat siang, ada yang bisa dibantu?']), sampai: t + 3200 }); }
  n.diam = 4000 + acak(6000);
}

// ---------- gambar
function trukGbr(x, y, ax, sg, warna, tip, bak) {   // truk sampah berpusat di (x, y); ax = sumbu panjang, sg = arah depan
  const L = 2.8, Wd = 1.2, x0 = ax === 'x' ? x - L / 2 : x - Wd / 2, y0 = ax === 'x' ? y - Wd / 2 : y - L / 2, w = ax === 'x' ? L : Wd, h = ax === 'x' ? Wd : L;
  lantai(x0 + .12, y0 + .12, w, h, '#0004', 0);
  const cab = 1.0, c0 = sg > 0 ? (ax === 'x' ? x0 + L - cab : y0 + L - cab) : (ax === 'x' ? x0 : y0);
  const bk0 = sg > 0 ? (ax === 'x' ? x0 : y0) : (ax === 'x' ? x0 + cab : y0 + cab);
  if (ax === 'x') { balok(bk0, y0, L - cab, h, 4, 15 + tip * 4, warna); balok(c0, y0, cab, h, 4, 16, '#f08a24'); balok(c0 + (sg > 0 ? cab - .3 : 0), y0 + .1, .3, h - .2, 9, 15, '#9fd8f0'); }
  else { balok(x0, bk0, w, L - cab, 4, 15 + tip * 4, warna); balok(x0, c0, w, cab, 4, 16, '#f08a24'); balok(x0 + .1, c0 + (sg > 0 ? cab - .3 : 0), w - .2, .3, 9, 15, '#9fd8f0'); }
  const roda = ax === 'x' ? [[x0 + .4, y0 + h], [x0 + L - .4, y0 + h], [x0 + L / 2, y0 + h]] : [[x0 + w, y0 + .4], [x0 + w, y0 + L - .4], [x0 + w, y0 + L / 2]];
  for (const [a, b] of roda) { const [p, q] = P(a, b, 3); g.fillStyle = '#1b1b2f'; g.beginPath(); g.arc(p, q, 2.4, 0, 7); g.fill(); }
  if (bak > .05) { const [p, q] = P(x, y, 19 + tip * 4); g.fillStyle = '#1f3a2a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(p + (i - 1) * 3.2, q + (i % 2) * 1.2, 2.2 + bak * 1.3, 0, 7); g.fill(); } }
}
function asap(ax, ay, az, t, malam) {   // kepulan asap dari cerobong
  for (let i = 0; i < 5; i++) {
    const u = ((t / 2600) + i / 5) % 1, [a, b] = P(ax, ay, az + u * 40);
    g.fillStyle = `rgba(${malam ? 90 : 120},${malam ? 90 : 120},${malam ? 100 : 128},${(1 - u) * .45})`; g.beginPath(); g.arc(a + Math.sin(u * 5 + i) * 3 + u * 6, b, 2 + u * 5, 0, 7); g.fill();
  }
}
function kebersihanGambar(T, t, malam) {
  siapkanKontainer();
  // lahan parkir belakang kampus (terpisah dari TPS)
  const pb = PARKIR_BELAKANG;
  T(pb.x, pb.y, .01, .01, () => {
    lantai(pb.x, pb.y, pb.w, pb.h, '#5b6068', 1); lantai(pb.x + .1, pb.y + .1, pb.w - .2, pb.h - .2, '#676c75', 1);
    for (let i = 0; i <= 3; i++) lantai(pb.x + .2 + i * 1.9, pb.y + .2, .06, 2.2, '#f4f1de', 1);
  });
  [[45.4, '#e11d48'], [47.3, '#2563c9']].forEach(([cx, w]) => T(cx, 3.15, 1.4, 2, () => mobil(cx, 3.15, w, false)));
  // TPS: lantai paling belakang, pagar belakang dan depan dipisah supaya urutan gambarnya benar
  const { x, y, w, h } = TPS;
  T(x, y, .01, .01, () => { lantai(x, y, w, h, '#8d9298', 1); lantai(x + .15, y + .15, w - .3, h - .3, '#9da3a9', 1); lantai(107, y, 4, .4, '#6b6f75', 1); });
  T(x, y, w, .2, () => { for (let i = 0; i < w; i++) if (i < 3 || i > 6) balok(x + i, y, 1, .14, 0, 9, '#6b7280'); balok(106.9, y - .1, .2, .2, 0, 22, '#4b5563'); balok(110.9, y - .1, .2, .2, 0, 22, '#4b5563'); });
  T(x, y, .2, h, () => { for (let j = 0; j < h; j++) balok(x, y + j, .14, 1, 0, 9, '#6b7280'); });
  T(x, y + h - .2, w, .2, () => { for (let i = 0; i < w; i++) balok(x + i, y + h - .14, 1, .14, 0, 9, '#6b7280'); });
  T(x + w - .2, y, .2, h, () => { for (let j = 0; j < h; j++) balok(x + w - .14, y + j, .14, 1, 0, 9, '#6b7280'); });
  T(106.9, y - .1, 4.2, .3, () => { const [sx, sy] = P(109, y, 27); g.fillStyle = '#fbf3df'; g.font = 'bold 7px sans-serif'; g.fillRect(sx - 15, sy - 7, 30, 11); g.fillStyle = '#2d6a4f'; g.textAlign = 'center'; g.fillText('TPS', sx, sy + 1.5); g.textAlign = 'left'; });
  // tempat daur ulang: bak pilah
  T(104, 107, 3, 2, () => {
    balok(104.1, 107.1, 2.8, 1.8, 0, 14, '#d9dee3'); balok(104, 107, 3, 2, 14, 17, '#2a9d8f');
    [['#2e7d32', 0], ['#f4b400', 1], ['#1d6fb8', 2]].forEach(([c, i]) => { balok(104.2 + i * .9, 108.7, .7, .45, 0, 10, c); });
    const [a, b] = P(105.5, 107.9, 22); g.fillStyle = '#fff'; g.font = 'bold 5px sans-serif'; g.fillText('DAUR ULANG', a - 15, b);
  });
  // tumpukan sampah
  const f = Math.min(1, TPS.isi), r = 4 + f * 15;
  T(105, 110, 2, 3, () => { const [a, b] = P(106, 111.4, 0); lonjong(a, b + 1, 9 + r * 1.2, 4 + r * .5, '#0003'); if (f > .02) for (const [dx, dz, c, k] of [[-.6, 0, '#4b5563', 1], [.5, 0, '#3f7a52', .9], [0, .5, '#c9a24a', .8], [-.2, 1, '#8c5a3c', .7]]) { const aa = a + dx * r * .9, bb = b - dz * r * .5; lonjong(aa, bb - r * .4 * k, r * .9 * k, r * .65 * k, c); } });
  // tempat pembakaran (insinerator)
  T(112, 107, 2, 2, () => {
    balok(112, 107, 2, 2, 0, 15, '#8a4b38'); balok(111.9, 106.9, 2.2, 2.2, 15, 18, '#5a3326'); balok(113.2, 107.2, .55, .55, 18, 36, '#555a63'); balok(113.1, 107.1, .75, .75, 36, 38, '#3a3f4a');
    const api = BEKO.fase === 'kerja' || TPS.isi > .5, fl = .6 + .4 * Math.sin(t / 90);
    const [a, b] = P(113, 109, 6); if (api) { g.fillStyle = `rgba(255,${120 + fl * 80},30,${.9})`; g.fillRect(a - 4, b - 5, 8, 6); if (malam) { g.fillStyle = 'rgba(255,140,40,.18)'; g.beginPath(); g.arc(a, b - 2, 22, 0, 7); g.fill(); } }
    else { g.fillStyle = '#2b1b16'; g.fillRect(a - 4, b - 5, 8, 6); }
    if (api) asap(113.5, 107.5, 38, t, malam);
  });
  // beko (backhoe) memindahkan tumpukan ke tungku
  T(107, 110, 2, 2, () => {
    const kerja = BEKO.fase === 'kerja', u = kerja ? (BEKO.t % 8000) / 8000 : 0;
    balok(107, 110, 2, 2, 0, 4, '#2b2f36'); balok(107.2, 110.4, 1.4, 1.2, 4, 12, '#f2b134'); balok(107.9, 110.5, .7, .7, 12, 22, '#f9d46b'); balok(108.05, 110.65, .4, .4, 14, 19, '#bfe6fa');
    const [cx, cy] = P(108.2, 110.8, 22); g.fillStyle = '#f1c9a5'; g.beginPath(); g.arc(cx, cy, 1.8, 0, 7); g.fill();
    // posisi ujung lengan: u 0-.3 menuju tumpukan, .3-.4 menyekop, .4-.75 berayun ke tungku, .75-.85 menumpahkan, sisanya kembali
    const A = [106.2, 111.2, 6], B = [112.0, 109.3, 14];
    let s = 0; if (u < .3) s = u / .3 * 0; else if (u < .4) s = 0; else if (u < .75) s = (u - .4) / .35; else if (u < .85) s = 1; else s = 1 - (u - .85) / .15;
    if (u < .1) s = 1 - u / .1 * 1;   // awal: dari posisi akhir kembali ke tumpukan
    const e = s * s * (3 - 2 * s), tx = A[0] + (B[0] - A[0]) * e, ty = A[1] + (B[1] - A[1]) * e, tz = A[2] + (B[2] - A[2]) * e + Math.sin(e * Math.PI) * 10;
    const [p0, q0] = P(107.9, 110.9, 16), [p1, q1] = P(tx, ty, tz), mx = (p0 + p1) / 2, my = Math.min(q0, q1) - 14;
    g.strokeStyle = '#d99a1c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(p0, q0); g.quadraticCurveTo(mx, my, p1, q1); g.stroke();
    g.fillStyle = '#6b7280'; g.beginPath(); g.moveTo(p1 - 4, q1 - 1); g.lineTo(p1 + 4, q1 - 1); g.lineTo(p1 + 3, q1 + 4); g.lineTo(p1 - 3, q1 + 4); g.fill();
    if (kerja && u > .4 && u < .85) { g.fillStyle = '#1f3a2a'; g.beginPath(); g.arc(p1, q1 - 2, 3, 0, 7); g.fill(); }
    g.lineCap = 'butt';
  });
  // kontainer pinggir jalan
  for (const q of KONT) T(q.x, q.y, 1, 1, () => {
    balok(q.x + .08, q.y + .1, .84, .8, 0, 10, '#2f6f4f'); balok(q.x + .04, q.y + .06, .92, .88, 10, 12, '#1f4d36');
    if (q.isi > .55) { const [a, b] = P(q.x + .5, q.y + .5, 14); g.fillStyle = '#1f3a2a'; g.beginPath(); g.arc(a - 2, b, 2.4 + q.isi * 2, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(a + 2.5, b + 1, 2, 0, 7); g.fill(); }
    const [a, b] = P(q.x + .5, q.y + .95, 7); g.fillStyle = '#fff'; g.fillRect(a - 3, b - 2, 6, 1.4); g.fillStyle = q.isi > .7 ? '#e63946' : '#f4b400'; g.fillRect(a - 3, b - 2, 6 * q.isi, 1.4);
  });
  // truk
  for (const k of TRUKS) {
    const lx = k.ax === 'x' ? 1.6 : .8, ly = k.ax === 'x' ? .8 : 1.6;
    T(k.x - lx, k.y - ly, lx * 2, ly * 2, () => trukGbr(k.x, k.y, k.ax, k.sg, k.warna, k.fase === 'bongkar' ? k.tipping : 0, k.bak));
  }
}
