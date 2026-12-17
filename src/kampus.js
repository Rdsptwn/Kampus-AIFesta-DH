// Semua gambar dibuat lewat kode, jadi tidak ada aset pihak lain.
const T = 16, W = 40, H = 28;
const cv = document.getElementById('peta'), g = cv.getContext('2d');
const layar = document.getElementById('layar');
cv.width = W * T; cv.height = H * T;

// x,y,w,h dalam tile
const GEDUNG = {
  rektorat: { nama: 'REKTORAT', x: 15, y: 2, w: 10, h: 6, atap: '#6b4fbb' },
  febh:     { nama: 'EKONOMI, BISNIS & HUKUM', x: 2, y: 9, w: 12, h: 7, atap: '#b5523b' },
  ftkh:     { nama: 'TEKNOLOGI, KREATIF & HUMANIORA', x: 26, y: 9, w: 12, h: 7, atap: '#2f6f9f' },
  talent:   { nama: 'TALENT', x: 4, y: 20, w: 8, h: 5, atap: '#8a5a9e' },
  rnd:      { nama: 'LAB RnD', x: 28, y: 20, w: 8, h: 5, atap: '#4f7d6d' },
  taman:    { nama: 'TAMAN', x: 15, y: 18, w: 10, h: 8, taman: true }
};
const POHON = [[1,1],[3,3],[8,2],[11,5],[29,3],[34,1],[37,5],[1,18],[38,18],[13,26],[26,26],[16,19],[23,19],[16,24],[23,24]];
const KOLAM = { x: 18, y: 21, w: 4, h: 2 };

const padat = new Set();
const isi = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) padat.add(i + ',' + j); };
Object.values(GEDUNG).filter(b => !b.taman).forEach(b => isi(b.x, b.y, b.w, b.h));
POHON.forEach(([x, y]) => isi(x, y, 1, 1));
isi(KOLAM.x, KOLAM.y, KOLAM.w, KOLAM.h);
const bebas = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !padat.has(x + ',' + y);

// jalur terpendek (BFS) supaya tidak menembus gedung
function jalur(a, b) {
  const kunci = p => p[0] + ',' + p[1], asal = new Map([[kunci(a), null]]), antre = [a];
  for (let n = 0; n < antre.length; n++) {
    const p = antre[n];
    if (p[0] === b[0] && p[1] === b[1]) {
      const hasil = [];
      for (let q = p; asal.get(kunci(q)); q = asal.get(kunci(q))) hasil.unshift(q);
      return hasil;
    }
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const q = [p[0] + dx, p[1] + dy];
      if (bebas(...q) && !asal.has(kunci(q))) { asal.set(kunci(q), p); antre.push(q); }
    }
  }
  return [];
}

const acak = n => Math.floor(Math.random() * n);
function titikDekat(id) {
  const b = GEDUNG[id];
  for (let i = 0; i < 100; i++) {
    const p = b.taman ? [b.x + acak(b.w), b.y + acak(b.h)] : [b.x + acak(b.w), b.y + b.h + acak(2)];
    if (bebas(...p)) return p;
  }
  return [20, 14];
}
// 60% ke gedung sendiri, sisanya berkunjung
const tujuan = a => titikDekat(Math.random() < .6 ? a.gedung : Object.keys(GEDUNG)[acak(6)]);

function kotak(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function tulis(s, x, y, c = '#fff', ukuran = 7) {
  g.font = `bold ${ukuran}px monospace`; g.textAlign = 'center';
  g.fillStyle = '#1d1b2e'; g.fillText(s, x + 1, y + 1);
  g.fillStyle = c; g.fillText(s, x, y);
}

function latar() {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    kotak(x * T, y * T, T, T, (x + y) % 2 ? '#6ab04c' : '#66a949');
    if ((x * 7 + y * 13) % 11 === 0) kotak(x * T + 5, y * T + 8, 2, 3, '#4f8f3a');
  }
  const jalan = '#d8c49a';
  kotak(19 * T, 8 * T, 2 * T, 10 * T, jalan);
  kotak(2 * T, 16 * T, 36 * T, 2 * T, jalan);
  kotak(7 * T, 18 * T, 2 * T, 2 * T, jalan); kotak(31 * T, 18 * T, 2 * T, 2 * T, jalan);
  kotak(7 * T, 25 * T, 2 * T, T, jalan); kotak(31 * T, 25 * T, 2 * T, T, jalan);
  for (const b of Object.values(GEDUNG)) {
    const x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T;
    if (b.taman) { g.strokeStyle = '#efe6c8'; g.lineWidth = 2; g.strokeRect(x, y, w, h); continue; }
    kotak(x + 3, y + 3, w, h, '#0003');
    kotak(x, y, w, h, '#f0e3c2');
    kotak(x, y, w, h * .45, b.atap);
    for (let i = x + 4; i < x + w; i += 8) kotak(i, y, 2, h * .45, '#0002');
    for (let i = x + 10; i < x + w - 14; i += 24) kotak(i, y + h * .58, 10, 12, '#7ec8e3');
    kotak(x + w / 2 - 8, y + h - 20, 16, 20, '#6b4226');
  }
  for (const [x, y] of POHON) {
    kotak(x * T + 6, y * T + 9, 4, 7, '#6b4226');
    kotak(x * T + 2, y * T, 12, 11, '#2f6b35'); kotak(x * T + 4, y * T + 2, 5, 4, '#468f49');
  }
  kotak(KOLAM.x * T, KOLAM.y * T, KOLAM.w * T, KOLAM.h * T, '#4ea8de');
  kotak(KOLAM.x * T + 8, KOLAM.y * T + 8, 14, 2, '#bde0fe');
}

