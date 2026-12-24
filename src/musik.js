// Kafe Taman: halaman luar yang ceria (payung warna-warni, balon, bendera warna, panggung kecil) dengan pemusik live,
// dan pengatur musik latar menurut tempat pemain berada.
const KT = GEDUNG.kafetaman, PAYUNG = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#b388eb'];
const MEJA_KT = [[KT.x + .2, KT.y + KT.h + 1.3], [KT.x + 2.4, KT.y + KT.h + 2.4], [KT.x + 6.4, KT.y + KT.h + 1.5]], PANGGUNG_KT = [KT.x + KT.w + .6, KT.y + KT.h + .8];
const musisiAktif = (j, hujan) => j >= 10 && j < 21 && !hujan;

function mulaiMusik() {
  const [px, py] = PANGGUNG_KT;
  [['Pemusik Gitar', '#e9a23b', false, 0], ['Penyanyi Kafe', '#d1495b', true, 1]].forEach(([nama, baju, p, i]) =>
    NPC.push({ jenis: 'musisi', id: 'musisi' + i, nama, no: 40 + i, p, baju, px: px + .4 + i * 1.1, py: py + .5, rute: [], diam: 0, belakang: false, dalam: null, skala: 1 }));
}
function musikGambarKT(T, t, malam) {
  // meja dengan payung warna-warni dan bangku kecil
  MEJA_KT.forEach(([x, y], i) => T(x - .5, y - .5, 2, 1.6, () => {
    const [a, b] = P(x + .5, y + .5, 10); g.fillStyle = '#5a3921'; g.fillRect(a - 1.5, b, 3, 10); lonjong(a, b + 10, 11, 5.5, '#0003'); lonjong(a, b, 14, 7, '#c49a6c');
    const [u, v] = P(x + .5, y + .5, 38), c = PAYUNG[i % PAYUNG.length]; g.fillStyle = '#6b4226'; g.fillRect(u - 1, v, 2, 28);
    g.fillStyle = c; g.beginPath(); g.moveTo(u - 20, v + 6); g.quadraticCurveTo(u, v - 16, u + 20, v + 6); g.closePath(); g.fill();
    g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(u - 8, v + 3); g.quadraticCurveTo(u, v - 10, u + 8, v + 3); g.lineTo(u, v + 3); g.fill();
    for (const [dx, dy] of [[-.7, .1], [1.6, .1], [.4, 1.4]]) { const [s, r] = P(x + dx, y + dy, 5); g.fillStyle = PAYUNG[(i + 2) % PAYUNG.length]; g.fillRect(s - 3, r, 6, 5); }
  }));
  // bendera warna-warni di sepanjang atap
  T(KT.x, KT.y + KT.h - .2, KT.w, .5, () => {
    const [a, b] = P(KT.x, KT.y + KT.h + .2, 30), [c, d] = P(KT.x + KT.w, KT.y + KT.h + .2, 30);
    g.strokeStyle = '#6b4226'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + 14, c, d); g.stroke();
    for (let i = 1; i < 14; i++) { const f = i / 14, x = a + (c - a) * f, y = b + (d - b) * f + Math.sin(f * Math.PI) * 10 + Math.sin(t / 400 + i) * .8; g.fillStyle = PAYUNG[i % PAYUNG.length]; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.lineTo(x, y + 6); g.fill(); }
  });
  // panggung kecil, balon, dan kotak bunga
  const [sx, sy] = PANGGUNG_KT;
  T(sx, sy, 2.6, 2, () => { balok(sx, sy, 2.6, 2, 0, 3, '#8c5a3c'); balok(sx + .05, sy + .05, 2.5, 1.9, 3, 4, '#d9a066'); const [a, b] = P(sx + 2.3, sy + .3, 4); g.fillStyle = '#6b4226'; g.fillRect(a - 1, b - 22, 2, 22); g.fillStyle = '#ffd166'; g.beginPath(); g.moveTo(a, b - 22); g.lineTo(a + 14, b - 18 + Math.sin(t / 300) * 1.4); g.lineTo(a, b - 13); g.fill(); });
  for (let i = 0; i < 6; i++) { const x = KT.x + 1 + i * 1.5, y = KT.y + KT.h + .9, bob = Math.sin(t / 700 + i) * 1.8; T(x, y, .3, .3, () => { const [a, b] = P(x, y, 6); g.strokeStyle = '#ffffffaa'; g.lineWidth = .7; g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.sin(t / 900 + i) * 2, b - 20 + bob); g.stroke(); g.fillStyle = PAYUNG[i % PAYUNG.length]; g.beginPath(); g.ellipse(a + Math.sin(t / 900 + i) * 2, b - 26 + bob, 4.2, 5.2, 0, 0, 7); g.fill(); g.fillStyle = '#fff6'; g.fillRect(a - 1.5 + Math.sin(t / 900 + i) * 2, b - 29 + bob, 1.4, 2); }); }
  for (const x of [KT.x + .4, KT.x + KT.w - 1.8]) T(x, KT.y + KT.h + .3, 1.4, .7, () => { balok(x, KT.y + KT.h + .3, 1.4, .6, 0, 5, '#a8744a'); for (let i = 0; i < 5; i++) { const [a, b] = P(x + .2 + i * .25, KT.y + KT.h + .6, 8); g.fillStyle = PAYUNG[(i + 1) % PAYUNG.length]; g.beginPath(); g.arc(a, b, 2.3, 0, 7); g.fill(); } });
}
function musikGambar(T, t, malam) {
  musikGambarKT(T, t, malam); halteGambar(T, t, malam);
  for (const n of NPC) if (n.jenis === 'musisi' && n.aktif) T(n.px + .3, n.py + .3, .4, .4, () => {
    if (n.sx === undefined) return;
    if (n.id === 'musisi0') { g.fillStyle = '#a8744a'; g.beginPath(); g.ellipse(n.sx + 2, n.sy - 10, 5, 3.4, -.5, 0, 7); g.fill(); g.fillStyle = '#6b4226'; g.fillRect(n.sx + 5, n.sy - 17, 7, 1.6); g.fillStyle = '#14121f'; g.beginPath(); g.arc(n.sx + 2, n.sy - 10, 1.2, 0, 7); g.fill(); }
    else { g.fillStyle = '#9aa0a6'; g.fillRect(n.sx + 5, n.sy - 24, 1.2, 20); g.fillStyle = '#2b2d42'; g.beginPath(); g.arc(n.sx + 5.6, n.sy - 25, 2.2, 0, 7); g.fill(); }
    for (let i = 0; i < 3; i++) { const f = ((t / 1800) + i / 3 + n.no * .13) % 1; g.fillStyle = `rgba(255,214,90,${1 - f})`; g.font = '11px sans-serif'; g.fillText(['♪', '♫', '♪'][i], n.sx + 8 + Math.sin(f * 6 + i) * 5, n.sy - 30 - f * 26); }
  });
}
// musik latar mengikuti tempat pemain: dekat atau di dalam kafe memutar set akustik
let musikTempat = '';
setInterval(() => {
  try {
    if (!tamu) return;
    const dekat = id => { const d = pintu(GEDUNG[id]); return Math.hypot(tamu.px - d[0], tamu.py - d[1]) < 11; };
    const di = !$('#ruang').hidden ? ruangAktif : '';
    const t = (['kantin', 'kantin2', 'kafetaman'].includes(di) || (!di && (dekat('kantin') || dekat('kafetaman')))) ? 'kafe' : '';
    if (t !== musikTempat) { musikTempat = t; Suara.tempat(t); }
    const l = Suara.lagu(), b = $('#bukaSuara'); if (b) b.title = l ? '♪ ' + l : '';
  } catch { }
}, 1000);

