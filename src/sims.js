// Fitur ala Sims: jaringan halte dan bus, mobil pilihan pengunjung, kasih makan ikan dan burung, duduk di bangku,
// serta HP untuk menelepon atau WA warga kampus dan mengundang mereka datang.
const SM = { halte: [], naik: null, pIkan: 0, pBurung: 0, pel: 0, sig: '', cek: 0, siap: false };
const MODEL_LABEL = { city: 'City car', suv: 'SUV', sport: 'Mobil sport', matic: 'Mobil matic (MPV)', pickup: 'Pickup' };
const HALTE_ANCHOR = [['Depan Kampus', 32, 29], ['Belakang Kampus', 41, 9], ['Taman Kota', 30, 94], ['Kafe Taman', 71, 102], ['Gedung Rapat Utama', 34, 80], ['Kawasan Industri Barat', 14, 63], ['Kawasan Industri Tengah', 48, 63], ['Kawasan Industri Timur', 82, 63], ['Kawasan PT', 60, 16], ['Perumahan', 10, 41], ['GOR', 107, 77], ['Auditorium', 107, 15], ['Parkir Timur 1', 137, 31], ['Taman Timur', 128, 49], ['Parkir Timur 2', 128, 78], ['Hutan Kota', 128, 99], ['Plaza Tenggara', 128, 103], ['Sentra Ibadah Barat', 156, 29], ['Sentra Ibadah Timur', 182, 37], ['Stasiun Kota', 198, 70], ['Kantor Polisi dan Lapas', 83, 146], ['Rumah Sakit', 138, 134], ['Pos Damkar', 143, 133]];
const smPusat = c => [c[0] + .5, c[1] + .5];
const smJarakRect = (px, py, r) => Math.hypot(Math.max(r.x - px, 0, px - (r.x + r.w)), Math.max(r.y - py, 0, py - (r.y + r.h)));

// ---- pilihan mobil (disimpan di peramban)
function smMobilSimpan() { try { return JSON.parse(localStorage.getItem('kampus.mobil')) || {}; } catch { return {}; } }
(function () {
  const m = smMobilSimpan(), a = document.getElementById('modelMobil'), b = document.getElementById('warnaMobil');
  if (a && MODEL_LABEL[m.model]) a.value = m.model; if (b && /^#[0-9a-f]{6}$/i.test(m.warna || '')) b.value = m.warna;
})();
function smSimpanMobil(model, warna) { try { localStorage.setItem('kampus.mobil', JSON.stringify({ model, warna })); } catch {} }

// ---- halte: dipasang sekali, menempel ke jalan raya terdekat dari titik yang dituju
let smUtama = null;   // jalan raya utama (petak aspal yang saling tersambung dengan jalan depan gerbang TPS)
function smHitungUtama() {
  smUtama = new Set(['108,101']); const antre = [[108, 101]];
  for (let n = 0; n < antre.length; n++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [antre[n][0] + dx, antre[n][1] + dy], k = q.join(','); if (ASPAL_CELL.has(k) && !smUtama.has(k)) { smUtama.add(k); antre.push(q); } }
}
function smAspalDekat(x, y) {
  if (!smUtama) smHitungUtama();
  let best = null, d = 1e9;
  for (const k of smUtama) { const [cx, cy] = k.split(',').map(Number), q = Math.hypot(cx - x, cy - y); if (q < d) { d = q; best = [cx, cy]; } }
  return best;
}
function simsSiapkan() {
  if (SM.siap) return; SM.siap = true;
  const daftar = HALTE_ANCHOR.map(([nama, x, y]) => ({ nama, x, y }));
  const ada = typeof HALTE !== 'undefined' ? { nama: 'Halte Timur', x: Math.round(HALTE[0]), y: Math.round(HALTE[1]), lama: true } : null;
  if (ada) daftar.push(ada);
  for (const h of daftar) {
    const stop = smAspalDekat(h.x, h.y); if (!stop) continue;
    h.stop = stop;
    if (h.lama) { h.sel = [Math.round(HALTE[0]), Math.round(HALTE[1])]; h.id = SM.halte.length; SM.halte.push(h); continue; }
    let sel = null, dm = 1e9;
    for (const longgar of [false, true]) {
      for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) {
        const cx = stop[0] + dx, cy = stop[1] + dy, k = cx + ',' + cy;
        if (ASPAL_CELL.has(k) || padat.has(k) || (!longgar && dalamJalan(cx, cy)) || cx < 1 || cy < 1 || cx > W - 2 || cy > H - 2) continue;
        const q = Math.hypot(dx, dy) + Math.hypot(cx - h.x, cy - h.y) * .15 + (Math.max(Math.abs(dx), Math.abs(dy)) < 1 ? 5 : 0);
        if (q < dm && Math.abs(dx) + Math.abs(dy) >= 1) { dm = q; sel = [cx, cy]; }
      }
      if (sel) break;
    }
    if (!sel) continue;
    h.sel = sel; padat.add(sel[0] + ',' + sel[1]); h.id = SM.halte.length; SM.halte.push(h);
  }
  // hanya halte yang tersambung jalan raya ke halte pertama
  const dari = SM.halte[0]?.stop; if (!dari) return;
  const ok = new Set([dari.join(',')]), antre = [dari];
  for (let n = 0; n < antre.length; n++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [antre[n][0] + dx, antre[n][1] + dy], kk = q.join(','); if (ASPAL_CELL.has(kk) && !ok.has(kk)) { ok.add(kk); antre.push(q); } }
  SM.halte = SM.halte.filter(h => ok.has(h.stop.join(','))); SM.halte.forEach((h, i) => h.id = i);
}

