// Kendaraan layanan (bus, ambulans, damkar, polisi) hanya memakai jalan umum, bukan lahan parkir atau jalan masuk rumah.
// Di sini juga: penumpang bus yang menunggu, naik, dan turun di halte, serta adegan lokasi kejadian (kerucut, pita, olah TKP, tandu, selang pemadam).
const JALAN_UMUM = new Set();
(() => {
  const tambah = r => { for (let i = r[0]; i < r[0] + r[2]; i++) for (let j = r[1]; j < r[1] + r[3]; j++) JALAN_UMUM.add(i + ',' + j); };
  ASPAL.forEach(tambah); JALAN_BARU.forEach(tambah); tambah([0, 34, 2, 17]); tambah([47, 34, 2, 17]);
  for (const k of BUNDARAN_SEL) JALAN_UMUM.add(k); for (const k of BUNDARAN_PULAU) JALAN_UMUM.delete(k);
})();
const JALAN_SNAP = new Map();
function jalanUmumTerdekat(c) {
  const k = c[0] + ',' + c[1]; if (JALAN_UMUM.has(k)) return [c[0], c[1]]; if (JALAN_SNAP.has(k)) return JALAN_SNAP.get(k);
  let m = 1e9, t = null; for (const q of JALAN_UMUM) { const [i, j] = q.split(',').map(Number), d = Math.abs(i - c[0]) + Math.abs(j - c[1]); if (d < m) { m = d; t = [i, j]; } }
  JALAN_SNAP.set(k, t); return t;
}
function jalurUmum(a, b) {
  a = jalanUmumTerdekat(a); b = jalanUmumTerdekat(b); const k = p => p[0] + ',' + p[1], asal = new Map([[k(a), null]]), antre = [a];
  for (let n = 0; n < antre.length; n++) {
    const p = antre[n];
    if (p[0] === b[0] && p[1] === b[1]) { const hasil = []; for (let q = p; asal.get(k(q)); q = asal.get(k(q))) hasil.unshift(q); return hasil; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [p[0] + dx, p[1] + dy]; if (JALAN_UMUM.has(k(q)) && !asal.has(k(q))) { asal.set(k(q), p); antre.push(q); } }
  }
  return [];
}

