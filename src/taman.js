// Taman Perumahan Hijau dan Gedung Rapat Utama: kolam ikan, air mancur, taman bermain, taman burung, jalur lari,
// burung terbang, anak-anak bermain, pelari, dan petugas di halaman gedung rapat. Semua tokoh di sini hanya penghias (bukan agen).
const FASE = { ayun: 0, jung: 0, putar: 0 };   // wahana hanya bergerak kalau ada anak yang memakainya
const aktifAnak = id => !!NPC.find(n => n.id === id)?.aktif;
const PAKAN = { jenis: null, fase: 'diam', ikan: 0, sampai: 0, next: 0, giliran: 0, lahir: 0 };   // momen kasih makan ikan dan burung
const PELET = [];
const SAMPAH = [], BERSIH = { fase: 'ronda', bawa: 0, sampai: 0, next: 0, lahir: 0, tujuan: null };   // sampah yang muncul dan petugas kebersihan
let TONG = [];
const DROP_IKAN = () => [KOLAM.x + 4.2, KOLAM.y + 1.8], NAMPAN = () => [BURUNG.x + 4.4, BURUNG.y + .9];
const NPC = [], BURUNG_TERBANG = [], IKAN = [], BURUNG_KANDANG = [];
const ucapNpc = ['Wiii, tinggi lagi!', 'Gantian dong!', 'Kejar aku!', 'Ayo main perosotan!', 'Lihat, ada burung!', 'Aku menang!', 'Hihi, goyang terus!'];
const L_UMUM = ['Gantian dong!', 'Kejar aku!', 'Lihat, ada burung!', 'Aku menang!', 'Kakak-kakak di sini baik-baik ya.', 'Aku mau jadi dosen AI kalau sudah besar!', 'Besok main lagi ya!', 'Awas, jangan injak bunganya.', 'Capek, tapi seru!', 'Ibu bilang pulang sebelum gelap.', 'Eh, kamu bawa bola nggak?', 'Siapa yang mau main petak umpet?', 'Rumahku yang atapnya biru, lho.', 'Kampus ini gede banget, ya.', 'Aku tadi lihat mobil parkir banyak banget.', 'Kata Kakak, robot itu bisa belajar sendiri.', 'Hitung sampai sepuluh, ya!'];
const L_PERAN = { ayun: ['Wiii, tinggi lagi!', 'Dorong yang kencang!', 'Aku bisa sampai awan!'], jungkat: ['Turun, naik, turun, naik!', 'Kamu berat, nih!', 'Pelan-pelan, nanti jatuh.'], putar: ['Pusing, tapi seru!', 'Putar lagi, putar lagi!', 'Aku jadi pilot!'], lari: ['Tangkap aku kalau bisa!', 'Aku jelajah kampus dulu!', 'Larinya jangan lambat!', 'Di sana ada air mancur, yuk!'] };
const L_WAKTU = { pagi: ['Pagi ini udaranya segar.', 'Sudah sarapan belum?', 'Sepi, taman masih milik kita.'], siang: ['Panas, mau es krim.', 'Haus, ada yang bawa minum?', 'Siang-siang enaknya main di bawah pohon.'], sore: ['Sebentar lagi pulang, ya.', 'Sorenya langit bagus.', 'Lampu taman sudah mau nyala.'] };
const L_IKAN = ['Ikannya makan! Lucu banget.', 'Yang oranye paling rakus.', 'Aku mau kasih makan juga!', 'Lihat, mereka rebutan!', 'Ikan koi itu umurnya bisa panjang lho.'], L_BURUNG = ['Burungnya lagi makan.', 'Kicauannya ramai banget.', 'Yang biru paling lincah!', 'Kapan aku boleh masuk sangkar?'];
const L_SAPA = a => ['Halo, Kak ' + a.nama.replace(/^(Prof\.?|Dr\.?)\s*/, '') + '!', 'Kak ' + a.nama.replace(/^(Prof\.?|Dr\.?)\s*/, '') + ', lagi kerja apa?', 'Kakak lagi jalan-jalan juga?', 'Semangat kerjanya, Kak!'];
function ucapAnak(n, t) {
  if (ucap.has(n) || Math.random() > .012) return;
  const h = jamWIB(), dekat = warga.find(a => !a.dalam && !a.mobil && Math.hypot(a.px - n.px, a.py - n.py) < 3.5), mkn = PAKAN.fase === 'tebar' || PAKAN.fase === 'makan';
  const l = mkn && n.nonton ? (PAKAN.jenis === 'ikan' ? L_IKAN : L_BURUNG) : dekat && Math.random() < .5 ? L_SAPA(dekat) : [...L_UMUM, ...(L_PERAN[n.peran] || []), ...(h < 10 ? L_WAKTU.pagi : h < 15 ? L_WAKTU.siang : L_WAKTU.sore)];
  ucap.set(n, { teks: l[acak(l.length)], sampai: t + 3800 });
}
const ucapLari = ['Fiuh, tinggal dua putaran.', 'Pagi yang segar!', 'Semangat, jangan berhenti!', 'Napas dulu, napas.'];
const ucapTukang = ['Pohonnya haus, disiram dulu.', 'Rumputnya mulai tinggi.', 'Bunganya mekar cantik, ya.', 'Jangan injak tanamannya ya.'];
const ucapRonda = ['Malam aman terkendali.', 'Ronda dulu, keliling kampus.', 'Lampu taman semua nyala.', 'Selamat malam, tetap waspada.', 'Parkiran aman.'];
const ucapPetugas = ['Selamat datang di Gedung Rapat Utama.', 'Mohon tertib ya.', 'Peserta rapat silakan masuk.', 'Tolong tunjukkan undangannya.', 'Parkir kendaraan di sisi kanan.', 'Rapat dimulai sebentar lagi.'];
const jam01 = () => jamWIB();

