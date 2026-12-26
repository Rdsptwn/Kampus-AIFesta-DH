// Tata letak dunia: kampus di tengah, kost di barat, kawasan PT dan kampus cabang di timur, jalan raya dan perumahan dosen di selatan.
// Peta melebar ke selatan sendiri: kalau mahasiswa lulus atau PT melebihi kapasitas dasar (14 kost, 8 PT), baris lahan baru dibangun
// (index.html membaca data skill dulu dan mengisi window.KAPASITAS sebelum berkas ini dimuat).
const KAP = window.KAPASITAS || {}, KOST_DASAR = 14, PT_DASAR = 5;
// lahan kosong langsung tampil: minimal 4 baris kost dan 3 baris PT tambahan sudah disiapkan, lalu bertambah sesuai kebutuhan
const barisKost = Math.min(30, Math.max(4, KAP.kost > KOST_DASAR ? Math.ceil((KAP.kost - KOST_DASAR) / 2) + 1 : 0)), barisPT = 11;
const EKSTRA = barisKost > 0 || barisPT > 0, Y_EKSTRA = 66;
const H_DASAR = 124, W = 224, WJ = 202, H_LAMA = Math.max(H_DASAR, EKSTRA ? Y_EKSTRA + Math.max(4 * barisKost, 5 * barisPT) + 3 : 0), OX = 12, OY = 2, ATAS = 96, RING_LAMA = H_LAMA - 4;
// kawasan layanan darurat (polsek + lapas, rumah sakit, pos damkar) dibangun di selatan, di balik jalan lingkar lama: peta bertambah 62 petak ke selatan
const EXT_S = 62, H = H_LAMA + EXT_S, RING = H - 4;
V.W = W; V.H = H;
const kt = (x, y, w, h, e = {}) => ({ x: x + OX, y: y + OY, w, h, ...e });
const GEDUNG = {
  rektorat: kt(15, 1, 10, 6, { nama: 'REKTORAT', t: 52, atap: '#7458c9', menara: true }),
  febh: kt(2, 8, 10, 8, { nama: 'EKONOMI, BISNIS & HUKUM', t: 44, atap: '#c25a41' }),
  ftkh: kt(28, 8, 10, 8, { nama: 'TEKNOLOGI, KREATIF & HUMANIORA', t: 44, atap: '#3478ab' }),
  talent: kt(3, 20, 7, 5, { nama: 'TALENT', t: 32, atap: '#9563aa' }),
  rnd: kt(31, 20, 7, 5, { nama: 'LAB RnD', t: 32, atap: '#558a77' }),
  kantin: { x: 14, y: 3, w: 10, h: 5, nama: 'KAFE KAMPUS', t: 30, atap: '#c98a3a' },
  // kampus cabang di timur
  teknik: { x: 68, y: 3, w: 10, h: 7, nama: 'TEKNIK & ARSITEKTUR', t: 44, atap: '#a0522d' },
  klinik: { x: 82, y: 3, w: 10, h: 7, nama: 'KLINIK & KESEHATAN', t: 40, atap: '#2a9d8f' },
  bem: { x: 68, y: 14, w: 9, h: 6, nama: 'BALAI RAPAT BEM', t: 36, atap: '#d1495b' },
  gym: { x: 68, y: 23, w: 9, h: 5, nama: 'GYM & SPORT', t: 30, atap: '#e4572e' },
  // kawasan industri: pabrik platform milik dosen
  // gedung rapat utama (mirip gedung dewan) di selatan, dengan halaman depan untuk petugas dan pengurus
  dpr: { x: 18, y: 67, w: 32, h: 11, nama: 'GEDUNG RAPAT UTAMA', t: 50, atap: '#8a7a4a', tembok: '#efe6d2', dpr: true },
  pabrikea: { x: 6, y: 54, w: 16, h: 8, nama: 'PABRIK EA PRO INVESTING', t: 34, atap: '#4b5563', pabrik: true, tembok: '#c8d6cf' },
  pabriklearn: { x: 40, y: 54, w: 16, h: 8, nama: 'PABRIK LEARNHUB', t: 34, atap: '#475569', pabrik: true, tembok: '#c9d5e6' },
  // kawasan inovasi di antara pabrik: perpustakaan dan lab data
  perpus: { x: 56, y: 55, w: 7, h: 6, nama: 'PERPUSTAKAAN', t: 36, atap: '#8e5a3c', tembok: '#efe3cf' },
  labdata: { x: 65, y: 55, w: 7, h: 6, nama: 'LAB DATA & AI', t: 36, atap: '#2f6fb0', tembok: '#dbe7f2' },
  // kawasan prodi baru di tenggara
  siber: { x: 67, y: 72, w: 7, h: 6, nama: 'KEAMANAN SIBER', t: 36, atap: '#334155', tembok: '#d5dae3' },
  wirausaha: { x: 76, y: 72, w: 7, h: 6, nama: 'INKUBATOR BISNIS', t: 36, atap: '#c7791f', tembok: '#f1e3cc' },
  hotel: { x: 85, y: 72, w: 7, h: 6, nama: 'HOSPITALITY', t: 36, atap: '#b0475e', tembok: '#f2dde0' },
  // distrik timur dan tenggara
  auditorium: { x: 100, y: 4, w: 14, h: 9, nama: 'AUDITORIUM', t: 46, atap: '#7a3b69', tembok: '#eadbe6' },
  media: { x: 102, y: 16, w: 9, h: 6, nama: 'STUDIO MEDIA', t: 36, atap: '#1d7a8a', tembok: '#d9ecef' },
  koperasi: { x: 100, y: 25, w: 9, h: 5, nama: 'KOPERASI', t: 30, atap: '#4d8f3a', tembok: '#e3f0d8' },
  asrama: { x: 68, y: 85, w: 12, h: 8, nama: 'ASRAMA', t: 40, atap: '#6b4f9a', tembok: '#e4dcf0' },
  karir: { x: 84, y: 85, w: 10, h: 7, nama: 'KARIR & ALUMNI', t: 38, atap: '#2e6f95', tembok: '#dbe9f2' },
  pelatihan: { x: 99, y: 38, w: 11, h: 7, nama: 'PENDIDIKAN & PELATIHAN', t: 34, atap: '#d4a017', tembok: '#f6ecc8' },
  masjid: { x: 146, y: 23, w: 9, h: 5, nama: 'MASJID AL-IKHLAS', t: 32, atap: '#1f7a4d', tembok: '#f1efe4' },
  gereja: { x: 158, y: 40, w: 8, h: 6, nama: 'GEREJA KASIH', t: 38, atap: '#8d99ae', tembok: '#f6f1ea' },
  pura: { x: 172, y: 23, w: 8, h: 5, nama: 'PURA SARASWATI', t: 28, atap: '#6b5b4b', tembok: '#d8cfc0' },
  stasiun: { x: 204, y: 64, w: 7, h: 9, nama: 'STASIUN KERETA API', t: 34, atap: '#1d4e89', tembok: '#e8e2d0' },
  balai: { x: 118, y: 6, w: 12, h: 8, nama: 'BALAI WARGA (SERBA GUNA)', t: 30, atap: '#d97706', tembok: '#fde7c3' },
  // kawasan layanan darurat di selatan: tiga kompleks besar yang saling berjauhan, masing-masing punya parkir dan halamannya sendiri
  polsek: { x: 46, y: 141, w: 22, h: 9, nama: 'KANTOR POLISI (POLSEK)', t: 32, atap: '#1d3557', tembok: '#dde6f3' },
  lapas: { x: 46, y: 127, w: 22, h: 8, nama: 'LAPAS (RUMAH TAHANAN)', t: 28, atap: '#4b5563', tembok: '#b9bec7' },
  rs: { x: 104, y: 140, w: 28, h: 12, nama: 'RUMAH SAKIT KASIH SEHAT', t: 52, atap: '#2a9d8f', tembok: '#f4faf9' },
  damkar: { x: 150, y: 128, w: 22, h: 9, nama: 'POS PEMADAM KEBAKARAN', t: 32, atap: '#b91c1c', tembok: '#f3e1de' },
  vihara: { x: 188, y: 40, w: 8, h: 4, nama: 'VIHARA DHARMA', t: 28, atap: '#c0392b', tembok: '#f3e3b8' },
  kesmas: { x: 99, y: 55, w: 10, h: 7, nama: 'KESEHATAN MASYARAKAT', t: 34, atap: '#0f9d8a', tembok: '#dff3ef' },
  outsource: { x: 39, y: 3, w: 5, h: 4, nama: 'OUTSOURCING & FASILITAS', t: 30, atap: '#e07b39', tembok: '#fbe5d0' },
  hening: { x: 112, y: 41, w: 7, h: 6, nama: 'RUANG HENING', t: 30, atap: '#8b7fc7', tembok: '#efe9f7' },
  gor: { x: 100, y: 66, w: 18, h: 10, nama: 'GOR KAMPUS', t: 38, atap: '#e4572e', tembok: '#f3e1d6' },
  kafetaman: { x: 67, y: 103, w: 9, h: 4, nama: 'KAFE TAMAN', t: 30, atap: '#ff8fb1', tembok: '#fff1d6' },
  museum: { x: 102, y: 85, w: 12, h: 8, nama: 'MUSEUM AIFESTA', t: 40, atap: '#9a6b2f', tembok: '#efe2cd' },
  pabrikporto: { x: 74, y: 54, w: 16, h: 8, nama: 'PABRIK PORTOFOLIO', t: 34, atap: '#52525b', pabrik: true, tembok: '#d6cce6' }
};
// teras kafe: meja payung dan kursi
const MEJA_TERAS = [[16, 8], [21, 8], [25, 4], [25, 6]];
const KURSI_TERAS = MEJA_TERAS.flatMap(([x, y], i) => [[x - 1, y], [x + 1, y]].map(([cx, cy], k) => ({ x: cx, y: cy, meja: [x, y], k, idx: i * 2 + k })));
const LAP = { x: 80, y: 14, w: 14, h: 13 };
// taman perumahan hijau: jalur lari, kolam ikan, air mancur, taman bermain, dan taman burung
const TH = { x: 14, y: 87, w: 36, h: 25 }, KOLAM = { x: 17, y: 91, w: 11, h: 7 }, AIR2 = { x: 31, y: 94, w: 4, h: 4 }, MAIN = { x: 37, y: 91, w: 10, h: 8 }, BURUNG = { x: 17, y: 101, w: 10, h: 8 };
const PLAZA = { x: 14, y: 78, w: 40, h: 6 };
const PARKIR_STAF = { x: 41, y: 3, w: 10, h: 6 }, SLOT_STAF = [3.5, 4.9, 6.3, 7.7];
const TAMAN = kt(14, 9, 12, 10), AIR = kt(18, 12, 4, 4), PARKIR = kt(14, 21, 12, 5);
const SLOT = [15, 17, 19, 21, 23].map(x => x + OX);
const KOST = [], PT = [], RUMAH = [];
for (let k = 0; k < 7; k++) for (const [c, x] of [[0, 1], [1, 6]]) KOST.push({ x, y: 3 + 4 * k, w: 3, h: 3, t: 20, idx: k * 2 + c });
for (let r = 0; r < PT_DASAR; r++) PT.push({ x: 55, y: 3 + 5 * r, w: 3, h: 3, t: 30, idx: r });   // kawasan PT: satu lajur memanjang
for (let k = 0; k < barisKost; k++) for (const [c, x] of [[0, 1], [1, 6]]) KOST.push({ x, y: Y_EKSTRA + 4 * k, w: 3, h: 3, t: 20, idx: KOST_DASAR + k * 2 + c });
for (let r = 0; r < barisPT; r++) PT.push({ x: 55, y: Y_EKSTRA + 5 * r, w: 3, h: 3, t: 30, idx: PT_DASAR + r });
// kawasan PT III: satu deret memanjang di selatan jalan lingkar, dipakai setelah kawasan PT II penuh
const PT3_Y = 125; for (let k = 0; k < 8; k++) PT.push({ x: 5 + 5 * k, y: PT3_Y, w: 3, h: 3, t: 30, idx: PT_DASAR + barisPT + k });
// perumahan dosen ala KPR: dua deret rumah, tiap rumah punya garasi dan jalan masuk beraspal langsung ke jalan raya
// deret utara menghadap jalan raya utara (y32-35), deret selatan menghadap jalan raya selatan (y50-51)
for (let i = 0; i < 36; i++) {
  const baris = i < 18 ? 0 : 1, k = baris ? i - 18 : i, x = 3 + 5 * k + (k >= 9 ? 1 : 0), y = baris ? 44 : 39, gx = x + 3;   // deret utara digeser ke selatan agar ada ruang untuk trotoar di depan jalan raya
  RUMAH.push({ x, y, w: 3, h: 3, t: 20, idx: i, gx, gy: y, baris, sel: [gx, y + 1] });
}
// deret rumah tambahan di tenggara (menghadap jalan raya y63-64)
for (let i = 36; i < 40; i++) { const x = 67 + 5 * (i - 36), y = 68, gx = x + 3; RUMAH.push({ x, y, w: 3, h: 3, t: 20, idx: i, gx, gy: y, baris: 0, sel: [gx, y + 1] }); }
// perumahan tepi sungai (idx 40-45) untuk warga baru yang pindah: tiga rumah di barat dan tiga di timur sungai, menghadap jalan raya y63-64
for (let i = 40; i < 46; i++) { const k = i - 40, x = k < 3 ? 144 + 6 * k : 180 + 6 * (k - 3), y = 68, gx = x + 3; RUMAH.push({ x, y, w: 3, h: 3, t: 20, idx: i, gx, gy: y, baris: 0, sel: [gx, y + 1], baru: true }); }
// deret kedua perumahan tepi sungai (idx 46-49), menghadap jalan raya y79-80 dari sisi selatan
for (let i = 46; i < 50; i++) { const x = [144, 150, 186, 192][i - 46], y = 84, gx = x + 3; RUMAH.push({ x, y, w: 3, h: 3, t: 20, idx: i, gx, gy: y, baris: 0, sel: [gx, y + 1], baru: true }); }
// lahan parkir besar untuk Gedung Rapat Utama: 4 deret x 8 petak (32 mobil), lorong keluar di timur
const LOT = { x: 22, y: 52, w: 18, h: 11 };
// lahan parkir barat (dekat plaza gedung): 2 kolom x 6 petak, mobil menghadap samping
const LOT2 = { x: 12, y: 65, w: 6, h: 13 };
const SLOT_PARKIR = [
  ...Array.from({ length: 12 }, (_, k) => [k % 2 ? 16 : 12, 66 + 2 * (k >> 1), true]),
  ...Array.from({ length: 32 }, (_, k) => [LOT.x + 2 * (k % 8), [52, 54, 58, 60][k >> 3], false])
];
// parkir tamu diperluas: dua deret tambahan, slot dekoratif berisi mobil yang sudah parkir
const PARKIR_EKSTRA = [[22, 23], [24, 23], ...[22, 24, 26, 28, 30, 32, 34].map(x => [x, 28])];

