// Semua sprite dibuat lewat kode (tanpa aset pihak lain).
const CACHE = new Map();
function gelapkan(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = s => Math.max(0, Math.min(255, Math.round((n >> s & 255) * f)));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
// karakter 20x32 px: depan/belakang, 3 pose (diam, langkah kiri, langkah kanan), duduk
function sprite(o, belakang, pose) {
  const kunci = [o.id, o.baju, belakang, pose].join();
  if (CACHE.has(kunci)) return CACHE.get(kunci);
  const c = document.createElement('canvas'); c.width = 20; c.height = 32;
  const x = c.getContext('2d');
  const r = (a, b, w, h, warna) => { x.fillStyle = warna; x.fillRect(a, b, w, h); };
  const n = o.no, kulit = ['#f6cba0', '#e8b084', '#d69a6b', '#f1c08f'][n % 4];
  const rambut = ['#24160f', '#4a2c19', '#15151f', '#6d3b1c', '#8a8a96'][o.id === 'fesa' ? 4 : n % 4];
  const perempuan = o.p ?? ['festi','sinta','wulan','risti','rara','laras','nadia','ayu','nala'].includes(o.id);
  const baju = o.baju, teduh = gelapkan(baju, .72), terang = gelapkan(baju, 1.25);
  const duduk = pose === 3, kiri = pose === 1 ? 2 : 0, kanan = pose === 2 ? 2 : 0;
  // kaki dan sepatu
  const celana = '#2b2f4e';
  if (duduk) { r(6, 23, 8, 4, celana); r(6, 27, 3, 2, '#14121f'); r(11, 27, 3, 2, '#14121f'); }
  else {
    r(6, 23, 3, 7 - kiri, celana); r(11, 23, 3, 7 - kanan, celana); r(8, 23, 1, 2, celana); r(11, 23, 1, 2, celana);
    r(5, 29 - kiri, 4, 2, '#14121f'); r(11, 29 - kanan, 4, 2, '#14121f');
  }
  // badan dan lengan
  r(5, 15, 10, 9, baju); r(5, 15, 2, 9, terang); r(13, 15, 2, 9, teduh); r(5, 22, 10, 2, teduh);
  r(3, 16, 2, 6 + (kanan ? 1 : 0), teduh); r(15, 16, 2, 6 + (kiri ? 1 : 0), teduh);
  r(3, 22 + (kanan ? 1 : 0), 2, 2, kulit); r(15, 22 + (kiri ? 1 : 0), 2, 2, kulit);
  if (!belakang) {
    r(8, 15, 4, 2, '#fff'); r(9, 17, 2, 5, o.id === 'nala' ? '#b9c2d0' : '#f4d06f');
  }
  // kepala
  r(8, 13, 4, 3, gelapkan(kulit, .85));
  r(5, 3, 10, 11, kulit); r(4, 6, 1, 5, kulit); r(15, 6, 1, 5, kulit); r(13, 5, 2, 8, gelapkan(kulit, .9));
  if (belakang) { r(5, 2, 10, 10, rambut); r(4, 4, 12, 6, rambut); if (perempuan) r(4, 9, 12, 8, rambut); }
  else {
    r(5, 1, 10, 4, rambut); r(4, 3, 2, 5, rambut); r(14, 3, 2, 5, rambut); r(6, 5, 4, 1, rambut); r(7, 1, 5, 1, gelapkan(rambut, 1.7));
    if (perempuan) { r(3, 5, 2, 11, rambut); r(15, 5, 2, 11, rambut); }
    r(7, 8, 2, 2, '#fff'); r(11, 8, 2, 2, '#fff'); r(8, 8, 1, 2, '#1d1b2e'); r(11, 8, 1, 2, '#1d1b2e');
    r(9, 12, 2, 1, '#a4514a'); r(6, 11, 1, 1, '#f09a8c'); r(13, 11, 1, 1, '#f09a8c');
    if (['fesa', 'hendra', 'arya', 'nala'].includes(o.id)) { x.strokeStyle = '#1d1b2e'; x.strokeRect(6.5, 7.5, 3, 3); x.strokeRect(10.5, 7.5, 3, 3); }
  }
  if (o.id === 'fesa') { r(4, 1, 12, 2, '#14121f'); r(6, 0, 8, 1, '#14121f'); r(15, 2, 1, 4, '#f4d06f'); }
  // garis tepi otomatis
  const img = x.getImageData(0, 0, 20, 32), d = img.data, isi = i => d[i * 4 + 3] === 255;
  const tepi = [];
  for (let i = 0; i < 640; i++) if (!d[i * 4 + 3] && ((i % 20 && isi(i - 1)) || (i % 20 < 19 && isi(i + 1)) || (i >= 20 && isi(i - 20)) || (i < 620 && isi(i + 20)))) tepi.push(i);
  for (const i of tepi) d.set([22, 18, 34, 235], i * 4);
  x.putImageData(img, 0, 0);
  CACHE.set(kunci, c);
  return c;
}