function mulaiTaman() {
  const warna = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5', '#f15bb5', '#00bbf9'];
  // anak-anak: 2 di ayunan, 2 di jungkat-jungkit, 1 di komidi putar, 3 berlarian
  warna.forEach((b, i) => NPC.push({ jenis: 'anak', id: 'anak' + i, nama: 'Anak', no: i, p: i % 2 === 0, baju: b, peran: ['ayun', 'ayun', 'jungkat', 'jungkat', 'putar', 'lari', 'lari', 'lari'][i], px: MAIN.x + 1 + i % 4, py: MAIN.y + 1 + (i >> 2) * 5, rute: [], diam: 500 + i * 900, belakang: false, dalam: null, skala: .72 }));
  // pelari di jalur lari mengelilingi taman
  [['#e11d48', .0, false], ['#2563eb', .34, true], ['#16a34a', .68, false]].forEach(([b, f, p], i) => NPC.push({ jenis: 'pelari', id: 'pelari' + i, nama: 'Pelari', no: i + 2, p, baju: b, f, px: 16, py: 89, rute: [1], diam: 0, belakang: false, dalam: null, skala: .95, kec: .000030 + i * .000004 }));
  // petugas dan pengurus di halaman depan gedung rapat
  [[22, 79.2, '#1d3557', 'Satpam', 0], [46, 79.2, '#1d3557', 'Satpam', 1], [28, 80.4, '#7a1f2b', 'Protokol', 2], [40, 80.4, '#7a1f2b', 'Protokol', 3], [34, 81.4, '#3a3a52', 'Pengurus', 4], [31, 82.6, '#3a3a52', 'Pengurus', 5], [37, 82.6, '#5b3a29', 'Humas', 6], [34, 79.4, '#1d3557', 'Petugas', 7]]
    .forEach(([x, y, b, n, i]) => NPC.push({ jenis: 'petugas', id: 'petugas' + i, nama: n, no: i + 1, p: i === 2 || i === 5, baju: b, px: x, py: y, post: [x, Math.round(y)], rute: [], diam: 3000 + i * 1500, belakang: false, dalam: null, skala: 1 }));
  NPC.push({ jenis: 'petugas', id: 'tukang', nama: 'Tukang Kebun', no: 14, p: false, baju: '#6b8e23', px: MAIN.x + 1, py: MAIN.y + 1, rute: [], diam: 1500, belakang: false, dalam: null, skala: 1 });
  NPC.push({ jenis: 'petugas', id: 'ronda', nama: 'Satpam Ronda', no: 15, p: false, baju: '#1d3557', px: MAIN.x + 2, py: MAIN.y + 1, rute: [], diam: 1500, belakang: false, dalam: null, skala: 1 });
  TONG = LAMPU.filter((_, i) => i % 2 === 1).map(([x, y]) => [x + .95, y + .6]).filter(([x, y]) => !ASPAL_CELL.has(Math.floor(x) + ',' + Math.floor(y)) && !BANGKU.some(([bx, by]) => Math.hypot(bx - x, by - y) < 8)).slice(0, 40);   // bak sampah jauh dari bangku (minimal 8 petak), dekat lampu jalan   // bak sampah di samping bangku dan tiang lampu
  NPC.push({ jenis: 'petugas', id: 'bersih', nama: 'Petugas Kebersihan', no: 13, p: true, baju: '#f08a24', px: 32, py: 86, rute: [], diam: 0, belakang: false, dalam: null, skala: 1 });
  NPC.push({ jenis: 'petugas', id: 'penjaga', nama: 'Pak Taman', no: 12, p: false, baju: '#2f6f3e', px: 30, py: 90, rute: [], diam: 0, belakang: false, dalam: null, skala: 1 });
  for (let i = 0; i < 16; i++) BURUNG_TERBANG.push({ cx: 14 + Math.random() * 40, cy: 70 + Math.random() * 38, rx: 6 + Math.random() * 14, ry: 4 + Math.random() * 9, z: 46 + Math.random() * 40, f: Math.random() * 6.3, kec: (.00045 + Math.random() * .0004) * (Math.random() < .5 ? 1 : -1), w: ['#3a3a4a', '#f4f1de', '#6c757d', '#e9c46a'][i % 4] });
  for (let i = 0; i < 7; i++) BURUNG_TERBANG.push({ cx: 10 + Math.random() * 70, cy: 8 + Math.random() * 40, rx: 14 + Math.random() * 18, ry: 8 + Math.random() * 10, z: 60 + Math.random() * 30, f: Math.random() * 6.3, kec: (.0003 + Math.random() * .0003) * (Math.random() < .5 ? 1 : -1), w: '#4a4a5a' });
  for (let i = 0; i < 9; i++) IKAN.push({ f: Math.random() * 6.3, kec: .0004 + Math.random() * .0004, ax: 3.5 + Math.random() * 1.8, ay: 2 + Math.random() * 1.2, w: ['#ff7b2c', '#f4f1de', '#ffb703', '#e63946', '#2b2d42'][i % 5], b: ['#f4f1de', '#ff7b2c', '#2b2d42', '#fff', '#ffb703'][i % 5], u: .8 + Math.random() * .6 });
  const wb = ['#e63946', '#06d6a0', '#ffb703', '#118ab2', '#9b5de5', '#f15bb5', '#ff7b2c', '#2ec4b6'];
  for (let i = 0; i < 8; i++) BURUNG_KANDANG.push({ x: BURUNG.x + 1 + Math.random() * (BURUNG.w - 2), y: BURUNG.y + 1 + Math.random() * (BURUNG.h - 2), z: 6 + Math.random() * 20, tx: BURUNG.x + 1 + Math.random() * (BURUNG.w - 2), ty: BURUNG.y + 1 + Math.random() * (BURUNG.h - 2), tz: 10, w: wb[i], f: Math.random() * 6.3 });
}