const dlm = (x, y, r, m = 0) => x >= r.x - m && x < r.x + r.w + m && y >= r.y - m && y < r.y + r.h + m;
const ASPAL = [[0, 32, W, 2], [0, 50, WJ, 2], [10, 2, 2, 30], [52, 2, 2, 30], [64, 2, 2, 30], [37, 28, 2, 4]];
const BATU = [[19, 7, 2, 5], [19, 16, 2, 5], [12, 13, 6, 2], [22, 13, 6, 2], [6, 17, 28, 2], [6, 16, 2, 1], [32, 16, 2, 1], [6, 19, 2, 1], [32, 19, 2, 1], [17, 11, 6, 1], [17, 16, 6, 1], [17, 11, 1, 6], [22, 11, 1, 6]]
  .map(([x, y, w, h]) => [x + OX, y + OY, w, h]).concat([[12, 19, 6, 2], [46, 19, 6, 2], [4, 2, 2, 30], [58, 2, 1, 28], [1, 41, 58, 1], [0, 31, W, 1], [0, 34, W, 1],
    [66, 2, 1, 29], [66, 11, 28, 2], [78, 13, 2, 15], [66, 29, 28, 2], [70, 9, 2, 2], [72, 20, 2, 3], [79, 3, 3, 1],
    [13, 8, 14, 2], [24, 3, 3, 5], [26, 8, 6, 2], [0, 49, WJ, 1], [0, 52, WJ, 2], [12, 53, 1, 1]]);
ASPAL.push([0, 63, WJ, 2]);
BATU.push([3, PT3_Y + 3, 40, 1], [2, PT3_Y - 2, 1, 5], [PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h], [29, 84, 2, 4], [15, 88, 34, 2], [15, 109, 34, 2], [15, 88, 2, 23], [47, 88, 2, 23], [17, 99, 30, 1], [29, 90, 2, 19]);
if (EKSTRA) { // jalan dan trotoar kawasan baru di selatan
  const tinggi = RING_LAMA + 2 - Y_EKSTRA;
  if (barisKost) ASPAL.push([10, Y_EKSTRA, 2, tinggi]), BATU.push([4, Y_EKSTRA, 2, tinggi]);
  if (barisPT) ASPAL.push([52, Y_EKSTRA, 2, tinggi]), BATU.push([58, Y_EKSTRA, 1, tinggi]);
}
// aspal yang digambar di atas trotoar: jalan masuk rumah, garasi, lorong barat, dan lahan parkir
const ASPAL_ATAS = [[0, 34, 2, 17], [LOT.x, LOT.y, LOT.w, LOT.h], [LOT2.x, LOT2.y, LOT2.w, LOT2.h], [22, 23, 20, 8]];
for (const r of RUMAH) ASPAL_ATAS.push([r.gx, r.gy, 2, 3], r.baris ? [r.gx, 47, 2, 3] : r.gy < 50 ? [r.gx, 34, 2, r.gy - 34] : [r.gx, r.gy - 3, 2, 3]);
// ---- perluasan: jalan lingkar utara dan selatan, jalan raya timur, jalan prodi, dan penghubung. Semua saling tersambung, tidak ada jalan buntu.
const JALAN_BARU = [[0, 0, WJ, 2], [0, RING_LAMA, WJ, 2], [0, RING, WJ, 2], [96, 2, 2, RING], [64, 79, WJ - 64, 2], [64, 100, WJ - 64, 2], [80, 81, 2, 19], [80, 102, 2, RING - 102],
  [2, 52, 2, 11], [72, 52, 2, 11], [90, 52, 2, 11], [140, 2, 2, RING], [WJ - 2, 2, 2, RING]];   // x=140: jalan lingkar timur; W-4: jalan lingkar paling timur di tepi Sentra Ibadah
ASPAL_ATAS.push(...JALAN_BARU);
// jalan utama: dilebarkan jadi 4 petak (lihat lebarkanJalan). Elemen ke-5 true = tidak dilebarkan, hanya diberi trotoar (jalan kompleks perumahan di tepi barat)
const JALAN_UTAMA = [...ASPAL, ...JALAN_BARU, [0, 34, 2, 17, true]].filter(r => Math.min(r[2], r[3]) === 2 && Math.max(r[2], r[3]) >= 10);
ASPAL_ATAS.push([144, 138, 30, 6], [142, 140, 2, 3], [136, 157, 4, 2], [44, 153, 18, 2], [62, 152, 18, 3], [126, 155, 10, 6]);
BATU.push([46, 150, 33, 1], [54, 151, 6, 2], [108, 152, 20, 3], [98, 152, 10, 1], [142, 137, 30, 1], [159, 144, 4, 4], [116, 14, 24, 2], [116, 6, 1, 8], [131, 6, 1, 8], [48, 35, 1, 15]);   // lorong pejalan antara rumah dosen (jalan tembus dihapus)   // trotoar polsek, rumah sakit, pos damkar, dan balai warga   // apron damkar, jalan keluar mobil polisi, lahan parkir ambulans
// ---- bundaran di jalan raya timur: jalan melingkar dengan tugu dan air mancur di tengah supaya lalu lintas tidak macet
const BUNDARAN = { x: 128, y: 33, luar: 4.4, pulau: 2.3 }, BUNDARAN_SEL = new Set(), BUNDARAN_PULAU = new Set();
for (let i = BUNDARAN.x - 6; i <= BUNDARAN.x + 6; i++) for (let j = BUNDARAN.y - 6; j <= BUNDARAN.y + 6; j++) {
  const d = Math.hypot(i + .5 - BUNDARAN.x, j + .5 - BUNDARAN.y);
  if (d <= BUNDARAN.luar) { BUNDARAN_SEL.add(i + ',' + j); ASPAL_ATAS.push([i, j, 1, 1]); }
  if (d <= BUNDARAN.pulau + .3) BUNDARAN_PULAU.add(i + ',' + j);
}
// trotoar: potongan lurus yang berhenti di tiap persimpangan
const potongH = (y, x0, x1, tutup) => { let a = x0; for (const [c, l] of [...tutup, [x1, 0]]) { if (c > a) BATU.push([a, y, c - a, 1]); a = Math.max(a, c + l); } };
const potongV = (x, y0, y1, tutup) => { let a = y0; for (const [c, l] of [...tutup, [y1, 0]]) { if (c > a) BATU.push([x, a, 1, c - a]); a = Math.max(a, c + l); } };
const JALAN_H = [[32, 4], [50, 2], [63, 2], [79, 2], [100, 2], [RING_LAMA, 2]];
potongH(78, 66, W, [[96, 2]]); potongH(81, 66, W, [[80, 2], [96, 2]]); potongH(99, 66, W, [[80, 2], [96, 2]]); potongH(102, 66, W, [[80, 2], [96, 2]]);
potongH(RING_LAMA - 1, 0, W, [[10, 2], [52, 2], [64, 2], [80, 2], [96, 2]]); BATU.push([0, RING_LAMA + 2, W, 1]);
potongH(RING - 1, 0, W, [[80, 2], [96, 2], [140, 2], [WJ - 2, 2]]); BATU.push([0, RING + 2, W, 1]);
for (const x of [95, 98]) potongV(x, 2, RING - 1, JALAN_H);
for (const x of [79, 82]) potongV(x, 82, RING - 1, [[99, 4], [RING_LAMA, 2]]);
// trotoar depan gedung baru dan jalur ke jalan
BATU.push([39, 7, 12, 1], [44, 2, 1, 5], [45, 2, 6, 1], [107, 103, 3, 3], [65, 102, 1, 10], [65, 111, 15, 1], [98, 13, 16, 1], [98, 22, 13, 1], [98, 30, 11, 1], [68, 93, 12, 1], [73, 94, 2, 5], [84, 92, 10, 1], [88, 93, 2, 6], [102, 93, 12, 1], [107, 94, 2, 5]);
const dalamJalan = (x, y) => [...ASPAL, ...ASPAL_ATAS, ...BATU].some(r => dlm(x, y, { x: r[0], y: r[1], w: r[2], h: r[3] }));
const semuaBangunan = () => [...Object.values(GEDUNG), ...KOST, ...PT, ...RUMAH];

