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
const HALTE = [98.2, 56.5], BUS = { y: 4, arah: 1, henti: 0, sudahBerhenti: false };
function busUpdate(dt) {
  if (BUS.henti > 0) { BUS.henti -= dt; return; }
  if (typeof lalinTunggu === 'function' && lalinTunggu(BUS, 97.1, BUS.y, 'y', BUS.arah, 1.7, dt)) return;
  BUS.y += BUS.arah * dt * .0026;
  if (BUS.y > RING - 3) { BUS.y = RING - 3; BUS.arah = -1; BUS.henti = 4000; BUS.sudahBerhenti = false; }
  if (BUS.y < 5) { BUS.y = 5; BUS.arah = 1; BUS.henti = 4000; BUS.sudahBerhenti = false; }
  if (!BUS.sudahBerhenti && Math.abs(BUS.y - (HALTE[1] + 1)) < .15) { BUS.henti = 6500; BUS.sudahBerhenti = true; }
  if (Math.abs(BUS.y - (HALTE[1] + 1)) > 3) BUS.sudahBerhenti = false;
}
function halteGambar(T, t, malam) {
  const [hx, hy] = HALTE;
  T(hx, hy, 1.4, 3, () => {
    balok(hx, hy, .12, .12, 0, 30, '#6b7280'); balok(hx, hy + 2.6, .12, .12, 0, 30, '#6b7280'); balok(hx - .1, hy - .1, 1.4, 2.9, 30, 33, '#2a9d8f');
    balok(hx + .1, hy + .5, .5, 1.6, 0, 8, '#8c5a3c'); balok(hx + .05, hy + .45, .6, 1.7, 8, 9.5, '#c99a6b');
    const [a, b] = P(hx + .4, hy + 1.4, 48); g.fillStyle = '#fff'; g.fillRect(a - 7, b - 5, 14, 9); g.fillStyle = '#e63946'; g.font = 'bold 6px sans-serif'; g.fillText('HALTE', a - 6, b + 1);
  });
  const y = BUS.y, x = 96.45;
  T(x, y - 1.7, 1.3, 3.4, () => {
    balok(x, y - 1.6, 1.3, 3.2, 0, 16, '#f4b400'); balok(x + .05, y - 1.55, 1.2, 3.1, 16, 22, '#ffd966');
    for (let i = 0; i < 4; i++) kiri(x, y - 1.35 + i * .75, .5, .55, 10, 19, '#9fd8f0');
    balok(x + .1, y + 1.45, 1.1, .1, 3, 8, '#e63946');
    for (const dy of [-1.1, 1.0]) { const [a, b] = P(x + 1.3, y + dy, 1); g.fillStyle = '#1b1b2f'; g.fillRect(a - 2, b - 3, 4, 4); }
  });
}