// ---- penumpang bus: menunggu di halte, naik saat bus berhenti, dan turun lalu berjalan pergi
const PENUMPANG = []; let pnpNo = 0;
const PENUMPANG_TAMPIL = false;   // orang tanpa label di halte dan peron dihilangkan: yang tampil hanya warga dengan nama dan peran
const PNP_NAMA = ['Pak Yusuf', 'Bu Dewi', 'Mas Arya', 'Mbak Lina', 'Pak Hadi', 'Bu Endang', 'Dik Rizky', 'Mbak Tania', 'Pak Agus', 'Bu Sari', 'Mas Fikri', 'Mbak Wulan', 'Pak Rudi', 'Bu Tuti', 'Mas Bayu', 'Mbak Citra', 'Pak Nanang', 'Bu Mirna'];
const PNP_KERJA = ['Pedagang pasar', 'Guru honorer', 'Karyawan bank', 'Perawat', 'Teknisi', 'Mahasiswa pascasarjana', 'Pegawai kelurahan', 'Wirausaha online', 'Penulis lepas'];
const PNP_BAJU = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#8b5cf6', '#0d9488', '#ec4899', '#64748b'];
function pnpBuat(x, y, fase) { const no = pnpNo, nm = PNP_NAMA[no * 7 % PNP_NAMA.length]; return { jenis: 'penumpang', id: 'pnp' + pnpNo++, nama: nm, jabatan: PNP_KERJA[no * 5 % PNP_KERJA.length] + ' · komuter dari kota sekitar', no: 60 + acak(30), p: Math.random() < .5, baju: PNP_BAJU[acak(8)], px: x, py: y, rute: [], belakang: false, dalam: null, skala: 1, aktif: true, sembunyi: false, fase, alpha: 1, ke: null }; }
function penumpangUpdate(dt, t) {
  if (!SM.halte?.length || !SM.ruteBus) return;
  const tunggu = id => PENUMPANG.filter(n => n.fase === 'tunggu' && n.halte === id);
  for (const h of SM.halte) if (PENUMPANG_TAMPIL && tunggu(h.id).length < 3 && Math.random() < dt / 30000) { const n = pnpBuat((h.sel ? h.sel[0] : h.x) + .1 + Math.random() * .8, (h.sel ? h.sel[1] : h.y) + .15 + Math.random() * .7, 'tunggu'); n.halte = h.id; PENUMPANG.push(n); }
  for (const b of BUSES) {
    if (!b.ok) continue;
    const sedang = b.henti > 0 && b.diHalte != null;
    if (sedang && !b.layan) {
      b.layan = true; const h = SM.halte[b.diHalte]; if (!h) continue;
      const pintu = [b.x + (b.ox || 0) - .5, b.y + (b.oy || 0) - .5];
      for (const n of tunggu(h.id)) { n.fase = 'naik'; n.bus = b; n.rute = [pintu]; }
      for (let i = 0, k = acak(3); i < k; i++) {   // penumpang turun
        const n = pnpBuat(pintu[0] + i * .25, pintu[1], 'turun'), tj = sekitar([Math.round(h.x + (Math.random() - .5) * 18), Math.round(h.y + (Math.random() - .5) * 18)]);
        n.rute = [[(h.sel || [h.x, h.y])[0], (h.sel || [h.x, h.y])[1]], ...jalur([Math.round((h.sel || [h.x, h.y])[0]), Math.round((h.sel || [h.x, h.y])[1])], tj)]; PENUMPANG.push(n);
      }
    }
    if (!sedang) b.layan = false;
  }
  for (let i = PENUMPANG.length - 1; i >= 0; i--) {
    const n = PENUMPANG[i];
    if (n.fase === 'naik' && (!n.bus.layan || n.bus.henti <= 0)) { n.fase = 'tunggu'; const h = SM.halte[n.halte]; n.rute = h ? [[(h.sel ? h.sel[0] : h.x) + .1 + Math.random() * .8, (h.sel ? h.sel[1] : h.y) + .15 + Math.random() * .7]] : []; }
    if (n.rute.length) { langkahNpc(n, dt, .0016); if (!n.rute.length) { if (n.fase === 'naik' || n.fase === 'naikKA') n.fase = 'masuk'; else if (n.fase === 'turun' || n.fase === 'turunKA') n.fase = 'pergi'; } }
    if (n.fase === 'masuk' || n.fase === 'pergi') { n.alpha -= dt / 1200; if (n.alpha <= 0) PENUMPANG.splice(i, 1); }
  }
}
function penumpangGambar(T, t) { for (const n of PENUMPANG) T(n.px + .3, n.py + .3, .4, .4, () => { const a = g.globalAlpha; g.globalAlpha = a * Math.max(0, n.alpha); if (n.peron) { g.save(); g.translate(0, -3); gambarNpc(n, t); g.restore(); } else gambarNpc(n, t); g.globalAlpha = a; }); }