const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return (n ^ (n >>> 15)) >>> 0; };
const TPS = { x: 104, y: 106, w: 12, h: 8, isi: .3, diangkut: 0, bakar: 0 };   // TPS di tenggara, jauh dari keramaian
const PARKIR_BELAKANG = { x: 45, y: 3, w: 6, h: 3 }, JALAN_TPS = { x: 106, y: 102, w: 5, h: 4 };   // tempat pembuangan sampah sementara
// kawasan timur yang baru: dua parkiran luas, danau taman, padang piknik, hutan kota, dan plaza. Sengaja lapang supaya kota tidak terasa sesak.
const PARKIR_T = [{ x: 119, y: 22, w: 19, h: 8, nama: 'PARKIR TIMUR 1' }, { x: 119, y: 67, w: 19, h: 8, nama: 'PARKIR TIMUR 2' }];
const DANAU_T = { x: 124, y: 39, w: 9, h: 6 }, GAZEBO_T = { x: 127, y: 46, w: 3, h: 2 }, PLAZA_T = { x: 122, y: 106, w: 12, h: 8 }, TIKAR_T = [[123, 56, '#ef476f'], [130, 58, '#118ab2'], [136, 55, '#ffd166']];
const ZONA_TIMUR = [...PARKIR_T, DANAU_T, GAZEBO_T, PLAZA_T, { x: 120, y: 38, w: 17, h: 11 }];
const MOBIL_PARKIR = [];   // mobil hias di parkiran timur: 2 baris tempat parkir per lahan, lebar tempat 2 petak
for (const [li, L] of PARKIR_T.entries()) for (const [bi, by] of [[0, L.y], [1, L.y + 5]]) for (let i = 0; i < 9; i++) {
  const hh = hash(li * 977 + bi * 131 + i * 17 + 3); if (hh % 10 < 4) continue;
  MOBIL_PARKIR.push({ x: L.x + i * 2 + .35, y: by + .1, warna: ['#e11d48', '#2563c9', '#f4b400', '#10b981', '#8b5cf6', '#f97316', '#e5e7eb', '#1f2937', '#06b6d4'][hh % 9], model: ['city', 'suv', 'sport', 'matic', 'pickup'][(hh >> 4) % 5] });
}
const STALL_T = [];   // tempat parkir yang bisa dimasuki lurus dari jalan raya: {x, y, lot, jalan:[kolom, baris], ada}
for (const [li, L] of PARKIR_T.entries()) for (const [bi, by] of [[0, L.y], [1, L.y + 5]]) for (let i = 0; i < 9; i++) {
  const sisi = li === 0 ? (bi === 1 ? 32 : null) : (bi === 0 ? 64 : 79); if (sisi == null) continue;
  STALL_T.push({ x: L.x + i * 2 + .35, y: by + .1, lot: L.nama, jalan: [L.x + i * 2, sisi], ada: MOBIL_PARKIR.some(m => m.x === L.x + i * 2 + .35 && m.y === by + .1), terisi: false });
}
const bebasTimur = (x, y) => ZONA_TIMUR.some(r => dlm(x, y, r, 1));
// ---- kawasan layanan darurat di selatan: polsek + lapas (barat), rumah sakit (tengah), pos damkar + lapangan latihan (timur).
// Tiap kompleks punya parkir, halaman, dan jalan keluar sendiri ke jalan raya; jaraknya berjauhan satu sama lain.
const LOT_DRT = [
  { x: 28, y: 151, w: 16, h: 5, nama: 'PARKIR DINAS POLISI', baris: [151.2], isi: 'polisi' },
  { x: 69, y: 141, w: 7, h: 8, nama: 'PARKIR PENGUNJUNG', baris: [141, 146], isi: 'umum' },
  { x: 100, y: 125, w: 38, h: 8, nama: 'PARKIR UMUM RUMAH SAKIT', baris: [125, 130], isi: 'umum' },
  { x: 126, y: 155, w: 10, h: 6, nama: 'PARKIR AMBULAN (IGD)', baris: [155.6], isi: 'ambulans' },
  { x: 144, y: 138, w: 30, h: 6, nama: 'APRON DAN GARASI DAMKAR', baris: [139], isi: 'damkar' },
  { x: 176, y: 128, w: 16, h: 9, nama: 'PARKIR PENGUNJUNG', baris: [128, 133], isi: 'umum' }
];
const UNIT_HIAS = [   // kendaraan dinas yang diparkir sebagai hiasan: {x, y tengah, jenis}
  ...[0, 1, 2, 3, 4].map(i => ({ x: 29.2 + i * 3, y: 153.2, jenis: 'polisi' })),
  { x: 128.7, y: 158, jenis: 'ambulans' }, { x: 135.1, y: 158, jenis: 'ambulans' },
  { x: 158, y: 141, jenis: 'damkar' }, { x: 164, y: 141, jenis: 'damkar' }, { x: 170, y: 141, jenis: 'damkar' }
];
const TRACK = { x: 144, y: 148, w: 34, h: 16 }, TENIS = [{ x: 182, y: 148, w: 14, h: 7 }, { x: 182, y: 157, w: 14, h: 7 }], LATIH = { x: 144, y: 167, w: 54, h: 13 };
const MENARA_LATIH = { x: 188, y: 169, w: 4, h: 4 }, RUMAH_ASAP = { x: 168, y: 172, w: 8, h: 4 }, RUMAH_LATIH = { x: 150, y: 172, w: 7, h: 4 };
const YARD_LAPAS = { x: 44, y: 125, w: 26, h: 13 };
for (const L of LOT_DRT) if (L.isi === 'umum') for (const by of L.baris) for (let i = 0; i < L.w >> 1; i++) {
  const hh = hash(L.x * 31 + by * 17 + i * 13 + 5); if (hh % 10 < 4) continue;
  MOBIL_PARKIR.push({ x: L.x + i * 2 + .35, y: by + .1, warna: ['#e11d48', '#2563c9', '#f4b400', '#10b981', '#8b5cf6', '#f97316', '#e5e7eb', '#1f2937', '#06b6d4'][hh % 9], model: ['city', 'suv', 'sport', 'matic', 'pickup'][(hh >> 4) % 5] });
}
const ZONA_KOMPLEKS = [[26, 123, 56, 36], [98, 123, 42, 42], [142, 123, 58, 58], [143, 64, 20, 9], [179, 64, 20, 9], [143, 80, 13, 6], [185, 80, 14, 6]];
const POHON = [], LAMPU = [], BANGKU = [], BUNGA = [];
for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
  if (hash(x * 73 + y * 151 + 7) % 13) continue;
  if (dalamJalan(x, y) || dlm(x, y, TH, 1) || dlm(x, y, PLAZA, 1) || dlm(x, y, PARKIR, 1) || dlm(x, y, LAP, 1) || dlm(x, y, PARKIR_STAF, 1) || dlm(x, y, { x: 12, y: 2, w: 16, h: 8 }, 0) || dlm(x, y, AIR, 2) || bebasTimur(x, y) || dlm(x, y, TPS, 3) || dlm(x, y, JALAN_TPS, 1) || dlm(x, y, PARKIR_BELAKANG, 1) || dlm(x, y, { x: 65, y: 101, w: 16, h: 11 }, 0) || semuaBangunan().some(b => dlm(x, y, b, 1))) continue;
  POHON.push([x, y]);
}
for (const [x, y] of [[17, 8], [22, 8], [15, 11], [24, 11], [15, 16], [24, 16], [11, 18], [28, 18], [16, 20], [23, 20]].map(([x, y]) => [x + OX, y + OY])) LAMPU.push([x, y]);
for (let x = 4; x < W; x += 9) LAMPU.push([x, 31]);
for (const [x, y] of [[13, 53], [40, 53], [47, 53], [64, 53], [82, 53], [93, 53]]) LAMPU.push([x, y]);
for (const [x, y] of [[67, 9], [77, 12], [91, 12], [67, 28], [78, 28], [93, 28], [67, 20]]) LAMPU.push([x, y]);
for (const [x, y] of [[16, 12], [16, 14], [23, 12], [23, 14]]) BANGKU.push([x + OX, y + OY]);
for (const [x, y] of [[16, 10], [17, 10], [22, 10], [23, 10], [16, 17], [17, 17], [22, 17], [23, 17]]) BUNGA.push([x + OX, y + OY]);
for (const k of KOST) BUNGA.push([k.x, k.y + 3]);
// pohon, lampu, dan bangku di taman hijau serta halaman gedung rapat
for (const [x, y] of [[18, 89], [20, 89], [24, 89], [26, 89], [33, 90], [35, 90], [32, 100], [34, 100], [37, 101], [40, 101], [43, 101], [46, 101], [37, 104], [40, 106], [44, 105], [46, 107], [30, 103], [32, 106], [28, 107], [34, 108], [45, 90], [38, 90], [18, 100], [27, 100]]) POHON.push([x, y]);
for (const [x, y] of [[16, 80], [24, 82], [44, 82], [29, 79], [33, 79]]) POHON.push([x, y]);
for (const [x, y] of [[70, 78], [88, 78], [104, 78], [70, 99], [88, 99], [104, 99], [95, 10], [98, 24], [95, 45], [98, 58], [79, 90], [82, 110], [95, 70], [98, 90]]) LAMPU.push([x, y]);
for (const [x, y] of [[16, 87], [48, 87], [16, 110], [48, 110], [29, 99], [31, 99], [36, 99]]) LAMPU.push([x, y]);
for (const [x, y] of [[28, 92], [28, 95], [36, 92], [36, 96], [31, 100], [34, 100]]) BANGKU.push([x, y]);
for (const [x, y] of [[20, 99], [24, 99], [38, 99], [44, 99], [18, 108], [25, 108]]) BUNGA.push([x, y]);

