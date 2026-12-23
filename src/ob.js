// Petugas kebersihan (OB), gelas kopi bekas, dan hewan kampus (kucing dan anjing).
// Gelas ditinggal di meja setelah orang selesai duduk. Sebagian orang mencuci gelasnya sendiri di pantry kafe,
// sisanya dikumpulkan OB gelas. OB sapu menyapu jalan setapak, OB sampah mengosongkan bak dan memungut sampah.
const GELAS = [];   // gelas kotor di meja: {x, y, t0, ambil}
GELAS.dicuci = 0;
const HEWAN_DAFTAR = [
  ['kucing', '#e08a3c', 'Si Oyen'], ['kucing', '#8a8f98', 'Abu'], ['kucing', '#2b2b33', 'Hitam'], ['kucing', '#f2efe8', 'Putih'],
  ['anjing', '#a9743f', 'Coki'], ['anjing', '#f2efe8', 'Bolt'], ['anjing', '#d9b36c', 'Golden']
];
const OB_LINE = {
  gelas: ['Gelasnya banyak banget hari ini.', 'Cangkir kotor, ke pantry dulu.', 'Yang ngopi jangan lupa bawa gelasnya ya.', 'Beres, gelasnya bersih lagi.'],
  sapu: ['Sapu dulu biar jalannya bersih.', 'Daun jatuh terus, nggak ada habisnya.', 'Lantainya harus kinclong.', 'Permisi, lagi nyapu.'],
  sampah: ['Bak sampahnya sudah penuh.', 'Buang sampah pada tempatnya ya.', 'Sampahnya saya angkut dulu.', 'Kampus bersih, hati senang.']
};
const kafePintu = () => pintu(GEDUNG.kantin);
const adaLain = (a, tg) => a.kendali || a.rapat || a.dadakan || a.komut || a.tipe === 'tamu' || a === tur?.ayu || tg;

function mulaiOB() {
  const d = pintu(GEDUNG.outsource);   // semua OB bermarkas di gedung Outsourcing
  [['gelas', 'OB Joko', '#2d6a9f', false], ['sapu', 'OB Ujang', '#3b7f5e', false], ['sampah', 'OB Siti', '#9b4f8e', true], ['gelas', 'OB Dewi', '#c0562f', true], ['sapu', 'OB Rini', '#4a7aa8', true], ['sampah', 'OB Agus', '#6b5b95', false]].forEach(([tugas, nama, baju, p], i) =>
    NPC.push({ jenis: 'ob', tugas, id: 'ob' + tugas + (i > 2 ? 2 : ''), nama, no: 30 + i, p, baju, px: d[0] + (i % 4) - 1, py: d[1], rute: [], diam: 800 + i * 900, belakang: false, dalam: null, skala: 1, sembunyi: false, bawa: 0, fase: 'jaga', sampai: 0 }));
  mulaiKebersihan();
  HEWAN_DAFTAR.forEach(([spesies, warna, nama], i) => {
    const t = titikHewan(i); NPC.push({ jenis: 'hewan', spesies, warna, nama, id: 'hewan' + i, no: i, px: t[0], py: t[1], rute: [], diam: 1000 + i * 700, belakang: false, dalam: null, skala: 1, fase: 'diam', f: Math.random() * 6 });
  });
}
function titikHewan(i) {   // kucing di sekitar kafe dan rumah, anjing di taman dan plaza
  const zona = i < 4 ? [[20, 10, 14, 8], [4, 30, 8, 30], [58, 14, 10, 20], [60, 62, 12, 8]][i % 4] : [[16, 88, 30, 20], [14, 78, 40, 6], [60, 100, 12, 12]][(i - 4) % 3];
  for (let k = 0; k < 40; k++) { const x = zona[0] + acak(zona[2]), y = zona[1] + acak(zona[3]); if (!padat.has(x + ',' + y) && !ASPAL_CELL.has(x + ',' + y)) return [x, y]; }
  return [30, 80];
}

// ---------- gelas
function obTinggalGelas(a) {   // dipanggil saat orang selesai duduk; true kalau orang itu pergi mencuci gelasnya sendiri
  if (a.tipe === 'tamu' || Math.random() > .75 || !a.duduk) return false;
  const x = a.duduk.x + .3, y = a.duduk.y - .2;
  if (adaLain(a) || a.dalam || Math.random() < .55 || GELAS.length > 14) { if (GELAS.length <= 14) GELAS.push({ x, y, t0: performance.now(), ambil: false }); return false; }
  for (const [i, u] of kursiPakai) if (u === a) kursiPakai.delete(i);   // bawa gelas sendiri ke pantry kafe
  const d = kafePintu(), r = jalur([Math.round(a.px), Math.round(a.py)], d);
  if (!r.length) { GELAS.push({ x, y, t0: performance.now(), ambil: false }); return false; }
  a.duduk = null; a.tuju = { cuci: true }; a.dalam = null; a.rute = r; a.diam = 0; a.bawaGelas = true;
  if (Math.random() < .6) ucap.set(a, { teks: pilihAcak(['Gelasnya aku cuci sendiri ya.', 'Biar OB nggak repot, aku cuci sendiri.', 'Habis ngopi, gelas kembali ke pantry.']), sampai: performance.now() + 3600 });
  return true;
}
function obCuci(a) {   // sampai di kafe: masuk, mencuci gelas di pantry, lalu lanjut aktivitas
  a.tuju = null; a.bawaGelas = false; a.dalam = 'kantin'; a.diam = 6000 + acak(3000); GELAS.dicuci++;
  return true;
}

