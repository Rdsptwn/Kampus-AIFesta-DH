// Alat gambar isometrik yang bisa diputar 4 arah. Satu petak = 32x16 px, z = tinggi dalam px.
const cv = document.getElementById('peta');
let g = cv.getContext('2d');
const pakai = ctx => { g = ctx; };
const O = { x: 0, y: 0 };
const V = { rot: 0, W: 10, H: 8 };
const rotasi = (x, y) => V.rot === 1 ? [V.H - y, x] : V.rot === 2 ? [V.W - x, V.H - y] : V.rot === 3 ? [y, V.W - x] : [x, y];
const balikRot = (X, Y) => V.rot === 1 ? [Y, V.H - X] : V.rot === 2 ? [V.W - X, V.H - Y] : V.rot === 3 ? [V.W - Y, X] : [X, Y];
const P = (x, y, z = 0) => { const [a, b] = rotasi(x, y); return [O.x + (a - b) * 16, O.y + (a + b) * 8 - z]; };
const layarKeDunia = (X, Y) => { const u = (X - O.x) / 16, v = (Y - O.y) / 8; return balikRot((u + v) / 2, (v - u) / 2); };
function gelapkan(hex, f) {
  const n = parseInt(hex.slice(1, 7), 16), c = s => Math.max(0, Math.min(255, Math.round((n >> s & 255) * f)));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
function poli(warna, ...t) {
  g.fillStyle = warna; g.beginPath();
  t.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
  g.closePath(); g.fill();
}
const lantai = (x, y, w, h, c, z = 0) => poli(c, P(x, y, z), P(x + w, y, z), P(x + w, y + h, z), P(x, y + h, z));

// sisi bangunan: S (y+h), E (x+w), N (y), W (x). Hanya sisi yang menghadap penonton yang digambar.
const NORMAL = { S: [0, 1], E: [1, 0], N: [0, -1], W: [-1, 0] };
function arah(s) {
  const [nx, ny] = NORMAL[s];
  return V.rot === 1 ? [-ny, nx] : V.rot === 2 ? [-nx, -ny] : V.rot === 3 ? [ny, -nx] : [nx, ny];
}
const kelihatan = s => { const [nx, ny] = arah(s); return nx > 0 || ny > 0; };
function panel(s, x, y, w, h, u0, u1, z0, z1, c) {
  if (!kelihatan(s)) return;
  let a, b;
  if (s === 'S') { a = [x + u0, y + h]; b = [x + u1, y + h]; }
  else if (s === 'N') { a = [x + u0, y]; b = [x + u1, y]; }
  else if (s === 'E') { a = [x + w, y + u0]; b = [x + w, y + u1]; }
  else { a = [x, y + u0]; b = [x, y + u1]; }
  poli(c, P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1));
}
const panjangSisi = (s, w, h) => (s === 'S' || s === 'N') ? w : h;
const muka = (s, x, y, w, h, z0, z1, c) => panel(s, x, y, w, h, 0, panjangSisi(s, w, h), z0, z1, c);
const kiri = (x, y, w, h, z0, z1, c) => muka('S', x, y, w, h, z0, z1, c);
const kanan = (x, y, w, h, z0, z1, c) => muka('E', x, y, w, h, z0, z1, c);
function balok(x, y, w, h, z0, z1, c) {
  for (const s of 'SENW') { const [, ny] = arah(s); muka(s, x, y, w, h, z0, z1, gelapkan(c, ny > 0 ? .8 : .62)); }
  lantai(x, y, w, h, c, z1);
}
// atap limas/joglo. ins = jarak bubungan dari tepi; ins = w/2 jadi limas
function atap(x, y, w, h, z, tg, warna, e = .4, ins = null) {
  ins = ins ?? Math.min(w, h) / 2.6;
  const A = [x - e, y - e, z], B = [x + w + e, y - e, z], C = [x + w + e, y + h + e, z], D = [x - e, y + h + e, z];
  const r1 = [x + ins, y + h / 2, z + tg], r2 = [x + w - ins, y + h / 2, z + tg];
  const muka4 = [[[A, B, r2, r1], 1.18], [[A, r1, D], .9], [[D, r1, r2, C], 1], [[C, r2, B], .7]]
    .map(([pts, k]) => { const v = pts.map(p => P(...p)); return { v, k, d: v.reduce((a, p) => a + p[1], 0) / v.length }; })
    .sort((a, b) => a.d - b.d);
  for (const f of muka4) { poli(gelapkan(warna, f.k), ...f.v); g.strokeStyle = '#00000022'; g.lineWidth = .6; g.stroke(); }
  g.strokeStyle = '#f4d06f'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(...r1)); g.lineTo(...P(...r2)); g.stroke();
}
function lonjong(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function plakat(s, x, y, ukuran, warna = '#f7e7b2', dasar = '#151327e6') {
  g.font = `600 ${ukuran}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(s).width + ukuran * 1.2;
  g.fillStyle = dasar; g.beginPath(); g.roundRect(x - w / 2, y - ukuran * .8, w, ukuran * 1.6, ukuran * .8); g.fill();
  g.fillStyle = warna; g.fillText(s, x, y + .3);
}
function cahaya(x, y, r, c) {
  const k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, c); k.addColorStop(1, '#ffc85000');
  g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2);
}
// kotak dalam koordinat putar, untuk pengurutan depan-belakang
function kotakR(x, y, w, h) {
  const [a, b] = rotasi(x, y), [c, d] = rotasi(x + w, y + h);
  return { x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(c - a), h: Math.abs(d - b) };
}
function urutkan(benda) {
  for (const b of benda) Object.assign(b, kotakR(b.wx, b.wy, b.ww, b.wh));
  benda.sort((a, b) => (a.x + a.y + a.w / 2 + a.h / 2) - (b.x + b.y + b.w / 2 + b.h / 2));
  const hasil = [], lihat = new Set(), diBelakang = (a, b) => a.x + a.w <= b.x + .01 || a.y + a.h <= b.y + .01;
  const kunjung = b => {
    if (lihat.has(b)) return; lihat.add(b);
    for (const a of benda) if (a !== b && !lihat.has(a) && diBelakang(a, b) && !diBelakang(b, a)) kunjung(a);
    hasil.push(b);
  };
  benda.forEach(kunjung);
  return hasil;
}