for (const [x, y] of [[122, 41], [122, 43], [135, 41], [135, 43], [127, 37], [130, 37], [125, 47], [133, 47], [124, 56], [131, 60], [137, 57], [125, 88], [131, 88], [137, 88], [128, 95], [134, 95], [125, 110], [131, 110]]) BANGKU.push([x, y]);
for (const [x, y] of [[121, 38], [136, 38], [121, 48], [136, 48], [128, 45], [121, 31], [136, 31], [121, 77], [136, 77], [128, 54], [128, 84], [121, 99], [136, 99], [122, 104], [134, 104], [122, 115], [134, 115], [139, 10], [139, 60], [139, 90]]) LAMPU.push([x, y]);
for (const [x, y] of [[123, 38], [124, 38], [133, 38], [134, 38], [123, 45], [133, 45], [125, 49], [132, 49], [127, 105], [129, 105]]) BUNGA.push([x, y]);
for (let x = 118; x <= 138; x++) for (let y = 83; y <= 98; y++) if (hash(x * 53 + y * 97 + 11) % 5 === 0 && !dalamJalan(x, y)) POHON.push([x, y]);   // hutan kota
for (let i = POHON.length - 1; i >= 0; i--) { const [x, y] = POHON[i]; if (x >= 12 && x <= 56 && y >= 78 && y <= 86) POHON.splice(i, 1); }   // halaman depan Gedung Rapat Utama dibiarkan lapang, tanpa pohon acak
for (let x = 118; x <= 138; x++) for (let y = 3; y <= 19; y++) if (hash(x * 59 + y * 89 + 13) % 7 === 0 && !dalamJalan(x, y) && !bebasTimur(x, y)) POHON.push([x, y]);
// beringin besar di tengah kuadran taman tenggara, dengan tikar piknik di bawah rindangnya
const BERINGIN = { x: 38, y: 103 }, TIKAR = [[34.6, 105.4, '#ef476f'], [41, 105.6, '#118ab2'], [37.4, 107, '#ffd166'], [41.4, 102, '#06d6a0']];
// rumah ibadah dan bundaran dibiarkan lapang: lampu, bangku, bunga, dan pohon yang mengganggu disingkirkan
const REL = { x: 214, w: 2 }, PERON = { x: 211, y: 58, w: 3, h: 26 };   // rel kereta membujur utara-selatan, memotong jalan raya di y 32-35
const ZONA_BERSIH = [...ZONA_KOMPLEKS, [REL.x - 3, 0, 8, 200], [204, 56, 10, 30], ...['masjid', 'gereja', 'pura', 'vihara', 'polsek', 'lapas', 'rs', 'damkar', 'balai'].map(id => { const b = GEDUNG[id]; return [b.x - 2, b.y - 2, b.w + 4, b.h + 6]; }), [BUNDARAN.x - BUNDARAN.luar - 1.5, BUNDARAN.y - BUNDARAN.luar - 1.5, 2 * BUNDARAN.luar + 3, 2 * BUNDARAN.luar + 3]];
for (const arr of [POHON, LAMPU, BANGKU, BUNGA]) for (let i = arr.length - 1; i >= 0; i--) { const [x, y] = arr[i]; if (ZONA_BERSIH.some(([a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h)) arr.splice(i, 1); }
for (let i = POHON.length - 1; i >= 0; i--) { const [x, y] = POHON[i]; if (x >= 32 && x <= 45 && y >= 99 && y <= 109) POHON.splice(i, 1); }
// zona depan pintu tiap bangunan dibiarkan kosong: tidak ada pohon, lampu, atau bangku yang menghalangi jalan masuk
for (const b of semuaBangunan()) {
  const dx = b.x + (b.w >> 1), keluar = ([x, y]) => x >= dx - 2 && x <= dx + 2 && y >= b.y + b.h - 1 && y <= b.y + b.h + 3;
  for (const arr of [POHON, LAMPU, BANGKU]) for (let i = arr.length - 1; i >= 0; i--) if (keluar(arr[i])) arr.splice(i, 1);
}
// ---- sungai miring dari timur laut ke tenggara dengan danau di ujungnya. Jalan dan trotoar yang dilewati sungai menjadi jembatan (tetap bisa dilalui),
// sisanya jadi air yang tidak bisa diinjak. Pohon dan lampu di atas air disingkirkan.
const SUNGAI_TITIK = [[196, -3], [188, 8], [178, 15], [166, 22], [163, 30], [168, 38], [177, 45], [180, 54], [172, 62], [163, 70], [168, 78], [172, 86]];
const DANAU = { x: 168, y: 92, rx: 15, ry: 6.5 };
const AIR_SUNGAI = new Set(), JEMBATAN = new Set();
(() => {
  const cr = (p0, p1, p2, p3, u) => [0, 1].map(k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u));
  const P0 = SUNGAI_TITIK, pts = [];
  for (let i = 0; i < P0.length - 1; i++) for (let u = 0; u < 1; u += .02) pts.push(cr(P0[Math.max(0, i - 1)], P0[i], P0[i + 1], P0[Math.min(P0.length - 1, i + 2)], u));
  const koridor = (x, y) => JALAN_UTAMA.some(([a, b, w, h, tetap]) => !tetap && (w > h ? x >= a && x < a + w && y >= b - 2 && y < b + h + 2 : y >= b && y < b + h && x >= a - 2 && x < a + w + 2));   // jalan utama diperlebar, jadi jembatan ikut lebar
  const tandai = (x, y) => { if (x < 1 || y < 0 || x >= W - 1 || y >= H - 1) return; if (dalamJalan(x, y) || koridor(x, y)) JEMBATAN.add(x + ',' + y); else AIR_SUNGAI.add(x + ',' + y); };
  pts.forEach(([px, py], i) => { const r = 1.8 + .35 * Math.sin(i / 11), R = Math.ceil(r) + 1; for (let x = Math.floor(px) - R; x <= px + R; x++) for (let y = Math.floor(py) - R; y <= py + R; y++) if (Math.hypot(x + .5 - px, y + .5 - py) <= r) tandai(x, y); });
  for (let x = DANAU.x - DANAU.rx - 1; x <= DANAU.x + DANAU.rx + 1; x++) for (let y = DANAU.y - DANAU.ry - 1; y <= DANAU.y + DANAU.ry + 1; y++) if (((x + .5 - DANAU.x) / DANAU.rx) ** 2 + ((y + .5 - DANAU.y) / DANAU.ry) ** 2 <= 1) tandai(x, y);
  for (const arr of [POHON, LAMPU, BANGKU, BUNGA]) for (let i = arr.length - 1; i >= 0; i--) { const [x, y] = arr[i]; if (AIR_SUNGAI.has(x + ',' + y) || JEMBATAN.has(x + ',' + y)) arr.splice(i, 1); }
})();
// tepian danau: bangku dan lampu di sisi utara
for (const x of [158, 164, 172, 178]) BANGKU.push([x, 84]);
for (const x of [155, 168, 181]) LAMPU.push([x, 84]);
const padat = new Set();
for (const k of AIR_SUNGAI) padat.add(k);
const isi = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) padat.add(i + ',' + j); };
for (const k of BUNDARAN_PULAU) padat.add(k);
semuaBangunan().forEach(b => isi(b.x, b.y, b.w, b.h));
isi(BERINGIN.x, BERINGIN.y, 2, 2);
isi(YARD_LAPAS.x, YARD_LAPAS.y, YARD_LAPAS.w, YARD_LAPAS.h); isi(MENARA_LATIH.x, MENARA_LATIH.y, MENARA_LATIH.w, MENARA_LATIH.h); isi(RUMAH_ASAP.x, RUMAH_ASAP.y, RUMAH_ASAP.w, RUMAH_ASAP.h); isi(RUMAH_LATIH.x, RUMAH_LATIH.y, RUMAH_LATIH.w, RUMAH_LATIH.h);
for (const T2 of TENIS) isi(T2.x + 7, T2.y, 1, T2.h);   // net tenis
for (const u of UNIT_HIAS) u.jenis === 'damkar' ? isi(Math.floor(u.x - .7), Math.floor(u.y - 1.8), 2, 4) : isi(Math.floor(u.x - .65), Math.floor(u.y - 1.4), 2, 3);
for (const [x, y, w, h] of [[112, 107, 2, 2], [104, 107, 3, 2], [105, 110, 2, 3], [107, 110, 2, 2], [45, 3, 6, 2]]) isi(x, y, w, h);
for (let i = 0; i < 12; i++) { if (i < 3 || i > 6) isi(TPS.x + i, TPS.y, 1, 1); isi(TPS.x + i, TPS.y + 7, 1, 1); }
for (let j = 1; j < 7; j++) { isi(TPS.x, TPS.y + j, 1, 1); isi(TPS.x + 11, TPS.y + j, 1, 1); }   // pagar TPS, gerbang di x107-110   // kontainer TPS dan tumpukan sampah   // batang beringin
// ---- pelebaran jalan: semua jalan utama (lebar 2) diperlebar jadi 4 petak, lalu tiap jalan diberi trotoar di kedua sisi.
// Petak yang terhalang bangunan atau plaza tidak dilebarkan, jadi bangunan tidak ikut bergeser. Pohon, bangku, dan lampu taman yang
// menghalangi jalan atau trotoar dipindah/dibuang. Trotoar yang memotong jalan lain menjadi zebra cross.
const LEBAR_JALAN = [];
(function lebarkanJalan() {
  const kunci = (x, y) => x + ',' + y, aspal = new Set();
  for (const [x, y, w, h] of [...ASPAL, ...ASPAL_ATAS]) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) aspal.add(kunci(i, j));
  const tebal = new Set();
  for (const [x, y, w, h] of BATU) if (Math.min(w, h) > 1 && !(Math.min(w, h) === 2 && Math.max(w, h) >= 12)) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) tebal.add(kunci(i, j));   // trotoar ganda panjang bukan plaza
  const luar = (i, j) => i < 0 || j < 0 || i >= W || j >= H;
  const baru = new Map();   // petak jalan baru -> arah jalan
  for (const [x, y, w, h, tetap] of JALAN_UTAMA) {
    if (tetap) continue;
    const mendatar = w > h;
    for (let k = 0; k < (mendatar ? w : h); k++) for (const sisi of [-1, 1]) {
      const i = mendatar ? x + k : sisi < 0 ? x - 1 : x + w, j = mendatar ? (sisi < 0 ? y - 1 : y + h) : y + k, kk = kunci(i, j);
      if (luar(i, j) || aspal.has(kk) || padat.has(kk) || tebal.has(kk) || baru.has(kk) || BUNDARAN_SEL.has(kk)) continue;
      baru.set(kk, mendatar);
    }
  }
  const ekstraJalan = [];   // petak jalan masuk rumah yang berada di dalam jalur pelebaran
  // buang potongan pelebaran yang terlalu pendek (terhalang bangunan di sekitarnya), supaya tidak ada tonjolan aspal yang ganjil
  { const lari = new Map();   // petak jalan baru dikelompokkan per baris/kolom; petak aspal yang sudah ada (jalan masuk rumah) ikut menyambung potongan
    for (const [kk, m] of baru) { const [i, j] = kk.split(',').map(Number), g0 = m ? 'H' + j : 'V' + i; (lari.get(g0) || lari.set(g0, new Map()).get(g0)).set(m ? i : j, kk); }
    for (const [g0, peta] of lari) { const mendatar = g0[0] === 'H', tetap = +g0.slice(1), pos = [...peta.keys()].sort((p, q) => p - q), ada = c => peta.has(c) || aspal.has(mendatar ? kunci(c, tetap) : kunci(tetap, c));
      const awal = pos[0], akhir = pos[pos.length - 1]; let a0 = null;
      for (let c = awal; c <= akhir + 1; c++) { if (c <= akhir && ada(c)) { if (a0 === null) a0 = c; continue; } if (a0 !== null) { if (c - a0 < 6) { for (let q = a0; q < c; q++) baru.delete(peta.get(q)); } else for (let q = a0; q < c; q++) if (!peta.has(q)) ekstraJalan.push([mendatar ? kunci(q, tetap) : kunci(tetap, q), mendatar]); a0 = null; } } } }
  // petak aspal jalan utama menurut arahnya (asli dan hasil pelebaran), untuk mengenali persimpangan
  const jalanH = new Set(), jalanV = new Set();
  for (const [kk, m] of baru) (m ? jalanH : jalanV).add(kk);
  for (const [x, y, w, h] of JALAN_UTAMA) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) (w > h ? jalanH : jalanV).add(kunci(i, j));
  for (const [kk, m] of ekstraJalan) (m ? jalanH : jalanV).add(kk);
  const lotSet = new Set();
  for (const [x, y, w, h] of ASPAL_ATAS) if (Math.min(w, h) >= 3) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) lotSet.add(kunci(i, j));
  const lurus = r => r[3] === 1 && r[2] > 1 ? 'H' : r[2] === 1 && r[3] > 1 ? 'V' : r[2] === 1 && r[3] === 1 ? 'HV' : Math.min(r[2], r[3]) === 2 && Math.max(r[2], r[3]) >= 12 ? (r[2] > r[3] ? 'H' : 'V') : 'T';
  const buang = new Set();
  for (const r of BATU) { const o = lurus(r); if (o === 'T') continue;
    for (let i = r[0]; i < r[0] + r[2]; i++) for (let j = r[1]; j < r[1] + r[3]; j++) { const m = baru.get(kunci(i, j)); if (m !== undefined && o.includes(m ? 'H' : 'V')) buang.add(kunci(i, j)); } }
  const gabung = (sel, mendatar) => {
    const grup = new Map(); for (const [i, j] of sel) { const g0 = mendatar ? j : i; (grup.get(g0) || grup.set(g0, []).get(g0)).push(mendatar ? i : j); }
    const out = []; for (const [g0, arr] of grup) { arr.sort((p, q) => p - q); let a = arr[0], b = a; for (let n = 1; n <= arr.length; n++) { if (n < arr.length && arr[n] === b + 1) { b = arr[n]; continue; } out.push(mendatar ? [a, g0, b - a + 1, 1] : [g0, a, 1, b - a + 1]); a = arr[n]; b = a; } }
    return out;
  };
  const sisaBatu = [];
  for (const r of BATU) {
    const o = lurus(r); if (o === 'T') { sisaBatu.push(r); continue; }
    const sel = []; for (let i = r[0]; i < r[0] + r[2]; i++) for (let j = r[1]; j < r[1] + r[3]; j++) if (!buang.has(kunci(i, j))) sel.push([i, j]);
    if (sel.length === r[2] * r[3]) sisaBatu.push(r); else sisaBatu.push(...gabung(sel, o !== 'V'));
  }
  const batuAda = new Set(); for (const [x, y, w, h] of sisaBatu) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) batuAda.add(kunci(i, j));
  // trotoar di kedua sisi tiap jalan utama: petak pertama di luar aspal. Menyeberangi jalan lain = zebra cross.
  // gedung yang dinding luarnya langsung menempel aspal ditipiskan satu petak di sisi itu, supaya ada lahan untuk trotoar dan tidak memakan jalan
  const halangPintu = [];
  { const kecuali = new Set(['dpr', 'gor', 'stasiun', 'auditorium', 'balai']), asp = k => aspal.has(k) || baru.has(k);
    for (const [id, g] of Object.entries(GEDUNG)) { if (kecuali.has(id) || g.dpr) continue; const w0 = g.w, h0 = g.h;
      const sisi = n => n === 'atas' ? Array.from({ length: g.w }, (_, i) => [g.x + i, g.y - 1]) : n === 'bawah' ? Array.from({ length: g.w }, (_, i) => [g.x + i, g.y + g.h]) : n === 'kiri' ? Array.from({ length: g.h }, (_, j) => [g.x - 1, g.y + j]) : Array.from({ length: g.h }, (_, j) => [g.x + g.w, g.y + j]);
      for (const n of ['atas', 'bawah', 'kiri', 'kanan']) { const c = sisi(n); if (c.filter(([i, j]) => asp(kunci(i, j))).length < c.length / 2) continue;
        if ((n === 'atas' || n === 'bawah') ? g.h <= 4 : g.w <= 5) continue;
        const lepas = n === 'atas' ? Array.from({ length: g.w }, (_, i) => [g.x + i, g.y]) : n === 'bawah' ? Array.from({ length: g.w }, (_, i) => [g.x + i, g.y + g.h - 1]) : n === 'kiri' ? Array.from({ length: g.h }, (_, j) => [g.x, g.y + j]) : Array.from({ length: g.h }, (_, j) => [g.x + g.w - 1, g.y + j]);
        for (const [i, j] of lepas) padat.delete(kunci(i, j));
        if (n === 'atas') { g.y++; g.h--; } else if (n === 'bawah') g.h--; else if (n === 'kiri') { g.x++; g.w--; } else g.w--; }
      if (g.w !== w0 || g.h !== h0) halangPintu.push(g); } }
  const ekstraSet = new Set(ekstraJalan.map(q => q[0]));
  const tambah = [[], []], rintangan = [];
  for (const [x, y, w, h] of JALAN_UTAMA) {
    const mendatar = w > h;
    for (let k = 0; k < (mendatar ? w : h); k++) for (const sisi of [-1, 1]) {
      let i = mendatar ? x + k : sisi < 0 ? x - 1 : x + w, j = mendatar ? (sisi < 0 ? y - 1 : y + h) : y + k;
      for (let n = 0; n < 2; n++) { if (baru.has(kunci(i, j)) || ekstraSet.has(kunci(i, j))) { if (mendatar) j += sisi; else i += sisi; } }
      const kk = kunci(i, j);
      if (luar(i, j) || batuAda.has(kk) || padat.has(kk) || tebal.has(kk) || BUNDARAN_SEL.has(kk) || baru.has(kk)) continue;
      if (aspal.has(kk) && !(mendatar ? jalanV : jalanH).has(kk) && lotSet.has(kk)) continue;   // aspal lain (parkir, jalan rumah) tidak ditimpa; hanya menyeberang jalan utama tegak lurus
      batuAda.add(kk); tambah[mendatar ? 0 : 1].push([i, j]); rintangan.push(kk);
    }
  }
  BATU.length = 0; BATU.push(...sisaBatu, ...gabung(tambah[0], true), ...gabung(tambah[1], false));
  // rapikan trotoar: buang petak di tengah persimpangan, baris trotoar ganda (yang jauh dari aspal), dan serpihan kecil yang terputus
  { const aspalSemua = k => aspal.has(k) || baru.has(k), nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const menempel = (i, j) => nb.some(([a1, b1]) => aspalSemua(kunci(i + a1, j + b1)));
    const tipis = new Map(), tebalR = [];
    for (const r of BATU) { const o = lurus(r); if (o === 'T') { tebalR.push(r); continue; } for (let i = r[0]; i < r[0] + r[2]; i++) for (let j = r[1]; j < r[1] + r[3]; j++) tipis.set(kunci(i, j), o); }
    const ada = new Set(tipis.keys()); for (const [x, y, w, h] of tebalR) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) ada.add(kunci(i, j));
    const hapus = new Set();
    for (const [kk, o] of tipis) { const [i, j] = kk.split(',').map(Number);
      if (jalanH.has(kk) && jalanV.has(kk)) { hapus.add(kk); continue; }
      if ((o === 'H' && jalanH.has(kk) && !jalanV.has(kk)) || (o === 'V' && jalanV.has(kk) && !jalanH.has(kk))) { hapus.add(kk); continue; }   // trotoar sejajar di dalam badan jalan
      if (lotSet.has(kk) && !jalanH.has(kk) && !jalanV.has(kk)) { hapus.add(kk); continue; }   // trotoar tidak melintasi area parkir
      if (aspalSemua(kk) || menempel(i, j) || o === 'HV') continue;
      const tetangga = o === 'H' ? [[i, j - 1], [i, j + 1]] : [[i - 1, j], [i + 1, j]];
      if (tetangga.some(([a1, b1]) => { const k2 = kunci(a1, b1); return tipis.has(k2) && !aspalSemua(k2) && menempel(a1, b1); })) hapus.add(kk); }
    const lihat = new Set(); 
    for (const kk of ada) { if (lihat.has(kk)) continue; const komp = [kk], st = [kk]; lihat.add(kk); let semuaTipis = true;
      while (st.length) { const [i, j] = st.pop().split(',').map(Number); for (const [a1, b1] of nb) { const k2 = kunci(i + a1, j + b1); if (ada.has(k2) && !hapus.has(k2) && !lihat.has(k2)) { lihat.add(k2); komp.push(k2); st.push(k2); } } }
      if (komp.length < 4 && komp.every(k2 => tipis.has(k2) && !aspalSemua(k2))) for (const k2 of komp) hapus.add(k2); }
    const H2 = [], V2 = []; for (const [kk, o] of tipis) { if (hapus.has(kk)) continue; const c = kk.split(',').map(Number); (o === 'V' ? V2 : H2).push(c); }
    BATU.length = 0; BATU.push(...tebalR, ...gabung(H2, true), ...gabung(V2, false)); }
  // pulau trotoar yang hampir seluruh sisinya dikelilingi aspal (di tengah jalan) dibuang
  { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]], aspalSemua = k => aspal.has(k) || baru.has(k), ada = new Set();
    for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) if (!aspalSemua(kunci(i, j))) ada.add(kunci(i, j));
    const lihat = new Set(), pulau = new Set();
    for (const kk of ada) { if (lihat.has(kk)) continue; const komp = [kk], st = [kk]; lihat.add(kk);
      while (st.length) { const [i, j] = st.pop().split(',').map(Number); for (const [a1, b1] of nb) { const k2 = kunci(i + a1, j + b1); if (ada.has(k2) && !lihat.has(k2)) { lihat.add(k2); komp.push(k2); st.push(k2); } } }
      if (komp.length > 40) continue; const cs = new Set(komp); let tot = 0, as = 0;
      for (const q of komp) { const [i, j] = q.split(',').map(Number); for (const [a1, b1] of nb) { const k2 = kunci(i + a1, j + b1); if (!cs.has(k2)) { tot++; if (aspalSemua(k2)) as++; } } }
      if (as >= tot * .8) for (const q of komp) pulau.add(q); }
    const utamaH = new Set(jalanH), utamaV = new Set(jalanV);
    for (const [x, y, w, h] of JALAN_UTAMA) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) (w > h ? utamaH : utamaV).add(kunci(i, j));
    for (const [x, y, w, h, tetap] of JALAN_UTAMA) if (!tetap) { const m = w > h; for (let i = x - (m ? 0 : 1); i < x + w + (m ? 0 : 1); i++) for (let j = y - (m ? 1 : 0); j < y + h + (m ? 1 : 0); j++) (m ? utamaH : utamaV).add(kunci(i, j)); }
    for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) { const kk = kunci(i, j); if (utamaH.has(kk) && utamaV.has(kk)) pulau.add(kk); }   // inti persimpangan: tanpa trotoar atau zebra
    for (let ulang = 0; ulang < 3; ulang++) { let ubah = false;   // petak trotoar yang diapit aspal di kedua sisi berseberangan = di tengah jalan
      for (const kk of ada) { if (pulau.has(kk)) continue; const [i, j] = kk.split(',').map(Number), A = (a1, b1) => aspalSemua(kunci(i + a1, j + b1)) || (ada.has(kunci(i + a1, j + b1)) && pulau.has(kunci(i + a1, j + b1)));
        if ((A(1, 0) && A(-1, 0)) || (A(0, 1) && A(0, -1))) { pulau.add(kk); ubah = true; } }
      if (!ubah) break; }
    if (pulau.size) { const baruB = [];
      for (const r of BATU) { const sel = []; let kena = false; for (let i = r[0]; i < r[0] + r[2]; i++) for (let j = r[1]; j < r[1] + r[3]; j++) { if (pulau.has(kunci(i, j))) kena = true; else sel.push([i, j]); }
        if (!kena) baruB.push(r); else baruB.push(...gabung(sel, r[2] >= r[3])); }
      BATU.length = 0; BATU.push(...baruB); } }
  // bersihkan perabot di atas aspal baru dan trotoar
  const kosong = new Set([...baru.keys(), ...rintangan]);
  for (const g of [...halangPintu, ...PT]) for (let i = (g.x + (g.w >> 1)) - 2; i <= (g.x + (g.w >> 1)) + 2; i++) for (let j = g.y + g.h - 1; j <= g.y + g.h + 3; j++) kosong.add(kunci(i, j));   // area depan pintu bebas perabot
  for (const g of PT) for (let i = g.x - 1; i < g.x + g.w + 1; i++) for (let j = g.y - 1; j < g.y + g.h + 1; j++) kosong.add(kunci(i, j));
  for (const arr of [POHON, LAMPU, BANGKU, BUNGA]) for (let n = arr.length - 1; n >= 0; n--) if (kosong.has(kunci(arr[n][0], arr[n][1]))) arr.splice(n, 1);
  const h = [], v = []; for (const [kk, m] of baru) { const [i, j] = kk.split(',').map(Number); (m ? h : v).push([i, j]); }
  for (const r of [...gabung(h, true), ...gabung(v, false)]) { ASPAL_ATAS.push(r); LEBAR_JALAN.push(r); }
})();
[...POHON, ...LAMPU, ...BANGKU].forEach(([x, y]) => isi(x, y, 1, 1));
isi(AIR.x, AIR.y, AIR.w, AIR.h);
isi(REL.x, 0, REL.w, 31); isi(REL.x, 35, REL.w, H - 35);   // rel tidak bisa diinjak, kecuali di perlintasan jalan raya
isi(DANAU_T.x, DANAU_T.y, DANAU_T.w, DANAU_T.h); isi(GAZEBO_T.x, GAZEBO_T.y, GAZEBO_T.w, GAZEBO_T.h); for (const m of MOBIL_PARKIR) isi(Math.floor(m.x), Math.floor(m.y), 1, 2);
isi(KOLAM.x, KOLAM.y, KOLAM.w, KOLAM.h); isi(AIR2.x, AIR2.y, AIR2.w, AIR2.h); isi(BURUNG.x, BURUNG.y, BURUNG.w, BURUNG.h);
for (const [px, py] of [[38, 92], [42, 94], [39, 96], [44, 97]]) isi(px, py, 2, 2);
MEJA_TERAS.forEach(([x, y]) => isi(x, y, 1, 1));
const bebas = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !padat.has(x + ',' + y);

