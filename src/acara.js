// Papan pengumuman: dirangkai otomatis dari data yang sudah ada (putusan rapat, jadwal, dadakan, mahasiswa, acara hari ini). Tanpa perawatan manual.
const PAPAN = { x: 0, y: 0, siap: false };
function tempatPapan() {   // cari petak bebas di trotoar dekat pintu masuk, bukan di aspal
  if (PAPAN.siap) return; PAPAN.siap = true;
  for (let r = 0; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) {
    const x = LOT.x - 4 + dx, y = LOT.y - 3 + dy; if (ASPAL_CELL.has(x + ',' + y) || ASPAL_CELL.has((x + 1) + ',' + y)) continue;
    const c = sekitar([x, y]); if (c[0] === x && c[1] === y) { PAPAN.x = x; PAPAN.y = y; return; }
  }
  PAPAN.x = LOT.x - 4; PAPAN.y = LOT.y - 3;
}
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ringkas = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

function jadwalBerikut(j) {
  if (mingguan()) return 'Hari Minggu libur, tidak ada rapat terjadwal.';
  const s = RAPAT.find(r => j < r);
  const fmt = r => { const h = Math.floor(r), m = Math.round((r - h) * 60); return String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0') + ' WIB'; };
  return s ? 'Rapat berikutnya pukul ' + fmt(s) + '.' : 'Rapat hari ini sudah selesai. Besok mulai pukul ' + fmt(RAPAT[0]) + '.';
}

function daftarPengumuman() {
  const j = jamWIB(), out = [];
  if (typeof acaraHariIni === 'function') for (const a of acaraHariIni(j)) out.push({ ikon: a.ikon || '🎉', judul: a.judul, teks: a.teks });
  if (dadakan) out.push({ ikon: '🚨', judul: 'Rapat dadakan', teks: ringkas(dadakan.topik, 140) + ' (peserta dipanggil ke Gedung Rapat Utama).' });
  out.push({ ikon: '🕘', judul: 'Jadwal rapat', teks: jadwalBerikut(j) });
  if (state.siklus) {
    const p = { acc: 'disetujui Rektor', revisi: 'diminta revisi', tolak: 'ditolak' }[state.putusan] || state.putusan || 'dibahas';
    out.push({ ikon: '📜', judul: 'Putusan rapat terakhir', teks: ringkas(state.tema, 80) + ': ' + p + '. ' + ringkas(state.ringkasan, 200) });
  }
  out.push({ ikon: '🚛', judul: 'Truk sampah', teks: 'Tiga truk sampah berkeliling mengosongkan kontainer di pinggir jalan Senin sampai Sabtu, berangkat pukul 07.00 dan 13.00, lalu membawanya ke TPS di pojok tenggara. Di sana sampah dipilah, didaur ulang, dan sisanya dibakar. Buang sampah pada tempatnya ya.' },
    { ikon: '📚', judul: 'Jadwal kuliah', teks: 'Senin sampai Jumat, pukul 08.00 sampai 10.30 dan 13.00 sampai 15.30. Para dosen mengajar di gedung prodinya masing-masing.' });
  { // acara bulanan BEM, bergilir menurut minggu dalam bulan
    const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 420) * 60000), minggu = Math.min(3, Math.floor((d.getDate() - 1) / 7)), bln = d.toLocaleDateString('id-ID', { month: 'long' });
    const E = [['🛍', 'Bazar Koperasi', 'Bazar mahasiswa di depan Koperasi, ada jajanan dan kerajinan.'], ['🎤', 'Seminar BEM', 'Seminar terbuka di Auditorium, topiknya dipilih dari putusan rapat terakhir.'], ['🏀', 'Turnamen antarfakultas', 'Pertandingan persahabatan di GOR Kampus, penonton boleh datang.'], ['🧹', 'Kampus Bersih', 'Kerja bakti bersama OB di taman dan sekitar kafe, lalu piknik di bawah beringin.']][minggu];
    out.push({ ikon: E[0], judul: `${E[1]} (minggu ke-${minggu + 1} ${bln})`, teks: `${E[2]} Diselenggarakan BEM bersama Bella dan Fajar.` });
  }
  const lulus = skills.filter(s => s.status === 'disetujui').length, proses = skills.filter(s => s.status === 'diusulkan').length;
  if (skills.length) out.push({ ikon: '🎓', judul: 'Mahasiswa', teks: `${mhs.length || skills.length} mahasiswa terdaftar${lulus ? `, ${lulus} sudah lulus dan jadi PT` : ''}${proses ? `, ${proses} sedang diperiksa` : ''}.` });
  const c = Cuaca.kini(); out.push({ ikon: '🌤', judul: 'Cuaca kampus', teks: (c.suhu != null ? Math.round(c.suhu) + '°C, ' : '') + (c.hujan > .3 ? 'hujan, anak-anak dan pelari masuk dulu.' : 'aman buat jalan-jalan di taman.') });
  return out;
}

