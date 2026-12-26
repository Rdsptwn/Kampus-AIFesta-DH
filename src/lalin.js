// Lalu lintas: mobil jalan raya bergantian dengan lampu lalu lintas, saling menjaga jarak, tidak bisa saling menembus.
// Ada pos darurat (ambulans, pemadam, polisi) yang berangkat bila terjadi kecelakaan atau kebakaran kontainer sampah.
const LALIN = { lampu: [], mobil: [], unit: [], kejadian: null, berikut: 0, siap: false, asap: [], tunggu: new Map() };
const AVENUE = { y0: 31, y1: 35 };   // jalan raya utama timur-barat: 4 baris (31 sampai 34), dua lajur per arah
const LAMPU_SIKLUS = 30;
const LALIN_LAJU = [.0040, .0033, .0044, .0036, .0041, .0031, .0038, .0034];

function lampuKini(ax, t) {
  const s = ((t / 1000) + (ax === 'x' ? 0 : 15)) % LAMPU_SIKLUS;
  return s < 11 ? 'hijau' : s < 13 ? 'kuning' : 'merah';
}
function lalinSiap() {
  if (LALIN.siap) return; LALIN.siap = true;
  // persimpangan: kolom jalan yang memotong jalan raya utama, dikelompokkan berpasangan
  const kol = []; for (let x = 0; x < W; x++) if (ASPAL_CELL.has(x + ',31') && ASPAL_CELL.has(x + ',35') && Math.abs(x + .5 - BUNDARAN.x) > BUNDARAN.luar + 1) kol.push(x);
  for (let i = 0; i < kol.length;) { let j = i; while (kol[j + 1] === kol[j] + 1) j++; if (JALAN_UTAMA.some(r => r[3] > r[2] && r[1] <= 35 && r[1] + r[3] > 35 && r[0] <= kol[j] && r[0] + r[2] > kol[i] - 1)) LALIN.lampu.push({ c0: kol[i], c1: kol[j] }); i = j + 1; }   // lampu lalu lintas hanya di persimpangan jalan utama, bukan di tiap jalan masuk rumah
  // mobil jalan raya
  const dasar = MOBIL_RAYA.concat([['#ef4444', 0, 1, 0], ['#06b6d4', 0, -1, 0], ['#8b5cf6', 0, 1, 0], ['#f59e0b', 0, -1, 0]]);
  const arah = [1, -1], per = {};
  dasar.forEach((m, i) => {
    const sg = m[2] > 0 ? 1 : -1, n = per[sg] = (per[sg] || 0) + 1;
    LALIN.mobil.push({ warna: m[0], sg, ax: 'x', x: sg > 0 ? -4 + (n - 1) * 22 : W + 4 - (n - 1) * 22, y: sg > 0 ? 31.52 : 33.52, v: 0, vmax: LALIN_LAJU[i % LALIN_LAJU.length], model: ['city', 'suv', 'matic', 'sport', 'pickup'][i % 5], rusak: false });
  });
  // unit darurat di pos timur laut
  const slot = [[137.6, 158.4, 'ambulans', 1], [64.5, 153.5, 'polisi', 1], [153, 141.2, 'damkar', 1]];   // tiap unit parkir di halaman gedungnya sendiri
  for (const [x, y, jenis, sg] of slot) LALIN.unit.push({ jenis, x, y, rumah: [x, y], ax: 'y', sg, rute: [], fase: 'parkir', t: 0, sasaran: null });
  LALIN.berikut = performance.now() + (QS.get('darurat') ? 6000 : 150000 + Math.random() * 120000);
}

