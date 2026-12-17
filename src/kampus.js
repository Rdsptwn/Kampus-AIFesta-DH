const W = 40, H = 28, RES = 2; // RES = resolusi internal supaya tajam
const LEBAR = (W + H) * 16 + 32, ATAS = 96, TINGGI = (W + H) * 8 + ATAS + 24;
cv.width = LEBAR * RES; cv.height = TINGGI * RES;
const layar = document.getElementById('layar');
const $ = s => document.querySelector(s);

const GEDUNG = {
  rektorat: { nama: 'REKTORAT', x: 15, y: 1, w: 10, h: 6, t: 52, atap: '#7458c9' },
  febh: { nama: 'EKONOMI, BISNIS & HUKUM', x: 2, y: 8, w: 10, h: 8, t: 44, atap: '#c25a41' },
  ftkh: { nama: 'TEKNOLOGI, KREATIF & HUMANIORA', x: 28, y: 8, w: 10, h: 8, t: 44, atap: '#3478ab' },
  talent: { nama: 'TALENT', x: 3, y: 20, w: 7, h: 5, t: 32, atap: '#9563aa' },
  rnd: { nama: 'LAB RnD', x: 30, y: 20, w: 7, h: 5, t: 32, atap: '#558a77' }
};
const TAMAN = { x: 14, y: 9, w: 12, h: 10 };
const AIR = { x: 18, y: 12, w: 4, h: 4 };
const PARKIR = { x: 14, y: 21, w: 12, h: 5 };
const SLOT = [15, 17, 19, 21, 23];
const POHON = [[1,1],[5,2],[9,3],[12,6],[28,4],[33,2],[38,3],[1,18],[38,18],[12,26],[27,26],[1,26],[38,26],[14,9],[25,9],[14,18],[25,18],[12,19],[27,19]];
const LAMPU = [[17,8],[22,8],[15,11],[24,11],[15,16],[24,16],[11,18],[28,18],[16,20],[23,20]];
const BANGKU = [[16,12],[16,14],[23,12],[23,14]];
const BUNGA = [[16,10],[17,10],[22,10],[23,10],[16,17],[17,17],[22,17],[23,17],[5,17],[6,17],[33,17],[34,17]];
const JALAN = [[19,7,2,5],[19,16,2,5],[12,13,6,2],[22,13,6,2],[6,17,28,2],[6,16,2,1],[32,16,2,1],[6,19,2,1],[32,19,2,1],[17,11,6,1],[17,16,6,1],[17,11,1,6],[22,11,1,6]];

const padat = new Set();
const isi = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) padat.add(i + ',' + j); };
Object.values(GEDUNG).forEach(b => isi(b.x, b.y, b.w, b.h));
[...POHON, ...LAMPU, ...BANGKU].forEach(([x, y]) => isi(x, y, 1, 1));
isi(AIR.x, AIR.y, AIR.w, AIR.h);
const bebas = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !padat.has(x + ',' + y);

function jalur(a, b) { // BFS, supaya tidak menembus gedung
  const k = p => p[0] + ',' + p[1], asal = new Map([[k(a), null]]), antre = [a];
  for (let n = 0; n < antre.length; n++) {
    const p = antre[n];
    if (p[0] === b[0] && p[1] === b[1]) {
      const hasil = [];
      for (let q = p; asal.get(k(q)); q = asal.get(k(q))) hasil.unshift(q);
      return hasil;
    }
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const q = [p[0] + dx, p[1] + dy];
      if (bebas(...q) && !asal.has(k(q))) { asal.set(k(q), p); antre.push(q); }
    }
  }
  return [];
}
const acak = n => Math.floor(Math.random() * n);
function titikDekat(id) {
  const b = GEDUNG[id] || TAMAN;
  for (let i = 0; i < 200; i++) {
    const p = id === 'taman' ? [b.x + acak(b.w), b.y + acak(b.h)]
      : Math.random() < .5 ? [b.x + acak(b.w), b.y + b.h + acak(2)] : [b.x + b.w + acak(2), b.y + acak(b.h)];
    if (bebas(...p)) return p;
  }
  return [20, 18];
}
const tujuan = a => titikDekat(Math.random() < .55 ? a.gedung : [...Object.keys(GEDUNG), 'taman'][acak(6)]);