function bukaPengumuman() {
  const p = $('#umum'), ul = p.querySelector('ul'); ul.textContent = '';
  for (const a of daftarPengumuman()) {
    const li = document.createElement('li'), b = document.createElement('b'), d = document.createElement('div');
    b.textContent = a.ikon + ' ' + a.judul; d.textContent = a.teks; li.append(b, d); ul.append(li);
  }
  p.querySelector('p').textContent = NAMA_HARI[new Date(Date.now() + 7 * 36e5).getUTCDay()] + ' · diperbarui otomatis dari rapat dan data kampus';
  tutupPanel('rapat', 'skill', 'komando', 'tamu', 'tanya'); p.hidden = false; misiTandai('papan');
}

function papanKampus(x, y, t) {
  const [a, b] = P(x, y), isi = daftarPengumuman()[0];
  lonjong(a, b + 2, 30, 8, '#0004');
  balok(x - .55, y - .1, .25, .25, 0, 16, '#6b4f2f'); balok(x + .95, y - .1, .25, .25, 0, 16, '#6b4f2f');
  const [l, r] = [P(x - .6, y), P(x + 1.25, y)];
  g.fillStyle = '#3b2a18'; g.fillRect(l[0] - 3, l[1] - 36, 66, 30);
  g.fillStyle = '#17352a'; g.fillRect(l[0], l[1] - 33, 60, 24);
  g.fillStyle = '#f7e7b2'; g.font = '700 7px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PENGUMUMAN', l[0] + 30, l[1] - 28);
  g.fillStyle = '#ffffffcc'; g.font = '500 6px Inter, system-ui, sans-serif';
  const s = ringkas(isi?.judul || 'Kampus AIFesta', 22), geser = Math.sin(t / 900) * 1.5;
  g.fillText(s, l[0] + 30 + geser, l[1] - 18);
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffd166', '#ef476f', '#06d6a0'][i]; g.fillRect(l[0] + 6 + i * 18, l[1] - 14, 10, 3); }
}
function acaraGambar(T, t, malam, j) {
  tempatPapan(); dekorGambar(T, t, j); if (acaraNow) panggungAcara(T, acaraNow, t, j);
  T(PAPAN.x, PAPAN.y, 1.6, .6, () => papanKampus(PAPAN.x, PAPAN.y, t));
}