// ---- daftar kendaraan yang sedang bergerak, untuk saling menghindar
function lalinDaftar() {
  const d = [];
  for (const c of LALIN.mobil) d.push({ ref: c, x: c.x + 1, y: c.y + .48, ax: 'x', sg: c.sg, half: 1 });
  for (const b of BUSES) if (b.ok) d.push({ ref: b, x: b.x + (b.ox || 0), y: b.y + (b.oy || 0), ax: b.ax, sg: b.sg, half: 1.7 });
  for (const k of TRUKS) if (k.fase !== 'parkir') d.push({ ref: k, x: k.x, y: k.y, ax: k.ax, sg: k.sg, half: 1.4 });
  if (SM.naik && SM.naik.mode !== 'bus') d.push({ ref: SM.naik, x: SM.naik.x, y: SM.naik.y, ax: SM.naik.ax, sg: SM.naik.sg, half: SM.naik.mode === 'bus' ? 1.7 : 1 });
  if (SM.valet) d.push({ ref: SM.valet, x: SM.valet.x, y: SM.valet.y, ax: SM.valet.ax, sg: SM.valet.sg, half: 1 });
  for (const u of LALIN.unit) if (u.fase !== 'parkir') d.push({ ref: u, x: u.x, y: u.y, ax: u.ax, sg: u.sg, half: 1.5 });
  return d;
}
// orang yang sedang berjalan di depan kendaraan (menyeberang): mobil dan bis berhenti dulu, tidak menembus
function lalinPejalan(cx, cy, ax, sg) {
  const orang = [...warga, ...mhs, ...NPC, ...(typeof tamu !== 'undefined' && tamu ? [tamu] : []), ...(typeof PENUMPANG !== 'undefined' ? PENUMPANG : [])];
  for (const o of orang) {
    if (o.dalam || o.aktif === false || o.sembunyi || o.jenis === 'hewan' || o.px === undefined) continue;
    if (!ASPAL_CELL.has(Math.floor(o.px + .5) + ',' + Math.floor(o.py + .5))) continue;   // hanya yang benar-benar sedang di aspal
    const ox = o.px + .5, oy = o.py + .5, dx = ox - cx, dy = oy - cy, depan = (ax === 'x' ? dx : dy) * sg, sisi = ax === 'x' ? Math.abs(dy) : Math.abs(dx);
    if (depan > -.4 && depan < 2.6 && sisi < 1.3) return true;
  }
  return false;
}
function lalinHalang(ref, cx, cy, ax, sg, half) {
  for (const o of lalinDaftar()) {
    if (o.ref === ref) continue;
    if (o.ax === ax && o.sg !== sg) continue;   // lawan arah di lajur sebelah tidak menghalangi
    const dx = o.x - cx, dy = o.y - cy, depan = (ax === 'x' ? dx : dy) * sg, sisi = ax === 'x' ? Math.abs(dy) : Math.abs(dx);
    if (depan > 0 && depan < half + o.half + .5 && sisi < 1.05) return true;
  }
  return false;
}
// apakah kendaraan harus berhenti di garis stop lampu merah
function lalinTahan(cx, cy, ax, sg, half, t) {
  const kk = LALIN.kejadian;
  if (kk?.jenis === 'tabrakan' && ax === 'x' && sg === kk.arah && LALIN.unit.some(u => u.jenis === 'polisi' && u.fase === 'tugas')) {   // jalur ditutup polisi
    const kx = kk.x - kk.arah * 5, d = sg > 0 ? kx - (cx + half) : (cx - half) - kx; if (d >= -.05 && d < 2.4) return true;
  }
  if (typeof KRT !== 'undefined' && KRT.palang > .3 && ax === 'x' && cy > AVENUE.y0 - .5 && cy < AVENUE.y1 + .5) {   // palang kereta turun
    const d = sg > 0 ? (KRT.xBarat - .6) - (cx + half) : (cx - half) - (KRT.xTimur + .6); if (d >= -.05 && d < 2.4) return true;
  }
  const st = lampuKini(ax, t); if (st === 'hijau') return false;
  for (const j of LALIN.lampu) {
    let d;
    if (ax === 'x') { if (cy < AVENUE.y0 - .5 || cy > AVENUE.y1 + .5) continue; d = sg > 0 ? (j.c0 - .3) - (cx + half) : (cx - half) - (j.c1 + 1.3); }
    else { if (cx < j.c0 - .5 || cx > j.c1 + 1.5) continue; d = sg > 0 ? (AVENUE.y0 - .3) - (cy + half) : (cy - half) - (AVENUE.y1 + .3); }
    if (d >= -.05 && d < (st === 'kuning' ? 2.4 : 2.4) && !(st === 'kuning' && d < 1)) return true;
  }
  return false;
}
// true bila kendaraan harus menunggu (lampu merah atau ada kendaraan di depan). Macet lebih dari 6 detik: dipersilakan lewat pelan.
function lalinTunggu(ref, cx, cy, ax, sg, half, dt) {
  if (LALIN.uji) return false;   // dipakai tes agar waktu tidak menahan simulasi cepat
  const t = performance.now(); let s = LALIN.tunggu.get(ref); if (!s) LALIN.tunggu.set(ref, s = { bl: 0, lewat: 0 });
  if (lalinTahan(cx, cy, ax, sg, half, t)) return true;
  if (s.lewat > 0) { s.lewat -= dt; return false; }
  if (lalinHalang(ref, cx, cy, ax, sg, half)) { s.bl += dt; if (s.bl > 6000) { s.lewat = 2500; s.bl = 0; } return true; }
  s.bl = 0; return false;
}

