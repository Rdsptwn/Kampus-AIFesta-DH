// Sensus penduduk: semua orang di kota punya nama, pekerjaan, tempat kerja, dan alamat.
// Juga pedagang keliling bernama dan penumpang kereta yang berasal dari kota lain.
const SENSUS = { daftar: [] };
const SENSUS_ANAK = [['Rani', 'Pelajar SD kelas 3'], ['Bima', 'Pelajar SD kelas 5'], ['Salsa', 'Pelajar SD kelas 2'], ['Dimas', 'Pelajar SD kelas 4'], ['Nadia', 'Pelajar SD kelas 1'], ['Fajar', 'Pelajar SD kelas 6'], ['Putri', 'Pelajar SD kelas 3'], ['Arif', 'Pelajar SD kelas 5']];
const SENSUS_NPC = {
  pelari0: ['Pak Anto', 'Pensiunan guru, olahraga lari tiap pagi'], pelari1: ['Bu Wati', 'Pemilik warung dan ibu rumah tangga'], pelari2: ['Mbak Ika', 'Karyawan Koperasi Kampus'],
  petugas0: ['Pak Sutrisno', 'Satpam, Gedung Rapat Utama'], petugas1: ['Pak Joko', 'Satpam, Gedung Rapat Utama'], petugas2: ['Bu Maya', 'Protokol, Gedung Rapat Utama'], petugas3: ['Pak Dedi', 'Protokol, Gedung Rapat Utama'],
  petugas4: ['Bu Ratna', 'Pengurus rumah tangga Gedung Rapat Utama'], petugas5: ['Bu Lilis', 'Pengurus tamu Gedung Rapat Utama'], petugas6: ['Mas Yoga', 'Humas kampus'], petugas7: ['Pak Slamet', 'Petugas lapangan Gedung Rapat Utama'],
  tukang: ['Pak Wahyu', 'Tukang kebun kampus'], ronda: ['Pak Gunawan', 'Satpam ronda kampus'], bersih: ['Bu Sumi', 'Petugas kebersihan taman'], penjaga: ['Pak Darmo', 'Penjaga Taman Kota'],
};
const GENERIK = /^(Anak|Pelari|Satpam|Protokol|Pengurus|Humas|Petugas|Tukang Kebun|Satpam Ronda|Petugas Kebersihan|Pak Taman)$/;
const PEDAGANG_DEF = [
  { id: 'cilok', nama: 'Pak Kuncoro', barang: 'cilok', harga: 'Rp2.000 per tusuk', teriak: 'Cilok, cilok, hangat-hangat!', baju: '#c2410c', no: 20, warna: '#fde68a', stops: [[38, 30], [34, 84], [30, 100], [104, 48]] },
  { id: 'es', nama: 'Bu Lastri', barang: 'es teh dan gorengan', harga: 'Rp3.000', teriak: 'Es teh, gorengan, silakan!', baju: '#be185d', p: true, no: 21, warna: '#fbcfe8', stops: [[104, 34], [60, 30], [38, 30], [34, 84]] },
  { id: 'bakso', nama: 'Mang Dadang', barang: 'bakso', harga: 'Rp12.000 semangkuk', teriak: 'Bakso! Baksooo!', baju: '#1d4ed8', no: 22, warna: '#fecaca', stops: [[30, 100], [60, 100], [150, 31], [208, 75]] },
  { id: 'jamu', nama: 'Mbok Parti', barang: 'jamu gendong', harga: 'Rp5.000 segelas', teriak: 'Jamu, jamu, sehat segar!', baju: '#15803d', p: true, no: 23, warna: '#bbf7d0', stops: [[75, 100], [34, 84], [104, 34], [150, 31]] },
  { id: 'kopi', nama: 'Mas Bagus', barang: 'kopi sepeda', harga: 'Rp6.000', teriak: 'Kopi keliling, ada kopi susu!', baju: '#6d28d9', no: 24, warna: '#ddd6fe', stops: [[208, 75], [38, 30], [104, 48], [60, 30]] },
];
let sensusSiap = false;
function sensusRumah() {
  const pakai = new Set(warga.filter(a => a.rumah).map(a => a.rumah.idx)), sisa = RUMAH.filter(r => r.idx < 40 && !pakai.has(r.idx));
  return n => (sisa[n % Math.max(1, sisa.length)] || RUMAH[n % RUMAH.length]);
}
function sensusInit() {
  sensusSiap = true; const rumah = sensusRumah(); let no = 0;
  const catat = (n, nama, kerja) => { const r = rumah(no++); n.nama = nama; n.alamat = 'Rumah No. ' + (r.idx + 1); n.rumahNpc = r; n.jabatan = kerja + ' · ' + n.alamat; };
  for (const n of NPC) {
    if (n.jenis === 'anak') { const [nm, kerja] = SENSUS_ANAK[+n.id.slice(4)] || ['Anak', 'Pelajar']; catat(n, nm, kerja); n.peranKerja = 'Anak'; }
    else if (SENSUS_NPC[n.id]) { const [nm, kerja] = SENSUS_NPC[n.id]; n.peranKerja = n.nama; catat(n, nm, kerja); }
    else if (n.jenis === 'ob' || n.jenis === 'musisi') { n.alamat = n.alamat || 'Mess Staf Kampus'; if (!n.jabatan) n.jabatan = (n.jenis === 'ob' ? 'Office boy outsourcing' : 'Pemusik kampus') + ' · ' + n.alamat; }
  }
  for (const d of PEDAGANG_DEF) {
    const r = rumah(no++), n = { jenis: 'pedagang', id: 'dagang' + d.id, nama: d.nama, no: d.no, p: !!d.p, baju: d.baju, px: d.stops[0][0], py: d.stops[0][1], rute: [], diam: 0, belakang: false, dalam: null, skala: 1, aktif: false, def: d, fase: 'jalan', k: 0, alamat: 'Rumah No. ' + (r.idx + 1), jabatan: 'Pedagang ' + d.barang + ' keliling · Rumah No. ' + (r.idx + 1) };
    NPC.push(n);
  }
  for (const a of [...warga, ...mhs]) SENSUS.daftar.push(a);
  SENSUS.daftar.push(...NPC.filter(n => n.jenis !== 'hewan'));
}
function sensusRingkas() {
  const hit = { dosen: warga.length, mhs: mhs.length, petugas: 0, pelajar: 0, pedagang: 0, baru: 0 };
  for (const n of NPC) { if (n.jenis === 'hewan') continue; if (n.jenis === 'anak') hit.pelajar++; else if (n.jenis === 'pedagang') hit.pedagang++; else if (n.jenis === 'pindahan') hit.baru++; else hit.petugas++; }
  return `Sensus: ${hit.dosen} dosen dan staf, ${hit.mhs} mahasiswa, ${hit.petugas} petugas, ${hit.pelajar} pelajar, ${hit.pedagang} pedagang keliling, ${hit.baru} warga baru pindahan. Semua punya nama, kerja, dan rumah.`;
}
// ---- pedagang keliling
function pedagangUpdate(dt, t, j, hujan) {
  if (!sensusSiap) { if (!warga.length || !NPC.length) return; sensusInit(); }
  for (const n of NPC) {
    if (n.jenis !== 'pedagang') continue;
    const buka = j >= 8 && j < 17.5 && !hujan; n.a = Math.max(0, Math.min(1, (n.a ?? 0) + (buka ? dt : -dt) / 2500)); n.aktif = buka || n.a > .02;
    if (!buka) { if (n.a <= .02) { n.fase = 'jalan'; n.rute = []; n.tujuan = null; const d = n.def.stops[0]; n.px = d[0]; n.py = d[1]; } continue; }
    if (n.fase === 'jalan') {
      if (!n.rute.length && !n.tujuan) { const s = n.def.stops[n.k % n.def.stops.length], c = sekitar(s); n.tujuan = c; n.rute = jalur([Math.round(n.px), Math.round(n.py)], c); if (!n.rute.length) { n.px = c[0]; n.py = c[1]; } }
      if (langkahNpc(n, dt, .0016) === false && n.tujuan) { n.fase = 'jual'; n.sampaiJual = t + 30000 + acak(20000); n.tujuan = null; n.k++; n.teriak = 0; n.belakang = false; }
    } else {
      if (t > n.teriak) { ucap.set(n, { teks: n.def.teriak, sampai: t + 3500 }); n.teriak = t + 9000 + acak(5000); pedagangPanggil(n, t); }
      if (t > n.sampaiJual) n.fase = 'jalan';
    }
  }
}
function pedagangPanggil(n, t) {   // warga dan mahasiswa yang sedang santai di dekatnya mampir membeli
  const o = [...warga, ...mhs].filter(a => !a.dalam && !a.mobil && !a.pergi && !a.rapat && !a.rute?.length && Math.hypot(a.px - n.px, a.py - n.py) < 14).slice(0, 2);
  for (const a of o) {
    a.rute = jalur([Math.round(a.px), Math.round(a.py)], sekitar([Math.round(n.px) + 1, Math.round(n.py)])); a.diam = 9000; a.beliDari = n.id;
    ucap.set(a, { teks: `Mang, beli ${n.def.barang.split(' ')[0]} ya (${n.def.harga})`, sampai: t + 4000 });
    setTimeout(() => { if (n.fase === 'jual') ucap.set(n, { teks: 'Siap, terima kasih!', sampai: performance.now() + 2500 }); }, 5000 + Math.random() * 2500);
  }
}
function gerobakGambar(n, x, y, t) {   // gerobak kecil di samping pedagang
  const d = n.def, gx = x + 14, gy = y - 2;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(gx, gy + 3, 11, 4, 0, 0, 7); g.fill();
  g.fillStyle = '#7c5a3a'; g.fillRect(gx - 9, gy - 8, 18, 9); g.fillStyle = '#a07850'; g.fillRect(gx - 9, gy - 8, 18, 3);
  g.fillStyle = '#222'; g.beginPath(); g.arc(gx - 6, gy + 2, 2.4, 0, 7); g.arc(gx + 6, gy + 2, 2.4, 0, 7); g.fill();
  g.fillStyle = d.warna; g.beginPath(); g.moveTo(gx - 11, gy - 14); g.lineTo(gx, gy - 21); g.lineTo(gx + 11, gy - 14); g.closePath(); g.fill(); g.strokeStyle = '#0004'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#5a4630'; g.fillRect(gx - .6, gy - 14, 1.2, 7);
  if (n.fase === 'jual') { g.fillStyle = '#fff'; g.font = '700 6px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(d.barang.split(' ')[0].toUpperCase(), gx, gy - 3); g.textAlign = 'left'; const u = (t / 130) % 12; g.fillStyle = '#ffffff55'; g.fillRect(gx - 3 + Math.sin(t / 250) * 1.5, gy - 12 - u * .6, 2, 2); }
}

// ---- warga baru: keluarga pindahan datang lewat stasiun, tiap dua hari satu orang, langsung menempati rumah kosong di Perumahan Tepi Sungai
// dan bekerja di tempat yang sudah ditentukan. Jadwal murni dari tanggal, jadi tidak perlu dirawat manual.
const TGL_MULAI_PINDAHAN = '2026-12-25', JEDA_PINDAHAN = 2;
const PINDAHAN_DAFTAR = [
  { nama: 'Bu Ratih', kerja: 'Perawat IGD, Rumah Sakit Kasih Sehat', tempat: 'rs', asal: 'Bandung', p: true, baju: '#2a9d8f', no: 31 },
  { nama: 'Pak Hendra', kerja: 'Polisi lalu lintas, Polsek', tempat: 'polsek', asal: 'Semarang', baju: '#1d3557', no: 32 },
  { nama: 'Mas Doni', kerja: 'Petugas pemadam kebakaran, Pos Damkar', tempat: 'damkar', asal: 'Surabaya', baju: '#b91c1c', no: 33 },
  { nama: 'Bu Mega', kerja: 'Pustakawan, Perpustakaan', tempat: 'perpus', asal: 'Yogyakarta', p: true, baju: '#7c3aed', no: 34 },
  { nama: 'Pak Fajri', kerja: 'Peneliti, Lab Data & AI', tempat: 'labdata', asal: 'Medan', baju: '#0f766e', no: 35 },
  { nama: 'Mbak Citra', kerja: 'Koki, Kafe Kampus', tempat: 'kantin', asal: 'Malang', p: true, baju: '#ea580c', no: 36 },
  { nama: 'Pak Rudi', kerja: 'Teknisi jaringan, Pusat Keamanan Siber', tempat: 'siber', asal: 'Pontianak', baju: '#0369a1', no: 37 },
  { nama: 'Bu Nirmala', kerja: 'Staf administrasi, Rektorat', tempat: 'rektorat', asal: 'Makassar', p: true, baju: '#be185d', no: 38 },
  { nama: 'Pak Teguh', kerja: 'Resepsionis, Hotel Kampus', tempat: 'hotel', asal: 'Solo', baju: '#854d0e', no: 39 },
  { nama: 'Mbak Rina', kerja: 'Dokter jaga, Rumah Sakit Kasih Sehat', tempat: 'rs', asal: 'Padang', p: true, baju: '#0d9488', no: 40 },
];
const pindahanTgl = i => new Date(Date.parse(TGL_MULAI_PINDAHAN + 'T12:00:00Z') + i * JEDA_PINDAHAN * 864e5).toISOString().slice(0, 10);
const pindahanJumlah = tgl => Math.max(0, Math.min(PINDAHAN_DAFTAR.length, Math.floor((Date.parse(tgl + 'T12:00:00Z') - Date.parse(TGL_MULAI_PINDAHAN + 'T12:00:00Z')) / 864e5 / JEDA_PINDAHAN) + 1));
function pindahanSinkron(tgl) {
  const ada = NPC.filter(n => n.jenis === 'pindahan').length;
  for (let i = ada; i < pindahanJumlah(tgl); i++) {
    const d = PINDAHAN_DAFTAR[i], r = RUMAH.find(h => h.idx === 40 + i), pintuRumah = pintu(r);
    const n = { jenis: 'pindahan', id: 'baru' + i, nama: d.nama, no: d.no, p: !!d.p, baju: d.baju, px: pintuRumah[0], py: pintuRumah[1], rute: [], diam: 0, belakang: false, dalam: null, skala: 1, aktif: false, a: 0, slot: null,
      datang: pindahanTgl(i), tempat: d.tempat, asal: d.asal, rumah: r, alamat: 'Rumah No. ' + (r.idx + 1), jabatan: d.kerja + ' · Rumah No. ' + (r.idx + 1) + ' · pindahan dari ' + d.asal };
    NPC.push(n); SENSUS.daftar.push(n);
  }
}
function pindahanUpdate(dt, t, j, hujan) {
  if (!sensusSiap) return;
  const tgl = progTgl(); pindahanSinkron(tgl);
  const libur = progLibur(tgl) || [0, 6].includes(progHari(tgl));
  for (const n of NPC) {
    if (n.jenis !== 'pindahan') continue;
    let slot = 'rumah';
    if (tgl === n.datang) slot = j < 9 ? 'belum' : j < 11.5 ? 'tiba' : j >= 17.5 && j < 19.5 && !hujan ? 'santai' : 'rumah';
    else if (!libur && j >= 7 && j < 8.2) slot = 'ke_kerja'; else if (!libur && j >= 8.2 && j < 16.5) slot = 'kerja'; else if (!libur && j >= 16.5 && j < 17.4) slot = 'pulang';
    else if (j >= (libur ? 9 : 17.4) && j < 19.5 && !hujan) slot = 'santai';
    const rumahP = () => sekitar(pintu(n.rumah)), kerjaP = () => sekitar(pintu(GEDUNG[n.tempat]));
    if (slot !== n.slot) {
      n.slot = slot; n.rute = []; n.tujuan = null; n.hilang = false;
      const mulai = (dari, ke) => { n.px = dari[0]; n.py = dari[1]; n.rute = jalur([Math.round(dari[0]), Math.round(dari[1])], ke); n.hilang = !n.rute.length; };
      if (slot === 'tiba') { mulai(sekitar(pintu(GEDUNG.stasiun)), rumahP()); ucap.set(n, { teks: `Permisi, saya ${n.nama.replace(/^(Pak|Bu|Mas|Mbak) /, '')}, warga baru pindahan dari ${n.asal}.`, sampai: t + 6000 }); }
      else if (slot === 'ke_kerja') mulai(rumahP(), kerjaP());
      else if (slot === 'pulang') mulai(kerjaP(), rumahP());
      else if (slot === 'santai') { const b = BANGKU.length ? BANGKU[acak(BANGKU.length)] : [34, 84]; mulai(rumahP(), sekitar([b[0], b[1]])); n.santaiSampai = true; }
    }
    const jalan = ['tiba', 'ke_kerja', 'pulang', 'santai'].includes(n.slot);
    if (jalan && n.rute.length) langkahNpc(n, dt, .0016);
    else if (jalan && !n.rute.length && n.slot !== 'santai') n.hilang = true;   // sudah sampai tujuan: masuk gedung atau rumah
    const target = jalan && !n.hilang ? 1 : 0;
    n.a = Math.max(0, Math.min(1, n.a + (target ? dt : -dt) / 1500)); n.aktif = n.a > .02;
  }
}

// ---- petugas dinas (polisi, medis, pemadam): tiap gedung punya pekerja di kantor (di dalam ruangan) dan pekerja lapangan yang keluar
// bergantian tiap 30 menit: patroli ke halte dan taman, latihan lari di lintasan damkar, mengecek hidran, atau jalan-jalan di taman rumah sakit.
const DINAS_DAFTAR = [
  { nama: 'Briptu Sandi', kerja: 'Polisi patroli, Polsek', gd: 'polsek', baju: '#1d3557', helm: '#0f172a', no: 41, tugas: 'patroli' },
  { nama: 'Brigadir Yuli', kerja: 'Polisi patroli, Polsek', gd: 'polsek', baju: '#1d3557', helm: '#0f172a', no: 42, p: true, tugas: 'patroli' },
  { nama: 'Bripda Fikri', kerja: 'Polisi latihan fisik, Polsek', gd: 'polsek', baju: '#1d3557', helm: '#0f172a', no: 43, tugas: 'latihan' },
  { nama: 'Danru Hasan', kerja: 'Komandan regu, Pos Damkar', gd: 'damkar', baju: '#b91c1c', helm: '#facc15', no: 44, tugas: 'latihan' },
  { nama: 'Pemadam Bayu', kerja: 'Petugas pemadam, Pos Damkar', gd: 'damkar', baju: '#b91c1c', helm: '#facc15', no: 45, tugas: 'hidran' },
  { nama: 'Pemadam Lina', kerja: 'Petugas pemadam, Pos Damkar', gd: 'damkar', baju: '#b91c1c', helm: '#facc15', no: 46, p: true, tugas: 'latihan' },
  { nama: 'Ners Sari', kerja: 'Perawat jaga, Rumah Sakit', gd: 'rs', baju: '#14b8a6', helm: null, no: 47, p: true, tugas: 'taman' },
  { nama: 'Paramedis Andi', kerja: 'Paramedis ambulans, Rumah Sakit', gd: 'rs', baju: '#16a34a', helm: '#f8fafc', no: 48, tugas: 'halte' },
  { nama: 'Paramedis Wati', kerja: 'Paramedis ambulans, Rumah Sakit', gd: 'rs', baju: '#16a34a', helm: '#f8fafc', no: 49, p: true, tugas: 'taman' },
];
function dinasInit() {
  for (const d of DINAS_DAFTAR) {
    const b = GEDUNG[d.gd], pt = sekitar(pintu(b));
    const n = { jenis: 'dinas', id: 'dinas-' + d.nama, nama: d.nama, no: d.no, p: !!d.p, baju: d.baju, helm: d.helm, px: pt[0], py: pt[1], rute: [], diam: 0, belakang: false, dalam: null, skala: 1, aktif: false, a: 0, slot: null, gd: d.gd, tugas: d.tugas, jabatan: d.kerja };
    NPC.push(n); SENSUS.daftar.push(n);
  }
}
function dinasTujuan(n) {
  const acakDari = a => a[acak(a.length)];
  if (n.tugas === 'patroli') { const h = acakDari(SM.halte); return sekitar([h.sel[0], h.sel[1] + 1]); }
  if (n.tugas === 'hidran') { const h = acakDari(HIDRAN); return sekitar([h.x, h.y]); }
  if (n.tugas === 'halte') { const h = SM.halte.find(q => /Rumah Sakit/.test(q.nama)); return sekitar([h.sel[0], h.sel[1] + 1]); }
  if (n.tugas === 'taman') return sekitar([112 + acak(14), 166 + acak(2)]);   // taman penyembuhan di belakang rumah sakit
  const T0 = TRACK; return sekitar([[T0.x + 1, T0.y + 1], [T0.x + T0.w - 2, T0.y + 1], [T0.x + T0.w - 2, T0.y + T0.h - 2], [T0.x + 1, T0.y + T0.h - 2]][acak(4)]);
}
function dinasUpdate(dt, t, j, hujan) {
  if (!sensusSiap) return;
  if (!NPC.some(n => n.jenis === 'dinas')) dinasInit();
  const blok = Math.floor(j * 2);
  for (const n of NPC) {
    if (n.jenis !== 'dinas') continue;
    const sif = j >= 6 && j < 21;   // di luar jam dinas semua di dalam gedung
    const keluar = sif && !(hujan && n.tugas !== 'latihan' && false) && hash(hashStr(n.id) + blok * 7) % 100 < 55;
    if (keluar !== n.keluar) {
      n.keluar = keluar; n.rute = [];
      if (keluar) { const pt = sekitar(pintu(GEDUNG[n.gd])); n.px = pt[0]; n.py = pt[1]; n.dituju = 0; n.rute = jalur([Math.round(n.px), Math.round(n.py)], dinasTujuan(n)); }
    }
    if (n.keluar) {
      if (n.rute.length) langkahNpc(n, dt, n.tugas === 'latihan' ? .0027 : .0016);
      else { n.diam = (n.diam || 0) + dt; if (n.diam > 9000) { n.diam = 0; n.rute = jalur([Math.round(n.px), Math.round(n.py)], dinasTujuan(n)); } }
    }
    n.a = Math.max(0, Math.min(1, n.a + (n.keluar ? dt : -dt) / 1200)); n.aktif = n.a > .02;
  }
}