// ---- perjalanan (bus atau mobil sendiri)
function smBus(x, y, ax, sg) {
  const L = 3.4, Wd = 1.3, x0 = ax === 'x' ? x - L / 2 : x - Wd / 2, y0 = ax === 'x' ? y - Wd / 2 : y - L / 2, w = ax === 'x' ? L : Wd, h = ax === 'x' ? Wd : L;
  lantai(x0 + .12, y0 + .12, w, h, '#0004', 0);
  balok(x0, y0, w, h, 3, 12, '#f4b400'); balok(x0 - .01, y0 - .01, w + .02, h + .02, 12, 16, '#9fd8f0'); balok(x0, y0, w, h, 16, 19, '#f4b400');
  const roda = ax === 'x' ? [[x0 + .6, y0 + h], [x0 + L - .6, y0 + h]] : [[x0 + w, y0 + .6], [x0 + w, y0 + L - .6]];
  for (const [a, b] of roda) { const [p, q] = P(a, b, 3); g.fillStyle = '#1b1b2f'; g.beginPath(); g.arc(p, q, 2.6, 0, 7); g.fill(); }
}
function smBukaTujuan(mode, dari) {
  if (!tamu || tamu.dalam) return;
  if (SM.naik) return;
  const ini = dari.stop, daftar = SM.halte.filter(h => h !== dari && (mode === 'bus' || jalurMobil(ini, h.stop).length));
  $('#judulJalan').textContent = (mode === 'bus' ? '🚌 Naik bus dari ' + dari.nama : '🚗 Naik ' + (MODEL_LABEL[parkir?.model] || 'mobil') + ' mu') + ' — mau ke mana?';
  const box = $('#tujuanJalan'); box.textContent = '';
  for (const h of daftar) { const b = document.createElement('button'); b.textContent = h.nama; b.onclick = () => { tutupPanel('jalan'); if (mode === 'bus') smTungguBus(dari, h); else smBerangkat(mode, ini, h); }; box.append(b); }
  if (!daftar.length) box.textContent = 'Belum ada tujuan yang terhubung.';
  $('#jalan').hidden = false;
}