// ================= Kalender acara & hari besar (otomatis, tanpa perawatan) =================
const FMT_TGL = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' });
const FMT_HIJRI = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'numeric' });
const tglWIB = () => { const [y, m, d] = FMT_TGL.format(new Date()).split('-').map(Number); return { y, m, d }; };
const hariIdx = () => { const q = QS.get('hari'); if (q) return { minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6 }[q] ?? 1; return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(FMT_HARI.format(new Date())); };
function hijri() { try { const p = FMT_HIJRI.formatToParts(new Date()); return { d: +p.find(x => x.type === 'day').value, m: +p.find(x => x.type === 'month').value }; } catch { return { d: 0, m: 0 }; } }
const HARI_BESAR = {
  merdeka: { nama: 'Bulan Kemerdekaan', ikon: '🇮🇩', teks: 'Kampus berhias bendera dan umbul-umbul merah putih.' },
  natal: { nama: 'Suasana Natal', ikon: '🎄', teks: 'Pohon Natal dan lampu hias menyala di plaza.' },
  tahunbaru: { nama: 'Pergantian Tahun', ikon: '🎆', teks: 'Kembang api di atas plaza kampus.' },
  ramadan: { nama: 'Bulan Ramadan', ikon: '🌙', teks: 'Lampion menghiasi plaza, jam kerja terasa lebih tenang.' },
  lebaran: { nama: 'Hari Raya Idulfitri', ikon: '🕌', teks: 'Selamat Idulfitri! Ketupat dan lampion menghiasi kampus.' },
};
function hariBesar() {
  const q = QS.get('dekor'); if (q) return { id: q, ...HARI_BESAR[q] };
  const { m, d } = tglWIB(), h = hijri(); let id = null;
  if (m === 8) id = 'merdeka'; else if (m === 12 && d >= 15 && d <= 26) id = 'natal';
  else if ((m === 12 && d === 31) || (m === 1 && d === 1)) id = 'tahunbaru';
  else if (h.m === 9) id = 'ramadan'; else if (h.m === 10 && h.d <= 3) id = 'lebaran';
  return id ? { id, ...HARI_BESAR[id] } : null;
}
const EVENTS = [
  { id: 'upacara', nama: 'Upacara Bendera', ikon: '🚩', hari: 1, mulai: 7.0, selesai: 7.6, teks: 'Seluruh warga kampus berbaris di lapangan.' },
  { id: 'lomba', nama: 'Lomba Antar Divisi', ikon: '🏆', hari: 5, mulai: 15.0, selesai: 15.9, teks: 'Tarik tambang antar divisi di lapangan, semua boleh menonton.' },
  { id: 'wisuda', dalam: 'auditorium', nama: 'Wisuda Mahasiswa', ikon: '🎓', hari: 6, mulai: 10.0, selesai: 11.2, teks: 'Mahasiswa yang lulus memakai toga dan diwisuda Rektor di Auditorium.' },
];
function acaraAktif(j) {
  const o = QS.get('acara'); if (o) return EVENTS.find(e => e.id === o) || null;
  const { m, d } = tglWIB();
  if (m === 8 && d === 17 && j >= 8 && j < 9) return { ...EVENTS[0], nama: 'Upacara HUT Kemerdekaan RI', hariBesar: true, mulai: 8, selesai: 9 };
  if (mingguan()) return null;
  const h = hariIdx();
  return EVENTS.find(e => e.hari === h && j >= e.mulai && j < e.selesai) || null;
}
function acaraHariIni(j) {
  const out = [], a = acaraAktif(j), hb = hariBesar();
  if (a) out.push({ ikon: a.ikon, judul: a.nama + ' (sedang berlangsung)', teks: a.teks });
  if (hb) out.push({ ikon: hb.ikon, judul: hb.nama, teks: hb.teks });
  const h = hariIdx(), f = t => String(Math.floor(t)).padStart(2, '0') + '.' + String(Math.round((t % 1) * 60)).padStart(2, '0');
  for (let k = 0; k < 7 && !a; k++) {
    const e = EVENTS.find(x => x.hari === (h + k) % 7 && (k > 0 || j < x.mulai)); if (!e) continue;
    if (k === 0 || e) { out.push({ ikon: '📅', judul: 'Acara berikutnya', teks: `${e.nama}, ${k === 0 ? 'hari ini' : k === 1 ? 'besok' : NAMA_HARI[(h + k) % 7]} pukul ${f(e.mulai)} WIB.` }); break; }
  }
  return out;
}