// ---- waktu Jakarta. ?jam=20 di alamat untuk mencoba
const paksa = new URLSearchParams(location.search).get('jam');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function jamWIB() {
  if (paksa !== null && !isNaN(paksa)) return +paksa % 24;
  const [h, m] = fmt.format(new Date()).split(':').map(Number);
  return h + m / 60;
}
const LANGIT = [[0,14,20,66,.56],[4.5,22,26,72,.52],[6,255,150,110,.22],[8,255,220,160,.06],[11,255,255,255,0],[15,255,255,255,0],[17,255,160,70,.18],[18,190,80,110,.3],[19.5,24,28,80,.5],[24,14,20,66,.56]];
function langit(j) {
  const i = LANGIT.findIndex(k => k[0] > j), a = LANGIT[i - 1], b = LANGIT[i], f = (j - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * f);
}
const waktu = j => j < 4.5 || j >= 18.5 ? 'Malam' : j < 11 ? 'Pagi' : j < 15 ? 'Siang' : 'Sore';
const gelap = j => j < 6 || j >= 17.5;

// ---- pemandangan
function tanah(t) {
  balok(0, 0, W, H, -18, 0, '#6aa84f');
  kiri(0, 0, W, H, -18, -6, '#7a5234'); kanan(0, 0, W, H, -18, -6, '#5e3f28');
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const s = (x * 7 + y * 13) % 11;
    if (s < 4) lantai(x, y, 1, 1, ['#70ae54', '#65a24b', '#73b257', '#679f4c'][s]);
    if (s === 6) { const [a, b] = P(x + .5, y + .5); g.fillStyle = '#93cc72'; g.fillRect(a, b - 3, 1, 3); g.fillRect(a + 3, b - 2, 1, 2); }
  }
  for (const [x, y, w, h] of JALAN) lantai(x - .1, y - .1, w + .2, h + .2, '#8f8570');
  for (const [x, y, w, h] of JALAN) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) {
    lantai(i, j, .96, .96, (i + j) % 2 ? '#ded3bb' : '#d2c5a8');
  }
  // parkiran dan jalan masuk
  lantai(PARKIR.x, PARKIR.y, PARKIR.w, PARKIR.h, '#4b4f5e');
  lantai(25, 24, 2, 4, '#4b4f5e');
  for (let y = 24.3; y < 28; y += 1.4) lantai(25.95, y, .1, .7, '#f4d06f');
  for (const x of [...SLOT, 25]) lantai(x - .05, 21.2, .1, 3, '#e8e8f0');
  for (const [x, y] of BUNGA) for (let i = 0; i < 4; i++) {
    const [a, b] = P(x + .2 + i % 2 * .5, y + .2 + (i >> 1) * .5, 3);
    lonjong(a, b, 2, 2, ['#ff8fab', '#ffd60a', '#fff', '#c77dff'][(x + i) % 4]);
  }
}

