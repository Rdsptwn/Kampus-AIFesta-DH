// Suasana dalam ruangan: ruang isometrik per gedung, lengkap dengan tempat duduk, minuman, dan kegiatan.
const RUANG = {
  rektorat: { judul: 'Ruang Rektorat', dinding: '#d9cdea', ubin: ['#8d5f3c', '#97683f'], karpet: '#6b4fbb', isi: ['meja:3,1', 'rak:0,0', 'rak:2,0', 'rapat:4,4', 'tanaman:9,0', 'sofa:0,5', 'mesinKopi:8,2', 'papan:6,0'] },
  febh: { judul: 'Ruang Ekonomi, Bisnis & Hukum', dinding: '#efd9c8', ubin: ['#a98363', '#b28c6a'], karpet: '#b5523b', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'meja:1,5', 'meja:4,5', 'rak:0,0', 'papan:4,0', 'tanaman:9,0', 'mesinKopi:8,5', 'sofa:7,6'] },
  ftkh: { judul: 'Studio Teknologi, Kreatif & Humaniora', dinding: '#cfe0ee', ubin: ['#56627a', '#5d6a83'], karpet: '#2f6f9f', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'kanvas:0,5', 'meja:4,5', 'sofa:7,6', 'server:0,0', 'papan:4,0', 'tanaman:9,0', 'mesinKopi:9,4'] },
  talent: { judul: 'Kantor Talent', dinding: '#e6d5ee', ubin: ['#9b7a5a', '#a68464'], karpet: '#8a5a9e', isi: ['meja:4,2', 'papan:2,0', 'sofa:1,5', 'sofa:6,5', 'rak:0,0', 'tanaman:9,0', 'mesinKopi:8,2'] },
  rnd: { judul: 'Lab RnD', dinding: '#cfe8df', ubin: ['#c9d3d6', '#d5dee1'], karpet: '#4f7d6d', isi: ['lab:1,3', 'lab:6,3', 'lab:3,6', 'server:0,0', 'server:2,0', 'papan:5,0', 'tanaman:9,0', 'mesinKopi:9,6'] },
  teknik: { judul: 'Studio Teknik & Arsitektur', dinding: '#e3dccb', ubin: ['#9aa0a6', '#a6acb2'], karpet: '#a0522d', isi: ['meja:1,2', 'meja:4,2', 'kanvas:0,5', 'kanvas:2,5', 'papan:4,0', 'rak:0,0', 'rapat:6,5', 'tanaman:9,0', 'server:9,2'] },
  klinik: { judul: 'Klinik Kampus', dinding: '#dff1ee', ubin: ['#e8efef', '#dce6e6'], karpet: '#2a9d8f', isi: ['kasur:0,2', 'kasur:3,2', 'meja:6,3', 'rak:0,0', 'tanaman:9,0', 'sofa:6,6', 'mesinKopi:9,5'] },
  dpr: { judul: 'Gedung Rapat Utama', dinding: '#efe6d2', ubin: ['#d8cdb4', '#c9bb9c'], karpet: '#7a1f2b', W: 32, H: 24, T: 110, isi: [] },
  bem: { judul: 'Balai Rapat BEM', dinding: '#f2d6d6', ubin: ['#a2744f', '#ad7e57'], karpet: '#d1495b', isi: ['rapatBesar:2,3', 'papan:3,0', 'rak:0,0', 'sofa:0,6', 'tanaman:9,0', 'mesinKopi:8,1', 'sofa:7,6'] },
  gym: { judul: 'Gym & Sport', dinding: '#e8d5c9', ubin: ['#4a4f5c', '#555b69'], karpet: '#e4572e', isi: ['beban:0,0', 'beban:3,0', 'treadmill:6,1', 'treadmill:8,1', 'tanaman:9,6', 'sofa:0,6', 'mesinKopi:5,6'] },
  perpus: { judul: 'Perpustakaan Kampus', dinding: '#f1e6d2', ubin: ['#a07850', '#aa8158'], karpet: '#8e5a3c', isi: ['rak:0,0', 'rak:2,0', 'rak:4,0', 'rak:6,0', 'rak:8,0', 'meja:1,3', 'meja:4,3', 'meja:7,3', 'sofa:0,6', 'meja:4,6', 'tanaman:9,6', 'papan:7,6'] },
  labdata: { judul: 'Lab Data & AI', dinding: '#d6e4f1', ubin: ['#c3cfd9', '#ced9e2'], karpet: '#2f6fb0', isi: ['server:0,0', 'server:2,0', 'server:4,0', 'lab:1,3', 'lab:6,3', 'meja:4,6', 'papan:7,0', 'tanaman:9,6', 'mesinKopi:9,3'] },
  siber: { judul: 'Lab Keamanan Siber', dinding: '#d5dae6', ubin: ['#3a4250', '#444c5b'], karpet: '#334155', isi: ['server:0,0', 'server:2,0', 'server:4,0', 'papan:6,0', 'meja:1,3', 'meja:4,3', 'meja:7,3', 'sofa:0,6', 'tanaman:9,6', 'mesinKopi:9,3'] },
  wirausaha: { judul: 'Inkubator Bisnis', dinding: '#f3e6d0', ubin: ['#b08a5f', '#b89367'], karpet: '#c7791f', isi: ['rak:0,0', 'papan:3,0', 'kanvas:0,2', 'meja:1,4', 'meja:4,4', 'rapat:6,5', 'sofa:0,6', 'tanaman:9,0', 'mesinKopi:9,3'] },
  hotel: { judul: 'Lobi Hospitality', dinding: '#f2dfe2', ubin: ['#c9b49a', '#d2bda3'], karpet: '#b0475e', isi: ['rak:0,0', 'sofa:0,2', 'bar:4,1', 'mejaBundar:3,4', 'mejaBundar:6,5', 'sofa:0,6', 'tanaman:9,0', 'tanaman:9,6'] },
  auditorium: { judul: 'Auditorium', dinding: '#eadbe6', ubin: ['#5a3a55', '#644361'], karpet: '#7a3b69', isi: ['papan:3,0', 'rapatBesar:2,3', 'sofa:0,6', 'sofa:7,6', 'rak:0,0', 'tanaman:9,0', 'tanaman:9,6'] },
  media: { judul: 'Studio Media', dinding: '#d9ecef', ubin: ['#3b4a50', '#455459'], karpet: '#1d7a8a', isi: ['kanvas:0,2', 'kanvas:2,2', 'meja:1,4', 'meja:5,4', 'server:0,0', 'server:2,0', 'papan:5,0', 'sofa:7,6', 'tanaman:9,3', 'mesinKopi:9,0'] },
  koperasi: { judul: 'Koperasi dan Minimarket', dinding: '#e3f0d8', ubin: ['#c8b894', '#d1c19d'], karpet: '#4d8f3a', isi: ['rak:0,0', 'rak:2,0', 'rak:4,0', 'rak:6,0', 'rak:1,3', 'rak:5,3', 'bar:4,6', 'mesinKopi:9,0', 'tanaman:9,6'] },
  asrama: { judul: 'Asrama Mahasiswa', dinding: '#e4dcf0', ubin: ['#a38a6c', '#ad9475'], karpet: '#6b4f9a', isi: ['kasur:0,1', 'kasur:3,1', 'kasur:6,1', 'meja:0,4', 'sofa:4,5', 'rak:8,0', 'tanaman:9,6', 'mesinKopi:9,3', 'pantry:5,3', 'mejaMakan:7,5'] },
  karir: { judul: 'Pusat Karir dan Alumni', dinding: '#dbe9f2', ubin: ['#8a96a3', '#939fac'], karpet: '#2e6f95', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'papan:3,0', 'rapat:6,5', 'sofa:0,6', 'rak:0,0', 'tanaman:9,0', 'mesinKopi:9,4'] },
  museum: { judul: 'Museum AIFesta', dinding: '#efe2cd', ubin: ['#b79a72', '#c1a47b'], karpet: '#9a6b2f', isi: ['kanvas:1,1', 'kanvas:4,1', 'kanvas:7,1', 'kanvas:1,5', 'kanvas:8,5', 'papan:3,6', 'sofa:5,3', 'tanaman:0,6', 'tanaman:9,0'] },
  pabrikea: { judul: 'Pabrik EA Pro Investing', dinding: '#d5e3db', ubin: ['#5b6370', '#666e7c'], karpet: '#2d6a4f', isi: ['konveyor:1,3', 'konveyor:1,6', 'papan:3,0', 'server:0,0', 'meja:7,3', 'tanaman:9,6', 'mesinKopi:9,0', 'pemandu:6,5'] },
  pabriklearn: { judul: 'Pabrik LearnHub', dinding: '#d5dfee', ubin: ['#5b6370', '#666e7c'], karpet: '#2563eb', isi: ['konveyor:1,3', 'konveyor:1,6', 'papan:3,0', 'rak:0,0', 'meja:7,3', 'tanaman:9,6', 'mesinKopi:9,0', 'pemandu:6,5'] },
  pabrikporto: { judul: 'Pabrik Portofolio', dinding: '#e0d8ee', ubin: ['#5b6370', '#666e7c'], karpet: '#7c3aed', isi: ['konveyor:1,3', 'konveyor:1,6', 'kanvas:3,0', 'server:0,0', 'meja:7,3', 'tanaman:9,6', 'mesinKopi:9,0', 'pemandu:6,5'] },
  kantin: { judul: 'Kafe Kampus', dinding: '#f0dcb8', ubin: ['#b08a5f', '#b89367'], karpet: '#c98a3a', isi: ['bar:5,1', 'pantry:2,0', 'mejaBundar:1,3', 'mejaBundar:5,5', 'mejaMakan:7,6', 'sofa:0,7', 'tanaman:9,0', 'rak:0,0', 'tangga:9,3'] },
  pelatihan: { judul: 'Pusat Pendidikan dan Pelatihan', dinding: '#f6ecc8', ubin: ['#a98363', '#b28c6a'], karpet: '#d4a017', isi: ['papan:3,0', 'rak:0,0', 'meja:1,2', 'meja:4,2', 'meja:7,2', 'meja:1,5', 'meja:4,5', 'sofa:7,6', 'tanaman:9,0', 'mesinKopi:9,3'] },
  kesmas: { judul: 'Prodi Kesehatan Masyarakat', dinding: '#dff3ef', ubin: ['#dfe9e7', '#d2e0de'], karpet: '#0f9d8a', isi: ['rak:0,0', 'papan:4,0', 'kasur:0,2', 'meja:4,2', 'meja:7,2', 'lab:1,5', 'sofa:7,5', 'tanaman:9,0', 'mesinKopi:9,3'] },
  hening: { judul: 'Ruang Hening', dinding: '#efe9f7', ubin: ['#cbbfe3', '#d4c9e9'], karpet: '#8b7fc7', isi: ['tanaman:0,0', 'tanaman:9,0', 'rak:3,0', 'sofa:1,3', 'sofa:6,3', 'mejaBundar:4,5', 'tanaman:9,6'] },
  gor: { judul: 'GOR Kampus', dinding: '#f3e1d6', ubin: ['#c98a4a', '#d29653'], karpet: '#e4572e', isi: ['beban:0,0', 'beban:3,0', 'treadmill:6,1', 'treadmill:8,1', 'papan:3,3', 'sofa:0,6', 'sofa:6,6', 'tanaman:9,6', 'mesinKopi:5,6'] },
  kantin2: { judul: 'Kafe Lantai 2: Panggung dan Pojok Baca', dinding: '#f6e3c8', ubin: ['#a9784a', '#b3824f'], karpet: '#4f8f7a', isi: ['panggung:1,0', 'rakBaca:6,0', 'rakBaca:8,0', 'sofa:7,2', 'meja:7,4', 'mejaBundar:1,3', 'mejaBundar:3,5', 'sofa:0,7', 'tanaman:9,6', 'tangga:9,4'] },
  kafetaman: { judul: 'Kafe Taman', dinding: '#ffe3ec', ubin: ['#f3d9a8', '#f7e1b4'], karpet: '#7ccf9b', isi: ['bar:5,1', 'pantry:1,0', 'mejaBundar:1,3', 'mejaBundar:5,4', 'mejaMakan:6,6', 'sofa:0,7', 'tanaman:9,0', 'tanaman:9,3', 'tanaman:0,5'] }
};
const UKURAN = { meja: [2, 1], rak: [2, 1], rapat: [3, 2], tanaman: [1, 1], sofa: [2, 1], papan: [3, 1], kanvas: [1, 1], server: [1, 1], lab: [3, 1], mesinKopi: [1, 1], bar: [4, 1], mejaBundar: [2, 2], rapatBesar: [6, 2], kasur: [2, 1], konveyor: [4, 1], beban: [3, 1], treadmill: [1, 2], pantry: [3, 1], mejaMakan: [3, 2], panggung: [5, 2], tangga: [1, 2], rakBaca: [2, 1], pemandu: [1, 1] };
const KEGIATAN = {
  duduk: ['ngetik laporan', 'ngopi sambil mikir', 'baca berkas', 'scroll HP', 'rapihin jadwal'],
  sofa: ['scroll HP', 'ngopi santai', 'rebahan dikit', 'baca berita'],
  berdiri: ['ngopi', 'cek HP', 'minum air', 'baca papan tulis'],
  bar: ['pesan es kopi susu', 'ngopi', 'scroll HP'],
  olahraga: ['angkat beban', 'lari di treadmill', 'stretching', 'push up'],
  periksa: ['periksa pasien', 'catat rekam medis', 'edukasi hidup sehat'],
  operasi: ['cek mutu', 'atur mesin', 'catat produksi'],
  rapatBem: ['catat notulen', 'presentasi aspirasi', 'ngopi sambil rapat', 'diskusi anggaran']
};
const mug = (x, y, z = 14) => { const [a, b] = P(x, y, z); g.fillStyle = '#f4f1de'; g.fillRect(a - 2, b - 4, 4, 4); g.fillStyle = '#6b4226'; g.fillRect(a - 1.5, b - 4, 3, 1); };
const PERABOT = {
  meja(x, y) {
    balok(x + .1, y + .1, 1.8, .8, 0, 14, '#c49a6c');
    balok(x + .7, y + .25, .7, .12, 14, 27, '#2b2d42'); kiri(x + .75, y + .25, .6, .12, 16, 25, '#7fe3ff');
    balok(x + .3, y + .55, .3, .25, 14, 17, '#f4f1de'); mug(x + 1.6, y + .6);
  },
  rak(x, y) {
    balok(x, y, 2, .7, 0, 46, '#7a5234');
    for (let z = 4; z < 40; z += 13) for (let i = 0; i < 9; i++) kiri(x + .1 + i * .2, y, .14, .7, z, z + 7 + i % 3, ['#e76f51', '#2a9d8f', '#e9c46a', '#577590'][(i + z) % 4]);
  },
  rapat(x, y) { balok(x + .2, y + .2, 2.6, 1.6, 0, 13, '#8c5a3c'); balok(x + 1, y + .7, .6, .4, 13, 15, '#f4f1de'); mug(x + .7, y + 1.4); mug(x + 2.2, y + .6); balok(x + 1.9, y + 1.1, .3, .25, 13, 19, '#e76f51'); },
  tanaman(x, y) { balok(x + .3, y + .3, .4, .4, 0, 10, '#c1666b'); const [a, b] = P(x + .5, y + .5, 20); lonjong(a, b, 9, 11, '#2c6e3f'); lonjong(a - 4, b + 3, 6, 7, '#3f9152'); lonjong(a + 4, b - 2, 5, 6, '#57ad67'); },
  sofa(x, y) { balok(x, y, 2, .3, 0, 22, '#3d5a80'); balok(x, y + .3, 2, .6, 0, 10, '#4f74a8'); balok(x, y + .3, .25, .6, 10, 15, '#3d5a80'); balok(x + 1.75, y + .3, .25, .6, 10, 15, '#3d5a80'); },
  papan(x, y) {
    kiri(x, y - 1, 3, 1, 18, 50, '#8d8f99'); kiri(x + .1, y - 1, 2.8, 1, 20, 48, '#fbfbff');
    for (let i = 0; i < 4; i++) kiri(x + .3, y - 1, 1 + i % 3 * .6, 1, 42 - i * 6, 44 - i * 6, ['#2563c9', '#e76f51', '#2a9d8f', '#333'][i]);
  },
  kanvas(x, y) { balok(x + .45, y + .45, .1, .1, 0, 30, '#8c6d46'); kiri(x + .1, y, .8, .5, 16, 40, '#fffaf0'); kiri(x + .25, y, .25, .5, 22, 32, '#ef6f6c'); kiri(x + .5, y, .25, .5, 26, 36, '#4ea8de'); },
  server(x, y) { balok(x + .1, y + .1, .8, .7, 0, 48, '#343a52'); for (let z = 6; z < 44; z += 6) kiri(x + .2, y + .1, .6, .7, z, z + 2, (z + Math.floor(performance.now() / 400)) % 4 ? '#5ef0a0' : '#ffd166'); },
  lab(x, y) {
    balok(x, y + .1, 3, .8, 0, 15, '#e8edf0');
    for (const [dx, c] of [[.4, '#5ef0a0'], [1.2, '#c77dff'], [2.2, '#4ea8de']]) { balok(x + dx, y + .35, .22, .22, 15, 24, c); const [a, b] = P(x + dx + .1, y + .45, 30 + Math.sin(performance.now() / 300 + dx * 4) * 2); lonjong(a, b, 1.5, 1.5, c); }
  },
  mesinKopi(x, y) {
    balok(x + .1, y + .1, .8, .7, 0, 12, '#5a3921'); balok(x + .15, y + .15, .7, .6, 12, 30, '#2b2d42'); kiri(x + .25, y + .15, .5, .6, 14, 20, '#e76f51'); kiri(x + .3, y + .15, .1, .6, 22, 28, '#5ef0a0');
    mug(x + .5, y + .5, 14);
  },
  bar(x, y) {
    balok(x, y, 4, .8, 0, 16, '#7a5234'); balok(x - .05, y - .05, 4.1, .9, 16, 18, '#e9c46a');
    PERABOT.mesinKopi(x + .2, y - .05); for (const dx of [1.6, 2.5, 3.2]) mug(x + dx, y + .4, 18);
    kiri(x, y - 1, 4, 1, 22, 42, '#6b4226'); for (let i = 0; i < 6; i++) kiri(x + .2 + i * .6, y - 1, .4, 1, 28, 40, ['#e76f51', '#2a9d8f', '#e9c46a'][i % 3]);
  },
  pantry(x, y) {   // meja pantry: wastafel, rak piring, tumpukan piring dan cangkir bersih, sendok
    balok(x, y, 3, .8, 0, 15, '#8f9aa5'); balok(x - .05, y - .05, 3.1, .9, 15, 17, '#d8dee4');
    balok(x + .2, y + .12, .9, .55, 15, 17.5, '#5d7283'); kiri(x + .25, y + .12, .8, .45, 15.5, 17, '#9fc6e0');   // bak cuci
    balok(x + .85, y + .05, .12, .12, 17, 25, '#cfd6dc'); balok(x + .85, y + .05, .4, .1, 24, 26, '#cfd6dc');       // keran
    for (let i = 0; i < 4; i++) balok(x + 1.4 + i * .2, y + .15, .12, .5, 17, 24, '#f4f1de');                       // rak piring
    for (const dx of [2.35, 2.65]) mug(x + dx, y + .4, 17); balok(x + 2.1, y + .1, .05, .5, 17, 18.5, '#b8c0c8');   // cangkir dan sendok
    kiri(x, y - 1, 3, 1, 26, 44, '#a8744a'); for (let i = 0; i < 3; i++) { kiri(x + .15 + i * .95, y - 1, .8, 1, 30, 42, '#c99a6b'); const [a, b] = P(x + .55 + i * .95, y - 1, 36); g.fillStyle = '#f4f1de'; g.fillRect(a - 2, b - 2, 4, 3); }
  },
  mejaMakan(x, y) {   // meja makan: piring, cangkir, dan sendok di tiap tempat duduk
    balok(x + .1, y + .2, 2.8, 1.5, 0, 12, '#9a6b3f'); balok(x, y + .1, 3, 1.7, 12, 14, '#c99a6b');
    for (const dx of [.5, 1.5, 2.4]) for (const [dy, a] of [[.45, 0], [1.3, 1]]) { const [qx, qy] = P(x + dx, y + dy, 14.5); lonjong(qx, qy, 3.2, 1.6, '#fafafa'); lonjong(qx, qy - .4, 2, 1, '#e6e6e6'); if (a) { g.fillStyle = '#b8c0c8'; g.fillRect(qx + 4, qy - 1, 3, .8); } }
    mug(x + 1.2, y + .9, 14); mug(x + 1.9, y + .8, 14);
  },
  panggung(x, y) {   // panggung band: lantai kayu, drum, gitar, keyboard, mikrofon, dan tiga pemusik yang menghentak mengikuti irama
    const t = performance.now(), b = Math.sin(t / 230), orang = (px, py, z, baju, rambut, tangan) => {
      const [a, c] = P(px, py, z + 6 + b * (tangan ? 1.2 : .6)); g.fillStyle = '#e8c39a'; g.fillRect(a - 3, c - 6, 6, 6); g.fillStyle = rambut; g.fillRect(a - 3, c - 7, 6, 2.5);
      g.fillStyle = baju; g.fillRect(a - 3.5, c, 7, 9); g.fillRect(a - 5.5, c + 1 + (tangan ? Math.sin(t / 115) * 2 : 0), 2, 6); g.fillRect(a + 3.5, c + 1 - (tangan ? Math.sin(t / 115) * 2 : 0), 2, 6);
    };
    balok(x, y, 5, 2, 0, 5, '#7a5230'); balok(x + .1, y + .1, 4.8, 1.8, 5, 6, '#c08a56');
    orang(x + 1, y + .9, 6, '#d1495b', '#3a2a20', true);   // penabuh drum
    for (const [dx, dy, h, c] of [[.6, .5, 10, '#c9ccd8'], [1.5, .6, 8, '#e9c46a'], [1.1, 1.3, 7, '#e76f51']]) { balok(x + dx, y + dy, .5, .5, 6, 6 + h, c); }
    orang(x + 2.7, y + 1.1, 6, '#2a9d8f', '#8a5a2b', true); balok(x + 2.45, y + 1.5, .7, .25, 17, 19, '#a8744a');   // gitaris
    balok(x + 3.9, y + .5, .9, .5, 6, 15, '#2b2d42'); kiri(x + 3.9, y + .5, .9, .5, 15, 16.5, '#f4f1de'); orang(x + 4.2, y + 1.4, 6, '#9b5de5', '#1b1b2f', true);   // pemain keyboard
    balok(x + 2.5, y + .4, .12, .12, 6, 26, '#9aa0a6');   // standar mikrofon
    for (let i = 0; i < 3; i++) { const f = ((t / 1500) + i / 3) % 1, [a, c] = P(x + 1.5 + i * 1.1, y + .3, 28 + f * 22); g.fillStyle = `rgba(255,224,130,${1 - f})`; g.font = '10px sans-serif'; g.fillText(['♪', '♫', '♪'][i], a, c); }
  },
  pemandu(x, y) {   // ahli pabrik: berdiri dekat sabuk produksi dengan helm dan papan nama
    const t = performance.now(), w = (typeof PEMANDU !== 'undefined' && PEMANDU[ruangAktif]) || { baju: '#e76f51' }, [a, b] = P(x + .5, y + .5, 0);
    lonjong(a, b + 1, 6, 2.6, '#0004'); g.fillStyle = '#2b2d42'; g.fillRect(a - 3, b - 8, 2.6, 8); g.fillRect(a + .5, b - 8, 2.6, 8);
    g.fillStyle = w.baju; g.fillRect(a - 4.5, b - 19, 9, 11); g.fillRect(a - 7, b - 18 + Math.sin(t / 380) * .8, 2.4, 8); g.fillRect(a + 4.6, b - 18, 2.4, 8);
    g.fillStyle = '#e8c39a'; g.fillRect(a - 3.5, b - 26, 7, 7); g.fillStyle = '#ffd166'; g.fillRect(a - 4.5, b - 29, 9, 4); g.fillRect(a - 5.5, b - 26, 11, 1.4);
    g.fillStyle = '#14121f'; g.fillRect(a - 2, b - 23, 1.2, 1.2); g.fillRect(a + 1, b - 23, 1.2, 1.2); g.fillStyle = '#f4f1de'; g.fillRect(a - 3, b - 16, 6, 3);
    const f = (t / 1700) % 1; g.fillStyle = `rgba(255,255,255,${1 - f})`; g.font = 'bold 9px sans-serif'; g.fillText('?', a + 7, b - 31 - f * 8);
  },
  tangga(x, y) { for (let i = 0; i < 5; i++) balok(x + .05, y + .05 + i * .38, .9, .38, 0, 3 + i * 3, i % 2 ? '#b98a5c' : '#c99a6b'); balok(x, y, .08, 2, 0, 20, '#6b4226'); },
  rakBaca(x, y) {
    balok(x, y, 2, .7, 0, 30, '#8c5a3c'); balok(x + .05, y + .05, 1.9, .6, 4, 28, '#5b3a22');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) kiri(x + .1 + i * .3, y + .02, .22, .6, 6 + r * 8, 12 + r * 8, ['#e76f51', '#2a9d8f', '#e9c46a', '#4ea8de', '#9b5de5', '#f4a261'][(i + r) % 6]);
  },
  konveyor(x, y) { balok(x, y + .1, 4, .8, 0, 8, '#2b2d42'); balok(x + .05, y + .15, 3.9, .7, 8, 10, '#4a4f5c'); const n = performance.now() / 1800; for (let i = 0; i < 3; i++) { const f = (n + i / 3) % 1; balok(x + .2 + f * 3, y + .3, .5, .5, 10, 17, ['#e76f51', '#2a9d8f', '#e9c46a'][i]); } },
  rapatBesar(x, y) { balok(x + .2, y + .2, 5.6, 1.6, 0, 13, '#8c5a3c'); for (const dx of [.8, 2.4, 4]) { balok(x + dx, y + .6, .5, .35, 13, 15, '#f4f1de'); mug(x + dx + .9, y + 1.2); } balok(x + 2.7, y + .8, .5, .4, 13, 19, '#e76f51'); },
  kasur(x, y) { balok(x, y + .05, 2, .9, 0, 9, '#dfe9ea'); balok(x + .05, y + .1, 1.9, .8, 9, 12, '#7ec8c0'); balok(x + .1, y + .15, .55, .7, 12, 15, '#fff'); balok(x, y, 2, .08, 0, 24, '#9fb4b8'); },
  beban(x, y) { balok(x, y, 3, .7, 0, 30, '#343a52'); for (const dx of [.2, 2.4]) balok(x + dx, y + .15, .3, .5, 14, 26, '#e76f51'); balok(x + .5, y + .3, 2, .12, 20, 22, '#c9ccd8'); for (const dx of [.5, 2.3]) balok(x + dx, y + .2, .2, .35, 15, 27, '#14121f'); },
  treadmill(x, y) { balok(x + .1, y + .1, .8, 1.8, 0, 7, '#2b2d42'); balok(x + .2, y + .3, .6, 1.4, 7, 8, '#6b7280'); balok(x + .1, y + .1, .8, .15, 7, 32, '#4a4f5c'); kiri(x + .25, y + .1, .5, .15, 22, 30, '#7fe3ff'); },
  mejaBundar(x, y) { const [a, b] = P(x + 1, y + 1, 12); g.fillStyle = '#5a3921'; g.fillRect(a - 2, b, 4, 12); lonjong(a, b + 12, 14, 7, '#0003'); lonjong(a, b, 20, 10, '#9a7048'); lonjong(a, b - 1, 20, 10, '#c49a6c'); mug(x + .6, y + .9, 12); mug(x + 1.4, y + 1.1, 12); }
};
function kursi(x, y, belakang) {
  balok(x - .3, y - .3, .6, .6, 0, 8, '#8d6a4a');
  if (belakang) balok(x - .3, y + .1, .6, .2, 8, 22, '#7a5a3c'); else balok(x - .3, y - .3, .6, .2, 8, 22, '#7a5a3c');
}
// tempat orang berada, diturunkan dari isi ruangan
function tempatDuduk(R) {
  const slot = [];
  for (const s of R.isi) {
    const [jenis, pos] = s.split(':'), [x, y] = pos.split(',').map(Number);
    if (jenis === 'meja') slot.push({ x: x + .9, y: y - .45, j: 'duduk', kursi: 1 });
    if (jenis === 'rapat') for (const [dx, dy, b] of [[.9, -.3, 0], [2.1, -.3, 0], [.9, 2.3, 1], [2.1, 2.3, 1]]) slot.push({ x: x + dx, y: y + .4 + dy + (dy < 0 ? 0 : -.4), j: 'duduk', kursi: 1, belakang: !!b });
    if (jenis === 'sofa') for (const dx of [.55, 1.45]) slot.push({ x: x + dx, y: y + .6, j: 'sofa' });
    if (jenis === 'lab') for (const dx of [.7, 1.5, 2.3]) slot.push({ x: x + dx, y: y - .4, j: 'berdiri' });
    if (jenis === 'papan') slot.push({ x: x + 1.5, y: y + 1.2, j: 'berdiri' });
    if (jenis === 'mejaMakan') for (const dx of [.6, 1.6, 2.5]) slot.push({ x: x + dx, y: y - .45, j: 'duduk', kursi: 1 });
    if (jenis === 'pantry') slot.push({ x: x + 1.5, y: y + 1.3, j: 'berdiri' });
    if (jenis === 'mesinKopi') slot.push({ x: x + .5, y: y + 1.4, j: 'berdiri' });
    if (jenis === 'bar') for (let i = 0; i < 4; i++) slot.push({ x: x + .6 + i, y: y + 1.6, j: 'bar', kursi: 1, belakang: true });
    if (jenis === 'konveyor') for (const dx of [.8, 2.6]) slot.push({ x: x + dx, y: y - .45, j: 'operasi' });
    if (jenis === 'rapatBesar') for (const dx of [.8, 2.4, 4]) for (const [dy, b] of [[-.3, 0], [2.3, 1]]) slot.push({ x: x + dx + .25, y: y + dy + (b ? -.2 : .5), j: 'rapatBem', kursi: 1, belakang: !!b });
    if (jenis === 'kasur') slot.push({ x: x + 1, y: y + 1.5, j: 'periksa' });
    if (jenis === 'beban') for (const dx of [.7, 2.2]) slot.push({ x: x + dx, y: y + 1.4, j: 'olahraga' });
    if (jenis === 'treadmill') slot.push({ x: x + .5, y: y + .95, j: 'olahraga' });
    if (jenis === 'mejaBundar') for (const [dx, dy, b] of [[.1, .5, 0], [1.9, .5, 0], [1, 2.4, 1]]) slot.push({ x: x + dx, y: y + dy, j: 'duduk', kursi: 1, belakang: !!b });
  }
  return slot;
}
let ruangRes = 3, rW = 320, rH = 250, ruangZ = 1;
function siapkanKanvasRuang(el, id) {
  const R = RUANG[id || ruangAktif];
  [rW, rH] = R?.W ? [(R.W + R.H) * 16 + 44, (R.T || 74) + 14 + (R.W + R.H) * 8 + 24] : [320, 250];
  const dpr = Math.min(devicePixelRatio || 1, 3), maks = Math.min(el.parentElement.clientWidth - 8, R?.W ? 900 : 720);
  ruangRes = Math.max(R?.W ? 1 : 2, Math.floor(maks * dpr / rW)); ruangZ = R?.W ? Math.min(1.6, maks * dpr / (rW * ruangRes)) : 1;
  el.width = Math.round(rW * ruangRes * ruangZ); el.height = Math.round(rH * ruangRes * ruangZ);
  el.style.width = (el.width / dpr) + 'px'; el.style.height = (el.height / dpr) + 'px';
}
// tempat duduk gedung rapat utama: meja presidium di utara, lalu tiga lingkaran kursi mengelilingi mimbar di tengah
const PUSAT_DPR = [16, 12.5];
const RING_DPR = [[11, 4.6], [16, 7.1], [21, 9.6]];   // [jumlah kursi, jari-jari]
const SLOT_DPR = (() => {
  const [cx, cy] = PUSAT_DPR, s = [];
  for (const [n, r] of RING_DPR) for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + r * .13, ux = Math.cos(a), uy = Math.sin(a), x = cx + ux * r * 1.4, y = cy + uy * r * .9;
    s.push({ x, y, j: 'rapatBem', kursi: 1, belakang: y > cy, meja: [x - ux * 1.5, y - uy * 1.0] });   // tiap orang punya meja di sisi tengah
  }
  return s;
})();
function elips(cx, cy, a, b, z, warna) { const pts = []; for (let i = 0; i < 48; i++) { const t = i / 48 * Math.PI * 2; pts.push(P(cx + Math.cos(t) * a, cy + Math.sin(t) * b, z)); } poli(warna, ...pts); }
const hashStr = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