// lajur mobil membelok mengelilingi pulau bundaran (searah jarum jam, jalan kiri)
function lalinYRaya(c) {
  const dasar = c.sg > 0 ? 31.52 : 33.52, dx = c.x + 1 - BUNDARAN.x, R = (BUNDARAN.pulau + BUNDARAN.luar) / 2;
  if (Math.abs(dx) >= R - .05) return dasar;
  const busur = c.sg > 0 ? BUNDARAN.y - Math.sqrt(R * R - dx * dx) : BUNDARAN.y + Math.sqrt(R * R - dx * dx), lc = dasar + .48;
  return (c.sg > 0 ? Math.min(busur, lc) : Math.max(busur, lc)) - .48;
}
// ---- pergerakan mobil jalan raya
function lalinMobilUpdate(dt, t) {
  for (const dir of [1, -1]) {
    const lajur = LALIN.mobil.filter(c => c.sg === dir).sort((a, b) => dir * (b.x - a.x));
    lajur.forEach((c, i) => {
      if (c.rusak) { c.v = 0; return; }
      let target = c.vmax * progFaktorLalin(); const depan = lajur[i - 1];
      if (depan) {
        const gap = dir > 0 ? depan.x - (c.x + 2) : c.x - (depan.x + 2);
        if (gap > -3 && gap < 1.4) target = 0; else if (gap > -3 && gap < 4.5) target = Math.min(target, Math.max(0, depan.v) + (gap - 1.4) * .0006);
      }
      if (lalinTahan(c.x + 1, c.y + .48, 'x', dir, 1, t)) target = 0;
      else if (lalinHalang(c, c.x + 1, c.y + .48, 'x', dir, 1)) target = 0;
      if (lalinPejalan(c.x + 1, c.y + .48, 'x', dir)) target = 0;
      const langkah = (target < c.v ? .00016 : .00004) * dt;
      c.v += Math.max(-langkah, Math.min(langkah, target - c.v));
      c.x += dir * c.v * dt; c.y = lalinYRaya(c);
      if (dir > 0 && c.x > W + 4) { if (!lajur.some(o => o !== c && o.x < 14)) c.x = -6; }
      if (dir < 0 && c.x < -6) { if (!lajur.some(o => o !== c && o.x > W - 14)) c.x = W + 4; }
    });
  }
}