function langkahNpc(n, dt, m) {
  if (!n.rute.length) return false;
  const [tx, ty] = n.rute[0], dx = tx - n.px, dy = ty - n.py, d = Math.hypot(dx, dy), s = dt * m;
  n.belakang = dx + dy < 0;
  if (d <= s) { n.px = tx; n.py = ty; n.rute.shift(); } else { n.px += dx / d * s; n.py += dy / d * s; }
  return true;
}
function pakanUpdate(dt, t, j) {
  const p = NPC.find(n => n.id === 'penjaga'), uji = QS.get('pakan');
  PAKAN.ikan += (((PAKAN.jenis === 'ikan' && (PAKAN.fase === 'tebar' || PAKAN.fase === 'makan')) || t < SM.pIkan ? 1 : 0) - PAKAN.ikan) * Math.min(1, dt / 1800);
  for (let i = PELET.length - 1; i >= 0; i--) if (t - PELET[i].t0 > PELET[i].dur + (PELET[i].ikan ? 9000 : 16000)) PELET.splice(i, 1);
  if (!p || !p.aktif) return;
  if (!PAKAN.mulai) { PAKAN.mulai = 1; PAKAN.next = t + (uji ? 2500 : 20000); }
  const boleh = uji || (j >= 7 && j < 17.5 && Cuaca.kini().hujan < .5), jalan = langkahNpc(p, dt, .0028);
  if (PAKAN.fase === 'diam') {
    if (!jalan && t > PAKAN.next && boleh) {
      PAKAN.jenis = uji === 'burung' ? 'burung' : uji === 'ikan' ? 'ikan' : (PAKAN.giliran++ % 2 ? 'burung' : 'ikan');
      p.rute = jalur([Math.round(p.px), Math.round(p.py)], PAKAN.jenis === 'ikan' ? sekitar([21, 90]) : sekitar([21, 100])); PAKAN.fase = 'jalan';
      ucap.set(p, { teks: PAKAN.jenis === 'ikan' ? 'Waktunya kasih makan ikan koi!' : 'Waktunya kasih makan burung!', sampai: t + 4500 });
    }
  } else if (PAKAN.fase === 'jalan') {
    if (!p.rute.length) { PAKAN.fase = 'tebar'; PAKAN.sampai = t + 7000; p.belakang = false; ucap.set(p, { teks: 'Ayo makan yang banyak!', sampai: t + 4000 }); }
  } else if (PAKAN.fase === 'tebar') {
    if (t > PAKAN.lahir) {
      PAKAN.lahir = t + 110; const ke = PAKAN.jenis === 'ikan' ? DROP_IKAN() : NAMPAN(), ik = PAKAN.jenis === 'ikan';
      for (let i = 0; i < 2; i++) PELET.push({ x0: p.px + .5, y0: p.py + .5, x1: ke[0] + (Math.random() - .5) * (ik ? 2.4 : .9), y1: ke[1] + (Math.random() - .5) * (ik ? 1.6 : .4), t0: t, dur: 650, ikan: ik });
    }
    if (t > PAKAN.sampai) { PAKAN.fase = 'makan'; PAKAN.sampai = t + 15000; ucap.set(p, { teks: PAKAN.jenis === 'ikan' ? 'Lihat, lahap banget makannya.' : 'Burungnya pada kelaparan ya.', sampai: t + 4500 }); }
  } else if (PAKAN.fase === 'makan') {
    if (t > PAKAN.sampai) { PAKAN.fase = 'kembali'; p.rute = jalur([Math.round(p.px), Math.round(p.py)], sekitar([30, 90])); }
  } else if (PAKAN.fase === 'kembali') {
    if (!jalan) { PAKAN.fase = 'diam'; PAKAN.jenis = null; PAKAN.next = t + (uji ? 25000 : 110000 + Math.random() * 90000); }
  }
}
const sekitarTong = t => sekitar([Math.round(t[0]), Math.round(t[1]) + 1]);
function sampahBaru(t) {
  const o = [...warga, ...mhs, ...NPC.filter(n => n.jenis === 'pelari' || n.jenis === 'anak')].filter(a => !a.dalam && !a.mobil && a.aktif !== false && !ASPAL_CELL.has(Math.round(a.px) + ',' + Math.round(a.py)));
  if (!o.length) return;
  const a = o[acak(o.length)]; SAMPAH.push({ x: a.px + (Math.random() - .5) * .8, y: a.py + .2 + Math.random() * .4, jenis: acak(3), t0: t });
}
function bersihUpdate(dt, t, j) {
  const p = NPC.find(n => n.id === 'bersih'); if (!p || !p.aktif) return;
  if (t > BERSIH.lahir && SAMPAH.length < 7 && j >= 6.5 && j < 19) { BERSIH.lahir = t + 18000 + Math.random() * 25000; sampahBaru(t); }
  const jalan = langkahNpc(p, dt, .0026), terdekat = maks => SAMPAH.filter(s => Math.hypot(s.x - p.px, s.y - p.py) < maks).sort((a, b) => Math.hypot(a.x - p.px, a.y - p.py) - Math.hypot(b.x - p.px, b.y - p.py))[0];
  const ke = s => { BERSIH.tujuan = s; p.rute = jalur([Math.round(p.px), Math.round(p.py)], sekitar([Math.round(s.x), Math.round(s.y)])); BERSIH.fase = 'ke_sampah'; };
  if (BERSIH.fase === 'ronda') {
    if (!jalan) {
      const s = terdekat(1e9);
      if (s) ke(s);
      else if (t > BERSIH.next) { BERSIH.next = t + 8000 + Math.random() * 9000; if (TONG.length) p.rute = jalur([Math.round(p.px), Math.round(p.py)], sekitarTong(TONG[acak(TONG.length)])); }
    }
  } else if (BERSIH.fase === 'ke_sampah') {
    if (!jalan) { BERSIH.fase = 'ambil'; BERSIH.sampai = t + 1600; if (Math.random() < .5) ucap.set(p, { teks: 'Bersih-bersih dulu ya.', sampai: t + 3000 }); }
  } else if (BERSIH.fase === 'ambil') {
    if (t > BERSIH.sampai) {
      const i = SAMPAH.indexOf(BERSIH.tujuan); if (i >= 0) { SAMPAH.splice(i, 1); BERSIH.bawa++; }
      const s = terdekat(8);
      if (BERSIH.bawa < 3 && s) ke(s);
      else { const tg = [...TONG].sort((a, b) => Math.hypot(a[0] - p.px, a[1] - p.py) - Math.hypot(b[0] - p.px, b[1] - p.py))[0]; p.rute = tg ? jalur([Math.round(p.px), Math.round(p.py)], sekitarTong(tg)) : []; BERSIH.fase = 'ke_tong'; }
    }
  } else if (BERSIH.fase === 'ke_tong') {
    if (!jalan) { BERSIH.fase = 'buang'; BERSIH.sampai = t + 1100; }
  } else if (BERSIH.fase === 'buang' && t > BERSIH.sampai) { BERSIH.bawa = 0; BERSIH.fase = 'ronda'; BERSIH.next = t + 5000; }
}
function tong(x, y) { balok(x - .25, y - .25, .5, .5, 0, 9, '#2f8f4e'); balok(x - .3, y - .3, .6, .6, 9, 11, '#1f6a38'); const [a, b] = P(x + .26, y + .26, 5); g.fillStyle = '#e8f5e9'; g.fillRect(a - 1.2, b - 1.2, 2.4, 2.4); }
function sampah(s) {
  const [a, b] = P(s.x, s.y, .5);
  if (s.jenis === 0) { g.fillStyle = '#f4f1e8'; g.fillRect(a - 1.6, b - 1, 3.2, 2.2); g.fillStyle = '#c9c4b5'; g.fillRect(a - .6, b - .6, 1.4, 1); }
  else if (s.jenis === 1) { g.fillStyle = '#b8bec8'; g.beginPath(); g.ellipse(a, b, 1.6, 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#e05252'; g.fillRect(a - 1, b - .4, 2, .8); }
  else { g.fillStyle = '#e6c53a'; g.beginPath(); g.ellipse(a, b, 2.1, 1, -.3, 0, 7); g.fill(); }
}
function alatBersih(n, t) {
  if (n.sx === undefined) return;
  const gerak = BERSIH.fase === 'ambil', ay = gerak ? Math.sin(t / 110) * 3 : 0;
  g.strokeStyle = '#7a5234'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(n.sx + 7 + ay * .4, n.sy - 12); g.lineTo(n.sx + 9 + ay, n.sy + 3); g.stroke();
  g.strokeStyle = '#d9b44a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(n.sx + 7 + ay, n.sy + 3.5); g.lineTo(n.sx + 11 + ay, n.sy + 3.5); g.stroke();
  if (BERSIH.bawa) { g.fillStyle = '#1f3a2a'; g.beginPath(); g.arc(n.sx - 7, n.sy - 4, 3 + BERSIH.bawa * .8, 0, 7); g.fill(); g.fillStyle = '#4c8a5f'; g.fillRect(n.sx - 8, n.sy - 9 - BERSIH.bawa * .4, 2, 2); }
}
function pelet(ik, t) {
  for (const q of PELET) {
    if (q.ikan !== ik) continue;
    const u = t - q.t0, f = Math.min(1, u / q.dur), x = q.x0 + (q.x1 - q.x0) * f, y = q.y0 + (q.y1 - q.y0) * f;
    if (f < 1) { const [a, b] = P(x, y, 14 * (1 - f) + Math.sin(Math.PI * f) * 10); g.fillStyle = '#e0a040'; g.beginPath(); g.arc(a, b, 1.3, 0, 7); g.fill(); continue; }
    const hidup = 1 - (u - q.dur) / (ik ? 9000 : 16000), [a, b] = P(x, y, ik ? 0 : 3);
    if (ik && u - q.dur < 800) { const r = (u - q.dur) / 800; g.strokeStyle = `rgba(230,246,255,${.6 * (1 - r)})`; g.lineWidth = .8; g.beginPath(); g.ellipse(a, b, 2 + r * 8, 1 + r * 4, 0, 0, 7); g.stroke(); }
    g.globalAlpha = Math.max(0, hidup); g.fillStyle = ik ? '#d98e2e' : '#c9a24a'; g.beginPath(); g.arc(a, b, 1.2, 0, 7); g.fill(); g.globalAlpha = 1;
  }
}
function ucapkan(n, daftar, t) { if (!ucap.has(n) && Math.random() < (n.jenis === 'anak' ? .005 : .0004)) ucap.set(n, { teks: daftar[acak(daftar.length)], sampai: t + 3600 }); }
function jagaUpdate(n, dt, t) {
  if (langkahNpc(n, dt, n.id === 'ronda' ? .0026 : .0022)) { n.siramSampai = 0; return; }
  if ((n.diam -= dt) > 0) return;
  const dari = [Math.round(n.px), Math.round(n.py)];
  if (n.id === 'tukang') {
    if (n.menuju) { n.menuju = false; n.siramSampai = t + 5000; n.diam = 5200; if (n.sasaran) n.belakang = n.sasaran[0] + n.sasaran[1] < n.px + n.py + 1; return; }
    const pool = [...POHON, ...BUNGA], cand = Array.from({ length: 8 }, () => pool[acak(pool.length)]).sort((u, v) => Math.hypot(u[0] - n.px, u[1] - n.py) - Math.hypot(v[0] - n.px, v[1] - n.py)), [x, y] = cand[acak(3)];
    const sisi = [[x, y + 1], [x + 1, y], [x - 1, y], [x, y - 1]].filter(c => bebas(...c)).sort((u, v) => Math.hypot(u[0] - n.px, u[1] - n.py) - Math.hypot(v[0] - n.px, v[1] - n.py))[0];
    if (!sisi) { n.diam = 600; return; }
    const r = jalur(dari, sisi);
    if (!r.length && (dari[0] !== sisi[0] || dari[1] !== sisi[1])) { n.diam = 800; return; }
    n.rute = r; n.sasaran = [x + .5, y + .5]; n.menuju = true; n.diam = 0;
  } else {
    const r = Math.random(), c = r < .34 ? titikTaman() : r < .67 ? sekitar([PLAZA.x + acak(PLAZA.w), PLAZA.y + acak(PLAZA.h)]) : sekitar([LOT.x + acak(LOT.w), LOT.y + acak(LOT.h)]);
    n.rute = jalur(dari, c); n.diam = 2500 + acak(4000);
  }
}
function alatJaga(n, t, malam) {
  if (n.sx === undefined) return;
  if (n.id === 'tukang') {
    g.fillStyle = '#4a7ab0'; g.fillRect(n.sx + 6, n.sy - 14, 6, 5); g.fillRect(n.sx + 11, n.sy - 15, 3, 2);
    if (n.siramSampai > t && n.sasaran) {
      const [tx, ty] = P(n.sasaran[0], n.sasaran[1], 10), x0 = n.sx + (n.belakang ? -4 : 12), y0 = n.sy - 14;   // air menyembur ke arah tanaman yang disiram
      for (let i = 0; i < 9; i++) { const u = ((t / 320) + i * .111) % 1; g.fillStyle = '#9fd8ff'; g.fillRect(x0 + (tx - x0) * u, y0 + (ty - y0) * u - Math.sin(u * Math.PI) * 7, 1.6, 2); }
    }
  } else if (malam) {
    const d = n.belakang ? -1 : 1, g2 = g.createLinearGradient(n.sx + d * 6, 0, n.sx + d * 48, 0);
    g2.addColorStop(0, 'rgba(255,240,160,.75)'); g2.addColorStop(1, 'rgba(255,240,160,0)');
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = g2;
    g.beginPath(); g.moveTo(n.sx + d * 6, n.sy - 13); g.lineTo(n.sx + d * 50, n.sy - 24); g.lineTo(n.sx + d * 50, n.sy + 4); g.closePath(); g.fill(); g.restore();
  }
}
function tamanUpdate(dt, t, j) {
  const rapatDekat = !!dadakan || !!QS.get('rapat') || (j >= 6 && j < 21 && (jendelaRapat(j) || jendelaRapat(j + .4))), siang = j >= 6 && j < 18, hujan = Cuaca.kini().hujan > .3;
  for (const n of NPC) {
    n.aktif = n.jenis === 'pedagang' || n.jenis === 'pindahan' || n.jenis === 'dinas' ? n.aktif : n.jenis === 'musisi' ? musisiAktif(j, hujan) : n.jenis === 'ob' ? (j >= 6.5 && j < 19.5) : n.jenis === 'hewan' ? true : n.id === 'tukang' ? (j >= 7 && j < 16 && !hujan) : n.id === 'ronda' ? (j >= 17.5 || j < 6.5) : n.jenis === 'petugas' ? (n.id === 'penjaga' || n.id === 'bersih' ? (j >= 7 && j < 20) || (n.id === 'penjaga' && !!QS.get('pakan')) : rapatDekat) : n.jenis === 'pelari' ? ((j >= 5 && j < 8.5) || (j >= 15.5 && j < 19)) && !hujan : siang && !hujan;
    if (!n.aktif) { n.hadir = false; ucap.delete(n); continue; }
    if (!n.hadir && ['tukang', 'ronda', 'bersih', 'penjaga'].includes(n.id) && !n.post) { n.hadir = true; const d = pintu(GEDUNG.outsource); n.px = d[0] + (n.no % 4) - 1; n.py = d[1]; n.rute = []; n.diam = 500; }   // mulai shift dari gedung outsourcing
    if (n.jenis === 'ob' || n.jenis === 'hewan' || n.jenis === 'musisi' || n.jenis === 'pedagang' || n.jenis === 'pindahan' || n.jenis === 'dinas') continue;   // diurus ob.js dan musik.js
    if (n.jenis === 'pelari') { n.f = (n.f + dt * n.kec) % 1; const s = n.f * 106, a = 32, b = 21; let x, y; if (s < a) { x = 16 + s; y = 89; n.belakang = false; } else if (s < a + b) { x = 48; y = 89 + (s - a); n.belakang = false; } else if (s < 2 * a + b) { x = 48 - (s - a - b); y = 110; n.belakang = true; } else { x = 16; y = 110 - (s - 2 * a - b); n.belakang = true; } n.px = x; n.py = y; ucapkan(n, ucapLari, t); }
    else if (n.id === 'tukang' || n.id === 'ronda') { jagaUpdate(n, dt, t); ucapkan(n, n.id === 'tukang' ? ucapTukang : ucapRonda, t); }
    else if (n.jenis === 'anak') {
      if (n.peran === 'lari') {
        if (n.rute.length) { const [tx, ty] = n.rute[0], dx = tx - n.px, dy = ty - n.py, d = Math.hypot(dx, dy), m = dt * .0034; n.belakang = dx + dy < 0; if (d <= m) { n.px = tx; n.py = ty; n.rute.shift(); } else { n.px += dx / d * m; n.py += dy / d * m; } }
        else if ((n.diam -= dt) < 0) {
          const mkn = PAKAN.fase === 'tebar' || PAKAN.fase === 'makan';
          if (mkn && !n.nonton && Math.random() < .7) { n.nonton = true; PAKAN.jenis === 'ikan' ? 0 : 0; n.rute = jalur([Math.round(n.px), Math.round(n.py)], sekitar(PAKAN.jenis === 'ikan' ? [22 + acak(6), 90] : [19 + acak(5), 100])); n.diam = 14000; }   // anak-anak ikut nonton kasih makan
          else { if (!mkn) n.nonton = false; const c = Math.random() < .4 ? titikTaman() : [MAIN.x + acak(MAIN.w), MAIN.y + acak(MAIN.h)]; n.rute = jalur([Math.round(n.px), Math.round(n.py)], c); n.diam = 2500 + acak(6000); }   // kadang menjelajah ke taman kampus
        }
      }
      ucapAnak(n, t);
    } else {
      if (n.post && !n.hadir) { n.hadir = true; const d = pintu(GEDUNG.dpr); n.px = d[0] + (n.no % 3) - 1; n.py = d[1]; n.rute = jalur([Math.round(n.px), Math.round(n.py)], n.post); }   // petugas baru muncul menjelang rapat
      langkahNpc(n, dt, .0024); ucapkan(n, ucapPetugas, t);
    }
  }
  pakanUpdate(dt, t, j); bersihUpdate(dt, t, j);
  for (const k of IKAN) k.ph = (k.ph ?? k.f) + dt * k.kec * (1 + PAKAN.ikan * 1.6);
  if (aktifAnak('anak0')) FASE.ayun += dt / 520; if (aktifAnak('anak2')) FASE.jung += dt / 700; if (aktifAnak('anak4')) FASE.putar += dt / 900;
}

// ---------- gambar
function airMancur2(t) { airMancur(t, AIR2); }
function ikanKolam(t) {
  const cx = KOLAM.x + KOLAM.w / 2, cy = KOLAM.y + KOLAM.h / 2;
  for (const [dx, dy, r] of [[-3.5, -1.8, 9], [3, 2, 8], [-1, 2.2, 7], [4, -2, 6]]) { const [a, b] = P(cx + dx, cy + dy); lonjong(a, b, r + 1, (r + 1) / 2, '#2a8a4a'); lonjong(a, b, r, r / 2, '#3fae5f'); if (r > 7) { lonjong(a, b - 1, 2.5, 1.5, '#ffd6e5'); lonjong(a, b - 1, 1, .6, '#ffb703'); } }
  for (let i = 0; i < 3; i++) { const f = (t / 2400 + i / 3) % 1, [a, b] = P(cx + 1.5, cy - .8); g.strokeStyle = `rgba(230,246,255,${.5 - f * .5})`; g.lineWidth = 1; g.beginPath(); g.ellipse(a, b, 4 + f * 26, 2 + f * 13, 0, 0, 7); g.stroke(); }
  for (const k of IKAN) koi(k, t, cx, cy);
  if (PAKAN.ikan > .15) { const [a, b] = P(...DROP_IKAN()); for (let i = 0; i < 3; i++) { const f = (t / 700 + i / 3) % 1; g.strokeStyle = `rgba(235,248,255,${(1 - f) * .55 * PAKAN.ikan})`; g.lineWidth = .9; g.beginPath(); g.ellipse(a, b, 3 + f * 17, 1.5 + f * 8.5, 0, 0, 7); g.stroke(); } }
  pelet(true, t);
}
const TIPE_KOI = [
  { dasar: '#f7f2e8', bercak: '#e4572e' },                         // kohaku
  { dasar: '#f7f2e8', bercak: '#ee6c1a', bintik: '#1d1d24' },      // sanke
  { dasar: '#e0a21b', bercak: '#f5c84b' },                         // ogon emas
  { dasar: '#20222e', bercak: '#e4572e', bintik: '#f7f2e8' },      // showa
  { dasar: '#ff8a1f', bercak: '#ffe6c4' }                          // jingga
];
function koi(k, t, cx, cy) {
  const N = 10, u = k.u * 1.25, tp = k.tipe || (k.tipe = TIPE_KOI[hashStr(String(k.f)) % TIPE_KOI.length]);
  if (!k.pat) k.pat = Array.from({ length: N }, (_, i) => i > 1 && i < 8 && Math.random() < .5 ? 1 : (tp.bintik && Math.random() < .2 ? 2 : 0));
  const pts = [];
  const m = PAKAN.ikan, dp = DROP_IKAN(), ccx = cx * (1 - m) + dp[0] * m, ccy = cy * (1 - m) + dp[1] * m, axx = k.ax * (1 - m) + (.7 + (k.f % 1) * 1.1) * m, ayy = k.ay * (1 - m) + (.5 + (k.f % 1) * .8) * m;
  for (let i = 0; i < N + 1; i++) { const a = (k.ph ?? k.f) - i * .03; pts.push(P(ccx + Math.cos(a) * axx, ccy + Math.sin(a * 1.3) * ayy)); }
  const lengkung = pts.map((p, i) => { // badan meliuk seperti ikan berenang
    const q = pts[Math.max(0, i - 1)], r = pts[Math.min(N, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], m = Math.hypot(dx, dy) || 1, o = Math.sin(t / 240 - i * .75 + k.f * 5) * i * .16 * u;
    return [p[0] - dy / m * o, p[1] + dx / m * o];
  });
  const kep = lengkung[0], ekr = lengkung[N], hx = lengkung[0][0] - lengkung[2][0], hy = lengkung[0][1] - lengkung[2][1], hm = Math.hypot(hx, hy) || 1, ux = hx / hm, uy = hy / hm;
  g.save();
  g.fillStyle = 'rgba(10,40,70,.22)'; for (let i = 0; i < N; i++) { g.beginPath(); g.ellipse(lengkung[i][0] + 2, lengkung[i][1] + 4, 3.6 * u, 1.9 * u, 0, 0, 7); g.fill(); }
  // sirip ekor bercabang
  const [ex, ey] = lengkung[N], [bx, by] = lengkung[N - 2], tx = ex - bx, ty = ey - by, tm = Math.hypot(tx, ty) || 1, nx = tx / tm, ny = ty / tm, kib = Math.sin(t / 150 + k.f * 4) * 2.4;
  g.fillStyle = tp.bercak + 'cc'; g.beginPath(); g.moveTo(ex, ey);
  g.quadraticCurveTo(ex + nx * 5 - ny * (4 + kib), ey + ny * 5 + nx * (4 + kib), ex + nx * 10 - ny * (6 + kib), ey + ny * 10 + nx * (6 + kib));
  g.quadraticCurveTo(ex + nx * 6, ey + ny * 6, ex + nx * 10 + ny * (6 - kib), ey + ny * 10 - nx * (6 - kib));
  g.quadraticCurveTo(ex + nx * 5 + ny * (4 - kib), ey + ny * 5 - nx * (4 - kib), ex, ey); g.fill();
  // sirip dada
  const [dx2, dy2] = lengkung[2], sw = Math.sin(t / 200 + k.f) * 1.5;
  g.fillStyle = tp.bercak + '99';
  for (const sisi of [-1, 1]) { g.beginPath(); g.moveTo(dx2, dy2); g.quadraticCurveTo(dx2 - ux * 3 - uy * sisi * (5 + sw), dy2 - uy * 3 + ux * sisi * (5 + sw), dx2 - ux * 6 - uy * sisi * 3, dy2 - uy * 6 + ux * sisi * 3); g.closePath(); g.fill(); }
  // badan dari ekor ke kepala
  const jari = [3.3, 3.9, 4.1, 3.9, 3.5, 3.0, 2.4, 1.8, 1.3, .9];
  for (let i = N - 1; i >= 0; i--) { const c = k.pat[i]; g.fillStyle = c === 1 ? tp.bercak : c === 2 ? tp.bintik : tp.dasar; g.beginPath(); g.ellipse(lengkung[i][0], lengkung[i][1], jari[i] * u * 1.05, jari[i] * u * .8, Math.atan2(uy, ux), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 1; i < 7; i++) { g.beginPath(); g.ellipse(lengkung[i][0] - 1, lengkung[i][1] - 1.2, jari[i] * u * .55, jari[i] * u * .25, Math.atan2(uy, ux), 0, 7); g.fill(); }
  // kepala: mata, kumis
  g.fillStyle = k.pat[0] === 1 ? tp.bercak : tp.dasar; g.beginPath(); g.ellipse(kep[0] + ux * .8, kep[1] + uy * .8, 3 * u, 2.6 * u, Math.atan2(uy, ux), 0, 7); g.fill();
  g.fillStyle = '#10141c'; for (const sisi of [-1, 1]) { g.beginPath(); g.arc(kep[0] + ux * 1.5 - uy * sisi * 1.6 * u, kep[1] + uy * 1.5 + ux * sisi * 1.6 * u, .8, 0, 7); g.fill(); }
  g.strokeStyle = '#ffffffaa'; g.lineWidth = .6; for (const sisi of [-1, 1]) { g.beginPath(); g.moveTo(kep[0] + ux * 3.4, kep[1] + uy * 3.4); g.lineTo(kep[0] + ux * 5 - uy * sisi * 2, kep[1] + uy * 5 + ux * sisi * 2); g.stroke(); }
  g.restore();
}
function ayunan(x, y, t) {
  for (const dx of [0, 1.9]) { balok(x + dx, y, .14, .14, 0, 20, '#e63946'); balok(x + dx, y + 1.8, .14, .14, 0, 20, '#e63946'); }
  balok(x - .05, y - .05, 2.1, .14, 20, 22, '#c1121f'); balok(x - .05, y + 1.75, 2.1, .14, 20, 22, '#c1121f'); balok(x, y + .85, 2, .14, 20, 22, '#c1121f');
  [0, 1].forEach(i => {
    const ay = aktifAnak('anak' + i) ? Math.sin(FASE.ayun + i * 1.7) * .7 : 0, [tx, ty] = P(x + .5 + i * .9, y + .9, 20), [sx, sy] = P(x + .5 + i * .9, y + .9 + ay, 7 + Math.abs(ay) * 2);
    g.strokeStyle = '#444'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - 3, ty); g.lineTo(sx - 3, sy); g.moveTo(tx + 3, ty); g.lineTo(sx + 3, sy); g.stroke(); g.fillStyle = '#ffb703'; g.fillRect(sx - 5, sy, 10, 2);
  });
}
function perosotan(x, y) {
  balok(x, y, .6, 1.4, 0, 16, '#3a86ff'); balok(x + .6, y + .35, 1.4, .6, 0, 3, '#3a86ff');
  poli('#ffbe0b', P(x + .6, y + .3, 16), P(x + .6, y + 1.0, 16), P(x + 2.1, y + 1.0, 1), P(x + 2.1, y + .3, 1)); poli('#fb8500', P(x + .6, y + .3, 16), P(x + .6, y + .36, 16), P(x + 2.1, y + .36, 1), P(x + 2.1, y + .3, 1));
  for (let i = 0; i < 4; i++) balok(x - .05, y + .2 + i * .3, .1, .3, i * 4, i * 4 + 3, '#8d99ae');
}
function jungkat(x, y, t) {
  const a = aktifAnak('anak2') ? Math.sin(FASE.jung) * 5 : 0, [px, py] = P(x + 1, y + 1, 3), [lx, ly] = P(x + .2, y + .8, 3), [rx, ry] = P(x + 1.8, y + 1.2, 3);
  g.fillStyle = '#6c757d'; g.beginPath(); g.moveTo(px - 4, py + 4); g.lineTo(px + 4, py + 4); g.lineTo(px, py - 2); g.closePath(); g.fill();
  g.strokeStyle = '#8338ec'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly - a); g.lineTo(rx, ry + a); g.stroke();
  lonjong(lx, ly - a + 1, 3, 1.5, '#ff006e'); lonjong(rx, ry + a + 1, 3, 1.5, '#ff006e');
}
function komidiPutar(x, y, t) {
  const [a, b] = P(x + 1, y + 1, 4); lonjong(a, b + 4, 24, 12, '#0003'); g.fillStyle = '#555'; g.fillRect(a - 2, b - 4, 4, 8);
  for (let i = 0; i < 6; i++) { const s0 = FASE.putar + i * Math.PI / 3, s1 = s0 + Math.PI / 3; g.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'][i]; g.beginPath(); g.moveTo(a, b); for (let k = 0; k <= 6; k++) { const s = s0 + (s1 - s0) * k / 6; g.lineTo(a + Math.cos(s) * 22, b + Math.sin(s) * 11); } g.closePath(); g.fill(); }
  for (let i = 0; i < 3; i++) { const s = FASE.putar + i * 2.09; g.strokeStyle = '#ddd'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a + Math.cos(s) * 17, b + Math.sin(s) * 8.5); g.lineTo(a + Math.cos(s) * 17, b + Math.sin(s) * 8.5 - 10); g.stroke(); }
}
function kandangBurung(t, malam) {
  const { x, y, w, h } = BURUNG, z = 36;
  for (const [tx, ty] of POHON_AV) pohonBesar(tx, ty);
  balok(x + 2.5, y + 4.5, 3, .3, 0, 3, '#7a5234'); balok(x + 6, y + 1.5, .3, 3, 0, 8, '#7a5234');
  const [nx, ny] = NAMPAN(); balok(nx - .7, ny - .3, 1.4, .6, 0, 2.6, '#8a6540'); balok(nx - .6, ny - .2, 1.2, .4, 2.6, 3, '#c9a56b');
  pelet(false, t);
  const makan = (PAKAN.jenis === 'burung' && (PAKAN.fase === 'tebar' || PAKAN.fase === 'makan')) || t < SM.pBurung;
  for (const b of BURUNG_KANDANG) {   // burung hinggap dari dahan ke dahan, juga saat malam atau hujan (lebih jarang)
    if (!b.hop && t > (b.tunggu || 0)) {
      const sl = ((b.f * 7) % 1 - .5) * 1.3, tp = makan && Math.random() < .85 ? [nx + sl, ny + (sl > 0 ? .15 : -.15), 3.4] : PERCH_AV[Math.floor(Math.random() * PERCH_AV.length)];
      b.hop = { dari: [b.x, b.y, b.z], ke: tp, t0: t, dur: 600 + Math.random() * 600 }; b.dir = tp[0] - b.x > tp[1] - b.y ? 1 : -1;
    }
    if (b.hop) {
      const f = (t - b.hop.t0) / b.hop.dur, d = b.hop;
      if (f >= 1) { [b.x, b.y, b.z] = d.ke; b.hop = null; b.tunggu = t + (makan ? 700 + Math.random() * 900 : malam ? 4000 + Math.random() * 5000 : 900 + Math.random() * 3500); }
      else { b.x = d.dari[0] + (d.ke[0] - d.dari[0]) * f; b.y = d.dari[1] + (d.ke[1] - d.dari[1]) * f; b.z = d.dari[2] + (d.ke[2] - d.dari[2]) * f + Math.sin(Math.PI * f) * 8; }
    }
    const terbang = !!b.hop, [sx, sy] = P(b.x, b.y, b.z), k = terbang ? Math.sin(t / 55 + b.f * 6) * 4.5 : Math.sin(t / 700 + b.f * 3) * .5, dr = b.dir || 1;
    lonjong(...P(b.x, b.y, 0), 4, 1.6, '#0003');
    const mematuk = makan && !terbang && Math.hypot(b.x - nx, b.y - ny) < 1.2 ? Math.abs(Math.sin(t / 140 + b.f * 9)) * 2.4 : 0;
    g.save(); g.translate(sx, sy + mematuk); g.scale(dr, 1);
    g.fillStyle = b.w; g.beginPath(); g.ellipse(0, 0, 4.2, 3, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(4, -2.4, 2.3, 0, 7); g.fill();
    g.fillStyle = '#ffb703'; g.beginPath(); g.moveTo(6, -2.8); g.lineTo(8.4, -2); g.lineTo(6, -1.2); g.fill();
    g.fillStyle = '#10141c'; g.fillRect(4.6, -3.2, 1, 1);
    g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-1, 1, 2.4, 1.2, 0, 0, 7); g.fill();
    g.fillStyle = b.w; g.beginPath(); g.moveTo(-3.5, 0); g.lineTo(-9, 2 + k * .3); g.lineTo(-3.5, 1.8); g.fill();
    g.beginPath(); g.moveTo(-1, -1); g.lineTo(-4.5, -4.5 - k); g.lineTo(1, -.5); g.fill();
    if (!terbang) { g.strokeStyle = '#7a5234'; g.lineWidth = .8; g.beginPath(); g.moveTo(-1, 3); g.lineTo(-1, 5); g.moveTo(1, 3); g.lineTo(1, 5); g.stroke(); }
    g.restore();
  }
  const c = '#ffffff1f';
  for (const s of 'SENW') { const [nx, ny] = arah(s); muka(s, x - .1, y - .1, w + .2, h + .2, 0, z, c); }
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) balok(px - .15, py - .15, .3, .3, 0, z + 2, '#55606e');
  for (const s of [[x, y, w, .1], [x, y + h, w, .1], [x, y, .1, h], [x + w, y, .1, h]]) balok(s[0] - .05, s[1] - .05, s[2] + .1, s[3] + .1, z, z + 1.5, '#55606e');
  // atap jaring tertutup
  const zz = z + 1.5; poli('#cfe3f02e', P(x, y, zz), P(x + w, y, zz), P(x + w, y + h, zz), P(x, y + h, zz));
  g.strokeStyle = '#55606e99'; g.lineWidth = .7; g.beginPath();
  for (let i = 0; i <= w; i++) { const [a, b] = P(x + i, y, zz), [c2, d] = P(x + i, y + h, zz); g.moveTo(a, b); g.lineTo(c2, d); }
  for (let i = 0; i <= h; i++) { const [a, b] = P(x, y + i, zz), [c2, d] = P(x + w, y + i, zz); g.moveTo(a, b); g.lineTo(c2, d); }
  g.stroke();
}
const POHON_AV = [[BURUNG.x + 2.5, BURUNG.y + 2.8], [BURUNG.x + 7.2, BURUNG.y + 5.2]];
const PERCH_AV = [BURUNG.x + 4, BURUNG.y + 4.6, 3.5].length ? [
  ...POHON_AV.flatMap(([cx, cy]) => [0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * 1.05) * 1.2, cy + Math.sin(i * 1.05) * 1.0, 17 + (i % 3) * 6])),
  [BURUNG.x + 4, BURUNG.y + 4.6, 4], [BURUNG.x + 6.15, BURUNG.y + 3, 9.5], [BURUNG.x + 1.5, BURUNG.y + 6.5, 1], [BURUNG.x + 8.5, BURUNG.y + 1.5, 1]
] : [];
function beringin(t) {   // beringin besar: batang tebal, akar gantung, dan tajuk lebar yang menaungi area piknik
  const [a, b] = P(BERINGIN.x + 1, BERINGIN.y + 1);
  lonjong(a + 10, b + 4, 74, 33, '#0003');
  g.fillStyle = '#5b3a20'; g.beginPath(); g.moveTo(a - 12, b + 4); g.quadraticCurveTo(a - 7, b - 28, a - 8, b - 50); g.lineTo(a + 8, b - 50); g.quadraticCurveTo(a + 8, b - 28, a + 13, b + 4); g.fill();
  g.fillStyle = '#6e4a2a'; g.fillRect(a - 4, b - 46, 4, 46);
  g.strokeStyle = '#5b3a20'; g.lineWidth = 2.6; g.beginPath(); for (const [dx, dy] of [[-30, -52], [30, -54], [-20, -44], [22, -46]]) { g.moveTo(a, b - 38); g.quadraticCurveTo(a + dx * .5, b - 54, a + dx, b + dy); } g.stroke();
  for (const [dx, h0] of [[-44, 34], [-30, 40], [34, 38], [48, 30], [-12, 46], [18, 44], [-52, 24], [56, 22]]) { g.strokeStyle = '#6e4a2a'; g.lineWidth = 1.2 + (dx % 3 === 0 ? .6 : 0); const sw = Math.sin(t / 900 + dx) * 1.2; g.beginPath(); g.moveTo(a + dx, b - 56 + Math.abs(dx) * .12); g.lineTo(a + dx + sw, b - 56 + h0 + 20); g.stroke(); }   // akar gantung
  for (const [dx, dy, rx, ry, c] of [[0, -62, 56, 26, '#24572c'], [-34, -54, 34, 19, '#2c6433'], [36, -56, 34, 19, '#2f7338'], [-52, -44, 22, 13, '#2c6433'], [54, -46, 22, 13, '#24572c'], [-14, -78, 36, 18, '#35803e'], [20, -76, 32, 16, '#3a8a44'], [0, -90, 22, 11, '#46974c'], [-26, -86, 11, 6, '#6fbd68'], [8, -96, 8, 4, '#78c271']]) lonjong(a + dx, b + dy, rx, ry, c);
}
function tikarPiknik(x, y, c) {
  const [a, b] = P(x + .5, y + .5); g.fillStyle = c; g.beginPath(); g.moveTo(a, b - 8); g.lineTo(a + 19, b); g.lineTo(a, b + 8); g.lineTo(a - 19, b); g.fill();
  g.fillStyle = '#ffffffaa'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(a + i * 6 - 3, b - 6 + Math.abs(i) * 2); g.lineTo(a + i * 6 + 9, b + 1 + Math.abs(i) * 0); g.lineTo(a + i * 6 + 6, b + 3); g.lineTo(a + i * 6 - 6, b - 3); g.fill(); }
  g.fillStyle = '#a8744a'; g.fillRect(a + 2, b - 7, 7, 5); g.fillStyle = '#e63946'; g.beginPath(); g.arc(a - 6, b - 1, 2.3, 0, 7); g.fill(); g.fillStyle = '#f4f1de'; g.fillRect(a - 2, b + 1, 4, 3);
}
function pohonBesar(x, y) {
  const [a, b] = P(x + .5, y + .5);
  lonjong(a + 8, b + 3, 26, 11, '#0003');
  g.fillStyle = '#5b3a20'; g.fillRect(a - 4, b - 36, 8, 38); g.strokeStyle = '#5b3a20'; g.lineWidth = 2.4;
  g.beginPath(); for (const [dx, dy] of [[-14, -40], [14, -42], [-9, -30], [10, -28]]) { g.moveTo(a, b - 22); g.lineTo(a + dx, b + dy); } g.stroke();
  lonjong(a, b - 40, 27, 20, '#2c6433'); lonjong(a - 14, b - 34, 16, 13, '#35803e'); lonjong(a + 14, b - 36, 16, 13, '#2f7338');
  lonjong(a - 4, b - 52, 16, 12, '#46974c'); lonjong(a - 9, b - 55, 6, 4, '#6fbd68');
}
function burungLangit(t, j) {
  if (j < 5.5 || j >= 18.2 || Cuaca.kini().hujan > .5) return;
  g.lineWidth = 1.4;
  for (const b of BURUNG_TERBANG) {
    const a = t * b.kec + b.f, x = b.cx + Math.cos(a) * b.rx, y = b.cy + Math.sin(a) * b.ry, z = b.z + Math.sin(a * 2.3) * 5;
    const [sx, sy] = P(x, y, z), k = Math.sin(t / 110 + b.f * 9) * 3.2;
    if (sx < -20 || sx > LEBAR + 20) continue;
    g.strokeStyle = b.w; g.beginPath(); g.moveTo(sx - 5, sy - 2 - k); g.lineTo(sx, sy); g.lineTo(sx + 5, sy - 2 - k); g.stroke();
    lonjong(...P(x, y, 0), 3, 1.2, '#0002');
  }
}
function gambarNpc(n, t) {
  if ((n.jenis === 'pedagang' || n.jenis === 'pindahan' || n.jenis === 'dinas') && n.a < 1) { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.max(0, n.a); n.a = n.a ?? 1; try { gambarNpc2(n, t); } finally { g.globalAlpha = a0; } return; }
  gambarNpc2(n, t);
}
function gambarNpc2(n, t) {
  const [x, y] = n.jenis === 'pelari' ? P(n.px, n.py) : P(n.px + .5, n.py + .5);
  let yy = y, xx = x, pose = n.jenis === 'pelari' || n.rute?.length ? 1 + Math.floor(t / (n.jenis === 'pelari' ? 130 : 160)) % 2 : 0;
  n.sx = x; n.sy = y;
  if (n.jenis === 'anak') {
    if (n.peran === 'ayun') { const i = n.id === 'anak0' ? 0 : 1, ay = Math.sin(FASE.ayun + i * 1.7) * .7; [xx, yy] = P(AYUN[0] + .5 + i * .9, AYUN[1] + .9 + ay, 8 + Math.abs(ay) * 2); yy += 6; pose = 3; n.px = AYUN[0] + .5 + i * .9 - .5; n.py = AYUN[1] + .9 + ay - .5; }
    else if (n.peran === 'jungkat') { const i = n.id === 'anak2' ? 0 : 1, a = Math.sin(FASE.jung) * 5; [xx, yy] = i ? P(JUNGKAT[0] + 1.8, JUNGKAT[1] + 1.2, 3) : P(JUNGKAT[0] + .2, JUNGKAT[1] + .8, 3); yy += (i ? a : -a) - 4; pose = 3; n.px = JUNGKAT[0] + (i ? 1.3 : -.3); n.py = JUNGKAT[1] + .7; }
    else if (n.peran === 'putar') { const s = FASE.putar + 1; [xx, yy] = P(PUTAR[0] + 1, PUTAR[1] + 1, 5); xx += Math.cos(s) * 13; yy += Math.sin(s) * 6.5 - 2; pose = 3; n.px = PUTAR[0] + .5; n.py = PUTAR[1] + .5; }
    else if (!n.rute.length) yy += -Math.abs(Math.sin(t / 260 + n.no)) * 3;
  }
  if (n.jenis === 'pelari') yy += -Math.abs(Math.sin(t / 130 + n.no)) * 2;
  n.sx = xx; n.sy = yy;
  const k = n.skala; lonjong(xx, y, 8 * k, 3.5 * k, '#0004'); g.imageSmoothingEnabled = false;
  g.drawImage(sprite(n, n.belakang, pose), xx - 10 * k, yy - 31 * k, 20 * k, 32 * k); g.imageSmoothingEnabled = true;
  if (n.jenis === 'pedagang') gerobakGambar(n, xx, yy, t);
  if (n.jenis === 'petugas' && /^Satpam/.test(n.peranKerja || n.nama)) { g.fillStyle = '#ffd166'; g.fillRect(xx - 3, yy - 20 * k, 6, 2); }
  if (n.jenis === 'petugas' && !/^Satpam/.test(n.peranKerja || n.nama) && n.id !== 'tukang') { g.fillStyle = '#f4f1de'; g.fillRect(xx + 6, yy - 17 * k, 4, 6); }
}
const AYUN = [38, 92], JUNGKAT = [39, 96], PUTAR = [44, 97], PEROSOT = [42, 94];