let ZEBRA = null;   // petak aspal yang bertanda zebra cross (trotoar melintasi jalan)
function biayaLangkah(key) {
  if (!ZEBRA) { ZEBRA = new Set(); for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) if (ASPAL_CELL.has(i + ',' + j)) ZEBRA.add(i + ',' + j); }
  return ASPAL_CELL.has(key) && !ZEBRA.has(key) ? 14 : 1;   // menyeberang di luar zebra cross sangat mahal, jadi pejalan memilih penyeberangan
}
function jalur(a, b) { // pencarian jalur termurah: tidak menembus bangunan dan lebih suka lewat trotoar dan zebra cross
  if (!bebas(...b)) return [];
  const k = p => p[0] + ',' + p[1], asal = new Map([[k(a), null]]), jarak = new Map([[k(a), 0]]), ember = [[a]];
  for (let d = 0; d < ember.length; d++) {
    const lst = ember[d]; if (!lst) continue;
    for (let n = 0; n < lst.length; n++) {
      const p = lst[n]; if (jarak.get(k(p)) !== d) continue;
      if (p[0] === b[0] && p[1] === b[1]) { const hasil = []; for (let q = p; asal.get(k(q)); q = asal.get(k(q))) hasil.unshift(q); return hasil; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = [p[0] + dx, p[1] + dy]; if (!bebas(...q)) continue;
        const nd = d + biayaLangkah(k(q)), lama = jarak.get(k(q));
        if (lama === undefined || nd < lama) { jarak.set(k(q), nd); asal.set(k(q), p); (ember[nd] || (ember[nd] = [])).push(q); }
      }
    }
  }
  return [];
}
// jaringan jalan khusus mobil: hanya petak beraspal
const ASPAL_CELL = new Set();
for (const [x, y, w, h] of [...ASPAL, ...ASPAL_ATAS]) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) ASPAL_CELL.add(i + ',' + j);
for (const k of BUNDARAN_PULAU) ASPAL_CELL.delete(k);   // pulau tengah bundaran bukan jalan
function jalurMobil(a, b) {   // mobil memilih rute lurus sepanjang jalan: tikungan diberi biaya supaya tidak memotong petak bergerigi
  const k = p => p[0] + ',' + p[1];
  if (!ASPAL_CELL.has(k(b))) return [];
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], KT = (p, d) => p[0] + ',' + p[1] + ',' + d;
  const jarak = new Map(), asal = new Map(), ember = [[]];
  for (let d = 0; d < 4; d++) { jarak.set(KT(a, d), 0); ember[0].push([a, d]); }
  for (let c = 0; c < ember.length; c++) {
    for (const [p, d] of ember[c] || []) {
      if (jarak.get(KT(p, d)) !== c) continue;
      if (p[0] === b[0] && p[1] === b[1]) { const hasil = []; let st = KT(p, d); while (asal.has(st)) { const [q, dq] = asal.get(st), ps = st.split(','); hasil.unshift([+ps[0], +ps[1]]); st = KT(q, dq); } return hasil; }
      for (let e = 0; e < 4; e++) {
        const q = [p[0] + D[e][0], p[1] + D[e][1]]; if (!ASPAL_CELL.has(k(q))) continue;
        const nd = c + 1 + (e === d ? 0 : 7), kk = KT(q, e), lama = jarak.get(kk);
        if (lama === undefined || nd < lama) { jarak.set(kk, nd); asal.set(kk, [p, d]); (ember[nd] || (ember[nd] = [])).push([q, e]); }
      }
    }
  }
  return [];
}
function aspalTerdekat(x, y) { let t = null, m = 1e9; for (const c of ASPAL_CELL) { const [i, j] = c.split(',').map(Number), d = Math.abs(i - x) + Math.abs(j - y); if (d < m) { m = d; t = [i, j]; } } return t; }
const acak = n => Math.floor(Math.random() * n);
function sekitar(c) { // petak bebas terdekat dari c
  for (let r = 0; r < 6; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && bebas(c[0] + dx, c[1] + dy)) return [c[0] + dx, c[1] + dy];
  return [32, 20];
}
const pintu = b => sekitar([b.x + (b.w >> 1), b.y + b.h]);
const titikTaman = () => Math.random() < .3 ? sekitar(TIKAR[acak(TIKAR.length)].slice(0, 2).map(Math.round)) : sekitar([TAMAN.x + acak(TAMAN.w), TAMAN.y + acak(TAMAN.h)]);   // sebagian orang piknik di bawah beringin