// ---------- OB
function obUpdate(dt, t, j) {
  busUpdate(dt); trukUpdate(dt, j);
  for (let i = GELAS.length - 1; i >= 0; i--) if (!GELAS[i].ambil && t - GELAS[i].t0 > 90000) { GELAS.splice(i, 1); GELAS.dicuci++; }   // gelas yang lama tak terambil disapu bersih petugas
  for (const n of NPC) {
    if (n.jenis === 'hewan') { hewanUpdate(n, dt, t, j); continue; }
    if (n.jenis !== 'ob' || !n.aktif) continue;
    if (n.sembunyi) { if (t > n.sampai) { n.sembunyi = false; n.fase = 'jaga'; GELAS.dicuci += n.bawa; n.bawa = 0; ucap.set(n, { teks: OB_LINE.gelas[3], sampai: t + 3000 }); } continue; }
    const jalan = langkahNpc(n, dt, .0023), dari = () => [Math.round(n.px), Math.round(n.py)], ke = (c, fase) => { const r = jalur(dari(), c); if (!r.length && (Math.round(n.px) !== c[0] || Math.round(n.py) !== c[1])) return false; n.rute = r; n.fase = fase; return true; };
    if (jalan) continue;
    if (n.fase === 'kerja') { if (t < n.sampai) continue; n.fase = 'jaga'; n.diam = 1500 + acak(2500); }
    if (n.tugas === 'gelas') {
      if (n.fase === 'ke_gelas') {
        const g0 = n.target; n.fase = 'ambil'; n.sampai = t + 1100; if (g0) g0.ambil = true; continue;
      }
      if (n.fase === 'ambil') {
        if (t < n.sampai) continue;
        const i = GELAS.indexOf(n.target); if (i >= 0) { GELAS.splice(i, 1); n.bawa++; }
        const lagi = GELAS.filter(q => !q.ambil && Math.hypot(q.x - n.px, q.y - n.py) < 9).sort((p, q) => Math.hypot(p.x - n.px, p.y - n.py) - Math.hypot(q.x - n.px, q.y - n.py))[0];
        if (n.bawa < 3 && lagi) { n.target = lagi; if (ke(sekitar([Math.round(lagi.x), Math.round(lagi.y)]), 'ke_gelas')) continue; }
        if (!ke(kafePintu(), 'ke_kafe')) { n.bawa = 0; n.fase = 'jaga'; }
        continue;
      }
      if (n.fase === 'ke_kafe') { n.sembunyi = true; n.sampai = t + 6500; continue; }   // masuk pantry, mencuci
      if ((n.diam -= dt) > 0) continue;
      const q = GELAS.filter(x => !x.ambil && t - x.t0 > 6000).sort((p, r) => Math.hypot(p.x - n.px, p.y - n.py) - Math.hypot(r.x - n.px, r.y - n.py))[0];
      if (q) { n.target = q; if (ke(sekitar([Math.round(q.x), Math.round(q.y)]), 'ke_gelas')) continue; }
      n.diam = 3000 + acak(4000);
      if (Math.random() < .35) { const d = kafePintu(); ke([d[0] + acak(5) - 2, d[1]], 'jaga'); }
      if (!ucap.has(n) && Math.random() < .3) ucap.set(n, { teks: pilihAcak(OB_LINE.gelas.slice(0, 3)), sampai: t + 3200 });
    } else if (n.tugas === 'sapu') {
      if (n.fase === 'ke_sapu') { n.fase = 'kerja'; n.sampai = t + 4500; n.menyapu = t + 4500; if (!ucap.has(n) && Math.random() < .5) ucap.set(n, { teks: pilihAcak(OB_LINE.sapu), sampai: t + 3200 }); continue; }
      if ((n.diam -= dt) > 0) continue;
      const r = BATU[acak(BATU.length)], c = [r[0] + acak(Math.max(1, Math.floor(r[2]))), r[1] + acak(Math.max(1, Math.floor(r[3])))];
      if (!ke(c, 'ke_sapu')) n.diam = 1000;
    } else if (n.tugas === 'tps') tpsKerja(n, t);
    else if (n.tugas === 'patroli') patroli(n, t);
    else {   // sampah: pungut sampah, lalu kosongkan bak
      if (n.fase === 'ke_kont') { n.fase = 'kerja'; n.sampai = t + 1800; n.bawa = 0; n.tong = 0; n.membuang = t + 1800; if (n.kont) n.kont.isi = Math.min(1, n.kont.isi + .22); if (!ucap.has(n)) ucap.set(n, { teks: 'Setor ke kontainer, nanti diangkut truk.', sampai: t + 2600 }); continue; }
      if ((n.tong || 0) >= 3) { const kn = kontTerdekat(n.px, n.py); if (kn) { n.kont = kn; if (ke(sekitar([kn.x, kn.y]), 'ke_kont')) continue; } n.tong = 0; }
      if (n.fase === 'ke_sampah') { n.fase = 'kerja'; n.sampai = t + 1600; n.menyapu = t + 1600; const i = SAMPAH.indexOf(n.target); if (i >= 0) SAMPAH.splice(i, 1); n.bawa++; continue; }
      if (n.fase === 'ke_tong') { n.fase = 'kerja'; n.sampai = t + 2000; n.bawa = 0; n.tong = (n.tong || 0) + 1; n.membuang = t + 2000; if (!ucap.has(n) && Math.random() < .5) ucap.set(n, { teks: pilihAcak(OB_LINE.sampah), sampai: t + 3200 }); continue; }
      if ((n.diam -= dt) > 0) continue;
      const s = SAMPAH.sort((p, q) => Math.hypot(p.x - n.px, p.y - n.py) - Math.hypot(q.x - n.px, q.y - n.py))[0];
      if (s && Math.random() < .7) { n.target = s; if (ke(sekitar([Math.round(s.x), Math.round(s.y)]), 'ke_sampah')) continue; }
      if (TONG.length) { const tg = TONG[acak(TONG.length)]; if (ke(sekitar([Math.round(tg[0]), Math.round(tg[1])]), 'ke_tong')) continue; }
      n.diam = 2500;
    }
  }
}