const SOSIAL = {};
function gambarRuang(ctx, id, penghuni, t, malam, bicara) {
  pakai(ctx);
  ctx.setTransform(ruangRes * ruangZ, 0, 0, ruangRes * ruangZ, 0, 0); ctx.clearRect(0, 0, rW, rH);
  const rotAsli = V.rot; V.rot = 0;
  const R = RUANG[id], Wd = R.W || 10, Hd = R.H || 8, tinggi = R.T || 74, FZ = R.W ? 2.2 : 1;
  O.x = R.W ? Hd * 16 + 22 : 150; O.y = tinggi + 14; window.ruangO = [O.x, O.y];
  poli(gelapkan(R.dinding, .92), P(0, 0), P(Wd, 0), P(Wd, 0, tinggi), P(0, 0, tinggi));
  poli(gelapkan(R.dinding, .78), P(0, 0), P(0, Hd), P(0, Hd, tinggi), P(0, 0, tinggi));
  const langit = malam ? '#1b2250' : '#9fd8ff';
  if (R.W) { // aula besar: jendela tinggi sepanjang dinding, bendera, lambang negara di belakang presidium
    for (let x = 2; x < Wd - 2; x += 4) { kiri(x - .1, -1, 1.7, 1, 30, 86, '#fffaf0'); kiri(x, -1, 1.5, 1, 33, 83, langit); kiri(x + .72, -1, .06, 1, 33, 83, '#fffaf0'); }
    for (let y = 2; y < Hd - 1; y += 4) { kanan(-1, y - .1, 1, 1.7, 30, 86, '#fffaf0'); kanan(-1, y, 1, 1.5, 33, 83, langit); kanan(-1, y + .72, 1, .06, 33, 83, '#fffaf0'); }
    for (const [fx, w] of [[Wd / 2 - 5.5, 2.4], [Wd / 2 + 3.1, 2.4]]) { poli('#d62839', P(fx, .05, 80), P(fx + w, .05, 80), P(fx + w, .05, 62), P(fx, .05, 62)); poli('#ffffff', P(fx, .05, 62), P(fx + w, .05, 62), P(fx + w, .05, 44), P(fx, .05, 44)); }
  } else for (const x of [1.2, 7.8]) { kiri(x - .1, -1, 1.4, 1, 24, 60, '#fffaf0'); kiri(x, -1, 1.2, 1, 27, 57, langit); kiri(x + .57, -1, .06, 1, 27, 57, '#fffaf0'); }
  const dy = R.W ? -9 : pintuY(id);
  for (const y of [2, 5]) if (Math.abs(y - dy) > 1.5) { kanan(-1, y - .1, 1, 1.4, 24, 60, '#fffaf0'); kanan(-1, y, 1, 1.2, 27, 57, langit); }
  if (!R.W) {   // pintu keluar di dinding kiri
    kanan(-1, dy - .1, 1, 1.5, 0, 58, '#5a3a22'); kanan(-1, dy, 1, 1.3, 0, 54, '#9a6b3f'); kanan(-1, dy + .08, 1, .5, 30, 52, '#c8e6f5'); kanan(-1, dy + .72, 1, .5, 30, 52, '#c8e6f5');
    const [kx, ky] = P(0, dy + 1.1, 26); g.fillStyle = '#ffd166'; g.fillRect(kx - 1, ky - 1, 2.4, 2.4);
    const [lx, ly] = P(0, dy + .65, 66); g.fillStyle = '#e9f7ef'; g.fillRect(lx - 9, ly - 4, 18, 8); g.fillStyle = '#2a9d8f'; g.font = 'bold 6px sans-serif'; g.fillText('KELUAR', lx - 8, ly + 2);
  }
  for (let x = 0; x < Wd; x++) for (let y = 0; y < Hd; y++) lantai(x, y, 1.02, 1.02, R.ubin[(x + y) % 2]);
  if (R.W) { const [cx, cy] = PUSAT_DPR; elips(cx, cy, 15.4, 11.4, 0, R.karpet); elips(cx, cy, 14.9, 10.9, 0, '#d9b44a'); elips(cx, cy, 14.6, 10.6, 0, R.karpet); elips(cx, cy, 3.4, 2.4, 0, '#d9b44a'); elips(cx, cy, 3.1, 2.15, 1, '#f1e6c8'); }
  else lantai(2.5, 3.5, 5, 3.5, R.karpet + 'aa');
  if (typeof jelajahSorot === 'function') jelajahSorot(id);
  balok(-.15, -.15, Wd + .15, .15, 0, 4, '#5a3921');

  if (!id.startsWith('pabrik') && typeof lambangKampus === 'function') { const [lx, ly] = P(R.W ? Wd / 2 : 6.5, 0, R.W ? 74 : 52); lambangKampus(g, lx, ly, R.W ? 22 : 13); }
  if (id.startsWith('pabrik') && typeof lencanaLogo === 'function') { const [lx, ly] = P(6.5, 0, 52); lencanaLogo(g, lx, ly, 14, id); }
  const slot = R.W ? SLOT_DPR : tempatDuduk(R), terpakai = new Set(), benda = [];
  const tambah = (x, y, w, h, fn) => benda.push({ wx: x, wy: y, ww: w, wh: h, gambar: fn });
  if (R.W) { // meja tiap peserta, mimbar di tengah, tiang
    const [cx, cy] = PUSAT_DPR;
    for (const sl of SLOT_DPR) { const [mx, my] = sl.meja; tambah(mx - .7, my - .45, 1.4, .9, () => { balok(mx - .7, my - .45, 1.4, .9, 0, 7, '#8a6540'); balok(mx - .7, my - .45, 1.4, .9, 7, 8, '#b98d5a'); balok(mx - .25, my - .1, .5, .25, 8, 9.5, '#2b2f3a'); }); }
    tambah(cx - .6, cy - .4, 1.2, .8, () => { balok(cx - .7, cy - .45, 1.4, .9, 0, 12, '#6b4a2f'); balok(cx - .7, cy - .45, 1.4, .12, 12, 13, '#a9825a'); const [mx, my] = P(cx, cy, 13); g.strokeStyle = '#222'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx - 2, my - 8); g.stroke(); g.fillStyle = '#222'; g.fillRect(mx - 4, my - 10, 3, 3); });
    for (const [px, py] of [[1.2, 1.2], [Wd - 1.2, 1.2], [1.2, Hd - 1.2], [Wd - 1.2, Hd - 1.2], [Wd / 2 - 8, 1.2], [Wd / 2 + 8, 1.2]]) tambah(px - .3, py - .3, .6, .6, () => { balok(px - .35, py - .35, .7, .7, 0, 84, '#d9cfb8'); balok(px - .45, py - .45, .9, .9, 0, 6, '#bfb398'); });
  }
  for (const s of R.isi) { const [jenis, pos] = s.split(':'), [x, y] = pos.split(',').map(Number), [w, h] = UKURAN[jenis]; tambah(x, y, w, h, () => PERABOT[jenis](x, y)); }
  for (const s of slot) if (s.kursi) tambah(s.x - .3, s.y - .3 + (s.belakang ? .2 : 0), .6, .6, () => kursi(s.x, s.y, s.belakang));
  const barista = id === 'kantin' ? penghuni.find(a => a.id === 'juno') : null;
  if (id === 'kantin' && !barista) tambah(6.5, .1, .8, .8, () => { // barista tetap di balik meja
    const [sx, sy] = P(6.9, .5); lonjong(sx, sy, 8, 3.5, '#0004'); g.imageSmoothingEnabled = false;
    g.drawImage(sprite({ id: 'barista', no: 2, baju: '#2b2d42', p: false }, false, 0), sx - 10, sy - 33); plakat('Barista', sx, sy - 40, 5.5, '#fff', '#151327cc');
  });
  // tentukan tempat tiap penghuni (tetap selama masih di ruangan yang sama)
  penghuni = penghuni.filter(a => a !== barista);
  if (!R.W && typeof jelajahPindah === 'function') for (const a of penghuni) if (a.ruang === id && a.slot != null && a.slot >= 0 && !a.ngobrolRuangan && jelajahPindah(a, id, t)) a.slot = null;   // sesekali pindah tempat
  for (const a of penghuni) if (a.ruang === id && a.slot != null && slot[a.slot] && !terpakai.has(a.slot)) terpakai.add(a.slot); else a.slot = null;
  for (const a of penghuni) if (a.slot == null) {
    const bebasSlot = slot.map((_, i) => i).filter(i => !terpakai.has(i));
    a.slot = bebasSlot.length ? bebasSlot[acak(bebasSlot.length)] : -1 - terpakai.size; a.ruang = id; terpakai.add(a.slot);
    const opsi = KEGIATAN[slot[a.slot]?.j || 'berdiri']; a.kegiatanRuang = a.kuliah ? 'mengajar kelas' : opsi[acak(opsi.length)];
  }
  // obrolan berpasangan: tiap orang yang punya lawan bicara ngobrol bergantian, yang sendirian mengerjakan kegiatannya
  const kunci = penghuni.map(a => a.id + ':' + a.slot).sort().join('|') + (barista ? 'b' : '');
  if (!SOSIAL[id] || SOSIAL[id].kunci !== kunci) {
    const bebas = id === 'dpr' ? [] : penghuni.filter(a => a.slot >= 0), pasang = [], konteks = { kantin: 'kopi', gym: 'olahraga' }[id] || 'santai';
    const jarak = (a, b) => Math.hypot(slot[a.slot].x - slot[b.slot].x, slot[a.slot].y - slot[b.slot].y);
    while (bebas.length > 1) {
      const a = bebas.shift(); let b = bebas.reduce((m, x) => jarak(a, x) < jarak(a, m) ? x : m, bebas[0]); bebas.splice(bebas.indexOf(b), 1);
      const ctx = id === 'rektorat' || id === 'teknik' || id.startsWith('pabrik') ? 'kerja' : konteks;
      pasang.push({ a, b, dlg: buatDialog(a, b, ctx) });
      a.kegiatanRuang = `ngobrol sama ${namaPendek(b)}`; b.kegiatanRuang = `ngobrol sama ${namaPendek(a)}`;
    }
    for (const a of bebas) { const opsi = KEGIATAN[slot[a.slot]?.j || 'berdiri']; if (/ngobrol|presentasi/.test(a.kegiatanRuang || '') && !opsi.includes(a.kegiatanRuang)) a.kegiatanRuang = opsi[acak(opsi.length)]; }
    const pel = penghuni.find(a => a.slot >= 0 && slot[a.slot]?.j === 'bar');
    if (barista && pel) pasang.push({ a: barista, b: pel, dlg: buatDialog(barista, pel, 'barista') });
    SOSIAL[id] = { kunci, pasang, mulai: t };
  }
  const lokal = new Map(), tawarAktif = [];
  for (const p of SOSIAL[id].pasang) {
    const n = p.dlg.length, k = Math.floor((t - SOSIAL[id].mulai) / 4200) % (n + 2);
    if (k < n) { lokal.set(p.dlg[k].dari.id, p.dlg[k].teks); if (p.dlg[k].tawar) tawarAktif.push([p.dlg[k].dari, p.dlg[k].ke, ((t - SOSIAL[id].mulai) % 4200) / 4200]); }
  }
  const caption = [];
  if (barista) { penghuni.push(barista); barista.slot = -999; barista.kegiatanRuang = 'meracik kopi'; }
  for (const a of penghuni) {
    let s = a === barista ? { x: 6.9, y: .5, j: 'berdiri' } : R.W && bicara?.get(a.id) ? { x: PUSAT_DPR[0], y: PUSAT_DPR[1] + 1.1, j: 'berdiri' } : slot[a.slot] || { x: 1 + (-a.slot % 8), y: R.W ? Hd - 1 : 7.2, j: 'berdiri' };
    const q = a !== barista && !R.W && typeof jelajahPos === 'function' ? jelajahPos(a, s, id, t) : null, jalanR = !!q?.jalan;
    if (q) { s = { ...s, x: q.x, y: q.y, belakang: jalanR ? q.belakang : s.belakang, j: jalanR ? 'berdiri' : s.j }; }
    const duduk = !jalanR && !['berdiri', 'olahraga', 'periksa', 'operasi'].includes(s.j), akt = a.aktivitas;
    const kegiatan = jalanR ? 'pindah tempat' : akt?.kegiatan || a.kegiatanRuang || 'ngobrol';
    tambah(s.x - .25, s.y - .25, .5, .5, () => {
      const [sx, sy] = P(s.x, s.y), turun = duduk ? 3 : 0, naik = !duduk && /ngobrol|presentasi|angkat|lari|push|stretch|periksa/.test(kegiatan) ? Math.max(0, Math.sin(t / 260 + a.no)) * 1.2 : 0;
      lonjong(sx, sy + 2, 8, 3.5, '#0004'); g.imageSmoothingEnabled = false;
      g.drawImage(sprite(a, !!s.belakang, duduk ? 3 : jalanR ? 1 + (Math.floor(t / 170 + a.no) % 2) : 0), sx - 10, sy - 30 + turun - naik);
      if (/ngopi|kopi/.test(kegiatan)) { g.fillStyle = '#f4f1de'; g.fillRect(sx + 7, sy - 16 + turun, 4, 4); g.fillStyle = '#6b4226'; g.fillRect(sx + 7.5, sy - 16 + turun, 3, 1); for (let i = 0; i < 3; i++) { const f = (t / 900 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.7 - f * .7})`; g.fillRect(sx + 8 + Math.sin(f * 6 + i) * 1.5, sy - 18 - f * 9 + turun, 1.4, 1.4); } }
      else if (/HP|scroll/.test(kegiatan)) { g.fillStyle = '#222'; g.fillRect(sx + 6, sy - 17 + turun, 3, 5); g.fillStyle = Math.floor(t / 500) % 2 ? '#7fe3ff' : '#c9f'; g.fillRect(sx + 6.5, sy - 16.5 + turun, 2, 4); }
    });
    caption.push([a, s, kegiatan, turun => turun]);
  }
  if (typeof jelajahGambar === 'function') jelajahGambar(tambah, id, t);
  urutkan(benda).forEach(b => b.gambar());
  if (malam) { g.fillStyle = '#10163a33'; g.fillRect(0, 0, rW, rH); for (const x of R.W ? [6, 16, 26] : [3, 7]) cahaya(...P(x, R.W ? 12 : 4, R.W ? 80 : 40), R.W ? 120 : 70, '#ffd98030'); }
  // nama dan kegiatan di atas kepala
  for (const [a, s, kegiatan] of caption) {
    const [sx, sy] = P(s.x, s.y), y0 = sy - 38 + (!['berdiri', 'olahraga', 'periksa', 'operasi'].includes(s.j) ? 3 : 0);
    plakat(a.nama, sx, y0, 5.5 * FZ, '#fff', '#151327cc');
    const u = bicara?.get(a.id) || lokal.get(a.id);
    if (u) {
      g.font = `500 ${5.6 * FZ}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
      const baris = ['']; for (const k of u.split(' ')) { const c = (baris.at(-1) + ' ' + k).trim(); if (g.measureText(c).width > 92 * FZ && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = c; }
      const w = Math.max(...baris.map(b => g.measureText(b).width)) + 8, h = baris.length * 7 * FZ + 6, x = Math.min(Math.max(sx - w / 2, 2), rW - 2 - w), y = Math.max(y0 - 8 - h, 2);
      g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = .6; g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); g.stroke();
      g.fillStyle = '#151327'; baris.forEach((b, i) => g.fillText(b, x + 4, y + 6 * FZ + i * 7 * FZ));
    } else plakat(kegiatan, sx, y0 + 8, 4.6 * FZ, '#f7e7b2', '#151327a0');
  }
  for (const [dari, ke, f] of tawarAktif) { // gelas kopi berpindah tangan
    const sd = dari === barista ? { x: 6.9, y: .5 } : slot[dari.slot], sk = slot[ke.slot]; if (!sd || !sk) continue;
    const [x1, y1] = P(sd.x, sd.y, 14), [x2, y2] = P(sk.x, sk.y, 14), e = Math.min(1, f * 1.6), x = x1 + (x2 - x1) * e, y = y1 + (y2 - y1) * e - Math.sin(e * Math.PI) * 6;
    g.fillStyle = '#f4f1de'; g.fillRect(x - 2, y - 4, 4, 4); g.fillStyle = '#6b4226'; g.fillRect(x - 1.5, y - 4, 3, 1);
  }
  V.rot = rotAsli;
  if (!penghuni.length) plakat('Lagi sepi, penghuninya lagi di luar', rW / 2, rH - 15, 6 * FZ, '#f7e7b2');
  pakai(cv.getContext('2d'));
}
