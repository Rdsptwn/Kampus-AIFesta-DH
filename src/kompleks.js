// Kompleks layanan darurat di selatan (polsek + lapas, rumah sakit, pos damkar) dan hidran di tiap blok jalan.
// Data letak ada di dunia.js; berkas ini hanya menggambar tanah, parkiran, tembok lapas, lapangan latihan, serta memasang hidran.

// ---- hidran: satu per blok jalan, di rumput tepat di balik trotoar (tidak di atas trotoar supaya pejalan tidak tertabrak)
const HIDRAN = [];
(() => {
  const trotoar = new Set(); for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) trotoar.add(i + ',' + j);
  const calon = [];
  for (const k of trotoar) {
    if (ASPAL_CELL.has(k)) continue;
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!ASPAL_CELL.has((x + dx) + ',' + (y + dy)) || BUNDARAN_SEL.has((x + dx) + ',' + (y + dy))) continue;
      const gx = x - dx, gy = y - dy, gk = gx + ',' + gy;   // petak di seberang jalan, di balik trotoar
      if (gx < 2 || gy < 2 || gx > W - 3 || gy > H - 3 || padat.has(gk) || trotoar.has(gk) || dalamJalan(gx, gy) || ASPAL_CELL.has(gk)) continue;
      if (dlm(gx, gy, { x: REL.x - 4, y: 0, w: 10, h: 300 }) || ZONA_BERSIH.some(([a, b, w2, h2]) => gx >= a && gx <= a + w2 && gy >= b && gy <= b + h2)) continue;
      if (semuaBangunan().some(b => gx >= b.x - 1 && gx <= b.x + b.w && gy >= b.y - 1 && gy <= b.y + b.h + 3)) continue;   // jangan di depan pintu atau halaman gedung
      calon.push([gx, gy, dx, dy]);
    }
  }
  calon.sort((p, q) => (hash(p[0] * 31 + p[1] * 17) % 97) - (hash(q[0] * 31 + q[1] * 17) % 97));
  for (const c of calon) if (HIDRAN.every(h => Math.max(Math.abs(h.x - c[0]), Math.abs(h.y - c[1])) >= 26)) { HIDRAN.push({ x: c[0], y: c[1], dx: c[2], dy: c[3] }); padat.add(c[0] + ',' + c[1]); }
})();
isi(112, 168, 14, 8);   // sungai dan danau: tepi berpasir lalu air; jembatan memakai aspal/trotoar yang sudah ada
  for (const k of AIR_SUNGAI) { const [x, y] = k.split(',').map(Number); lantai(x - .14, y - .14, 1.28, 1.28, '#d8c9a2', 1); }
  for (const k of AIR_SUNGAI) { const [x, y] = k.split(',').map(Number); lantai(x, y, 1.02, 1.02, (x * 7 + y * 3) % 4 ? '#3a86c8' : '#4192d3', 1); }
  // kolam taman penyembuhan di belakang rumah sakit