// ---- unit darurat
function unitGerbang(u) { return jalanUmumTerdekat([Math.floor(u.rumah[0]), Math.floor(u.rumah[1])]); }   // sel jalan raya terdekat dari gedung unit
function unitBerangkat(u, sasaran, ke) {
  const d = unitGerbang(u), r = jalurUmum(d, ke).map(c => [c[0] + .5, c[1] + .5]);
  u.rute = [[u.x, u.y], [d[0] + .5, d[1] + .5], ...r]; u.fase = 'berangkat'; u.sasaran = ke; u.t = 0;
}
function unitPulang(u) {
  const d = unitGerbang(u), dari = jalanUmumTerdekat([Math.floor(u.x), Math.floor(u.y)]), r = jalurUmum(dari, d).map(c => [c[0] + .5, c[1] + .5]);
  u.rute = [...r, [d[0] + .5, d[1] + .5], [u.rumah[0], u.rumah[1]]]; u.fase = 'pulang';
}
function unitLangkah(u, dt) {
  const tj = u.rute[0]; if (!tj) return true;
  if (lalinTunggu(u, u.x, u.y, u.ax, u.sg, 1.5, dt)) return false;
  const dx = tj[0] - u.x, dy = tj[1] - u.y, d = Math.hypot(dx, dy), s = .0085 * dt;
  if (d <= s) { u.x = tj[0]; u.y = tj[1]; u.rute.shift(); return !u.rute.length; }
  u.x += dx / d * s; u.y += dy / d * s;
  if (Math.abs(dx) > Math.abs(dy) * 1.4) { u.ax = 'x'; u.sg = dx > 0 ? 1 : -1; } else if (Math.abs(dy) > Math.abs(dx) * 1.4) { u.ax = 'y'; u.sg = dy > 0 ? 1 : -1; }   // arah hanya berganti bila jelas, tidak goyang di tikungan
  return false;
}
function lalinKejadian(jenis) {
  if (LALIN.kejadian) return false;
  const t = performance.now();
  if (jenis === 'tabrakan') {
    const mulaiArah = Math.random() < .5 ? 1 : -1; let arah = mulaiArah, a, b;
    for (const ar of [mulaiArah, -mulaiArah]) {   // coba kedua arah sampai ada dua mobil berurutan
      const lajur = LALIN.mobil.filter(c => c.sg === ar && c.x > 14 && c.x < W - 14 && !c.rusak).sort((p, q) => p.x - q.x), kandidat = lajur[Math.floor(lajur.length / 2)] || lajur[0];
      if (!kandidat) continue;
      const depan = LALIN.mobil.filter(c => c.sg === ar && c !== kandidat && !c.rusak && (ar > 0 ? c.x > kandidat.x : c.x < kandidat.x)).sort((p, q) => ar * (p.x - q.x))[0];
      if (depan) { a = kandidat; b = depan; arah = ar; break; }
    }
    if (!a || !b) return false;
    b.x = a.x + arah * 2.1; a.v = b.v = 0; a.rusak = b.rusak = true;
    const cx = Math.round(a.x + 1), baris = arah > 0 ? 32 : 34;   // unit darurat berhenti di lajur kejadian, di belakang kerucut
    LALIN.kejadian = { jenis, arah, mobil: [a, b], x: a.x + 2, y: a.y + .48, mulai: t, fase: 'dipanggil', sasaran: { ambulans: [cx - arah * 3, baris], polisi: [cx - arah * 5, baris], damkar: [cx + arah * 5, baris] }, tangani: 0 };
    sapa('🚨 Kecelakaan di Jl. Raya! Ambulans, polisi, dan pemadam berangkat.');
    for (const w of warga.filter(w => !w.dalam && !w.mobil).sort((p, q) => Math.hypot(p.px - a.x, p.py - 33) - Math.hypot(q.px - a.x, q.py - 33)).slice(0, 2)) ucap.set(w, { teks: pilihAcak(['Ada kecelakaan! Panggil ambulans!', 'Astaga, mobilnya tabrakan!']), sampai: t + 6000 });
  } else {
    siapkanKontainer(); const k = KONT[Math.floor(Math.random() * KONT.length)]; if (!k) return false;
    k.api = true; LALIN.kejadian = { jenis: 'api', kont: k, x: k.x + .5, y: k.y + .5, mulai: t, fase: 'dipanggil', sasaran: { damkar: k.stop, ambulans: null, polisi: null }, tangani: 0 };
    const dekat = Object.values(GEDUNG).sort((p, q) => Math.hypot(p.x + p.w / 2 - k.x, p.y + p.h / 2 - k.y) - Math.hypot(q.x + q.w / 2 - k.x, q.y + q.h / 2 - k.y))[0];
    sapa('🔥 Kontainer sampah terbakar dekat ' + (dekat?.nama || 'kampus') + '! Pemadam berangkat.');
  }
  const kj = LALIN.kejadian; lalinPanik(kj);
  for (const u of LALIN.unit) { const ke = kj.sasaran[u.jenis]; if (ke && jalurUmum(unitGerbang(u), ke).length) unitBerangkat(u, kj, ke); }
  return true;
}
// warga di sekitar lokasi kejadian panik dan menjauh
function lalinPanik(kj) {
  if (kj.panik) return; kj.panik = true;
  const t = performance.now(), api = kj.jenis === 'api', orang = [...warga, ...mhs, ...NPC.filter(n => n.jenis === 'pelari' || n.jenis === 'anak')].filter(a => !a.dalam && !a.mobil && !a.kendali && a !== tamu && a !== tur?.ayu && Math.hypot(a.px - kj.x, a.py - kj.y) < (api ? 13 : 9));
  let bicara = 0;
  for (const a of orang) {
    const dx = a.px - kj.x, dy = a.py - kj.y, d = Math.hypot(dx, dy) || 1, ke = sekitar([Math.round(a.px + dx / d * (api ? 16 : 7)), Math.round(a.py + dy / d * (api ? 16 : 7))]);
    const r = jalur([Math.round(a.px), Math.round(a.py)], ke);
    if (r.length) { a.tuju = { cell: ke, masuk: null }; a.rute = r; a.diam = 0; a.duduk = null; }
    if (bicara < 6) { bicara++; ucap.set(a, { teks: api ? pilihAcak(['Kebakaran! Menjauh, menjauh!', 'Api! Cepat lari!', 'Panggil pemadam!']) : pilihAcak(['Astaga, tabrakan!', 'Semua minggir, kasih jalan ambulans!', 'Ada yang terluka?']), sampai: t + 6000 }); }
  }
}
function lalinDaruratUpdate(dt, t) {
  for (const u of LALIN.unit) {
    const bergerak = u.fase !== 'parkir', tx = bergerak && u.ax === 'y' ? (u.sg > 0 ? .55 : -.55) : 0, ty = bergerak && u.ax === 'x' ? (u.sg > 0 ? -.55 : .55) : 0;   // jalan di lajur kiri
    u.ox = (u.ox || 0) + (tx - (u.ox || 0)) * Math.min(1, dt * .006); u.oy = (u.oy || 0) + (ty - (u.oy || 0)) * Math.min(1, dt * .006);
    if (u.fase === 'berangkat' || u.fase === 'pulang') {
      if (unitLangkah(u, dt)) { if (u.fase === 'berangkat') { u.fase = 'tugas'; u.t = 0; } else { u.fase = 'parkir'; u.ax = 'y'; u.sg = -1; } }
    } else if (u.fase === 'tugas') u.t += dt;
  }
  const kj = LALIN.kejadian;
  if (!kj) { if (t > LALIN.berikut) { const uji = QS.get('darurat'); lalinKejadian(uji === 'api' ? 'api' : uji === 'tabrakan' ? 'tabrakan' : Math.random() < .6 ? 'tabrakan' : 'api'); LALIN.berikut = t + 180000 + Math.random() * 180000; } return; }
  const aktif = LALIN.unit.filter(u => kj.sasaran[u.jenis]);
  if (kj.fase === 'dipanggil') {
    if (aktif.every(u => u.fase === 'tugas') || t - kj.mulai > 90000) { kj.fase = 'tangani'; kj.tangani = t; }
  } else if (kj.fase === 'tangani') {
    if (t - kj.tangani > 22000) {
      kj.fase = 'pulang';
      if (kj.jenis === 'tabrakan') for (const c of kj.mobil) { c.rusak = false; c.x = c.sg > 0 ? -6 - Math.random() * 20 : W + 6 + Math.random() * 20; }
      else kj.kont.api = false, kj.kont.isi = 0;
      for (const u of aktif) { if (u.fase === 'tugas') unitPulang(u); else if (u.fase !== 'parkir') unitPulang(u); }
    }
  } else if (kj.fase === 'pulang') {
    if (aktif.every(u => u.fase === 'parkir') || t - kj.mulai > 200000) {
      for (const u of aktif) if (u.fase !== 'parkir') { u.fase = 'parkir'; u.x = u.rumah[0]; u.y = u.rumah[1]; u.ax = 'y'; u.sg = -1; u.rute = []; }
      LALIN.kejadian = null;
    }
  }
}
function lalinUpdate(dt, t) {
  lalinSiap(); lalinMobilUpdate(dt, t); lalinDaruratUpdate(dt, t);
  if (SM.valet) valetLangkah(dt);
}