// ---- adegan lokasi kejadian
function petugasGbr(x, y, baju, helm, o = {}) {   // sama besar dengan warga lain (sprite 20x32), hanya seragam dan helmnya yang beda
  const [a, b] = P(x, y, 0); lonjong(a, b, 8, 3.5, '#0004');
  const pose = o.jongkok ? 3 : o.lengan ? 1 + Math.floor(performance.now() / 220) % 2 : 0, im = sprite({ id: 'tkp' + baju + helm, no: 40 + (baju.charCodeAt(2) || 0) % 4, baju, p: false }, false, pose);
  g.imageSmoothingEnabled = false; g.drawImage(im, a - 10, b - 31, 20, 32); g.imageSmoothingEnabled = true;
  g.fillStyle = helm; g.fillRect(a - 5, b - 31, 10, 3.5);
  if (o.rompi) { g.fillStyle = '#f59e0b'; g.fillRect(a - 5, b - 17, 10, 2.5); }
}
function kerucutGbr(x, y) { balok(x - .12, y - .12, .24, .24, 0, 6, '#f97316'); balok(x - .12, y - .12, .24, .24, 2.6, 3.8, '#f8f9fa'); }
function pitaGbr(x1, y1, x2, y2) { const [a, b] = P(x1, y1, 5), [c, d] = P(x2, y2, 5); g.strokeStyle = '#facc15'; g.lineWidth = 1.6; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.setLineDash([]); g.strokeStyle = '#111827'; g.lineWidth = .6; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
const posUnit = u => [u.x + (u.ox || 0), u.y + (u.oy || 0)];
function daruratGambar(T, t, malam) {
  const kj = LALIN.kejadian; if (!kj) return;
  const unit = j => LALIN.unit.find(u => u.jenis === j && u.fase === 'tugas');
  if (kj.jenis === 'tabrakan') {
    const arah = kj.arah, laneY = arah > 0 ? 31.52 : 33.52, kx = kj.x - arah * 5, pol = unit('polisi'), amb = unit('ambulans'), dam = unit('damkar');
    if (pol) {   // jalur ditutup: kerucut melintang dan pita, polisi mengatur dan satu petugas mengukur TKP
      for (const [dx, dy] of [[0, -.7], [0, 0], [0, .7], [-arah * 1.2, -1.2], [-arah * 2.4, -1.7]]) T(kx + dx - .2, laneY + dy - .2, .4, .4, () => kerucutGbr(kx + dx, laneY + dy));
      T(kj.x - .5, kj.y - .5, 1, 1, () => { pitaGbr(kx, laneY - .7, kj.x - arah * 1.6, laneY - .8); pitaGbr(kx, laneY + .7, kj.x - arah * 1.6, laneY + .9); });
      const gx = kx - arah * .6, gy = laneY + .2, ayun = Math.sin(t / 220) * 3;
      T(gx - .3, gy - .3, .6, .6, () => petugasGbr(gx, gy, '#1e3a8a', '#1e3a8a', { rompi: true, lengan: [ayun, -3 + Math.abs(ayun) * .3] }));
      const ix = kj.x - arah * 1.2, iy = kj.y + 1.1, ukur = Math.floor(t / 1500) % 2;
      T(ix - .3, iy - .3, .6, .6, () => { petugasGbr(ix, iy, '#1e3a8a', '#0f172a', { rompi: true, jongkok: ukur === 1 }); const [a, b] = P(ix + .3, iy, 2); g.fillStyle = '#f8f9fa'; g.fillRect(a, b - 2, 3, 4); });
    }
    if (amb) {   // paramedis ke lokasi, merawat korban, lalu menandu ke ambulans
      const [ax, ay] = posUnit(amb), cx = kj.x, cy = kj.y + .9, c = amb.t % 16000, lerp = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      const A = [ax, ay - 1.1], C = [cx, cy]; let p1, p2, tandu = false, jongkok = false;
      if (c < 3500) { const f = c / 3500; p1 = lerp(A, C, f); p2 = lerp([A[0] + .4, A[1]], [C[0] + .5, C[1]], f); tandu = false; }
      else if (c < 6500) { p1 = C; p2 = [C[0] + .5, C[1]]; jongkok = true; }
      else if (c < 10500) { const f = (c - 6500) / 4000; p1 = lerp(C, A, f); p2 = lerp([C[0] + .9, C[1]], [A[0] + .9, A[1]], f); tandu = true; }
      else { p1 = [A[0] - .3, A[1] + .2]; p2 = [A[0] + .5, A[1] + .2]; }
      if (c < 3500) tandu = true;   // tandu dibawa sejak berangkat
      for (const [p, k] of [[p1, 0], [p2, 1]]) T(p[0] - .3, p[1] - .3, .6, .6, () => petugasGbr(p[0], p[1], '#16a34a', '#f8f9fa', { rompi: true, jongkok: jongkok && k === 1 }));
      if (tandu) T(p1[0], p1[1] - .2, .8, .6, () => { const [a, b] = P(p1[0], p1[1], 5), [c2, d] = P(p2[0], p2[1], 5); g.strokeStyle = '#e5e7eb'; g.lineWidth = 3; g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); if (c >= 6500 && c < 10500) { g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.beginPath(); g.moveTo(a + (c2 - a) * .3, b + (d - b) * .3); g.lineTo(a + (c2 - a) * .9, b + (d - b) * .9); g.stroke(); g.fillStyle = '#f1c9a5'; g.beginPath(); g.arc(a + (c2 - a) * .2, b + (d - b) * .2 - 1, 1.6, 0, 7); g.fill(); } });
    }
    if (dam && dam.t < 12000) {   // pemadam menyemprot busa ke mobil yang berasap
      const [dx, dy] = posUnit(dam), fx = dx + .4, fy = dy - 1.3;
      T(fx - .3, fy - .3, .6, .6, () => { petugasGbr(fx, fy, '#d62828', '#facc15', { lengan: [-3, 1] }); for (let i = 0; i < 7; i++) { const f = ((t / 400) + i / 7) % 1, [a, b] = P(fx + (kj.x - fx) * f, fy + (kj.y - fy) * f, 8 + Math.sin(f * 3.14) * 5); g.fillStyle = 'rgba(245,245,255,.85)'; g.beginPath(); g.arc(a, b, 1.4 + f, 0, 7); g.fill(); } });
    }
  } else if (kj.kont && kj.fase !== 'pulang') {
    const dam = unit('damkar'); if (!dam) return;
    const [dx, dy] = posUnit(dam), k = kj.kont, tx = k.x + .5, ty = k.y + .5;
    const sx = dx + (tx - dx) * .72, sy = dy + (ty - dy) * .72;   // petugas berdiri dekat api memegang selang
    T(dx - .2, dy - .2, .4, .4, () => { const [a, b] = P(dx, dy + .1, 1), [c, d] = P(sx - .5, sy, 1); g.strokeStyle = '#facc15'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 6, (b + d) / 2 + 5, c, d); g.stroke(); });
    for (const [o, bj] of [[0, '#d62828'], [.9, '#d62828']]) { const px = sx + o * .7 - .6, py = sy + o * .5; T(px - .3, py - .3, .6, .6, () => petugasGbr(px, py, bj, '#facc15', { lengan: [-3, 1] })); }
    T(tx - .5, ty - .5, 1, 1, () => { for (let i = 0; i < 10; i++) { const f = ((t / 450) + i / 10) % 1, [a, b] = P(sx + (tx - sx) * f, sy + (ty - sy) * f, 10 + Math.sin(f * 3.14) * 9); g.fillStyle = 'rgba(150,210,255,.9)'; g.beginPath(); g.arc(a, b, 1.5, 0, 7); g.fill(); } });
    for (const [ox, oy] of [[-1.4, -1.4], [2.4, -1.4], [2.4, 2.4], [-1.4, 2.4]]) T(k.x + ox - .2, k.y + oy - .2, .4, .4, () => kerucutGbr(k.x + ox + .5, k.y + oy + .5));
    T(k.x, k.y, 1, 1, () => { pitaGbr(k.x - .9, k.y - .9, k.x + 1.9, k.y - .9); pitaGbr(k.x + 1.9, k.y - .9, k.x + 1.9, k.y + 1.9); pitaGbr(k.x + 1.9, k.y + 1.9, k.x - .9, k.y + 1.9); pitaGbr(k.x - .9, k.y + 1.9, k.x - .9, k.y - .9); });
  }
}