// ---- perilaku warga saat acara ----
const semuaWarga = () => warga.concat(mhs);
function slotAcara(a, ev) {
  const i = a.slotA ?? (a.slotA = semuaWarga().indexOf(a));
  if (ev.id === 'lomba') { const k = i >> 1; return sekitar([Math.round(LAP.x + 1 + (i % 2) * 10 + k % 3 * 1.2), Math.round(LAP.y + 4 + Math.floor(k / 3) * 1.3)]); }
  return sekitar([Math.round(LAP.x + 2 + (i % 8) * 1.4), Math.round(LAP.y + 5 + Math.floor(i / 8) * 1.5)]);
}
let acaraNow = null, acaraInfoId = null;
function acaraUpdate(dt, t, j) {
  const ev0 = acaraAktif(j), ev = ev0?.dalam ? null : ev0, id = ev?.id || null;   // acara 'dalam' (wisuda) berlangsung di dalam gedung, bukan di lapangan
  if (id !== (acaraNow?.id || null) || (ev0?.id || null) !== acaraInfoId) {
    acaraInfoId = ev0?.id || null; const lamaId = acaraNow?.id || null;
    acaraNow = ev;
    for (const a of semuaWarga()) if (!a.kendali && !a.rapat && !a.dadakan && !a.komut && a !== tur?.ayu) { a.rute = []; a.diam = 0; a.dalam = null; a.duduk = null; if (!ev) a.diam = acak(5000); }
    const bar = $('#acaraInfo');
    if (ev0) { bar.textContent = ev0.ikon + ' ' + ev0.nama + ' sedang berlangsung di ' + (ev0.dalam ? 'Auditorium' : 'lapangan kampus'); bar.hidden = false; } else bar.hidden = true;
  }
}

// ---- gambar ----
function untai(x1, y1, x2, y2, n, hiasan, t, tinggi = 26, kendur = 7) {
  const [a, b] = P(x1, y1), [c, d] = P(x2, y2);
  g.strokeStyle = '#5a4a3a'; g.lineWidth = 1; g.beginPath();
  const pt = u => [a + (c - a) * u, b - tinggi + (d - b) * u + Math.sin(u * Math.PI) * kendur];
  g.moveTo(...pt(0)); for (let k = 1; k <= 20; k++) g.lineTo(...pt(k / 20)); g.stroke();
  for (let k = 0; k < n; k++) { const [x, y] = pt((k + .5) / n); hiasan(x, y, k, t); }
}
const bendera = (x, y, k) => { g.fillStyle = k % 2 ? '#f4f4f4' : '#d62828'; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x, y + 9); g.closePath(); g.fill(); };
const lampion = (x, y, k, t) => { const w = .75 + .25 * Math.sin(t / 400 + k); g.fillStyle = `rgba(255,${170 + k % 3 * 30},70,${w})`; g.fillRect(x - 2.5, y + 1, 5, 7); g.fillStyle = '#ffb34733'; g.beginPath(); g.arc(x, y + 4, 8, 0, 7); g.fill(); };
const ketupat = (x, y, k) => { g.fillStyle = k % 2 ? '#6bbf59' : '#2f8f46'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 5); g.lineTo(x, y + 10); g.lineTo(x - 4, y + 5); g.closePath(); g.fill(); };
const lampuNatal = (x, y, k, t) => { g.fillStyle = ['#ff4d4d', '#ffd93d', '#4dd0ff', '#7cff6b'][(k + Math.floor(t / 500)) % 4]; g.beginPath(); g.arc(x, y + 3, 2.4, 0, 7); g.fill(); };