// ---- parkir otomatis (valet) mobil pengunjung ke tempat parkir resmi
function stallTerdekat(x, y) {
  return STALL_T.filter(s => !s.ada && !s.terisi).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
}
function valetMulai(dari, v) {
  const s = stallTerdekat(dari[0], dari[1]); if (!s) return false;
  s.terisi = true; parkir.stall = s;
  const r = jalurMobil(dari, s.jalan).map(c => [c[0] + .5, c[1] + .5]);
  const cx = s.x + .65, jy = s.jalan[1] + .5;
  SM.valet = { x: v.x, y: v.y, ax: v.ax, sg: v.sg, rute: [...r, [cx, jy], [cx, s.y + 1]], model: v.model, warna: v.warna, stall: s };
  return true;
}
function valetLangkah(dt) {
  const v = SM.valet, tj = v.rute[0];
  if (!tj) { parkir.naik = false; parkir.arah = false; parkir.x = v.stall.x; parkir.y = v.stall.y; parkir.fase = 'selesai'; SM.valet = null; return; }
  if (lalinTunggu(v, v.x, v.y, v.ax, v.sg, 1, dt)) return;
  const dx = tj[0] - v.x, dy = tj[1] - v.y, d = Math.hypot(dx, dy), s = .0045 * dt;
  if (d <= s) { v.x = tj[0]; v.y = tj[1]; v.rute.shift(); return; }
  v.x += dx / d * s; v.y += dy / d * s;
  if (Math.abs(dx) > Math.abs(dy)) { v.ax = 'x'; v.sg = dx > 0 ? 1 : -1; } else { v.ax = 'y'; v.sg = dy > 0 ? 1 : -1; }
}