// ---------- hewan
function hewanUpdate(n, dt, t, j) {
  const malam = j >= 20 || j < 5.5;
  if (n.fase === 'jalan') {
    if (langkahNpc(n, dt, n.spesies === 'anjing' ? .0021 : .0017)) return;
    n.fase = 'diam'; n.diam = 3000 + acak(9000); return;
  }
  if ((n.diam -= dt) > 0) return;
  if (malam && n.spesies === 'kucing' && Math.random() < .6) { n.diam = 12000; return; }
  const dari = [Math.round(n.px), Math.round(n.py)], r = n.spesies === 'anjing' ? 7 : 5;
  // anjing mengikuti orang yang lewat sesekali
  let cx = dari[0] + acak(2 * r + 1) - r, cy = dari[1] + acak(2 * r + 1) - r;
  const dekat = warga.filter(a => !a.dalam && !a.mobil && Math.hypot(a.px - n.px, a.py - n.py) < 9)[0];
  if (dekat && Math.random() < .35) { cx = Math.round(dekat.px) + acak(3) - 1; cy = Math.round(dekat.py) + acak(3) - 1; if (!ucap.has(n) && Math.random() < .3) ucap.set(n, { teks: n.spesies === 'anjing' ? pilihAcak(['Guk guk!', 'Woof!', 'Guk!']) : pilihAcak(['Meong~', 'Miaw.', 'Meow?']), sampai: t + 2200 }); }
  if (cx < 1 || cy < 1 || cx >= W - 1 || cy >= H - 1 || padat.has(cx + ',' + cy) || ASPAL_CELL.has(cx + ',' + cy)) { n.diam = 800; return; }
  const rt = jalur(dari, [cx, cy]); if (!rt.length || rt.length > 14) { n.diam = 1200; return; }
  n.rute = rt; n.fase = 'jalan';
}