// ---- bus kampus: dua bus berkeliling semua halte, berhenti sebentar di tiap halte, patuh lampu dan menjaga jarak. Penumpang harus menunggu di halte.
const BUS_LAJU = .0040, BUS_HENTI = 7000;
function smRuteBus() {
  if (SM.ruteBus) return SM.ruteBus;
  const sisa = SM.halte.slice(), urut = [sisa.shift()];
  while (sisa.length) { const l = urut[urut.length - 1]; sisa.sort((p, q) => Math.hypot(p.stop[0] - l.stop[0], p.stop[1] - l.stop[1]) - Math.hypot(q.stop[0] - l.stop[0], q.stop[1] - l.stop[1])); urut.push(sisa.shift()); }
  const w = [];
  urut.forEach((h, i) => {
    w.push({ c: smPusat(jalanUmumTerdekat(h.stop)), h: h.id });
    const n = urut[(i + 1) % urut.length], r = jalurUmum(h.stop, n.stop).map(smPusat);
    r.slice(0, -1).forEach(c => w.push({ c }));
  });
  SM.ruteBus = w;
  BUSES.forEach((b, i) => { const k = Math.floor(w.length * i / BUSES.length); b.k = (k + 1) % w.length; b.x = w[k].c[0]; b.y = w[k].c[1]; b.ok = true; b.henti = 2500; b.diHalte = w[k].h ?? null; });
  return w;
}
function smJalanRect(x, y, ax) {   // petak jalan raya yang sedang dilalui bis, untuk menentukan lajur dan tepi jalan
  const cx = Math.floor(x), cy = Math.floor(y); let cad = null;
  for (const r of [...ASPAL, ...ASPAL_ATAS]) if (cx >= r[0] && cx < r[0] + r[2] && cy >= r[1] && cy < r[1] + r[3]) { if ((ax === 'x') === (r[2] > r[3])) return r; cad = cad || r; }
  return cad;
}
function smBusUpdate(dt) {
  if (!SM.halte.length) return;
  const w = smRuteBus(); if (!w.length) return;
  for (const b of BUSES) {
    b.a = Math.min(1, (b.a ?? 0) + dt / 2500);
    if (b.henti > 0) { b.henti -= dt; if (b.henti <= 0) b.diHalte = null; continue; }
    if (lalinTunggu(b, b.x + (b.ox || 0), b.y + (b.oy || 0), b.ax, b.sg, 1.7, dt)) continue;
    const tj = w[b.k].c, dx = tj[0] - b.x, dy = tj[1] - b.y, d = Math.hypot(dx, dy), s = BUS_LAJU * dt;
    if (d > .01) { if (Math.abs(dx) > Math.abs(dy) * 1.4) { b.ax = 'x'; b.sg = dx > 0 ? 1 : -1; } else if (Math.abs(dy) > Math.abs(dx) * 1.4) { b.ax = 'y'; b.sg = dy > 0 ? 1 : -1; } b.arah = b.sg; }
    const r = smJalanRect(b.x, b.y, b.ax), pinggir = b.diHalte != null && b.henti > 0, hl = pinggir ? SM.halte[b.diHalte] : null;
    let tx = 0, ty = 0; const aj = r ? (r[2] > r[3] ? 'x' : 'y') : b.ax;   // lajur mengikuti arah jalan yang diinjak, bukan arah gerak sesaat (di tikungan halte arah gerak bisa miring)
    if (r && aj === 'y') { const kanan = pinggir && hl && hl.sel ? hl.sel[0] + .5 > r.x + r[2] / 2 : b.sg > 0; tx = (kanan ? r[0] + r[2] - .6 : r[0] + .6) - b.x; if (!pinggir) tx = (b.sg > 0 ? r[0] + r[2] * .75 : r[0] + r[2] * .25) - b.x; }
    else if (r && aj === 'x') { if (b.y >= 32 && b.y < 34) ty = (b.sg > 0 ? 32.5 : 33.5) - b.y; else { const bawah = pinggir && hl && hl.sel ? hl.sel[1] + .5 > r[1] + r[3] / 2 : b.sg < 0; ty = (pinggir ? (bawah ? r[1] + r[3] - .6 : r[1] + .6) : (b.sg > 0 ? r[1] + r[3] * .25 : r[1] + r[3] * .75)) - b.y; } }
    tx = Math.max(-2.5, Math.min(2.5, tx)); ty = Math.max(-2.5, Math.min(2.5, ty));   // pergeseran ke tepi jalan tidak pernah lebih dari lebar jalan
    b.ox = (b.ox || 0) + (tx - (b.ox || 0)) * Math.min(1, dt * .004); b.oy = (b.oy || 0) + (ty - (b.oy || 0)) * Math.min(1, dt * .004);
    if (d <= s) { b.x = tj[0]; b.y = tj[1]; if (w[b.k].h !== undefined) { b.henti = BUS_HENTI; b.diHalte = w[b.k].h; } b.k = (b.k + 1) % w.length; }
    else { b.x += dx / d * s; b.y += dy / d * s; }
  }
  // penumpang yang menunggu naik begitu bus berhenti di halte mereka
  const tg = SM.tunggu;
  if (tg && !SM.naik && tamu) {
    if (Math.hypot(tamu.px - tg.dari.sel[0], tamu.py - tg.dari.sel[1]) > 6 || tamu.dalam) { SM.tunggu = null; sapa('Batal naik bus karena kamu menjauh dari halte.'); return; }
    const b = BUSES.find(q => q.ok && q.henti > 800 && q.diHalte === tg.dari.id);
    if (b) {
      SM.tunggu = null; tamu.naik = true; tamu.rute = []; if (tur) akhiriTur();
      SM.naik = { mode: 'bus', bus: b, x: b.x, y: b.y, ax: b.ax, sg: b.sg, ke: tg.ke };
      b.henti = Math.max(b.henti, 2500); Suara.pintu && Suara.pintu(); sapa('Naik bus menuju ' + tg.ke.nama + '. Duduk manis ya.');
    }
  }
}
function smEtaBus(h) {
  const w = SM.ruteBus; if (!w) return null; let best = null;
  for (const b of BUSES) {
    if (!b.ok) continue;
    if (b.diHalte === h.id && b.henti > 0) return 0;
    let x = b.x, y = b.y, k = b.k, dt = Math.max(0, b.henti) / 1000;
    for (let i = 0; i < w.length + 2; i++) {
      const q = w[k % w.length]; dt += Math.hypot(q.c[0] - x, q.c[1] - y) / (BUS_LAJU * 1000); x = q.c[0]; y = q.c[1];
      if (q.h === h.id) { best = best === null ? dt : Math.min(best, dt); break; }
      if (q.h !== undefined) dt += BUS_HENTI / 1000;
      k++;
    }
  }
  return best;
}
function smTungguBus(dari, ke) {
  smRuteBus(); SM.tunggu = { dari, ke };
  const e = smEtaBus(dari); sapa(`Menunggu bus ke ${ke.nama}${e ? ` (sekitar ${Math.round(e)} detik)` : ''}. Tetap di dekat halte.`);
}
function smBerangkat(mode, ini, ke) {
  const r = jalurMobil(ini, ke.stop).map(smPusat); if (!r.length) { sapa('Jalannya tidak tersambung.'); return; }
  let mulai = smPusat(ini), model = 'bus', warna = '#f4b400';
  if (mode === 'mobil') { mulai = [parkir.x + (parkir.arah ? 1 : .65), parkir.y + (parkir.arah ? .65 : 1)]; model = parkir.model || 'city'; warna = parkir.warnaMobil || '#e11d48'; parkir.naik = true; parkir.stall0 = parkir.stall; if (parkir.stall) { parkir.stall.terisi = false; parkir.stall = null; } }
  tamu.naik = true; tamu.rute = []; if (tur) akhiriTur();
  SM.naik = { mode, x: mulai[0], y: mulai[1], ax: 'y', sg: 1, stop: ke.stop, rute: [...(mode === 'mobil' && parkir.stall0 ? [[parkir.stall0.x + .65, parkir.stall0.jalan[1] + .5]] : []), smPusat(ini), ...r], ke, tunggu: mode === 'bus' ? 1500 : 500, model, warna };
  Suara.pintu && Suara.pintu(); sapa((mode === 'bus' ? 'Bus berangkat ke ' : 'Meluncur ke ') + ke.nama + '.');
}
function smTiba() {
  const v = SM.naik, ke = v.ke, c = sekitar(ke.sel);
  tamu.px = c[0]; tamu.py = c[1]; tamu.naik = false; tamu.rute = []; cam.tx = tamu.px; cam.ty = tamu.py;
  if (v.mode === 'mobil') {   // mobil diparkir otomatis di tempat parkir resmi terdekat
    if (!valetMulai(ke.stop, v)) { parkir.naik = false; parkir.arah = v.ax === 'x'; parkir.x = v.x - (parkir.arah ? 1 : .65); parkir.y = v.y - (parkir.arah ? .65 : 1); parkir.fase = 'selesai'; }
  }
  SM.naik = null; sapa('Tiba di ' + ke.nama + '.');
}
function smLangkah(dt) {
  const v = SM.naik;
  if (v.mode === 'bus') {   // penumpang ikut bus sampai halte tujuan
    const b = v.bus; v.x = b.x; v.y = b.y; v.ax = b.ax; v.sg = b.sg;
    if (b.henti > 300 && b.diHalte === v.ke.id) { b.henti = Math.max(b.henti, 1500); smTiba(); }
    return;
  }
  if (v.tunggu > 0) { v.tunggu -= dt; return; }
  if (lalinTunggu(v, v.x, v.y, v.ax, v.sg, v.mode === 'bus' ? 1.7 : 1, dt)) return;
  const tj = v.rute[0]; if (!tj) { smTiba(); return; }
  const dx = tj[0] - v.x, dy = tj[1] - v.y, d = Math.hypot(dx, dy), s = (v.mode === 'bus' ? .0062 : .0075) * dt;
  if (d <= s) { v.x = tj[0]; v.y = tj[1]; v.rute.shift(); return; }
  v.x += dx / d * s; v.y += dy / d * s;
  if (Math.abs(dx) > Math.abs(dy)) { v.ax = 'x'; v.sg = dx > 0 ? 1 : -1; } else { v.ax = 'y'; v.sg = dy > 0 ? 1 : -1; }
}