// ---------- halte dan bus kampus: bus bolak-balik di jalan timur dan berhenti di halte
const HALTE = [98.2, 56.5], BUS = { id: 0, x: 97.1, y: 4, ax: 'y', sg: 1, arah: 1, k: 0, henti: 0, diHalte: null, ok: false }, BUS2 = { id: 1, x: 97.1, y: 4, ax: 'y', sg: 1, arah: 1, k: 0, henti: 0, diHalte: null, ok: false }, BUS3 = { id: 2, x: 97.1, y: 4, ax: 'y', sg: 1, arah: 1, k: 0, henti: 0, diHalte: null, ok: false }, BUS4 = { id: 3, x: 97.1, y: 4, ax: 'y', sg: 1, arah: 1, k: 0, henti: 0, diHalte: null, ok: false }, BUSES = [BUS, BUS2, BUS3, BUS4];
function busUpdate(dt) { smBusUpdate(dt); }
function halteGambar(T, t, malam) {
  const [hx, hy] = HALTE;
  T(hx, hy, 1.4, 3, () => {
    balok(hx, hy, .12, .12, 0, 30, '#6b7280'); balok(hx, hy + 2.6, .12, .12, 0, 30, '#6b7280'); balok(hx - .1, hy - .1, 1.4, 2.9, 30, 33, '#2a9d8f');
    balok(hx + .1, hy + .5, .5, 1.6, 0, 8, '#8c5a3c'); balok(hx + .05, hy + .45, .6, 1.7, 8, 9.5, '#c99a6b');
    const [a, b] = P(hx + .4, hy + 1.4, 48); g.fillStyle = '#fff'; g.fillRect(a - 7, b - 5, 14, 9); g.fillStyle = '#e63946'; g.font = 'bold 6px sans-serif'; g.fillText('HALTE', a - 6, b + 1);
  });
  for (const b of BUSES) if (b.ok) { const gx = b.x + (b.ox || 0), gy = b.y + (b.oy || 0); T(gx - 1.9, gy - 1.9, 3.8, 3.8, () => { const al = g.globalAlpha; g.globalAlpha = al * (b.a ?? 1); smBus(gx, gy, b.ax, b.sg); g.globalAlpha = al; }); }
}