function pohonNatal(x, y, t) {
  const [sx, sy] = P(x, y);
  lonjong(sx, sy + 2, 22, 7, '#0005'); g.fillStyle = '#5b3a1e'; g.fillRect(sx - 3, sy - 8, 6, 9);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#1f7a3d' : '#2a9650'; g.beginPath(); g.moveTo(sx, sy - 54 + i * 8); g.lineTo(sx + 20 - (3 - i) * 3, sy - 14 + i * 1 - (3 - i) * 5 + 8); g.lineTo(sx - 20 + (3 - i) * 3, sy - 14 + i * 1 - (3 - i) * 5 + 8); g.closePath(); g.fill(); }
  for (let k = 0; k < 14; k++) { const u = k / 14, yy = sy - 50 + u * 40, ww = 4 + u * 15; g.fillStyle = ['#ff4d4d', '#ffd93d', '#4dd0ff'][(k + Math.floor(t / 450)) % 3]; g.beginPath(); g.arc(sx + Math.sin(k * 2.4) * ww, yy, 1.8, 0, 7); g.fill(); }
  g.fillStyle = '#ffe066'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, an = k * Math.PI / 5 - Math.PI / 2; g.lineTo(sx + Math.cos(an) * r, sy - 57 + Math.sin(an) * r); } g.closePath(); g.fill();
}
function kembangApi(x, y, t) {
  const [sx, sy] = P(x, y);
  for (let b = 0; b < 4; b++) {
    const ph = ((t / 2400) + b * .27) % 1, cx = sx + (b - 1.5) * 70 + Math.sin(b * 5) * 20, cy = sy - 110 - (b % 2) * 30, warna = ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'][b];
    if (ph < .25) { g.fillStyle = '#fff'; g.fillRect(cx, cy + (1 - ph / .25) * 90, 2, 5); continue; }
    const u = (ph - .25) / .75; g.strokeStyle = warna; g.globalAlpha = 1 - u; g.lineWidth = 1.6;
    for (let k = 0; k < 16; k++) { const an = k / 16 * Math.PI * 2, r0 = u * 34, r1 = u * 34 + 6; g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0 + u * u * 14); g.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1 + u * u * 14); g.stroke(); }
    g.globalAlpha = 1;
  }
}
function dekorGambar(T, t, j) {
  const hb = hariBesar(); if (!hb) return;
  const x1 = PLAZA.x + 1, x2 = PLAZA.x + PLAZA.w - 1, y = PLAZA.y + .2, y2 = PLAZA.y + PLAZA.h - .2, tengah = PLAZA.x + PLAZA.w / 2;
  const hias = { merdeka: bendera, ramadan: lampion, lebaran: (x, yy, k, tt) => k % 2 ? ketupat(x, yy, k) : lampion(x, yy, k, tt), natal: lampuNatal, tahunbaru: lampuNatal }[hb.id];
  T(tengah, y, .1, .1, () => { untai(x1, y, x2, y, 22, hias, t); untai(x1, y2, x2, y2, 22, hias, t, 22, 6); });
  if (hb.id === 'natal') T(tengah, PLAZA.y + 3, 1, 1, () => pohonNatal(tengah, PLAZA.y + 3, t));
  if (hb.id === 'tahunbaru' && (j >= 20 || j < 3 || QS.get('dekor'))) T(tengah, PLAZA.y + 3, 1, 1, () => kembangApi(tengah, PLAZA.y + 2, t));
  if (hb.id === 'merdeka') for (const x of [x1 + 2, x2 - 2]) T(x, PLAZA.y + 2, .3, .3, () => tiangBendera(x, PLAZA.y + 2, 1, t));
}
function tiangBendera(x, y, naik, t) {
  const [sx, sy] = P(x, y); lonjong(sx, sy + 1, 8, 3, '#0005');
  g.fillStyle = '#cfcfcf'; g.fillRect(sx - 1, sy - 62, 2, 62); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(sx, sy - 63, 2.4, 0, 7); g.fill();
  const fy = sy - 8 - naik * 46, gel = Math.sin(t / 250) * 1.6;
  g.fillStyle = '#d62828'; g.beginPath(); g.moveTo(sx + 1, fy); g.quadraticCurveTo(sx + 14, fy + gel, sx + 26, fy + 1); g.lineTo(sx + 26, fy + 7); g.quadraticCurveTo(sx + 14, fy + 6 + gel, sx + 1, fy + 7); g.fill();
  g.fillStyle = '#f7f7f7'; g.beginPath(); g.moveTo(sx + 1, fy + 7); g.quadraticCurveTo(sx + 14, fy + 6 + gel, sx + 26, fy + 7); g.lineTo(sx + 26, fy + 13); g.quadraticCurveTo(sx + 14, fy + 12 + gel, sx + 1, fy + 13); g.fill();
}
function panggungAcara(T, ev, t, j) {
  const cx = LAP.x + LAP.w / 2, y0 = LAP.y + 1.2, frac = Math.min(1, Math.max(0, (j - ev.mulai) / Math.max(.05, ev.selesai - ev.mulai)));
  if (ev.id === 'upacara') T(cx, y0, .3, .3, () => tiangBendera(cx, y0, Math.min(1, frac * 3), t));
  if (ev.id === 'lomba') {
    const kiri = P(LAP.x + 3, LAP.y + 8.5), kanan = P(LAP.x + 11, LAP.y + 8.5), geser = Math.sin(t / 1800) * 26;
    T(cx, LAP.y + 8.5, .2, .2, () => {
      g.strokeStyle = '#a9743a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(kiri[0], kiri[1] - 6); g.lineTo(kanan[0], kanan[1] - 6); g.stroke();
      const mx = (kiri[0] + kanan[0]) / 2 + geser, my = (kiri[1] + kanan[1]) / 2 - 6; g.fillStyle = '#e63946'; g.fillRect(mx - 3, my - 3, 6, 9);
      for (const [px, w] of [[kiri[0] - 14, '#2a6fdb'], [kanan[0] + 14, '#e0a800']]) { g.fillStyle = '#5a4a3a'; g.fillRect(px, my - 36, 2, 36); g.fillStyle = w; g.fillRect(px + 2, my - 36, 18, 11); }
    });
  }
  if (ev.id === 'wisuda') T(cx, y0, 1, .5, () => {
    const [sx, sy] = P(cx, y0); g.fillStyle = '#7a1f2b'; g.fillRect(sx - 52, sy - 42, 104, 34); g.fillStyle = '#f7d774'; g.fillRect(sx - 52, sy - 44, 104, 3);
    g.fillStyle = '#fff4d6'; g.font = '700 11px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WISUDA', sx, sy - 30); g.font = '500 7px Inter, system-ui, sans-serif'; g.fillText('Kampus AIFesta', sx, sy - 19);
    for (const dx of [-62, 62]) for (let k = 0; k < 3; k++) { g.fillStyle = ['#ff5d8f', '#ffd93d', '#6ee7ff'][k]; g.beginPath(); g.arc(sx + dx + (k - 1) * 6, sy - 48 - k % 2 * 8 + Math.sin(t / 600 + k) * 2, 5, 0, 7); g.fill(); }
    g.fillStyle = '#c9a24a'; g.fillRect(sx - 12, sy - 6, 24, 6);
  });
  if (ev.id === 'wisuda') for (const m of mhs) if (m.sx !== undefined && !m.dalam && (QS.get('acara') || tahapMahasiswa(m.skill).toga)) T(m.px + .3, m.py + .3, .3, .3, () => { g.fillStyle = '#111'; g.fillRect(m.sx - 6, m.sy - 36, 12, 3); g.fillRect(m.sx - 4, m.sy - 33, 8, 3); g.fillStyle = '#f7d774'; g.fillRect(m.sx + 5, m.sy - 35, 1.5, 6); });
}