// ---- duduk
function smDuduk(b) { tamu.duduk = { x: b[0], y: b[1], bangku: b }; tamu.rute = []; tamu.px = b[0]; tamu.py = b[1]; tamu.belakang = false; tamu.ngobrol = null; sapa('Duduk santai. Gerak lagi untuk berdiri.'); }
function smBerdiri() { const b = tamu.duduk?.bangku; tamu.duduk = null; if (b) { const c = sekitar(b); tamu.px = c[0]; tamu.py = c[1]; } }
function simsHalang() {   // dipanggil kendaliTamu: true = pengunjung sedang naik kendaraan atau duduk
  if (!tamu) return false;
  if (SM.naik) { $('#aksi').hidden = true; pintuDekat = null; return true; }
  if (tamu.duduk) {
    if (tombol.u || tombol.d || tombol.l || tombol.r || Math.hypot(stik.x, stik.y) > .3) { smBerdiri(); return false; }
    $('#aksi').hidden = true; pintuDekat = null; return true;
  }
  return false;
}

// ---- kasih makan
function smKasih(jenis, t) {
  if (jenis === 'ikan') SM.pIkan = t + 14000; else SM.pBurung = t + 16000;
  SM.sampai = t + 3000; SM.jenis = jenis; sapa(jenis === 'ikan' ? 'Ikan koi berkumpul, lahap sekali!' : 'Burungnya berdatangan.');
}