// ---- penumpang kereta: menunggu di peron, naik saat kereta berhenti, dan penumpang yang baru tiba berjalan ke kota
let stasiunTerakhir = null;
function stasiunUpdate(dt, t) {
  const K = KRT, j = jamWIB(), pintuBawah = [REL.x - .6, K.yStn];
  const tunggu = PENUMPANG.filter(n => n.fase === 'peron');
  if (PENUMPANG_TAMPIL && j >= 5 && j < 21.5 && tunggu.length < 4 && Math.random() < dt / 16000) {
    const n = pnpBuat(PERON.x + .5 + Math.random() * 1.6, K.yStn - 7 + Math.random() * 14, 'peron'); n.fase = 'peron'; n.peron = true; n.alamat = 'Kota sekitar'; PENUMPANG.push(n);
  }
  const k = K.k, henti = k && k.fase === 'henti';
  if (henti && stasiunTerakhir !== k) {
    stasiunTerakhir = k;
    for (const n of tunggu) { n.fase = 'naikKA'; n.rute = [[REL.x - .4, n.py]]; n.peron = true; }
    const banyak = 2 + acak(3);
    for (let i = 0; i < banyak; i++) {
      const n = pnpBuat(REL.x - .4, K.yStn - 5 + i * 2.3, 'turunKA'); n.fase = 'turunKA'; n.peron = true; n.alamat = 'Kota sekitar';
      const gd = Object.values(GEDUNG).filter(b => b !== GEDUNG.lapas), tujuan = sekitar(pintu(gd[acak(gd.length)])), keluar = [Math.round(PERON.x + 1), Math.round(K.yStn + (i - 1) * 2)];
      n.rute = [[PERON.x + 1.2, n.py], ...jalur(keluar, tujuan)]; PENUMPANG.push(n);
    }
  }
  if (!henti) for (const n of PENUMPANG) if (n.fase === 'naikKA') { n.fase = 'peron'; }
  for (const n of PENUMPANG) if (n.peron && n.fase === 'turunKA' && n.px < PERON.x - .2) n.peron = false;
}