function kompleksTanah() {
  const aspal = '#4f545c', aspal2 = '#5d636c', garis = '#f4f1de';
  // parkiran: aspal, garis petak, dan marka lorong
  for (const L of LOT_DRT) {
    lantai(L.x, L.y, L.w, L.h, aspal, 1); lantai(L.x + .1, L.y + .1, L.w - .2, L.h - .2, aspal2, 1);
    for (const by of L.baris) { for (let i = 0; i <= L.w >> 1; i++) lantai(L.x + i * 2, by, .07, 3, garis, 1); }
    if (L.baris.length > 1) lantai(L.x + .5, L.baris[0] + 3.9, L.w - 1, .06, '#f4d06f', 1);
  }
  // halaman lapas: beton dengan jalur patroli
  const Y = YARD_LAPAS;
  lantai(Y.x, Y.y, Y.w, Y.h, '#8d939c', 1); for (let i = 0; i < Y.w; i += 2) for (let j = 0; j < Y.h; j++) if ((i / 2 + j) % 2) lantai(Y.x + i, Y.y + j, 2, 1, '#969ca5', 1);
  lantai(Y.x + 11, Y.y + 9, 4, 4, '#a3a9b1', 1);
  // lintasan lari: aspal karet merah, lapangan hijau di tengah, garis lajur
  const R = TRACK;
  lantai(R.x - .4, R.y - .4, R.w + .8, R.h + .8, '#8a8f99', 1); lantai(R.x, R.y, R.w, R.h, '#b5523b', 1);
  lantai(R.x + 3, R.y + 3, R.w - 6, R.h - 6, '#4e9d4a', 1); for (let j = 0; j < R.h - 6; j += 2) lantai(R.x + 3, R.y + 3 + j, R.w - 6, 1, '#459244', 1);
  for (const o of [1, 2]) { const k = o; lantai(R.x + k, R.y + k, R.w - 2 * k, .07, '#f4f1de', 1); lantai(R.x + k, R.y + R.h - k, R.w - 2 * k, .07, '#f4f1de', 1); lantai(R.x + k, R.y + k, .07, R.h - 2 * k, '#f4f1de', 1); lantai(R.x + R.w - k, R.y + k, .07, R.h - 2 * k, '#f4f1de', 1); }
  lantai(R.x + R.w / 2 - .1, R.y + 3, .12, R.h - 6, '#e8e8f0', 1);
  // lapangan tenis
  for (const C of TENIS) {
    lantai(C.x - .5, C.y - .5, C.w + 1, C.h + 1, '#8a8f99', 1); lantai(C.x, C.y, C.w, C.h, '#2f6db5', 1); lantai(C.x + 1, C.y + 1, C.w - 2, C.h - 2, '#3b82c4', 1);
    lantai(C.x + 1, C.y + 1, C.w - 2, .08, '#f3f4f6', 1); lantai(C.x + 1, C.y + C.h - 1, C.w - 2, .08, '#f3f4f6', 1); lantai(C.x + 1, C.y + 1, .08, C.h - 2, '#f3f4f6', 1); lantai(C.x + C.w - 1, C.y + 1, .08, C.h - 2, '#f3f4f6', 1);
    lantai(C.x + 1, C.y + 2.5, C.w - 2, .06, '#f3f4f6', 1); lantai(C.x + 1, C.y + C.h - 2.5, C.w - 2, .06, '#f3f4f6', 1); lantai(C.x + 4, C.y + C.h / 2 - .03, C.w - 8, .06, '#f3f4f6', 1);
  }
  // area latihan pemadam: beton dengan marka dan petak simulasi
  const A = LATIH;
  lantai(A.x, A.y, A.w, A.h, '#a9a49a', 1); lantai(A.x + .3, A.y + .3, A.w - .6, A.h - .6, '#b8b3a8', 1);
  for (let i = 0; i < A.w; i += 6) lantai(A.x + i, A.y + .3, .08, A.h - .6, '#f4d06f', 1);
  lantai(A.x + 8, A.y + A.h - 4, 22, .1, '#d62839', 1); lantai(A.x + 8, A.y + A.h - 1.2, 22, .1, '#d62839', 1);
  // sungai dan danau: tepi berpasir lalu air; jembatan memakai aspal/trotoar yang sudah ada
  for (const k of AIR_SUNGAI) { const [x, y] = k.split(',').map(Number); lantai(x - .14, y - .14, 1.28, 1.28, '#d8c9a2', 1); }
  for (const k of AIR_SUNGAI) { const [x, y] = k.split(',').map(Number); lantai(x, y, 1.02, 1.02, (x * 7 + y * 3) % 4 ? '#3a86c8' : '#4192d3', 1); }
  // kolam taman penyembuhan di belakang rumah sakit
  lantai(111.5, 167.5, 15, 9, '#9b8b6e', 1); lantai(112, 168, 14, 8, '#3a86c8', 1); lantai(112.5, 168.5, 13, 7, '#4a9be0', 1);
}