// ---- gambar
function kendGbr(x, y, ax, sg, L, warna, atap, lampuAktif, t, jenis) {
  const Wd = .98, x0 = ax === 'x' ? x - L / 2 : x - Wd / 2, y0 = ax === 'x' ? y - Wd / 2 : y - L / 2, w = ax === 'x' ? L : Wd, h = ax === 'x' ? Wd : L;
  lantai(x0 + .12, y0 + .12, w, h, '#0004', 0);
  const cab = 1.0, c0 = sg > 0 ? (ax === 'x' ? x0 + L - cab : y0 + L - cab) : (ax === 'x' ? x0 : y0);
  balok(x0, y0, w, h, 4, 14, warna);
  if (ax === 'x') { balok(c0, y0, cab, h, 4, 17, atap); balok(c0 + (sg > 0 ? cab - .25 : 0), y0 + .1, .25, h - .2, 10, 16, '#9fd8f0'); }
  else { balok(x0, c0, w, cab, 4, 17, atap); balok(x0 + .1, c0 + (sg > 0 ? cab - .25 : 0), w - .2, .25, 10, 16, '#9fd8f0'); }
  if (jenis === 'ambulans') { if (ax === 'x') balok(x0 + .3, y0 - .01, L - cab - .5, h + .02, 8, 10, '#e63946'); else balok(x0 - .01, y0 + (sg > 0 ? .3 : cab + .2), w + .02, L - cab - .5, 8, 10, '#e63946'); }
  if (jenis === 'damkar') { if (ax === 'x') balok(x0 + .3, y + .35 - .35, L - cab - .6, .15, 14, 17, '#cbd5e1'); else balok(x + .0, y0 + (sg > 0 ? .3 : cab + .3), .15, L - cab - .6, 14, 17, '#cbd5e1'); }
  const ph = Math.floor(t / 160) % 2; if (lampuAktif) { const [a, b] = P(ax === 'x' ? c0 + cab / 2 : x, ax === 'x' ? y : c0 + cab / 2, 20); g.fillStyle = ph ? '#ff2e2e' : '#2e6bff'; g.beginPath(); g.arc(a - 2, b, 2.2, 0, 7); g.fill(); g.fillStyle = ph ? '#2e6bff' : '#ff2e2e'; g.beginPath(); g.arc(a + 2, b, 2.2, 0, 7); g.fill(); g.fillStyle = ph ? '#ff2e2e33' : '#2e6bff33'; g.beginPath(); g.arc(a, b, 11, 0, 7); g.fill(); }
  const roda = ax === 'x' ? [[x0 + .4, y0 + h], [x0 + L - .4, y0 + h]] : [[x0 + w, y0 + .4], [x0 + w, y0 + L - .4]];
  for (const [a, b] of roda) { const [p, q] = P(a, b, 3); g.fillStyle = '#1b1b2f'; g.beginPath(); g.arc(p, q, 2.4, 0, 7); g.fill(); }
}
function lampuGbr(x, y, ax, t) {
  const st = lampuKini(ax, t); balok(x, y, .14, .14, 0, 26, '#374151'); balok(x - .1, y - .1, .34, .34, 26, 38, '#1f2937');
  const [a, b] = P(x + .07, y + .07, 33); for (const [i, c, on] of [[-3.2, '#ef4444', st === 'merah'], [0, '#facc15', st === 'kuning'], [3.2, '#22c55e', st === 'hijau']]) { g.fillStyle = on ? c : '#3b3f47'; g.beginPath(); g.arc(a, b + i, 1.4, 0, 7); g.fill(); }
}
function rambuGbr(x, y, teks, warna, bg) {
  balok(x, y, .1, .1, 0, 22, '#9ca3af'); const [a, b] = P(x + .05, y + .05, 26); g.fillStyle = bg || '#fff'; g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); g.strokeStyle = warna; g.lineWidth = 1.4; g.stroke(); g.fillStyle = warna; g.font = 'bold 5px sans-serif'; g.textAlign = 'center'; g.fillText(teks, a, b + 1.8); g.textAlign = 'left';
}
const RAMBU = [[100, 30.6, '20', '#dc2626'], [30, 30.6, '20', '#dc2626'], [64, 30.6, '30', '#dc2626'], [124, 30.6, 'P', '#1d4ed8'], [118, 76.6, 'P', '#1d4ed8'], [118, 66.2, 'P', '#1d4ed8'], [108.6, 102.6, 'STOP', '#fff', '#dc2626'], [66, 36.8, '30', '#dc2626'], [94.6, 36.8, 'STOP', '#fff', '#dc2626']];
function lalinGambar(T, t, malam) {
  lalinSiap();
  for (const j of LALIN.lampu) {
    for (const [x, y, ax] of [[j.c0 - .9, 30.7, 'x'], [j.c1 + 2, 34.4, 'x'], [j.c1 + 2, 30.7, 'y'], [j.c0 - .9, 34.4, 'y']]) T(x, y, .4, .4, () => lampuGbr(x, y, ax, t));
  }
  bundaranGambar(T, t);
  for (const [x, y, teks, w, bg] of RAMBU) T(x, y, .3, .3, () => rambuGbr(x, y, teks, w, bg));
  for (const c of LALIN.mobil) T(c.x, c.y, 2, 1.3, () => { mobil(c.x, c.y, c.warna, true, c.model, .96); if (c.rusak) { asap(c.x + 1, c.y + .48, 14, t, malam); const ph = Math.floor(t / 400) % 2, [a, b] = P(c.x + 1, c.y + .48, 24); g.fillStyle = ph ? '#fbbf24' : '#7c4a00'; g.fillRect(a - 2, b - 2, 4, 3); } });
  const kj = LALIN.kejadian;
  for (const u of LALIN.unit) {
    const L = u.jenis === 'damkar' ? 3.4 : 2.7, warna = u.jenis === 'damkar' ? '#d62828' : u.jenis === 'ambulans' ? '#f8f9fa' : '#2563eb', atap = u.jenis === 'damkar' ? '#e63946' : u.jenis === 'ambulans' ? '#ffffff' : '#f8f9fa';
    const gx = u.x + (u.ox || 0), gy = u.y + (u.oy || 0);
    T(gx - 1.8, gy - 1.8, 3.6, 3.6, () => kendGbr(gx, gy, u.ax, u.sg, L, warna, atap, u.fase !== 'parkir', t, u.jenis));
  }
  if (kj?.jenis === 'api' && kj.kont.api) {
    const k = kj.kont;
    T(k.x - .5, k.y - .5, 2, 2, () => {
      const [ga, gb] = P(k.x + .5, k.y + .5, 8); const gl = g.createRadialGradient(ga, gb, 2, ga, gb, 42); gl.addColorStop(0, 'rgba(255,140,30,.55)'); gl.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(ga, gb, 42, 0, 7); g.fill();
      for (let i = 0; i < 9; i++) { const f = Math.abs(Math.sin(t / 95 + i * 1.9)), [a, b] = P(k.x + .1 + (i % 3) * .35, k.y + .15 + Math.floor(i / 3) * .35, 10 + f * 6); g.fillStyle = i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#fb923c' : '#facc15'; g.beginPath(); g.ellipse(a, b - 6 - f * 6, 3.4 - f * .6, 8 + f * 8, 0, 0, 7); g.fill(); }
      for (let i = 0; i < 5; i++) { const f = ((t / 600) + i / 5) % 1, [a, b] = P(k.x + .5 + Math.sin(i * 2.3 + t / 400) * .5, k.y + .5, 24 + f * 30); g.fillStyle = `rgba(255,${180 - f * 80},40,${1 - f})`; g.fillRect(a, b, 2, 2); }
      asap(k.x + .5, k.y + .5, 26, t, malam);
    });
  }
}

function bundaranGambar(T, t) {
  const { x: cx, y: cy, pulau } = BUNDARAN, cincin = (r, z) => { g.beginPath(); for (let a = 0; a < 24; a++) { const [p, q] = P(cx + Math.cos(a / 24 * 6.2832) * r, cy + Math.sin(a / 24 * 6.2832) * r, z); a ? g.lineTo(p, q) : g.moveTo(p, q); } g.closePath(); };
  T(cx - .02, cy - .02, .04, .04, () => {   // lantai pulau
    cincin(pulau + .15, 0); g.fillStyle = '#d6d0c0'; g.fill();
    cincin(pulau - .1, 1); g.fillStyle = '#5fa044'; g.fill();
    cincin(1.5, 3); g.fillStyle = '#b9b3a3'; g.fill(); cincin(1.3, 3); g.fillStyle = '#4aa3d8'; g.fill();
  });
  T(cx - .7, cy - .7, 1.4, 1.4, () => {
    balok(cx - .5, cy - .5, 1, 1, 3, 10, '#c9c2b0'); balok(cx - .22, cy - .22, .44, .44, 10, 42, '#e8e2d0'); balok(cx - .3, cy - .3, .6, .6, 42, 46, '#f1c453');
    const [a, b] = P(cx, cy, 52); g.fillStyle = '#ffb703'; g.beginPath(); g.ellipse(a, b, 3, 5 + Math.sin(t / 150), 0, 0, 7); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.ellipse(a, b + 1, 1.5, 3, 0, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { const ang = i / 12 * 6.2832, f = ((t / 700) + i / 12) % 1, r = .4 + f * 1.0, [p, q] = P(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 5 + Math.sin(f * 3.14) * 14); g.fillStyle = `rgba(190,230,255,${.9 - f * .6})`; g.beginPath(); g.arc(p, q, 1.3, 0, 7); g.fill(); }
  });
  for (const [dx, dy, c] of [[1.9, 0, '#2f8f3a'], [-1.9, 0, '#e76f51'], [0, 1.9, '#e9c46a'], [0, -1.9, '#2f8f3a'], [1.35, 1.35, '#f4a261'], [-1.35, -1.35, '#e76f51'], [1.35, -1.35, '#e9c46a'], [-1.35, 1.35, '#2f8f3a']]) T(cx + dx - .25, cy + dy - .25, .5, .5, () => { const [p, q] = P(cx + dx, cy + dy, 2); lonjong(p, q + 2, 7, 3, '#0003'); g.fillStyle = c; g.beginPath(); g.arc(p, q - 2, 3.4, 0, 7); g.fill(); });
}