function gedung(id, b, malam) {
  const { x, y, w, h, t } = b, tembok = '#f1e6cf';
  lantai(x + .5, y + .5, w + 1, h + .7, '#00000028');
  balok(x - .2, y - .2, w + .4, h + .4, 0, 5, '#b9ad98');
  balok(x, y, w, h, 5, t, tembok);
  const kaca = malam ? '#ffd873' : '#8fd3ef';
  for (let z = 11; z + 13 < t; z += 18) {
    for (let i = x + .5; i + .8 < x + w; i += 1.3) {
      if (Math.abs(i + .4 - (x + w / 2)) < 1.4) continue;
      kiri(i - .08, y, .86, h, z - 2, z + 14, '#8d7a5b'); kiri(i, y, .7, h, z, z + 12, kaca); kiri(i + .1, y, .14, h, z + 6, z + 11, '#ffffff77');
    }
    for (let j = y + .6; j + .8 < y + h; j += 1.4) { kanan(x, j - .08, w, .86, z - 2, z + 14, '#6f5f45'); kanan(x, j, w, .7, z, z + 12, gelapkan(malam ? '#ffd873' : '#8fd3ef', .85)); }
  }
  // pintu dan pilar
  const px = x + w / 2;
  kiri(px - .9, y, 1.8, h, 5, 29, '#fffaf0'); kiri(px - .65, y, 1.3, h, 5, 25, '#5a3921'); kiri(px - .04, y, .08, h, 5, 25, '#2e1c10');
  balok(px - 1.2, y + h, 2.4, .5, 0, 3, '#d9cfb8');
  for (const dx of [-1.15, .9]) balok(px + dx, y + h + .05, .25, .25, 3, t - 2, '#fffaf0');
  balok(px - 1.3, y + h - .1, 2.6, .5, t - 4, t, '#fffaf0');
  // atap limas
  const n = 24, a = P(x - .4, y - .4, t), bb = P(x + w + .4, y - .4, t), c = P(x + w + .4, y + h + .4, t), d = P(x - .4, y + h + .4, t);
  const r1 = P(x + h / 2.6, y + h / 2, t + n), r2 = P(x + w - h / 2.6, y + h / 2, t + n);
  poli(gelapkan(b.atap, 1.18), a, bb, r2, r1);
  poli(gelapkan(b.atap, .9), a, r1, d);
  poli(b.atap, d, r1, r2, c);
  poli(gelapkan(b.atap, .7), c, r2, bb);
  g.strokeStyle = '#00000030'; g.lineWidth = 1;
  for (let k = .25; k < 1; k += .25) {
    g.beginPath(); g.moveTo(d[0] + (r1[0] - d[0]) * k, d[1] + (r1[1] - d[1]) * k); g.lineTo(c[0] + (r2[0] - c[0]) * k, c[1] + (r2[1] - c[1]) * k);
    g.lineTo(bb[0] + (r2[0] - bb[0]) * k, bb[1] + (r2[1] - bb[1]) * k); g.stroke();
  }
  g.strokeStyle = '#f4d06f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...d); g.lineTo(...c); g.lineTo(...bb); g.moveTo(...r1); g.lineTo(...r2); g.stroke();
  if (id === 'rektorat') { // menara jam
    const mx = x + w / 2 - 1, my = y + h / 2 - 1;
    balok(mx, my, 2, 2, t + 12, t + 46, tembok);
    const [jx, jy] = P(mx + 1, my + 2, t + 34), s = jamWIB() % 12 / 12 * Math.PI * 2;
    lonjong(jx, jy, 8, 8, '#f4d06f'); lonjong(jx, jy, 6.5, 6.5, '#fffaf0');
    g.strokeStyle = '#151327'; g.beginPath(); g.moveTo(jx, jy); g.lineTo(jx + Math.sin(s) * 5, jy - Math.cos(s) * 5); g.stroke();
    const p = P(mx + 1, my + 1, t + 70);
    poli(b.atap, P(mx - .2, my + 2.2, t + 46), P(mx + 2.2, my + 2.2, t + 46), p); poli(gelapkan(b.atap, .7), P(mx + 2.2, my + 2.2, t + 46), P(mx + 2.2, my - .2, t + 46), p);
  }
}