// ---------- gambar statis (di-cache per arah putar)
function tanahStatik(ctx) {
  pakai(ctx);
  balok(0, 0, W, H, -18, 0, '#6aa84f');
  for (const sisi of 'SENW') muka(sisi, 0, 0, W, H, -18, -6, arah(sisi)[1] > 0 ? '#7a5234' : '#5e3f28');
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const s = hash(x * 7 + y * 13) % 11;
    if (s < 4) lantai(x, y, 1, 1, ['#70ae54', '#65a24b', '#73b257', '#679f4c'][s]);
    if (s === 6) { const [a, b] = P(x + .5, y + .5); g.fillStyle = '#93cc72'; g.fillRect(a, b - 3, 1, 3); g.fillRect(a + 3, b - 2, 1, 2); }
  }
  for (const [x, y, w, h] of ASPAL) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) lantai(i, j, 1.02, 1.02, (i + j) % 2 ? '#4b4f5e' : '#4f5362');
  for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) {
    if (ASPAL_CELL.has(i + ',' + j)) continue;   // trotoar tidak boleh menutupi jalan: di mulut jalan diganti zebra cross
    lantai(i - .06, j - .06, 1.12, 1.12, '#8f8570'); lantai(i, j, .96, .96, (i + j) % 2 ? '#ded3bb' : '#d2c5a8');
  }
  for (const [x, y, w, h] of BATU) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) {
    if (!ASPAL_CELL.has(i + ',' + j) || BUNDARAN_SEL.has(i + ',' + j)) continue;
    const mendatar = w > h;   // trotoar mendatar melintasi jalan tegak: garis zebra sejajar arah mobil
    for (let k = 0; k < 4; k++) lantai(mendatar ? i + .1 + k * .25 : i, mendatar ? j : j + .1 + k * .25, mendatar ? .13 : 1, mendatar ? 1 : .13, '#e8e8f0');
  }
  for (const [x, y, w, h] of ASPAL_ATAS) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) lantai(i, j, 1.02, 1.02, (i + j) % 2 ? '#4b4f5e' : '#4f5362');
  for (const y of [52, 54, 58, 60]) for (let c = 0; c <= 8; c++) lantai(LOT.x + 2 * c - .05, y + .05, .1, 1.9, '#e8e8f0');
  for (let r = 0; r <= 6; r++) for (const x of [12, 16]) lantai(x, 66 + 2 * r - .05, 2, .1, '#e8e8f0');
  for (const [x, y] of PARKIR_EKSTRA) { lantai(x - .05, y + .2, .1, 2.6, '#e8e8f0'); lantai(x + 1.95, y + .2, .1, 2.6, '#e8e8f0'); }
  
  for (const y of [52, 56, 58, 62]) lantai(LOT.x, y - .02, 16, .06, '#f4d06f');
  for (let y = LOT.y; y < LOT.y + LOT.h; y += 2) lantai(38.95, y + .2, .1, 1, '#f4d06f');
  for (const r of RUMAH) lantai(r.gx + .9, r.baris ? r.gy : r.gy + 2.5, .2, .5, '#00000033');
  for (let x = 0; x < W; x += 2) lantai(x + .3, 32.95, 1, .1, '#f4d06f');   // garis tengah jalan raya (4 baris: y 31 sampai 34)
  for (let y = 3; y < 31; y += 2) { lantai(10.95, y, .1, 1, '#f4d06f'); lantai(52.95, y, .1, 1, '#f4d06f'); lantai(64.95, y, .1, 1, '#f4d06f'); }
  for (let x = 0; x < W; x += 2) lantai(x + .3, 63.95, 1, .1, '#f4d06f');
  if (EKSTRA) { for (let y = Y_EKSTRA; y < RING_LAMA; y += 2) { if (barisKost) lantai(10.95, y, .1, 1, '#f4d06f'); if (barisPT) lantai(52.95, y, .1, 1, '#f4d06f'); } }
  for (const x of [4, 37, 70]) for (let k = 0; k < 8; k++) lantai(x + .1 + k * .24, 31.1, .14, 3.8, '#e8e8f0');
  for (const [x, y, w, h] of JALAN_BARU) {
    const mendatar = w > h;
    for (let k = mendatar ? x : y; k < (mendatar ? x + w : y + h); k += 2) {
      const i = mendatar ? k : x, j = mendatar ? y : k, n = [...ASPAL, ...ASPAL_ATAS].filter(r => dlm(i, j, { x: r[0], y: r[1], w: r[2], h: r[3] })).length;
      if (n < 2) mendatar ? lantai(k + .3, y + .95, 1, .1, '#f4d06f') : lantai(x + .95, k + .3, .1, 1, '#f4d06f');
    }
  }
  lapangan();
  lantai(PARKIR_STAF.x, PARKIR_STAF.y, PARKIR_STAF.w, PARKIR_STAF.h, '#3a3f4d'); lantai(PARKIR_STAF.x, PARKIR_STAF.y, PARKIR_STAF.w, .15, '#e9c46a');
  for (const y of SLOT_STAF) lantai(PARKIR_STAF.x + 2.6, y - .15, 6.8, .08, '#e8e8f0');
  lantai(PARKIR.x, PARKIR.y, PARKIR.w, PARKIR.h, '#4b4f5e');
  for (const x of [...SLOT, SLOT[4] + 2]) lantai(x - .05, PARKIR.y + .2, .1, 3, '#e8e8f0');
  // taman hijau: rumput lebih segar, tepi kolam, bak pasir, lantai karet, dan kandang burung
  lantai(TH.x, TH.y, TH.w, TH.h, '#5fb857'); for (let i = 0; i < TH.w; i++) for (let j = 0; j < TH.h; j++) if (hash(i * 31 + j * 17 + 5) % 5 === 0) lantai(TH.x + i, TH.y + j, 1, 1, '#6fc664');
  for (const [x, y, w, h] of BATU) if (x >= 14 && y >= 87) { lantai(x - .08, y - .08, w + .16, h + .16, '#a89d86'); for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) lantai(i, j, .96, .96, (i + j) % 2 ? '#e8d7b8' : '#dfcca6'); }
  lantai(KOLAM.x - .4, KOLAM.y - .4, KOLAM.w + .8, KOLAM.h + .8, '#a39a88'); lantai(KOLAM.x - .15, KOLAM.y - .15, KOLAM.w + .3, KOLAM.h + .3, '#d8cfb9'); lantai(KOLAM.x, KOLAM.y, KOLAM.w, KOLAM.h, '#2c86c4'); lantai(KOLAM.x + .4, KOLAM.y + .4, KOLAM.w - .8, KOLAM.h - .8, '#3fa0dc');
  lantai(AIR2.x - .8, AIR2.y - .8, AIR2.w + 1.6, AIR2.h + 1.6, '#e2d8c1');
  lantai(MAIN.x - .3, MAIN.y - .3, MAIN.w + .6, MAIN.h + .6, '#7a6f5c'); lantai(MAIN.x, MAIN.y, MAIN.w, MAIN.h, '#c9564b'); lantai(MAIN.x + .5, MAIN.y + .5, MAIN.w - 1, MAIN.h - 1, '#e0a25a'); lantai(MAIN.x + 1, MAIN.y + 1, 3.6, 2.6, '#f1d9a0');
  lantai(BURUNG.x - .4, BURUNG.y - .4, BURUNG.w + .8, BURUNG.h + .8, '#9a8f78'); lantai(BURUNG.x, BURUNG.y, BURUNG.w, BURUNG.h, '#4aa14a');
  for (const [x, y] of BUNGA) for (let i = 0; i < 4; i++) { const [a, b] = P(x + .2 + i % 2 * .5, y + .2 + (i >> 1) * .5, 3); lonjong(a, b, 2, 2, ['#ff8fab', '#ffd60a', '#fff', '#c77dff'][(x + i) % 4]); }
  if (typeof kompleksTanah === 'function') kompleksTanah();
}