function gedungRapat(b, o = {}) {
  const { x, y, w, h, t } = b, cx = x + w / 2, cy = y + h / 2;
  balok(x - 2, y - .5, w + 4, h + 3.5, 0, 2, '#cfc6b0'); balok(x - 1.2, y - .3, w + 2.4, h + 2.5, 2, 4, '#d9d0ba');
  bangunan(b, { tembok: b.tembok, terang: o.terang, tanpaAtap: true });
  balok(x - .4, y - .4, w + .8, h + .8, t, t + 3, '#cdbf9c'); balok(x + .3, y + .3, w - .6, h - .6, t + 3, t + 5, '#a89a74');
  balok(cx - 5, cy - 3.5, 10, 7, t + 5, t + 14, '#efe6d2'); for (const dx of [-5, 4.6]) for (const dy of [-3.5, 3.1]) balok(cx + dx, cy + dy, .4, .4, t + 5, t + 14, '#faf5e6');
  for (const dx of [-12, 12]) balok(cx + dx - 2.5, cy - 2.5, 5, 5, t + 5, t + 11, '#efe6d2'), balok(cx + dx - 3, cy - 3, 6, 6, t + 11, t + 13, '#cdbf9c');
  // serambi berpilar di depan
  const n = 12, jarak = (w - 3) / (n - 1);
  balok(x + 1, y + h + .1, w - 2, 1.4, 4, 6, '#e2d8c1');
  for (let i = 0; i < n; i++) balok(x + 1.5 + i * jarak, y + h + .4, .7, .7, 6, t - 8, '#faf5e6');
  balok(x + .6, y + h + .1, w - 1.2, 1.7, t - 8, t - 4, '#e2d8c1'); balok(x + .2, y + h, w - .4, 2, t - 4, t - 2, '#cdbf9c');
  // kubah di tengah atap
  const [a, c] = P(cx, cy, t + 14);
  lonjong(a, c + 4, 72, 31, '#0002'); g.fillStyle = '#b9a56a'; g.beginPath(); g.ellipse(a, c, 64, 28, 0, 0, Math.PI); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = gelapkan('#e9d28a', 1 - i * .06); g.beginPath(); g.ellipse(a, c - 4 - i * 6, 60 - i * 8, 26 - i * 3.4, 0, Math.PI, 0); g.fill(); }
  g.fillStyle = '#f2e2a4'; g.beginPath(); g.ellipse(a, c - 38, 14, 6, 0, Math.PI, 0); g.fill(); g.fillStyle = '#8a7a4a'; g.fillRect(a - 2, c - 52, 4, 14);
  g.fillStyle = '#e63946'; g.fillRect(a + 2, c - 52, 12, 4); g.fillStyle = '#fff'; g.fillRect(a + 2, c - 48, 12, 4);
  // tiang bendera merah putih di halaman
  for (const fx of [x + 2, x + w - 2]) { const [px, py] = P(fx, y + h + 4, 0); g.fillStyle = '#9aa5b1'; g.fillRect(px - 1, py - 70, 2, 70); g.fillStyle = '#e63946'; g.fillRect(px + 1, py - 70, 16, 5); g.fillStyle = '#fff'; g.fillRect(px + 1, py - 65, 16, 5); }
}
function tamanGambar(T, t, malam, j) {
  T(KOLAM.x, KOLAM.y, KOLAM.w, KOLAM.h, () => ikanKolam(t));
  T(AIR2.x, AIR2.y, AIR2.w, AIR2.h, () => airMancur2(t));
  T(AYUN[0], AYUN[1], 2, 2, () => ayunan(AYUN[0], AYUN[1], t));
  T(PEROSOT[0], PEROSOT[1], 2.2, 1.4, () => perosotan(PEROSOT[0], PEROSOT[1]));
  T(JUNGKAT[0], JUNGKAT[1], 2, 2, () => jungkat(JUNGKAT[0], JUNGKAT[1], t));
  T(PUTAR[0], PUTAR[1], 2, 2, () => komidiPutar(PUTAR[0], PUTAR[1], t));
  T(BURUNG.x, BURUNG.y, BURUNG.w, BURUNG.h, () => kandangBurung(t, malam));
  T(BERINGIN.x - 1, BERINGIN.y - 1, 4, 4, () => beringin(t));
  for (const [x, y, c] of TIKAR) T(x - .4, y - .4, 1.4, 1.4, () => tikarPiknik(x, y, c));
  for (const [x, y] of TONG) T(x - .3, y - .3, .6, .6, () => tong(x, y));
  for (const s of SAMPAH) T(s.x - .2, s.y - .2, .4, .4, () => sampah(s));
  const pb = NPC.find(n => n.id === 'bersih'); if (pb?.aktif) T(pb.px + .33, pb.py + .33, .4, .4, () => alatBersih(pb, t));
  for (const id of ['tukang', 'ronda']) { const q = NPC.find(n => n.id === id); if (q?.aktif) T(q.px + .33, q.py + .33, .4, .4, () => alatJaga(q, t, malam)); }
  for (const n of NPC) if (n.aktif && n.jenis !== 'hewan' && !n.sembunyi) T((n.jenis === 'pelari' ? n.px - .5 : n.px) + .3, (n.jenis === 'pelari' ? n.py - .5 : n.py) + .3, .4, .4, () => gambarNpc(n, t));
}