// ---- aksi konteks
function smAksi(t) {
  const a = [];
  if (!tamu || tamu.dalam || SM.naik) return a;
  const px = tamu.px, py = tamu.py;
  if (tamu.duduk) return [{ id: 'berdiri', teks: '🧍 Berdiri', fn: smBerdiri }];
  if (smJarakRect(px, py, KOLAM) < 3.5) a.push({ id: 'ikan', teks: '🐟 Kasih makan ikan', fn: () => smKasih('ikan', performance.now()) });
  if (smJarakRect(px, py, BURUNG) < 3.5) a.push({ id: 'burung', teks: '🐦 Kasih makan burung', fn: () => smKasih('burung', performance.now()) });
  const bk = BANGKU.map(b => [b, Math.hypot(b[0] - px, b[1] - py)]).sort((p, q) => p[1] - q[1])[0];
  if (bk && bk[1] < 2) a.push({ id: 'duduk', teks: '🪑 Duduk', fn: () => smDuduk(bk[0]) });
  if (SM.tunggu) { const e = smEtaBus(SM.tunggu.dari); return [{ id: 'batalBus', teks: `⏳ Menunggu bus ke ${SM.tunggu.ke.nama}${e ? ' (±' + Math.round(e) + ' dtk)' : ''} · Batal`, fn: () => { SM.tunggu = null; } }]; }
  const h = SM.halte.map(h => [h, Math.hypot(h.sel[0] - px, h.sel[1] - py)]).sort((p, q) => p[1] - q[1])[0];
  if (h && h[1] < 3) a.push({ id: 'bus', teks: '🚌 Naik bus (' + h[0].nama + ')', fn: () => smBukaTujuan('bus', h[0]) });
  if (parkir && parkir.fase === 'selesai' && !parkir.naik && Math.hypot(parkir.x + 1 - px, parkir.y + 1 - py) < 3.6) {
    const s = parkir.stall ? parkir.stall.jalan : smAspalDekat(Math.round(parkir.x + 1), Math.round(parkir.y + 1));
    if (s) a.push({ id: 'mobil', teks: '🚗 Naik mobilku', fn: () => smBukaTujuan('mobil', { nama: 'mobilmu', stop: s }) });
  }
  return a;
}
function smTombol(t) {
  const daftar = smAksi(t), sig = daftar.map(x => x.id).join('|'), box = $('#aksiSims');
  if (sig === SM.sig) return; SM.sig = sig; box.textContent = '';
  for (const x of daftar) { const b = document.createElement('button'); b.textContent = x.teks; b.onclick = () => { x.fn(); SM.sig = ''; }; box.append(b); }
  box.hidden = !daftar.length;
}