const HIDRAN_UNIT = { polisi: ['#2563eb', '#f8f9fa'], ambulans: ['#f8f9fa', '#ffffff'], damkar: ['#d62828', '#e63946'] };
function hidranGambar(h) {
  balok(h.x + .32, h.y + .32, .36, .36, 0, 3, '#7f1d1d'); balok(h.x + .38, h.y + .38, .24, .24, 3, 9, '#d62828'); balok(h.x + .33, h.y + .33, .34, .34, 9, 11, '#9b1c1c');
  balok(h.x + .2, h.y + .45, .6, .1, 5, 7, '#d62828'); balok(h.x + .46, h.y + .46, .08, .08, 11, 12.5, '#fbbf24');
}
function tembokLapas() {
  const Y = YARD_LAPAS, t = .5, tinggi = 15, warna = '#8b8f98', atas = '#6b7079';
  const sisi = (x, y, w, h) => { balok(x, y, w, h, 0, tinggi, warna); balok(x - .05, y - .05, w + .1, h + .1, tinggi, tinggi + 1.4, atas); };
  return { sisi, t, Y, tinggi };
}
function kompleksGambar(T, t, malam) {
  // papan nama parkiran
  for (const L of LOT_DRT) T(L.x + L.w / 2 - 1, L.y + L.h, 2, .3, () => { balok(L.x + L.w / 2 - .05, L.y + L.h, .1, .1, 0, 18, '#4b5563'); kotaPapan(L.x + L.w / 2, L.y + L.h, L.nama, 22); });
  // kendaraan dinas yang parkir
  for (const u of UNIT_HIAS) {
    const [warna, atap] = HIDRAN_UNIT[u.jenis], L = u.jenis === 'damkar' ? 3.4 : 2.7;
    T(u.x - 1.8, u.y - 1.8, 3.6, 3.6, () => kendGbr(u.x, u.y, 'y', 1, L, warna, atap, false, t, u.jenis));
  }
  // tembok dan menara jaga lapas, dengan gerbang di sisi selatan
  const { sisi, Y } = tembokLapas(), gx = Y.x + 12;
  T(Y.x, Y.y, Y.w, .6, () => sisi(Y.x, Y.y, Y.w, .5));
  T(Y.x, Y.y, .6, Y.h, () => sisi(Y.x, Y.y, .5, Y.h));
  T(Y.x + Y.w - .5, Y.y, .6, Y.h, () => sisi(Y.x + Y.w - .5, Y.y, .5, Y.h));
  T(Y.x, Y.y + Y.h - .5, gx - Y.x, .6, () => sisi(Y.x, Y.y + Y.h - .5, gx - Y.x, .5));
  T(gx + 3, Y.y + Y.h - .5, Y.x + Y.w - gx - 3, .6, () => sisi(gx + 3, Y.y + Y.h - .5, Y.x + Y.w - gx - 3, .5));
  T(gx, Y.y + Y.h - .5, 3, .6, () => {   // gerbang jeruji
    balok(gx, Y.y + Y.h - .6, .3, .7, 0, 19, '#4b5563'); balok(gx + 2.7, Y.y + Y.h - .6, .3, .7, 0, 19, '#4b5563'); balok(gx, Y.y + Y.h - .6, 3, .7, 17, 19, '#4b5563');
    for (let i = 0; i < 6; i++) balok(gx + .35 + i * .4, Y.y + Y.h - .35, .08, .08, 0, 16, '#9ca3af');
  });
  for (const [cx, cy] of [[Y.x, Y.y], [Y.x + Y.w - 1.6, Y.y], [Y.x, Y.y + Y.h - 1.6], [Y.x + Y.w - 1.6, Y.y + Y.h - 1.6]]) T(cx, cy, 1.6, 1.6, () => {
    balok(cx, cy, 1.6, 1.6, 0, 30, '#7b8089'); balok(cx - .2, cy - .2, 2, 2, 30, 38, '#9ca3af'); balok(cx - .35, cy - .35, 2.3, 2.3, 38, 41, '#4b5563');
    const [a, b] = P(cx + .8, cy + .8, 34); g.fillStyle = malam ? '#ffe9a6' : '#cfe8f5'; g.fillRect(a - 3, b - 2, 6, 3);
    if (malam) { const gl = g.createRadialGradient(a, b, 1, a, b, 22); gl.addColorStop(0, 'rgba(255,230,150,.5)'); gl.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gl; g.beginPath(); g.arc(a, b, 22, 0, 7); g.fill(); }
  });
  // net tenis
  for (const C of TENIS) T(C.x + 6.8, C.y, .5, C.h, () => {
    balok(C.x + 6.9, C.y - .1, .2, .2, 0, 7, '#374151'); balok(C.x + 6.9, C.y + C.h - .1, .2, .2, 0, 7, '#374151');
    balok(C.x + 7, C.y, .06, C.h, 3, 6.5, '#f3f4f6'); balok(C.x + 7, C.y, .06, C.h, 6.3, 7, '#ffffff');
  });
  // menara latihan, rumah asap, dan rumah latihan
  const M = MENARA_LATIH;
  T(M.x, M.y, M.w, M.h, () => {
    balok(M.x, M.y, M.w, M.h, 0, 52, '#c9ccd2'); for (let z = 10; z < 52; z += 13) balok(M.x - .1, M.y - .1, M.w + .2, M.h + .2, z, z + 2, '#d62839');
    for (let f = 0; f < 4; f++) for (const dx of [.9, 2.3]) panel('S', M.x, M.y, M.w, M.h, dx, dx + .8, 6 + f * 12, 12 + f * 12, '#2b3440');
    balok(M.x - .3, M.y - .3, M.w + .6, M.h + .6, 52, 55, '#7f1d1d'); balok(M.x + 1.6, M.y + 1.6, .8, .8, 55, 66, '#9ca3af');
  });
  const Rk = RUMAH_ASAP, Rl = RUMAH_LATIH;
  T(Rk.x, Rk.y, Rk.w, Rk.h, () => { balok(Rk.x, Rk.y, Rk.w, Rk.h, 0, 15, '#e07b39'); balok(Rk.x + .1, Rk.y + Rk.h - .05, Rk.w - .2, .1, 3, 11, '#2b3440'); balok(Rk.x - .1, Rk.y - .1, Rk.w + .2, Rk.h + .2, 15, 17, '#9a4d1d'); });
  T(Rl.x, Rl.y, Rl.w, Rl.h, () => { balok(Rl.x, Rl.y, Rl.w, Rl.h, 0, 24, '#d9d2c2'); for (const dx of [1, 3.2, 5.2]) panel('S', Rl.x, Rl.y, Rl.w, Rl.h, dx, dx + .9, 12, 20, '#2b3440'); balok(Rl.x - .2, Rl.y - .2, Rl.w + .4, Rl.h + .4, 24, 27, '#8d99ae'); });
  // papan area
  T(TRACK.x + TRACK.w / 2, TRACK.y - .3, 2, .3, () => kotaPapan(TRACK.x + TRACK.w / 2, TRACK.y - .3, 'LINTASAN LARI', 14));
  T(TENIS[0].x + 5, TENIS[0].y - .6, 2, .3, () => kotaPapan(TENIS[0].x + 7, TENIS[0].y - .6, 'LAPANGAN TENIS', 14));
  T(LATIH.x + 18, LATIH.y - .3, 2, .3, () => kotaPapan(LATIH.x + 22, LATIH.y - .3, 'AREA LATIHAN PEMADAM', 14));
  for (const h of HIDRAN) T(h.x, h.y, 1, 1, () => hidranGambar(h));
  airGambar(T, t);
}
// ---- sungai: kilau air, pagar jembatan, dan perahu kecil yang melintas di danau
const KILAU = [...AIR_SUNGAI].filter(k => hash(k.split(',').reduce((a, v) => a * 131 + +v, 7)) % 6 === 0).map(k => k.split(',').map(Number));
const PAGAR_JEMBATAN = [];
for (const k of JEMBATAN) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (AIR_SUNGAI.has((x + dx) + ',' + (y + dy))) PAGAR_JEMBATAN.push({ x, y, dx, dy }); }
function airGambar(T, t) {
  for (const [x, y] of KILAU) T(x, y, 1, 1, () => {
    const f = (Math.sin(t / 500 + x * 1.7 + y * 2.3) + 1) / 2, [a, b] = P(x + .5, y + .5, 0);
    g.strokeStyle = `rgba(255,255,255,${.12 + f * .4})`; g.lineWidth = 1; g.beginPath(); g.ellipse(a, b, 3 + f * 3, 1.4 + f * 1.4, 0, 0, 7); g.stroke();
  });
  for (const p of PAGAR_JEMBATAN) T(p.x, p.y, 1, 1, () => {   // pagar rendah di tepi jembatan yang menghadap air
    const sx = p.dx === 0 ? p.x : p.dx > 0 ? p.x + .88 : p.x, sy = p.dy === 0 ? p.y : p.dy > 0 ? p.y + .88 : p.y, w = p.dx === 0 ? 1 : .12, h = p.dy === 0 ? 1 : .12;
    balok(sx, sy, w, h, 0, 5, '#d4d8de'); balok(sx - .02, sy - .02, w + .04, h + .04, 5, 6.5, '#9ca3af');
    for (const q of [0, .88]) balok(p.dx === 0 ? p.x + q : sx, p.dy === 0 ? p.y + q : sy, .12, .12, 0, 9, '#8b919b');
  });
  // perahu di danau berputar pelan
  const u = t / 40000 * Math.PI * 2, bx = DANAU.x + Math.cos(u) * (DANAU.rx - 5), by = DANAU.y + Math.sin(u) * (DANAU.ry - 2.4), arah = Math.atan2(Math.cos(u) * (DANAU.ry - 2.4), -Math.sin(u) * (DANAU.rx - 5));
  T(bx - 1, by - 1, 2, 2, () => {
    const [a, b] = P(bx, by, 1), c = Math.cos(arah), s = Math.sin(arah);
    g.fillStyle = '#7a5234'; g.beginPath(); g.ellipse(a, b, 9, 4, Math.atan2(s * .5, c), 0, 7); g.fill(); g.fillStyle = '#c28b57'; g.beginPath(); g.ellipse(a, b - 1, 7, 3, Math.atan2(s * .5, c), 0, 7); g.fill();
    g.fillStyle = '#e63946'; g.fillRect(a - 1, b - 8, 2, 7); g.fillStyle = '#f8f9fa'; g.beginPath(); g.moveTo(a + 1, b - 8); g.lineTo(a + 7, b - 4); g.lineTo(a + 1, b - 2); g.fill();
  });
}
