// Semua gambar dibuat lewat kode, jadi tidak ada aset pihak lain.
const T = 16, W = 40, H = 28;
const cv = document.getElementById('peta'), g = cv.getContext('2d');
const layar = document.getElementById('layar');
const R = 3; // resolusi internal supaya tajam
const LEBAR = W * T, TINGGI = H * T;
cv.width = LEBAR * R; cv.height = TINGGI * R;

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
function bulat(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function segi(c, ...t) { g.fillStyle = c; g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
function plakat(s, x, y, ukuran, warna = '#f7e7b2', dasar = '#151327e6') {
  g.font = `600 ${ukuran}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(s).width + ukuran;
  g.fillStyle = dasar; g.beginPath(); g.roundRect(x - w / 2, y - ukuran * .8, w, ukuran * 1.6, ukuran * .8); g.fill();
  g.fillStyle = warna; g.fillText(s, x, y + .3);
}

// waktu Jakarta (WIB). ?jam=20 di alamat untuk mencoba.
const paksa = new URLSearchParams(location.search).get('jam');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function jamWIB() {
  if (paksa !== null && !isNaN(paksa)) return +paksa % 24;
  const [h, m] = fmt.format(new Date()).split(':').map(Number);
  return h + m / 60;
}
// [jam, merah, hijau, biru, pekat]
const LANGIT = [[0,12,16,54,.62],[4.5,20,22,64,.58],[6,255,150,110,.24],[8,255,220,160,.07],[11,255,255,255,0],[15,255,255,255,0],[17,255,160,70,.2],[18,190,80,110,.32],[19.5,22,24,70,.55],[24,12,16,54,.62]];
function langit(j) {
  const i = LANGIT.findIndex(k => k[0] > j), a = LANGIT[i - 1], b = LANGIT[i], f = (j - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * f);
}
const waktu = j => j < 4.5 || j >= 18.5 ? 'Malam' : j < 11 ? 'Pagi' : j < 15 ? 'Siang' : 'Sore';
const gelap = j => j < 6 || j >= 17.5;

const LAMPU = [[18,10],[21,10],[18,14],[21,14],[5,18],[13,18],[26,18],[34,18],[14,15],[25,15]];
const BUNGA = [[15,8],[16,8],[23,8],[24,8],[2,16],[13,16],[26,16],[37,16]];

function gedung(id, b, malam) {
  const x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T, atap = h * .42, tengah = x + w / 2;
  segi('#00000030', [x + w, y + 14], [x + w + 9, y + 22], [x + w + 9, y + h + 5], [x + 9, y + h + 5], [x, y + h], [x + w, y + h]);
  kotak(x, y + atap, w, h - atap, '#efe4cc');
  kotak(x, y + atap, w, 4, '#00000030');
  segi(b.atap, [x - 4, y + atap + 2], [x + 10, y + 4], [x + w - 10, y + 4], [x + w + 4, y + atap + 2]);
  for (let j = y + 10; j < y + atap; j += 6) kotak(x + 6, j, w - 12, 1, '#00000025');
  kotak(x + 10, y + 3, w - 20, 2, '#e9c46a'); kotak(x - 4, y + atap, w + 8, 2, '#e9c46a');
  const jy = y + atap + 9, jh = h - atap - 20;
  for (let i = x + 9; i < x + w - 14; i += 18) {
    if (Math.abs(i + 5 - tengah) < 20) continue;
    kotak(i - 1, jy - 1, 12, jh + 2, '#8d7a5b');
    kotak(i, jy, 10, jh, malam ? '#ffd873' : '#8fd3ef');
    kotak(i + 4.5, jy, 1, jh, '#8d7a5b'); kotak(i, jy + jh / 2, 10, 1, '#8d7a5b');
    if (!malam) kotak(i + 1, jy + 1, 3, 2, '#ffffffaa');
  }
  for (const dx of [-18, -13, 11, 16]) kotak(tengah + dx, y + atap + 4, 3, h - atap - 4, '#fffaf0');
  segi('#fffaf0', [tengah - 21, y + atap + 6], [tengah, y + atap - 9], [tengah + 21, y + atap + 6]);
  segi('#e9c46a', [tengah - 6, y + atap + 3], [tengah, y + atap - 3], [tengah + 6, y + atap + 3]);
  kotak(tengah - 8, y + h - 20, 16, 20, '#5a3921'); kotak(tengah - .5, y + h - 20, 1, 20, '#2e1c10');
  kotak(tengah - 12, y + h - 1, 24, 3, '#b9ad98');
  if (id === 'rektorat') {
    kotak(tengah - 11, y - 18, 22, 26, '#efe4cc');
    segi(b.atap, [tengah - 15, y - 17], [tengah, y - 31], [tengah + 15, y - 17]);
    bulat(tengah, y - 6, 7, '#e9c46a'); bulat(tengah, y - 6, 5.5, '#fffaf0');
    const a = jamWIB() % 12 / 12 * Math.PI * 2;
    g.strokeStyle = '#151327'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tengah, y - 6); g.lineTo(tengah + Math.sin(a) * 4, y - 6 - Math.cos(a) * 4); g.stroke();
  }
}

function latar(t, malam) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    kotak(x * T, y * T, T, T, ['#5f9f4c', '#63a44f', '#5b9a49'][(x * 5 + y * 3) % 3]);
    if ((x * 7 + y * 13) % 11 === 0) { kotak(x * T + 5, y * T + 8, 1, 3, '#86c46a'); kotak(x * T + 7, y * T + 7, 1, 4, '#86c46a'); }
  }
  const jalan = [[19,8,2,10],[2,16,36,2],[7,18,2,2],[31,18,2,2],[7,25,2,1],[31,25,2,1]];
  for (const [x, y, w, h] of jalan) kotak(x * T - 2, y * T - 2, w * T + 4, h * T + 4, '#8f8570');
  for (const [x, y, w, h] of jalan) for (let j = 0; j < h * 2; j++) for (let i = 0; i < w * 2; i++)
    kotak((x + i / 2) * T, (y + j / 2) * T, 7.5, 7.5, (i + j) % 2 ? '#d9cfb8' : '#cfc4aa');
  const m = GEDUNG.taman;
  g.strokeStyle = '#2f6b35'; g.lineWidth = 6; g.strokeRect(m.x * T, m.y * T, m.w * T, m.h * T);
  const kx = KOLAM.x * T, ky = KOLAM.y * T, kw = KOLAM.w * T, kh = KOLAM.h * T;
  kotak(kx - 3, ky - 3, kw + 6, kh + 6, '#b9ad98'); kotak(kx, ky, kw, kh, '#3f97d1');
  for (let i = 0; i < 4; i++) kotak(kx + 6 + i * 14 + Math.sin(t / 600 + i) * 4, ky + 6 + (i % 2) * 16, 8, 1, '#cdeeff');
  bulat(kx + kw / 2, ky + kh / 2, 6, '#b9ad98');
  for (let i = 0; i < 10; i++) {
    const f = (t / 900 + i / 10) % 1, d = (i % 2 ? 1 : -1) * (4 + i % 5 * 3);
    kotak(kx + kw / 2 + d * f, ky + kh / 2 - Math.sin(f * Math.PI) * 16, 1.5, 1.5, '#e6f7ff');
  }
  for (const [x, y] of BUNGA) for (let i = 0; i < 4; i++) bulat(x * T + 3 + i * 3.5, y * T + 6 + i % 2 * 5, 1.8, ['#ff8fab', '#ffd60a', '#fff'][(x + i) % 3]);
  for (const [id, b] of Object.entries(GEDUNG)) if (!b.taman) gedung(id, b, malam);
  for (const [x, y] of POHON) {
    const cx = x * T + 8, cy = y * T + 4;
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(cx + 3, cy + 12, 10, 4, 0, 0, 7); g.fill();
    kotak(cx - 2, cy + 2, 4, 10, '#6b4226');
    bulat(cx, cy - 2, 9, '#2c6433'); bulat(cx - 4, cy + 1, 6, '#347a3b'); bulat(cx + 4, cy, 6, '#347a3b'); bulat(cx - 2, cy - 5, 4, '#55a356');
  }
  for (const [x, y] of LAMPU) {
    const cx = x * T + 8, cy = y * T + 4;
    kotak(cx - 1, cy, 2, 14, '#2b2d42'); bulat(cx, cy, 3, malam ? '#fff1a8' : '#dfe6ee');
  }
}

function cahaya(x, y, r, c) {
  const k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, c); k.addColorStop(1, '#ffc85000');
  g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function suasana(t, j) {
  const [r, gr, b, a] = langit(j);
  kotak(0, 0, LEBAR, TINGGI, `rgba(${r | 0},${gr | 0},${b | 0},${a})`);
  if (!gelap(j)) return;
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPU) cahaya(x * T + 8, y * T + 6, 30, '#ffc85066');
  for (const q of Object.values(GEDUNG)) if (!q.taman)
    for (let i = q.x * T + 14; i < (q.x + q.w) * T - 9; i += 18) cahaya(i, (q.y + q.h * .7) * T, 14, '#ffc85040');
  for (let i = 0; i < 22; i++) {
    const x = (i * 137 + Math.sin(t / 1400 + i) * 26 + 640) % LEBAR, y = (i * 89 + Math.cos(t / 1100 + i * 2) * 18 + 448) % TINGGI;
    cahaya(x, y, 4, '#d9ff7acc');
  }
  g.globalCompositeOperation = 'source-over';
}

// ucapan rapat terakhir ditampilkan bergiliran di atas pembicaranya
function balon(t) {
  if (!state.obrolan.length) return;
  const o = state.obrolan[Math.floor(t / 6000) % state.obrolan.length], a = warga.find(w => w.id === o.id);
  if (!a) return;
  g.font = '500 7px Inter, system-ui, sans-serif';
  const baris = [''];
  for (const k of o.teks.split(' ')) {
    const coba = (baris.at(-1) + ' ' + k).trim();
    if (g.measureText(coba).width > 130 && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = coba;
  }
  const w = Math.max(...baris.map(b => g.measureText(b).width)) + 12, h = baris.length * 9 + 8;
  const x = Math.min(Math.max(a.px + 8 - w / 2, 3), LEBAR - w - 3), y = a.py - 16 - h < 3 ? a.py + 22 : a.py - 16 - h;
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = 1;
  g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.stroke();
  g.fillStyle = '#151327'; g.textAlign = 'left'; g.textBaseline = 'middle';
  baris.forEach((b, i) => g.fillText(b, x + 6, y + 8.5 + i * 9));
}

function orang(a, t) {
  const x = Math.round(a.px), y = Math.round(a.py), langkah = a.rute.length && Math.floor(t / 160) % 2;
  const no = warga.indexOf(a), rambut = ['#2b1b12', '#4a2f1b', '#1b1b24', '#7a4a24'][no % 4];
  g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x + 8, y + 15, 6, 2, 0, 0, 7); g.fill();
  if (a === pilih) { g.strokeStyle = '#f7d774'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + 8, y + 15, 9, 3.5, 0, 0, 7); g.stroke(); }
  kotak(x + 5, y + 11, 2.5, langkah ? 3 : 4, '#232540'); kotak(x + 8.5, y + 11, 2.5, langkah ? 4 : 3, '#232540');
  kotak(x + 3, y + 5, 10, 7, '#1d1b2e'); kotak(x + 4, y + 6, 8, 5, a.baju); kotak(x + 7, y + 6, 2, 3, '#fff9');
  kotak(x + 3, y - 3, 10, 9, '#1d1b2e'); kotak(x + 4, y - 1, 8, 6, '#f1c27d'); kotak(x + 4, y - 2, 8, 3, rambut);
  if (no % 2) kotak(x + 3.5, y, 2, 6, rambut);
  kotak(x + 6, y + 2, 1, 1.5, '#1d1b2e'); kotak(x + 9, y + 2, 1, 1.5, '#1d1b2e');
}

function label() {
  for (const b of Object.values(GEDUNG)) plakat(b.nama, (b.x + b.w / 2) * T, b.taman ? b.y * T : (b.y + b.h) * T + 9, 7);
  for (const a of warga) plakat(a.nama, a.px + 8, a.py - 9, 5.5, a === pilih ? '#151327' : '#fff', a === pilih ? '#f7d774' : '#151327b3');
}

let warga = [], pilih = null, lalu = 0;
let state = { siklus: 0, obrolan: [] };
const profil = document.getElementById('profil');
function buka(a) {
  pilih = a;
  profil.hidden = !a;
  if (!a) return;
  profil.querySelector('h2').textContent = a.nama;
  profil.querySelector('strong').textContent = a.jabatan;
  profil.querySelector('p').textContent = 'Tugas: ' + (state.tugas?.[a.id] || a.tugas);
  const ucapan = state.obrolan.filter(o => o.id === a.id).pop();
  profil.querySelector('small').textContent = ucapan ? `“${ucapan.teks}”` : (state.siklus ? 'Belum ikut rapat terakhir.' : 'Obrolan akan muncul setelah AI tersambung.');
  layar.scrollTo({ left: cv.offsetLeft + a.px * skala - layar.clientWidth / 2, top: a.py * skala - layar.clientHeight / 2, behavior: 'smooth' });
}

let skala = 2;
function ukur() {
  // minimal 1.5x supaya terbaca di HP; sisanya digeser
  skala = Math.max(innerWidth < 700 ? 1.5 : 1, Math.min((layar.clientWidth - 20) / LEBAR, (layar.clientHeight - 20) / TINGGI));
  cv.style.width = LEBAR * skala + 'px'; cv.style.height = TINGGI * skala + 'px';
}
addEventListener('resize', ukur);

function gambar(t) {
  const dt = Math.min(t - lalu, 50); lalu = t;
  const j = jamWIB(), malam = gelap(j);
  g.setTransform(R, 0, 0, R, 0, 0);
  latar(t, malam);
  for (const a of warga) {
    if (a.rute.length) {
      const [tx, ty] = a.rute[0], dx = tx * T - a.px, dy = ty * T - a.py, jarak = Math.hypot(dx, dy), maju = dt * .03;
      if (jarak <= maju) { a.px = tx * T; a.py = ty * T; a.pos = a.rute.shift(); }
      else { a.px += dx / jarak * maju; a.py += dy / jarak * maju; }
    } else if ((a.diam -= dt) < 0) { a.rute = jalur(a.pos, tujuan(a)); a.diam = 1500 + acak(5000); }
  }
  [...warga].sort((a, b) => a.py - b.py).forEach(a => orang(a, t));
  suasana(t, j);
  label();
  balon(t);
  const teks = `${waktu(j)} · ${String(j | 0).padStart(2, '0')}.${String((j % 1 * 60) | 0).padStart(2, '0')} WIB`;
  const el = document.getElementById('jam');
  if (el.textContent !== teks) el.textContent = teks;
  requestAnimationFrame(gambar);
}

cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / skala, y = (e.clientY - r.top) / skala;
  buka(warga.find(a => Math.abs(a.px + 8 - x) < 10 && Math.abs(a.py + 6 - y) < 14) || null);
});
document.getElementById('tutup').onclick = () => buka(null);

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
  document.getElementById('status').textContent = `Rapat terakhir ${kapan} WIB`;
  document.querySelector('#rapat h2').textContent = state.tema;
  document.querySelector('#rapat p').textContent = `Putusan: ${state.putusan}. ${state.ringkasan}`;
  document.querySelector('#rapat ul').replaceChildren(...state.obrolan.map(o => {
    const li = document.createElement('li'), n = document.createElement('b');
    n.textContent = (warga.find(w => w.id === o.id)?.nama || o.id) + ': ';
    li.append(n, o.teks);
    return li;
  }));
  document.getElementById('bukaRapat').hidden = false;
}
document.getElementById('bukaRapat').onclick = () => { const r = document.getElementById('rapat'); r.hidden = !r.hidden; };
setInterval(muatState, 5 * 60000);

fetch('data/agents.json').then(r => r.json()).then(data => {
  warga = data.map(a => { const pos = titikDekat(a.gedung); return { ...a, pos, px: pos[0] * T, py: pos[1] * T, rute: [], diam: acak(3000) }; });
  for (const a of warga) {
    const b = document.createElement('button');
    b.textContent = a.nama; b.style.setProperty('--warna', a.baju); b.onclick = () => buka(a);
    document.getElementById('daftar').append(b);
  }
  ukur(); requestAnimationFrame(gambar); muatState();
});
