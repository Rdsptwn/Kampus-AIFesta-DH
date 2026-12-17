// Alat gambar isometrik. Satu petak = 32x16 px, z = tinggi dalam px.
const cv = document.getElementById('peta');
let g = cv.getContext('2d');
const pakai = ctx => { g = ctx; };
const O = { x: 0, y: 0 };
const P = (x, y, z = 0) => [O.x + (x - y) * 16, O.y + (x + y) * 8 - z];
function poli(warna, ...t) {
  g.fillStyle = warna; g.beginPath();
  t.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
  g.closePath(); g.fill();
}
const lantai = (x, y, w, h, c, z = 0) => poli(c, P(x, y, z), P(x + w, y, z), P(x + w, y + h, z), P(x, y + h, z));
// sisi yang menghadap penonton: "kiri" = bidang y+h, "kanan" = bidang x+w
const kiri = (x, y, w, h, z0, z1, c) => poli(c, P(x, y + h, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x, y + h, z1));
const kanan = (x, y, w, h, z0, z1, c) => poli(c, P(x + w, y, z0), P(x + w, y + h, z0), P(x + w, y + h, z1), P(x + w, y, z1));
function balok(x, y, w, h, z0, z1, c) {
  kiri(x, y, w, h, z0, z1, gelapkan(c, .8));
  kanan(x, y, w, h, z0, z1, gelapkan(c, .62));
  lantai(x, y, w, h, c, z1);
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
// urutkan benda dari belakang ke depan berdasarkan petak yang ditempati
function urutkan(benda) {
  benda.sort((a, b) => (a.x + a.y + a.w / 2 + a.h / 2) - (b.x + b.y + b.w / 2 + b.h / 2));
  const hasil = [], lihat = new Set();
  const diBelakang = (a, b) => a.x + a.w <= b.x + .01 || a.y + a.h <= b.y + .01;
  const kunjung = b => {
    if (lihat.has(b)) return; lihat.add(b);
    for (const a of benda) if (a !== b && !lihat.has(a) && diBelakang(a, b) && !diBelakang(b, a)) kunjung(a);
    hasil.push(b);
  };
  benda.forEach(kunjung);
  return hasil;
}