function mejaTeras(x, y, i) {
  const [a, b] = P(x + .5, y + .5), warna = ['#e76f51', '#2a9d8f', '#e9c46a', '#577590'][i % 4];
  lonjong(a, b + 2, 12, 5.5, '#0003'); g.fillStyle = '#5a3921'; g.fillRect(a - 1.5, b - 9, 3, 10);
  lonjong(a, b - 10, 11, 5.5, '#b98a5a'); lonjong(a, b - 11, 11, 5.5, '#d9ad78'); mugTeras(a + 3, b - 12); mugTeras(a - 4, b - 11);
  g.fillStyle = '#7a5234'; g.fillRect(a - 1, b - 40, 2, 31);
  g.fillStyle = warna; g.beginPath(); g.ellipse(a, b - 40, 19, 8, 0, Math.PI, 0); g.fill(); lonjong(a, b - 40, 19, 3.5, gelapkan(warna, .85));
  for (const dx of [-12, -4, 4, 12]) { g.strokeStyle = '#ffffff55'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b - 47); g.lineTo(a + dx, b - 40); g.stroke(); }
}
function mugTeras(a, b) { g.fillStyle = '#f4f1de'; g.fillRect(a - 1.5, b - 3, 3, 3); g.fillStyle = '#6b4226'; g.fillRect(a - 1, b - 3, 2, 1); }
function kursiTeras(x, y) { balok(x + .2, y + .2, .6, .6, 0, 6, '#8d6a4a'); balok(x + .2, y + .2, .6, .15, 6, 17, '#7a5a3c'); }
function pabrik(b, o = {}) {
  bangunan(b, { ...o, tembok: b.tembok });
  const { x, y, w, h, t } = b, now = performance.now();
  for (const dx of [w - 3, w - 6]) {
    balok(x + dx, y + 2, 1.5, 1.5, t + 6, t + 38, '#8a5a44'); balok(x + dx - .1, y + 1.9, 1.7, 1.7, t + 38, t + 41, '#3d3d46');
    for (let i = 0; i < 5; i++) { const f = (now / 2600 + i / 5 + dx * .13) % 1, [sx, sy] = P(x + dx + .75 + f * 1.6, y + 2.75 - f * .6, t + 44 + f * 34); lonjong(sx, sy, 3 + f * 7, 2.4 + f * 5, `rgba(235,235,240,${.55 - f * .5})`); }
  }
  balok(x + 1, y + h - .1, 4, .35, 0, 3, '#d9cfb8'); balok(x + w - 6, y + h - .6, 4.5, .6, 0, 7, '#9aa5b1');
  for (let i = 0; i < 3; i++) balok(x + 2 + i * 1.2, y + h + .2, 1, 1, 0, 9, ['#e76f51', '#2a9d8f', '#e9c46a'][i]);
  if (typeof plangPabrik === 'function') plangPabrik(b);
}
function lapangan() {
  const { x, y, w, h } = LAP, g1 = '#e8e8f0', t = .14;
  lantai(x - .3, y - .3, w + .6, h + .6, '#8a8f99'); lantai(x, y, w, h, '#2f7d57');
  for (let i = 0; i < h; i += 2) lantai(x, y + i, w, 1, '#2a7450');
  lantai(x + .5, y + .5, w - 1, h - 1, '#3a8f66'); lantai(x + .5, y + .5, w - 1, t, g1); lantai(x + .5, y + h - .5 - t, w - 1, t, g1);
  lantai(x + .5, y + .5, t, h - 1, g1); lantai(x + w - .5 - t, y + .5, t, h - 1, g1); lantai(x + .5, y + h / 2 - t / 2, w - 1, t, g1);
  for (const [cx, cy] of [[x + w / 2, y + h / 2]]) { g.strokeStyle = g1; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, [px, py] = P(cx + Math.cos(a) * 1.8, cy + Math.sin(a) * 1.8); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  for (const yy of [y + .5, y + h - 3.5]) { lantai(x + w / 2 - 3, yy, 6, t, g1); lantai(x + w / 2 - 3, yy + 3, 6, t, g1); lantai(x + w / 2 - 3, yy, t, 3, g1); lantai(x + w / 2 + 3 - t, yy, t, 3, g1); }
}
function bangunan(b, o = {}) {
  const { x, y, w, h, t } = b, tembok = o.tembok || '#f1e6cf', besar = t > 24, dasar = besar ? 5 : 3;
  lantai(x + .5, y + .5, w + .8, h + .7, '#00000028');
  if (besar) balok(x - .2, y - .2, w + .4, h + .4, 0, 5, '#b9ad98');
  balok(x, y, w, h, dasar, t, tembok);
  const nL = Math.max(1, Math.floor((t - dasar) / 17)), fh = (t - dasar) / nL, kaca = o.terang ? '#ffd873' : (o.mati ? '#5d6b7c' : '#8fd3ef');
  for (const s of 'SENW') {
    const [, ny] = arah(s), kc = ny > 0 ? kaca : gelapkan(kaca, .82), L = panjangSisi(s, w, h);
    for (let f = 0; f < nL; f++) {
      const z0 = dasar + f * fh + fh * .3, z1 = dasar + f * fh + fh * .8, n = Math.max(1, Math.floor((L - .4) / 1.3)), lw = .8, gap = (L - n * lw) / (n + 1);
      for (let i = 0; i < n; i++) {
        const u0 = gap + i * (lw + gap), u1 = u0 + lw;
        if (s === 'S' && f === 0 && o.pintu !== false && Math.abs((u0 + u1) / 2 - L / 2) < (besar ? 1.4 : .9)) continue;
        panel(s, x, y, w, h, u0 - .08, u1 + .08, z0 - 1.5, z1 + 1.5, '#8d7a5b');
        panel(s, x, y, w, h, u0, u1, z0, z1, kc);
        if (o.terang !== true) panel(s, x, y, w, h, u0 + .1, u0 + .28, z1 - 5, z1 - 1, '#ffffff66');
      }
    }
  }
  if (o.pintu !== false && kelihatan('S')) {
    const px = x + w / 2;
    if (besar) {
      panel('S', x, y, w, h, w / 2 - .9, w / 2 + .9, 5, 29, '#fffaf0'); panel('S', x, y, w, h, w / 2 - .65, w / 2 + .65, 5, 25, '#5a3921'); panel('S', x, y, w, h, w / 2 - .04, w / 2 + .04, 5, 25, '#2e1c10');
      balok(px - 1.2, y + h, 2.4, .5, 0, 3, '#d9cfb8');
      for (const dx of [-1.15, .9]) balok(px + dx, y + h + .05, .25, .25, 3, t - 2, '#fffaf0');
      balok(px - 1.3, y + h - .1, 2.6, .5, t - 4, t, '#fffaf0');
    } else { panel('S', x, y, w, h, w / 2 - .45, w / 2 + .45, 3, 14, '#6b4226'); balok(px - .7, y + h, 1.4, .35, 0, 2, '#d9cfb8'); }
  }
  if (!o.tanpaAtap) atap(x, y, w, h, t, besar ? 24 : 10, b.atap || o.atap || '#b5523b', besar ? .4 : .3);
  if (b.menara) {
    const mx = x + w / 2 - 1, my = y + h / 2 - 1;
    balok(mx, my, 2, 2, t + 12, t + 46, tembok);
    const s12 = jamWIB() % 12 / 12 * Math.PI * 2;
    for (const [s, cx, cy] of [['S', mx + 1, my + 2], ['E', mx + 2, my + 1], ['N', mx + 1, my], ['W', mx, my + 1]]) if (kelihatan(s)) {
      const [jx, jy] = P(cx, cy, t + 34); lonjong(jx, jy, 8, 8, '#f4d06f'); lonjong(jx, jy, 6.5, 6.5, '#fffaf0');
      g.strokeStyle = '#151327'; g.lineWidth = 1; g.beginPath(); g.moveTo(jx, jy); g.lineTo(jx + Math.sin(s12) * 5, jy - Math.cos(s12) * 5); g.stroke();
    }
    atap(mx, my, 2, 2, t + 46, 24, b.atap, .2, 1);
  }
  if (b.nama && !b.pabrik && typeof benderaKampus === 'function') benderaKampus(b);
}
function pohon(x, y) {   // aneka pohon: bulat, cemara, palem, berbunga merah muda, dan musim gugur, dengan ukuran berbeda
  const [a, b] = P(x + .5, y + .5), v = hash(x * 31 + y * 17) % 9, k = [.85, 1, 1.12][hash(x * 7 + y * 13) % 3];
  lonjong(a + 5, b + 2, 13 * k, 6 * k, '#0003');
  if (v === 4 || v === 8) {   // cemara
    g.fillStyle = '#5b3a20'; g.fillRect(a - 1.5, b - 8, 3, 9);
    for (const [dy, r, c] of [[-10, 11, '#1f5a35'], [-19, 9, '#276b3e'], [-27, 6.5, '#308049'], [-33, 3.8, '#3f9a59']]) { g.fillStyle = c; g.beginPath(); g.moveTo(a - r * k, b + dy + 8); g.lineTo(a, b + dy - 9 * k); g.lineTo(a + r * k, b + dy + 8); g.fill(); }
    return;
  }
  if (v === 5) {   // palem
    g.fillStyle = '#8a6a45'; g.beginPath(); g.moveTo(a - 2, b + 1); g.quadraticCurveTo(a + 3, b - 18, a + 1, b - 36 * k); g.lineTo(a + 4, b - 36 * k); g.quadraticCurveTo(a + 6, b - 18, a + 2, b + 1); g.fill();
    const tx = a + 2.5, ty = b - 36 * k; g.strokeStyle = '#3f9a59'; g.lineWidth = 3;
    for (const [dx, dy] of [[-16, 6], [-11, -4], [0, -9], [11, -4], [16, 6], [-6, 9], [7, 9]]) { g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + dx * .6, ty - 8 + dy * .2, tx + dx, ty + dy); g.stroke(); }
    g.fillStyle = '#7a5230'; g.beginPath(); g.arc(tx - 1, ty + 3, 2, 0, 7); g.arc(tx + 2, ty + 3, 2, 0, 7); g.fill();
    return;
  }
  g.fillStyle = '#6b4226'; g.fillRect(a - 2, b - 14, 5, 15);
  const warna = v === 6 ? ['#e0679a', '#ef8fb7', '#d4528a', '#f7b6d0', '#ffd6e5'] : v === 7 ? ['#c27a1c', '#d99a2b', '#b8661a', '#e9b44c', '#f6d37a'] : v === 3 ? ['#2f6f5e', '#3a8671', '#2b6455', '#4fa08a', '#7fc9b2'] : ['#2c6433', '#35803e', '#2f7338', '#46974c', '#6fbd68'];
  lonjong(a, b - 22 * k, 13 * k, 12 * k, warna[0]); lonjong(a - 6 * k, b - 18 * k, 8 * k, 8 * k, warna[1]); lonjong(a + 6 * k, b - 20 * k, 8 * k, 8 * k, warna[2]);
  lonjong(a - 2, b - 29 * k, 8 * k, 7 * k, warna[3]); lonjong(a - 5, b - 31 * k, 3, 2.5, warna[4]);
  if (v === 6) for (let i = 0; i < 4; i++) lonjong(a + (i - 1.5) * 4, b - 20 * k - (i % 2) * 5, 1.4, 1.4, '#fff');
}
function lampu(x, y, malam) {
  const [a, b] = P(x + .5, y + .5);
  g.fillStyle = '#2b2d42'; g.fillRect(a - 1, b - 24, 2, 25); g.fillRect(a - 3, b, 6, 2);
  lonjong(a, b - 26, 3.5, 4, malam ? '#fff1a8' : '#e5ecf2');
}
function airMancur(t, kolam = AIR) {
  const { x, y, w, h } = kolam, [a, b] = P(x + w / 2, y + h / 2);
  lonjong(a, b + 3, 66, 33, '#9d917d'); lonjong(a, b - 2, 66, 33, '#e4dac4'); lonjong(a, b - 1, 56, 28, '#2f7fbd'); lonjong(a, b + 1, 52, 25, '#44a3dc');
  for (let i = 0; i < 3; i++) { const f = (t / 1600 + i / 3) % 1; g.strokeStyle = `rgba(220,246,255,${1 - f})`; g.lineWidth = 1; g.beginPath(); g.ellipse(a, b, 10 + f * 42, 5 + f * 21, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#c9bfa8'; g.fillRect(a - 5, b - 22, 10, 22); lonjong(a, b - 22, 19, 9, '#e4dac4'); lonjong(a, b - 23, 15, 6, '#59b4e8');
  g.fillStyle = '#c9bfa8'; g.fillRect(a - 3, b - 36, 6, 13); lonjong(a, b - 36, 8, 4, '#e4dac4');
  for (let i = 0; i < 46; i++) {
    const f = (t / 1100 + i / 46) % 1, s = i * 2.4, jauh = 16 + i % 4 * 8;
    g.fillStyle = i % 3 ? '#dff4ff' : '#9fdcff';
    g.fillRect(a + Math.cos(s) * jauh * f, b - 38 + Math.sin(s) * jauh * .4 * f - Math.sin(f * Math.PI) * 24 + f * f * 34, 2, 2);
  }
}
const MODEL_MOBIL = { city: [13, 22, 1], suv: [17, 29, 1], sport: [9, 15, .85], matic: [16, 27, 1.35], pickup: [13, 21, .55] };   // tinggi badan, tinggi atap, panjang kabin
function mobil(x, y, warna, arahX = true, model = 'city', lebar = 1.3) {
  const w = arahX ? 2 : lebar, h = arahX ? lebar : 2, [bt, rt, k] = MODEL_MOBIL[model] || MODEL_MOBIL.city;
  lantai(x + .15, y + .15, w, h, '#0004');
  balok(x, y, w, h, 4, bt, warna);
  const pj = (arahX ? 1.05 : 1.1) * k, geser = model === 'pickup' ? -.4 : 0;
  const ax = arahX ? x + (w - pj) / 2 + geser : x + .1, ay = arahX ? y + .1 : y + (h - pj) / 2 + geser, aw = arahX ? pj : lebar - .2, ah = arahX ? lebar - .2 : pj;
  balok(ax, ay, aw, ah, bt, rt, '#bfe6fa'); lantai(ax, ay, aw, ah, warna, rt);
  if (model === 'sport') { if (arahX) balok(x + w - .15, y + .1, .12, h - .2, bt, bt + 3, '#222'); else balok(x + .1, y + h - .15, w - .2, .12, bt, bt + 3, '#222'); }
  if (model === 'pickup') { if (arahX) lantai(x + 1.1, y + .15, .8, h - .3, '#2b2f36', bt + .2); else lantai(x + .15, y + 1.1, w - .3, .8, '#2b2f36', bt + .2); }
  if (model === 'suv') { if (arahX) lantai(ax + .1, ay + .05, aw - .2, .06, '#222', rt + .3); else lantai(ax + .05, ay + .1, .06, ah - .2, '#222', rt + .3); }
  for (const [dx, dy] of arahX ? [[.35, h], [1.6, h]] : [[w, .35], [w, 1.6]]) { const [a, b] = P(x + dx, y + dy, 4); lonjong(a, b, 4, 4.5, '#14121f'); lonjong(a, b, 1.6, 2, '#c9ccd8'); }
}
// mobil hias di jalan raya
const MOBIL_RAYA = [['#2563c9', 0, 1, .004], ['#f2b134', 22, 1, .0032], ['#16a34a', 41, 1, .0045], ['#e11d48', 10, -1, .0036], ['#9b5de5', 33, -1, .0042], ['#0ea5a4', 55, -1, .003]];
function posMobilRaya(m, t) { const L = W + 8, p = ((m[1] + t * m[3] * m[2]) % L + L) % L - 4; return [p, m[2] > 0 ? 32.02 : 33.02]; }