// ---- HP: telepon dan WA
// kenalan: warga yang pernah dibuka profil atau chatnya. Hanya mereka yang bisa dihubungi langsung.
SM.kenal = new Set(); try { for (const id of JSON.parse(localStorage.getItem('kampus.kenal') || '[]')) SM.kenal.add(id); } catch {}
function simsKenal(a) { if (!a || a.tipe === 'tamu' || a.tipe === 'mhs' || SM.kenal.has(a.id)) return; SM.kenal.add(a.id); try { localStorage.setItem('kampus.kenal', JSON.stringify([...SM.kenal])); } catch {} sapa('Kamu kenalan dengan ' + a.nama + '. Sekarang bisa dihubungi lewat daftar penduduk.'); }
const SM_JABATAN_NPC = { ronda: 'Satpam', penjaga: 'Petugas taman', obtps: 'Petugas pemilah sampah', obbakar: 'Petugas pembakaran sampah', satpampagi: 'Satpam siang' };
function smJabatan(a) { return a.jabatan || SM_JABATAN_NPC[a.id] || (a.jenis === 'ob' ? 'Office boy outsourcing' : a.jenis === 'petugas' ? 'Petugas kampus' : a.tipe === 'mhs' ? 'Mahasiswa' : 'Warga kampus'); }
function smStatus(a) {   // kegiatan terkini
  if (a.undang) return a.undang.tiba ? 'sedang bersama pengunjung' : 'menuju ke pengunjung';
  if (a.dadakan) return 'menuju rapat dadakan';
  if (a.komut) return a.mobil ? 'menyetir mobil' : 'berjalan ke mobilnya';
  if (a.rapat) return 'sedang rapat';
  if (a.dalam) return 'di dalam ' + (RUANG[a.dalam]?.judul || 'gedung');
  if (a.duduk) return 'duduk santai';
  if (a.tuju?.main) return 'berolahraga';
  if (a.tuju?.cuci) return 'mencuci gelas';
  if (a.tugas === 'tps') return a.zona === 'bakar' ? 'menjaga tungku pembakaran' : 'memilah sampah daur ulang';
  if (a.tugas === 'patroli') return 'patroli keliling';
  if (a.menyapu && a.menyapu > performance.now()) return 'membersihkan area';
  if (a.fase === 'ke_kont') return 'membawa sampah ke kontainer';
  if (a.rute?.length) return 'berjalan di kampus';
  return 'beristirahat sebentar';
}
function smUndang(a) {
  if (!tamu) { sapa('Masuk dulu ya.'); return; }
  if (tamu.dalam) { sapa('Kamu lagi di dalam ruangan. Keluar dulu, baru undang.'); return; }
  if (a.undang) { sapa(a.nama + ' sudah dalam perjalanan.'); return; }
  if (a.rapat || a.dadakan || a.komut || a.kendali) { sapa(a.nama + ' lagi sibuk dan tidak bisa datang sekarang.'); return; }
  let pos = [Math.round(a.px), Math.round(a.py)];
  if (a.dalam) { const b = GEDUNG[a.dalam]; if (b) { pos = pintu(b); a.px = pos[0]; a.py = pos[1]; } a.dalam = null; }
  const tujuan = sekitar([Math.round(tamu.px), Math.round(tamu.py)]), r = jalur(pos, tujuan);
  if (!r.length && (pos[0] !== tujuan[0] || pos[1] !== tujuan[1])) { sapa(a.nama + ' tidak menemukan jalan ke sini.'); return; }
  a.lajuAsli = a.lajuAsli || a.laju; a.kendali = true; a.rute = r; a.laju = .0042; a.diam = 1e9; a.ngobrol = null; a.undang = { tiba: false, sampai: 0 };
  ucap.set(a, { teks: 'Oke ' + tamu.nama + ', aku meluncur!', sampai: performance.now() + 3500 });
  sapa('📞 ' + a.nama + ' datang menemuimu.'); tutupPanel('hp');
}
function smBaris(a, kenal) {
  const li = document.createElement('li'), n = document.createElement('div'), tb = document.createElement('div');
  n.innerHTML = '<b></b><span class="job"></span><small></small>'; n.querySelector('b').textContent = a.nama; n.querySelector('.job').textContent = ' · ' + smJabatan(a); n.querySelector('small').textContent = smStatus(a);
  const lihat = document.createElement('button'); lihat.textContent = '📍'; lihat.title = 'Lihat di peta'; lihat.onclick = () => { tutupPanel('hp'); cam.tx = a.px + .5; cam.ty = a.py + .5; setTimeout(() => { if (!tur) cam.tx = null; }, 2500); };
  tb.append(lihat);
  if (a.tipe !== 'mhs' && warga.includes(a)) {
    if (kenal) { const tel = document.createElement('button'), wa = document.createElement('button'); tel.textContent = '📞 Undang'; tel.onclick = () => smUndang(a); wa.textContent = '💬 WA'; wa.onclick = () => { tutupPanel('hp'); buka(a); }; tb.append(tel, wa); }
    else { const k = document.createElement('button'); k.textContent = '🔒 Belum kenal'; k.disabled = true; k.title = 'Temui dan ngobrol dulu dengannya (klik orangnya di peta)'; tb.append(k); }
  }
  li.append(n, tb); return li;
}
function isiHP() {
  const q = ($('#cariHP').value || '').toLowerCase(), ul = $('#daftarHP'), atas = ul.scrollTop; ul.textContent = '';
  const kel = [['Dosen dan staf', warga], ['Petugas dan outsourcing', NPC.filter(n => n.id !== 'ayu')], ['Mahasiswa', mhs]];
  let total = 0;
  for (const [judul, daftar] of kel) {
    const isi = daftar.filter(a => !q || (a.nama + ' ' + smJabatan(a)).toLowerCase().includes(q)).slice(0, 60); if (!isi.length) continue;
    const h = document.createElement('li'); h.className = 'judulDaftar'; h.textContent = judul + ' (' + daftar.length + ')'; ul.append(h);
    for (const a of isi) { ul.append(smBaris(a, SM.kenal.has(a.id))); total++; }
  }
  if (!total) ul.textContent = 'Tidak ada yang cocok.';
  ul.scrollTop = atas; $('#infoHP').textContent = `${warga.length + NPC.length + mhs.length} penduduk. Kenalan: ${SM.kenal.size} dari ${warga.length} dosen dan staf. ` + (typeof sensusRingkas === 'function' ? sensusRingkas() : '');
}
const smBukaHP = () => { if (!tamu) { sapa('Isi nama dulu dan parkir ya.'); return; } $('#hp').hidden = false; isiHP(); };
document.querySelector('#bukaHP').onclick = smBukaHP;
document.querySelector('#cariHP').oninput = isiHP;
setInterval(() => { try { if (!document.querySelector('#hp').hidden && document.activeElement !== document.querySelector('#cariHP')) isiHP(); } catch {} }, 2000);
{ const b = document.createElement('button'); b.textContent = '📋 Daftar penduduk'; b.className = 'daftarPenduduk'; b.onclick = smBukaHP; document.querySelector('#daftar').prepend(b); }