function pohon(x, y) {
  const [a, b] = P(x + .5, y + .5);
  lonjong(a + 5, b + 2, 13, 6, '#0003');
  g.fillStyle = '#6b4226'; g.fillRect(a - 2, b - 14, 5, 15);
  lonjong(a, b - 22, 13, 12, '#2c6433'); lonjong(a - 6, b - 18, 8, 8, '#35803e'); lonjong(a + 6, b - 20, 8, 8, '#2f7338');
  lonjong(a - 2, b - 29, 8, 7, '#46974c'); lonjong(a - 5, b - 31, 3, 2.5, '#6fbd68');
}
function lampu(x, y, malam) {
  const [a, b] = P(x + .5, y + .5);
  g.fillStyle = '#2b2d42'; g.fillRect(a - 1, b - 24, 2, 25); g.fillRect(a - 3, b, 6, 2);
  lonjong(a, b - 26, 3.5, 4, malam ? '#fff1a8' : '#e5ecf2');
}
function airMancur(t) {
  const { x, y, w, h } = AIR, cx = x + w / 2, cy = y + h / 2;
  const [a, b] = P(cx, cy);
  lonjong(a, b + 3, 66, 33, '#9d917d'); lonjong(a, b - 2, 66, 33, '#e4dac4'); lonjong(a, b - 1, 56, 28, '#2f7fbd'); lonjong(a, b + 1, 52, 25, '#44a3dc');
  for (let i = 0; i < 3; i++) { const f = (t / 1600 + i / 3) % 1; g.strokeStyle = `rgba(220,246,255,${1 - f})`; g.beginPath(); g.ellipse(a, b, 10 + f * 42, 5 + f * 21, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#c9bfa8'; g.fillRect(a - 5, b - 22, 10, 22); lonjong(a, b - 22, 19, 9, '#e4dac4'); lonjong(a, b - 23, 15, 6, '#59b4e8');
  g.fillStyle = '#c9bfa8'; g.fillRect(a - 3, b - 36, 6, 13); lonjong(a, b - 36, 8, 4, '#e4dac4');
  for (let i = 0; i < 46; i++) {
    const f = (t / 1100 + i / 46) % 1, s = i * 2.4, jauh = 16 + i % 4 * 8;
    g.fillStyle = i % 3 ? '#dff4ff' : '#9fdcff';
    g.fillRect(a + Math.cos(s) * jauh * f, b - 38 + Math.sin(s) * jauh * .4 * f - Math.sin(f * Math.PI) * 24 + f * f * 34, 2, 2);
  }
}
function mobil(x, y, warna, arahX) {
  const w = arahX ? 2 : 1.3, h = arahX ? 1.3 : 2;
  lantai(x + .15, y + .15, w, h, '#0004');
  balok(x, y, w, h, 4, 13, warna);
  const ax = x + (arahX ? .45 : .1), ay = y + (arahX ? .1 : .45), aw = arahX ? 1.05 : 1.1, ah = arahX ? 1.1 : 1.05;
  balok(ax, ay, aw, ah, 13, 22, '#bfe6fa'); lantai(ax, ay, aw, ah, warna, 22);
  for (const [dx, dy] of arahX ? [[.35, h], [1.6, h]] : [[w, .35], [w, 1.6]]) { const [a, b] = P(x + dx, y + dy, 4); lonjong(a, b, 4, 4.5, '#14121f'); lonjong(a, b, 1.6, 2, '#c9ccd8'); }
  const [a, b] = arahX ? P(x + w, y + h - .3, 9) : P(x + w - .3, y + h, 9);
  lonjong(a, b, 2, 1.8, '#fff1a8');
}

// ---- warga dan tamu
let warga = [], pilih = null, tamu = null, lalu = 0, parkir = null;
let state = { siklus: 0, obrolan: [] };

function gerak(a, dt, laju) {
  const [tx, ty] = a.rute[0], dx = tx - a.px, dy = ty - a.py, jarak = Math.hypot(dx, dy), maju = dt * laju;
  a.belakang = dx + dy < 0;
  if (jarak <= maju) { a.px = tx; a.py = ty; a.pos = a.rute.shift(); }
  else { a.px += dx / jarak * maju; a.py += dy / jarak * maju; }
}
const layarDari = a => P(a.px + .5, a.py + .5);
function orang(a, t) {
  const [x, y] = layarDari(a), jalan = a.rute.length;
  lonjong(x, y, 9, 4, '#0005');
  if (a === pilih || a === tamu) { g.strokeStyle = a === tamu ? '#5ef0a0' : '#f7d774'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 11, 5.5, 0, 0, 7); g.stroke(); }
  g.drawImage(sprite(a, a.belakang, jalan ? 1 + Math.floor(t / 170) % 2 : 0), x - 10, y - 31);
}

function balon(t) {
  if (!state.obrolan.length) return;
  const o = state.obrolan[Math.floor(t / 6000) % state.obrolan.length], a = warga.find(w => w.id === o.id);
  if (!a) return;
  g.font = '500 8px Inter, system-ui, sans-serif';
  const baris = [''];
  for (const k of o.teks.split(' ')) {
    const coba = (baris.at(-1) + ' ' + k).trim();
    if (g.measureText(coba).width > 150 && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = coba;
  }
  const w = Math.max(...baris.map(b => g.measureText(b).width)) + 14, h = baris.length * 10 + 9;
  const [ax, ay] = layarDari(a), x = Math.min(Math.max(ax - w / 2, 3), LEBAR - w - 3), y = Math.max(ay - 46 - h, 3);
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = 1;
  g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke();
  g.fillStyle = '#151327'; g.textAlign = 'left'; g.textBaseline = 'middle';
  baris.forEach((b, i) => g.fillText(b, x + 7, y + 9.5 + i * 10));
}

function suasana(t, j) {
  const [r, gr, b, a] = langit(j);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(${r | 0},${gr | 0},${b | 0},${a})`; g.fillRect(0, 0, LEBAR, TINGGI);
  g.globalCompositeOperation = 'source-over';
  if (!gelap(j)) return;
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPU) cahaya(...P(x + .5, y + .5, 22), 34, '#ffc85066');
  for (const q of Object.values(GEDUNG)) for (let i = q.x + .9; i < q.x + q.w; i += 1.3) cahaya(...P(i, q.y + q.h, 18), 13, '#ffc85040');
  cahaya(...P(20, 14, 10), 80, '#60c8ff30');
  for (let i = 0; i < 24; i++) cahaya((i * 137 + Math.sin(t / 1400 + i) * 26 + 1100) % LEBAR, (i * 89 + Math.cos(t / 1100 + i * 2) * 18 + 600) % (TINGGI - 150) + 100, 4, '#d9ff7acc');
  g.globalCompositeOperation = 'source-over';
}

function majuTamu(dt) {
  if (!parkir) return;
  if (parkir.fase === 'masuk') { // dari tepi bawah ke depan slot
    parkir.y -= dt * .004; if (parkir.y <= 24.4) { parkir.y = 24.4; parkir.fase = 'belok'; }
  } else if (parkir.fase === 'belok') {
    parkir.x -= dt * .004; if (parkir.x <= parkir.slot + .35) { parkir.x = parkir.slot + .35; parkir.fase = 'parkir'; }
  } else if (parkir.fase === 'parkir') {
    parkir.y -= dt * .002;
    if (parkir.y <= 21.5) {
      parkir.y = 21.5; parkir.fase = 'selesai';
      const pos = [parkir.slot, 20];
      tamu = { id: 'tamu', no: 3, baju: '#10b981', nama: parkir.nama, gedung: 'taman', pos, px: pos[0], py: pos[1], rute: jalur(pos, [20, 18]), diam: 6000 };
      sapa(`Selamat datang, ${parkir.nama} dari ${parkir.asal}!`);
    }
  }
}

function gambar(t) {
  const dt = Math.min(t - lalu, 50); lalu = t;
  const j = jamWIB(), malam = gelap(j);
  g.setTransform(RES, 0, 0, RES, 0, 0);
  g.clearRect(0, 0, LEBAR, TINGGI);
  g.imageSmoothingEnabled = false;
  O.x = H * 16 + 16; O.y = ATAS;
  majuTamu(dt);
  for (const a of tamu ? [...warga, tamu] : warga) {
    if (a.rute.length) gerak(a, dt, .0022);
    else if ((a.diam -= dt) < 0) { a.rute = jalur(a.pos, tujuan(a)); a.diam = 1500 + acak(5000); a.belakang = false; }
  }
  tanah(t);
  const benda = [];
  const tambah = (x, y, w, h, gambarIni) => benda.push({ x, y, w, h, gambar: gambarIni });
  for (const [id, b] of Object.entries(GEDUNG)) tambah(b.x - .2, b.y - .2, b.w + .4, b.h + .8, () => gedung(id, b, malam));
  for (const [x, y] of POHON) tambah(x + .1, y + .1, .8, .8, () => pohon(x, y));
  for (const [x, y] of LAMPU) tambah(x + .3, y + .3, .4, .4, () => lampu(x, y, malam));
  for (const [x, y] of BANGKU) tambah(x + .1, y, .8, 1, () => { balok(x + .15, y, .2, 1, 0, 16, '#7a5234'); balok(x + .35, y, .45, 1, 5, 8, '#b07d4f'); });
  tambah(AIR.x, AIR.y, AIR.w, AIR.h, () => airMancur(t));
  if (parkir) {
    const arahX = parkir.fase === 'belok';
    tambah(parkir.x, parkir.y, arahX ? 2 : 1.3, arahX ? 1.3 : 2, () => mobil(parkir.x, parkir.y, '#e11d48', arahX));
  }
  for (const a of tamu ? [...warga, tamu] : warga) tambah(a.px + .3, a.py + .3, .4, .4, () => orang(a, t));
  urutkan(benda).forEach(b => b.gambar());
  suasana(t, j);
  for (const b of Object.values(GEDUNG)) { const [x, y] = P(b.x + b.w / 2, b.y + b.h, 0); plakat(b.nama, x, y + 14, 8); }
  plakat('PARKIR TAMU', ...P(16, 27), 8);
  for (const a of warga) { const [x, y] = layarDari(a); plakat(a.nama, x, y - 37, 6.5, a === pilih ? '#151327' : '#fff', a === pilih ? '#f7d774' : '#151327b3'); }
  if (tamu) { const [x, y] = layarDari(tamu); plakat(tamu.nama, x, y - 37, 7, '#06281c', '#5ef0a0'); }
  balon(t);
  if (!$('#ruang').hidden) gambarRuang($('#kanvasRuang').getContext('2d'), ruangAktif, warga.filter(a => a.gedung === ruangAktif), t, malam);
  const teks = `${waktu(j)} · ${String(j | 0).padStart(2, '0')}.${String((j % 1 * 60) | 0).padStart(2, '0')} WIB`;
  if ($('#jam').textContent !== teks) $('#jam').textContent = teks;
  requestAnimationFrame(gambar);
}

// ---- antarmuka
let skala = 1, ruangAktif = 'rektorat';
function geser(x, y) { layar.scrollTo({ left: cv.offsetLeft + x * skala - layar.clientWidth / 2, top: cv.offsetTop + y * skala - layar.clientHeight / 2, behavior: 'smooth' }); }
function tautan(a) {
  const el = document.createElement('a');
  el.href = a.platform.url; el.target = '_blank'; el.rel = 'noopener';
  el.textContent = `${a.platform.nama} ↗`;
  return el;
}
function buka(a) {
  pilih = a;
  $('#profil').hidden = !a;
  if (!a) return;
  $('#profil h2').textContent = a.nama;
  $('#profil strong').textContent = a.jabatan;
  $('#profil .platform').replaceChildren(...(a.platform ? [tautan(a)] : []));
  $('#profil p').textContent = 'Tugas: ' + (state.tugas?.[a.id] || a.tugas);
  const u = state.obrolan.filter(o => o.id === a.id).pop();
  $('#profil small').textContent = u ? `“${u.teks}”` : (state.siklus ? 'Belum ikut rapat terakhir.' : 'Obrolan akan muncul setelah AI tersambung.');
  O.x = H * 16 + 16; O.y = ATAS; geser(...layarDari(a));
}
function bukaRuang(id) {
  ruangAktif = id;
  buka(null);
  $('#ruang').hidden = false;
  $('#ruang h2').textContent = RUANG[id].judul;
  $('#ruang .platform').replaceChildren(...warga.filter(a => a.gedung === id && a.platform).map(tautan));
  for (const b of $('#pilihRuang').children) b.setAttribute('aria-pressed', b.dataset.id === id);
}
function sapa(s) { const el = $('#sapa'); el.textContent = s; el.hidden = false; setTimeout(() => el.hidden = true, 6000); }

function ukur() {
  skala = Math.max(innerWidth < 700 ? .85 : .7, Math.min((layar.clientWidth - 16) / LEBAR, (layar.clientHeight - 16) / TINGGI));
  cv.style.width = LEBAR * skala + 'px'; cv.style.height = TINGGI * skala + 'px';
}
addEventListener('resize', ukur);

cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / skala, y = (e.clientY - r.top) / skala;
  O.x = H * 16 + 16; O.y = ATAS;
  const a = warga.find(a => { const [ax, ay] = layarDari(a); return Math.abs(ax - x) < 11 && y > ay - 42 && y < ay + 4; });
  if (a) return buka(a);
  // kena gedung? cek beberapa ketinggian di atas petaknya
  for (const [id, b] of Object.entries(GEDUNG)) for (let z = 0; z <= b.t + 16; z += 6) {
    const u = (x - O.x) / 16, v = (y + z - O.y) / 8, gx = (u + v) / 2, gy = (v - u) / 2;
    if (gx >= b.x && gx <= b.x + b.w && gy >= b.y && gy <= b.y + b.h) return bukaRuang(id);
  }
  buka(null);
});
$('#tutup').onclick = () => buka(null);
$('#tutupRuang').onclick = () => $('#ruang').hidden = true;
$('#masukRuang').onclick = () => bukaRuang(ruangAktif);
for (const id of Object.keys(RUANG)) {
  const b = document.createElement('button');
  b.dataset.id = id; b.textContent = GEDUNG[id].nama; b.onclick = () => bukaRuang(id);
  $('#pilihRuang').append(b);
}

// ---- buku tamu: hanya disimpan di browser pengunjung
const simpanan = () => { try { return JSON.parse(localStorage.getItem('tamu')) || {}; } catch { return {}; } };
const bersih = (s, n) => s.replace(/\s+/g, ' ').trim().slice(0, n);
$('#nama').value = simpanan().nama || ''; $('#asal').value = simpanan().asal || '';
$('#masuk form').onsubmit = e => {
  e.preventDefault();
  const nama = bersih($('#nama').value, 16), asal = bersih($('#asal').value, 30);
  if (!nama || !asal) return;
  try { localStorage.setItem('tamu', JSON.stringify({ nama, asal })); } catch {}
  $('#masuk').hidden = true;
  parkir = { nama, asal, slot: SLOT[acak(SLOT.length)], x: 25.35, y: 27, fase: 'masuk' };
  O.x = H * 16 + 16; O.y = ATAS; geser(...P(20, 22));
};

// data terbaru langsung dari repo, karena commit bot tidak membangun ulang Pages
const SUMBER = location.hostname.endsWith('github.io')
  ? 'https://raw.githubusercontent.com/Rdsptwn/Kampus-AIFesta-DH/main/data/state.json' : 'data/state.json';
async function muatState() {
  try {
    const r = await fetch(SUMBER, { cache: 'no-store' });
    if (!r.ok) return;
    const s = await r.json();
    if (!Array.isArray(s.obrolan)) return;
    state = s;
  } catch { return; }
  if (!state.siklus) return;
  const kapan = new Date(state.waktu).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('#status').textContent = `Rapat terakhir ${kapan} WIB`;
  $('#rapat h2').textContent = state.tema;
  $('#rapat p').textContent = `Putusan: ${state.putusan}. ${state.ringkasan}`;
  $('#rapat ul').replaceChildren(...state.obrolan.map(o => {
    const li = document.createElement('li'), n = document.createElement('b');
    n.textContent = (warga.find(w => w.id === o.id)?.nama || o.id) + ': ';
    li.append(n, o.teks);
    return li;
  }));
  $('#bukaRapat').hidden = false;
}
$('#bukaSkill').onclick = async () => {
  const panel = $('#skill');
  panel.hidden = !panel.hidden;
  if (panel.hidden) return;
  $('#rapat').hidden = true;
  let daftar = [];
  try { daftar = await (await fetch(SUMBER.replace('state.json', 'skills.json'), { cache: 'no-store' })).json(); } catch {}
  $('#skill p').textContent = daftar.length ? `${daftar.length} skill dari GitHub. Penilaian dibuat AI, cek sendiri sebelum dipakai.` : 'Belum ada. Pencarian jalan tiap pagi.';
  $('#skill ul').replaceChildren(...[...daftar].reverse().map(s => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = 'https://github.com/' + s.repo; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.repo;
    li.append(a);
    for (const [label, isi] of [['Dosen', warga.find(w => w.id === s.untuk)?.nama], ['Kegunaan', s.kegunaan], ['Manfaat', s.manfaat], ['Pakai sampai', s.sampai], ['Status', s.status]]) {
      const d = document.createElement('div'); d.textContent = `${label}: ${isi || '-'}`; li.append(d);
    }
    return li;
  }));
};
$('#bukaRapat').onclick = () => $('#rapat').hidden = !$('#rapat').hidden;
setInterval(muatState, 5 * 60000);

fetch('data/agents.json').then(r => r.json()).then(data => {
  warga = data.map((a, no) => { const pos = titikDekat(a.gedung); return { ...a, no, pos, px: pos[0], py: pos[1], rute: [], diam: acak(3000) }; });
  for (const a of warga) {
    const b = document.createElement('button');
    b.textContent = a.nama; b.style.setProperty('--warna', a.baju); b.onclick = () => { $('#ruang').hidden = true; buka(a); };
    $('#daftar').append(b);
  }
  ukur(); requestAnimationFrame(gambar); muatState();
});