function orang(a, t) {
  const x = Math.round(a.px), y = Math.round(a.py), langkah = a.rute.length && Math.floor(t / 160) % 2;
  kotak(x + 3, y + 14, 10, 2, '#0004');
  kotak(x + 5, y + 11, 2, langkah ? 3 : 4, '#2b2d42'); kotak(x + 9, y + 11, 2, langkah ? 4 : 3, '#2b2d42');
  kotak(x + 4, y + 6, 8, 6, a.baju);
  kotak(x + 4, y - 1, 8, 7, '#f1c27d');
  kotak(x + 4, y - 2, 8, 3, '#3d2b1f');
  kotak(x + 6, y + 2, 1, 2, '#000'); kotak(x + 9, y + 2, 1, 2, '#000');
  if (a === pilih) { g.strokeStyle = '#ffd60a'; g.lineWidth = 1; g.strokeRect(x + 1, y - 4, 14, 21); }
  tulis(a.nama, x + 8, y - 5);
}

let warga = [], pilih = null, lalu = 0;
const profil = document.getElementById('profil');
function buka(a) {
  pilih = a;
  profil.hidden = !a;
  if (!a) return;
  profil.querySelector('h2').textContent = a.nama;
  profil.querySelector('strong').textContent = a.jabatan;
  profil.querySelector('p').textContent = 'Tugas: ' + a.tugas;
  profil.querySelector('small').textContent = 'Obrolan akan muncul setelah AI tersambung.';
  layar.scrollTo({ left: cv.offsetLeft + a.px * skala - layar.clientWidth / 2, top: a.py * skala - layar.clientHeight / 2, behavior: 'smooth' });
}

let skala = 2;
function ukur() {
  // minimal 1.5x supaya terbaca di HP; sisanya digeser
  skala = Math.max(1.5, Math.min(layar.clientWidth / cv.width, layar.clientHeight / cv.height));
  cv.style.width = cv.width * skala + 'px'; cv.style.height = cv.height * skala + 'px';
}
addEventListener('resize', ukur);

function gambar(t) {
  const dt = Math.min(t - lalu, 50); lalu = t;
  latar();
  for (const a of warga) {
    if (a.rute.length) {
      const [tx, ty] = a.rute[0], dx = tx * T - a.px, dy = ty * T - a.py, jarak = Math.hypot(dx, dy), maju = dt * .03;
      if (jarak <= maju) { a.px = tx * T; a.py = ty * T; a.pos = a.rute.shift(); }
      else { a.px += dx / jarak * maju; a.py += dy / jarak * maju; }
    } else if ((a.diam -= dt) < 0) { a.rute = jalur(a.pos, tujuan(a)); a.diam = 1500 + acak(5000); }
  }
  [...warga].sort((a, b) => a.py - b.py).forEach(a => orang(a, t));
  for (const b of Object.values(GEDUNG)) tulis(b.nama, (b.x + b.w / 2) * T, b.y * T + (b.taman ? -3 : 12), '#fff', 8);
  requestAnimationFrame(gambar);
}

cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / skala, y = (e.clientY - r.top) / skala;
  buka(warga.find(a => Math.abs(a.px + 8 - x) < 10 && Math.abs(a.py + 6 - y) < 14) || null);
});
document.getElementById('tutup').onclick = () => buka(null);

fetch('data/agents.json').then(r => r.json()).then(data => {
  warga = data.map(a => { const pos = titikDekat(a.gedung); return { ...a, pos, px: pos[0] * T, py: pos[1] * T, rute: [], diam: acak(3000) }; });
  for (const a of warga) {
    const b = document.createElement('button');
    b.textContent = a.nama; b.style.borderColor = a.baju; b.onclick = () => buka(a);
    document.getElementById('daftar').append(b);
  }
  ukur(); requestAnimationFrame(gambar);
});
