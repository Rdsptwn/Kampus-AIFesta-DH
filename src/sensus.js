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
  const pakai = new Set(warga.filter(a => a.rumah).map(a => a.rumah.idx)), sisa = RUMAH.filter(r => !pakai.has(r.idx));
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
  const hit = { dosen: warga.length, mhs: mhs.length, petugas: 0, pelajar: 0, pedagang: 0 };
  for (const n of NPC) { if (n.jenis === 'hewan') continue; if (n.jenis === 'anak') hit.pelajar++; else if (n.jenis === 'pedagang') hit.pedagang++; else hit.petugas++; }
  return `Sensus: ${hit.dosen} dosen dan staf, ${hit.mhs} mahasiswa, ${hit.petugas} petugas, ${hit.pelajar} pelajar, ${hit.pedagang} pedagang keliling. Semua punya nama, kerja, dan rumah.`;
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