// ---- garasi: ganti model dan warna mobil
document.querySelector('#bukaGarasi').onclick = () => { if (!parkir) { sapa('Isi nama dulu dan parkir ya.'); return; } $('#modelMobil2').value = parkir.model || 'city'; $('#warnaMobil2').value = parkir.warnaMobil || '#e11d48'; $('#infoGarasi').textContent = parkir.naik ? 'Mobilmu sedang jalan.' : 'Mobilmu terparkir di ' + (parkir.stall ? parkir.stall.lot : 'Parkir Tamu') + '.'; $('#garasi').hidden = false; };
const smQ = q => document.querySelector(q);
const smTerapkanMobil = () => { if (!parkir) return; parkir.model = $('#modelMobil2').value; parkir.warnaMobil = $('#warnaMobil2').value; smSimpanMobil(parkir.model, parkir.warnaMobil); };
document.querySelector('#modelMobil2').onchange = smTerapkanMobil; document.querySelector('#warnaMobil2').oninput = smTerapkanMobil;

// ---- siklus
function simsUpdate(dt, t, j) {
  if (!SM.siap) return;
  if (SM.naik) { smLangkah(dt); if (SM.naik) { cam.tx = SM.naik.x; cam.ty = SM.naik.y; if (tamu) { tamu.px = SM.naik.x - .5; tamu.py = SM.naik.y - .5; } } }
  if (t < SM.pIkan || t < SM.pBurung) {
    if (t < (SM.sampai || 0) && tamu && t > SM.pel) {
      SM.pel = t + 110; const ik = SM.jenis === 'ikan', ke = ik ? DROP_IKAN() : NAMPAN();
      for (let i = 0; i < 2; i++) PELET.push({ x0: tamu.px + .5, y0: tamu.py + .5, x1: ke[0] + (Math.random() - .5) * (ik ? 2.4 : .9), y1: ke[1] + (Math.random() - .5) * (ik ? 1.6 : .4), t0: t, dur: 650, ikan: ik });
    }
  }
  for (const a of warga) {
    if (!a.undang) continue;
    if (!a.undang.tiba) {
      if (!a.rute.length) { a.undang.tiba = true; a.undang.sampai = t + 90000; a.belakang = false; ucap.set(a, { teks: 'Halo ' + (tamu?.nama || '') + '! Ada apa nih?', sampai: t + 4000 }); sapa('✅ ' + a.nama + ' sudah sampai.'); }
    } else if (t > a.undang.sampai) { a.undang = null; a.kendali = false; a.diam = 500; if (a.lajuAsli) a.laju = a.lajuAsli; }
  }
  if (t > SM.cek) { SM.cek = t + 300; smTombol(t); }
}
function simsGambar(T, t, malam) {
  if (!SM.siap) return;
  for (const h of SM.halte) {
    if (h.lama) continue;
    const [x, y] = h.sel;
    T(x, y, 1, 1, () => {
      balok(x + .05, y + .05, .1, .1, 0, 14, '#4b5563'); balok(x + .85, y + .05, .1, .1, 0, 14, '#4b5563'); balok(x + .05, y + .85, .1, .1, 0, 14, '#4b5563'); balok(x + .85, y + .85, .1, .1, 0, 14, '#4b5563');
      balok(x - .1, y - .1, 1.2, 1.2, 14, 16, '#e63946'); balok(x + .1, y + .8, .8, .12, 3, 6, '#8a6540');
      const [a, b] = P(x + .5, y + .5, 22); g.fillStyle = '#fff'; g.fillRect(a - 9, b - 4, 18, 6); g.fillStyle = '#e63946'; g.font = 'bold 5px sans-serif'; g.fillText('HALTE', a - 8, b);
    });
  }
  if (SM.valet) { const q = SM.valet; T(q.x - 1.9, q.y - 1.9, 3.8, 3.8, () => { const ax = q.ax === 'x'; mobil(q.x - (ax ? 1 : .65), q.y - (ax ? .65 : 1), q.warna, ax, q.model); }); }
  const v = SM.naik; if (!v || v.mode === 'bus') return;
  T(v.x - 1.9, v.y - 1.9, 3.8, 3.8, () => {
    if (v.mode === 'bus') smBus(v.x, v.y, v.ax, v.sg);
    else { const ax = v.ax === 'x'; mobil(v.x - (ax ? 1 : .65), v.y - (ax ? .65 : 1), v.warna, ax, v.model); }
  });
}