// ---------- gambar
const kotakG = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function gelasKotor(q) { const [a, b] = P(q.x, q.y, 11); kotakG(a - 2, b - 3, 4, 3.5, '#f4f1de'); kotakG(a - 1.4, b - 3, 2.8, 1, '#6b4226'); kotakG(a + 2, b - 2.4, 1.2, 1.6, '#f4f1de'); lonjong(a, b + .8, 3, 1.2, '#0002'); }
function hewanGambar(n, t, malam) {
  const [x, y] = P(n.px + .5, n.py + .5), jalan = n.fase === 'jalan', tidur = !jalan && n.spesies === 'kucing' && malam, k = n.spesies === 'anjing' ? 1.25 : 1, d = n.belakang ? -1 : 1, kaki = jalan ? Math.sin(t / 90 + n.f) * 1.4 : 0;
  n.sx = x; n.sy = y; lonjong(x, y + 1, 6 * k, 2.4 * k, '#0004');
  const w = n.warna;
  if (tidur) { lonjong(x, y - 1.5, 5, 3, w); lonjong(x + 2, y - 2.5, 2.4, 2, w); return; }
  g.fillStyle = w; g.beginPath(); g.ellipse(x, y - 4 * k, 4.6 * k, 2.8 * k, 0, 0, 7); g.fill();   // badan
  for (const dx of [-3, -1, 1.4, 3]) kotakG(x + dx * k - .7 + (dx > 0 ? kaki : -kaki) * .5, y - 2.8, 1.4, 3.2, w);   // kaki
  const hx = x + 4.2 * k * d, hy = y - 6.4 * k;
  g.fillStyle = w; g.beginPath(); g.arc(hx, hy, 2.4 * k, 0, 7); g.fill();   // kepala
  if (n.spesies === 'kucing') { for (const e of [-1, 1]) { g.beginPath(); g.moveTo(hx + e * 2.1, hy - 1); g.lineTo(hx + e * 1.4, hy - 4); g.lineTo(hx + e * .1, hy - 1.8); g.fill(); } }
  else { kotakG(hx - 1.2 - 1.2 * d * .5, hy - 1, 1.6, 3.6, n.warna === '#f2efe8' ? '#8a6a45' : '#4a2f18'); kotakG(hx + 1.6 * d - 1, hy + .3, 2, 1.4, '#2b2b33'); }
  kotakG(hx + .6 * d - .4, hy - .6, .9, .9, '#14121f');
  g.strokeStyle = w; g.lineWidth = 1.4; g.beginPath(); const ey = y - 5 * k;   // ekor bergoyang
  g.moveTo(x - 4.2 * k * d, ey); g.quadraticCurveTo(x - 7 * k * d, ey - 3 + Math.sin(t / (n.spesies === 'anjing' ? 110 : 320) + n.f) * 2.4, x - 6 * k * d, ey - 6.5 * k); g.stroke();
}
function obGambar(T, t, malam) {
  kebersihanGambar(T, t, malam);
  for (const q of GELAS) T(q.x - .2, q.y - .2, .4, .4, () => gelasKotor(q));
  for (const n of NPC) {
    if (n.jenis === 'hewan') { T(n.px + .2, n.py + .2, .5, .5, () => hewanGambar(n, t, malam)); continue; }
    if (n.jenis !== 'ob' || !n.aktif || n.sembunyi) continue;
    T(n.px + .33, n.py + .33, .4, .4, () => {
      if (n.sx === undefined) return;
      if (n.tugas === 'sapu' || ((n.tugas === 'sampah' || n.tugas === 'tps') && n.menyapu > t)) {
        const kerja = n.menyapu > t, ay = kerja ? Math.sin(t / 120) * 3.4 : 0;
        g.strokeStyle = '#7a5234'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(n.sx + 7 + ay * .4, n.sy - 13); g.lineTo(n.sx + 9 + ay, n.sy + 3); g.stroke();
        g.strokeStyle = '#d9b44a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(n.sx + 7 + ay, n.sy + 3.5); g.lineTo(n.sx + 12 + ay, n.sy + 3.5); g.stroke();
        if (kerja) for (let i = 0; i < 4; i++) { const u = ((t / 300) + i * .25) % 1; g.fillStyle = `rgba(170,150,120,${.6 * (1 - u)})`; g.fillRect(n.sx + 12 + u * 8, n.sy + 1 - u * 5, 1.6, 1.6); }
      }
      if (n.tugas === 'gelas' && n.bawa) { kotakG(n.sx + 5, n.sy - 15, 7, 2, '#c9ccd8'); for (let i = 0; i < n.bawa; i++) kotakG(n.sx + 6 + i * 2, n.sy - 18, 1.8, 3, '#f4f1de'); }
      if (n.tugas === 'sampah') { if (n.bawa) { g.fillStyle = '#1f3a2a'; g.beginPath(); g.arc(n.sx - 7, n.sy - 4, 3 + n.bawa * .8, 0, 7); g.fill(); } if (n.membuang > t) for (let i = 0; i < 3; i++) { const u = ((t / 250) + i * .3) % 1; kotakG(n.sx - 8 + u * 3, n.sy - 10 - u * 6, 1.6, 1.6, '#4c8a5f'); } }
    });
  }
  // gelas di tangan orang yang sedang mengembalikannya ke pantry
  for (const a of warga.concat(mhs)) if (a.bawaGelas && !a.dalam) T(a.px + .33, a.py + .33, .3, .3, () => { const [sx, sy] = layarAktor(a); kotakG(sx + 5, sy - 14, 3.5, 3.5, '#f4f1de'); kotakG(sx + 5, sy - 14, 3.5, 1, '#6b4226'); });
}
