// Jelajah isi ruangan: karakter tamu dan para penghuni bisa berjalan di dalam ruangan, dan benda-bendanya bisa diperiksa.
// Gerak: WASD/panah, joystick di layar, atau ketuk lantai. Ketuk benda untuk berjalan ke sana lalu memeriksanya, ketuk orang untuk menyapa.
const NAMA_BENDA = { mihrab: 'Mihrab', mimbarMasjid: 'Mimbar masjid', sajadah: 'Sajadah', rakQuran: 'Rak Al-Quran', kaligrafi: 'Kaligrafi', wudhu: 'Tempat wudu', rakSepatu: 'Rak sepatu', bedug: 'Bedug', bangkuGereja: 'Bangku gereja', altar: 'Altar', mimbarGereja: 'Mimbar firman', organ: 'Organ gereja', lilin: 'Lilin', kacaPatri: 'Kaca patri', padmasana: 'Padmasana', arca: 'Arca', sesajen: 'Canang dan dupa', gamelan: 'Gamelan', kulkul: 'Kulkul', altarBuddha: 'Altar Buddha', dupaStand: 'Dupa', bantalMeditasi: 'Bantal meditasi', lonceng: 'Lonceng', lampion: 'Lampion', rakSutra: 'Rak kitab sutra', meja: 'Meja kerja', rak: 'Rak', rapat: 'Meja rapat', tanaman: 'Tanaman', sofa: 'Sofa', papan: 'Papan tulis', kanvas: 'Kanvas sketsa', server: 'Server', lab: 'Meja eksperimen', mesinKopi: 'Mesin kopi', bar: 'Bar kopi', konveyor: 'Sabuk produksi', rapatBesar: 'Meja rapat besar', kasur: 'Kasur periksa', beban: 'Alat beban', treadmill: 'Treadmill', mejaBundar: 'Meja bundar', pantry: 'Meja pantry', mejaMakan: 'Meja makan', pintuKeluar: 'Pintu keluar', pemandu: 'Ahli pabrik', panggung: 'Panggung band', tangga: 'Tangga', rakBaca: 'Rak baca', mimbar: 'Mimbar', papanTubuh: 'Poster anatomi', papanGrafik: 'Papan grafik kesehatan', papanSaham: 'Papan harga saham', papanSkor: 'Papan skor', rangka: 'Model kerangka', lemariObat: 'Lemari obat', trading: 'Meja trading', maket: 'Maket gedung', kasir: 'Meja kasir', ringBasket: 'Ring basket', lokerStaf: 'Loker petugas', trolley: 'Troli kebersihan', figuran: 'Orang' };
const JEL = { id: null, x: 0, y: 0, rute: [], tujuan: null, belakang: false, jalan: false, duduk: 0, dekat: null, tanda: null, t: 0 };
const PETA_RUANG = {};

// peta petak ruangan: petak yang tertutup perabot tidak bisa dilewati
function pintuY(id) {   // baris pintu keluar di dinding kiri: pilih yang depannya kosong
  if (PINTU_Y[id] !== undefined) return PINTU_Y[id];
  if (RUANG[id].W) return PINTU_Y[id] = 19;   // aula besar: pintu di sisi depan dinding kiri
  const R = RUANG[id], blok = new Set();
  for (const sx of R.isi || []) { const [jenis, pos] = sx.split(':'), [x, y] = pos.split(',').map(Number), [w, h] = UKURAN[jenis] || [1, 1]; if (DATAR.includes(jenis)) continue; for (let i = x; i < x + w; i++) for (let j = y; j < y + (/^papan/.test(jenis) ? 1 : h); j++) blok.add(i + ',' + j); }
  for (const y of [5, 4, 6, 3, 2, 1]) if (![0, 1, 2].some(x => blok.has(x + ',' + y)) && ![0, 1, 2].some(x => blok.has(x + ',' + (y + 1)))) return PINTU_Y[id] = y;
  return PINTU_Y[id] = 5;
}
const PINTU_Y = {};
function petaRuang(id) {
  if (PETA_RUANG[id]) return PETA_RUANG[id];
  const R = RUANG[id], lebar = R.W || R.L || 10, tinggi = R.H || R.D || 8, blok = new Set(), benda = [];
  if (!R.W) for (const s of R.isi) {
    const [jenis, pos] = s.split(':'), [x, y] = pos.split(',').map(Number), [w, h] = UKURAN[jenis] || [1, 1];
    const tebal = /^papan/.test(jenis) ? 1 : h;
    if (DATAR.includes(jenis)) continue;   // alas lantai tidak menghalangi
    if (!/^papan/.test(jenis) || y > 0) for (let i = x; i < x + w; i++) for (let j = y; j < y + tebal; j++) blok.add(i + ',' + j);
    benda.push({ jenis, x, y, w, h: tebal, key: id + ':' + s });
  } else {   // aula besar: tiang, mimbar tengah, serta meja dan kursi peserta tidak bisa dilewati; lorong di antara lingkaran tetap terbuka
    for (const [px, py] of [[1.2, 1.2], [lebar - 1.2, 1.2], [1.2, tinggi - 1.2], [lebar - 1.2, tinggi - 1.2], [lebar / 2 - 8, 1.2], [lebar / 2 + 8, 1.2]]) blok.add(Math.floor(px) + ',' + Math.floor(py));
    const [cx, cy] = PUSAT_DPR; for (let i = Math.floor(cx - .7); i <= Math.floor(cx + .7); i++) for (let j = Math.floor(cy - .45); j <= Math.floor(cy + .45); j++) blok.add(i + ',' + j);
    benda.push({ jenis: 'mimbar', x: cx - .7, y: cy - .45, w: 1.4, h: .9, key: id + ':mimbar' });
    for (const sl of SLOT_DPR) { const [mx, my] = sl.meja; blok.add(Math.floor(mx) + ',' + Math.floor(my)); blok.add(Math.floor(sl.x) + ',' + Math.floor(sl.y)); }
  }
  for (const f of R.figuran || []) { blok.add(Math.floor(f.x) + ',' + Math.floor(f.y)); benda.push({ jenis: 'figuran', x: f.x - .4, y: f.y - .4, w: .8, h: .8, key: id + ':fig:' + f.nama + f.x, f }); }
  benda.push({ jenis: 'pintuKeluar', x: 0, y: pintuY(id), w: 1, h: 2, key: id + ':pintu' });
  return PETA_RUANG[id] = { lebar, tinggi, blok, benda };
}
const petakBebas = (p, cx, cy) => cx >= 0 && cy >= 0 && cx < p.lebar && cy < p.tinggi && !p.blok.has(cx + ',' + cy);
const titikBebas = (p, x, y) => [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].every(([dx, dy]) => petakBebas(p, Math.floor(x + dx), Math.floor(y + dy)));
// jalur antar petak (BFS, boleh diagonal kalau kedua sisinya kosong). Petak awal boleh tertutup supaya orang yang duduk bisa berdiri.
function jalurRuang(p, dari, tujuanFn, akhir) {
  const k = (x, y) => x + ',' + y, sx = Math.floor(dari[0]), sy = Math.floor(dari[1]), asal = new Map([[k(sx, sy), null]]), antre = [[sx, sy]];
  for (let n = 0; n < antre.length; n++) {
    const [cx, cy] = antre[n];
    if (n && tujuanFn(cx, cy)) { const hasil = []; for (let q = [cx, cy]; q; q = asal.get(k(q[0], q[1]))) hasil.unshift([q[0] + .5, q[1] + .5]); hasil.shift(); if (akhir) hasil.push(akhir); return hasil; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (!petakBebas(p, nx, ny) || asal.has(k(nx, ny))) continue;
      if (dx && dy && !(petakBebas(p, cx + dx, cy) && petakBebas(p, cx, cy + dy))) continue;
      asal.set(k(nx, ny), [cx, cy]); antre.push([nx, ny]);
    }
  }
  return akhir ? [akhir] : [];
}
const jarakKotak = (b, x, y) => Math.hypot(Math.max(b.x - x, 0, x - (b.x + b.w)), Math.max(b.y - y, 0, y - (b.y + b.h)));

// ---- penghuni: berjalan antar tempat di dalam ruangan
// Dipanggil dari gambarRuang: mengembalikan posisi sekarang dan apakah sedang berjalan.
function jelajahPos(a, s, id, t) {
  const R = RUANG[id]; if (R.W || a.slot == null || a.slot < 0) return null;
  const st = a.rj || (a.rj = { id: null, slot: null, x: 0, y: 0, rute: [], t, pindah: t + 15000 + acak(25000) }), p = petaRuang(id), dt = Math.min(80, Math.max(0, t - st.t)); st.t = t;
  if (st.id !== id) { st.id = id; st.slot = a.slot; st.x = s.x; st.y = s.y; st.rute = []; st.pindah = t + 8000 + acak(25000); }
  else if (st.slot !== a.slot) { st.slot = a.slot; st.rute = jalurRuang(p, [st.x, st.y], (cx, cy) => Math.hypot(cx + .5 - s.x, cy + .5 - s.y) < 1.1, [s.x, s.y]); }
  let belakang = !!s.belakang;
  if (st.rute.length) {
    const [tx, ty] = st.rute[0], dx = tx - st.x, dy = ty - st.y, d = Math.hypot(dx, dy), langkah = .0017 * dt;
    belakang = dx + dy < 0;
    if (d <= langkah) { st.x = tx; st.y = ty; st.rute.shift(); } else { st.x += dx / d * langkah; st.y += dy / d * langkah; }
    if (!st.rute.length) { st.x = s.x; st.y = s.y; }
  }
  return { x: st.x, y: st.y, jalan: st.rute.length > 0, belakang, mulaiPindah: t > st.pindah && !st.rute.length };
}
// kadang penghuni pindah ke tempat lain; tandanya a.slot dikosongkan supaya gambarRuang memilihkan tempat baru
function jelajahPindah(a, id, t) {
  const st = a.rj; if (!st || st.id !== id || st.rute.length || t < st.pindah) return false;
  st.pindah = t + 15000 + acak(30000); return true;
}

// ---- pemain
function jelajahMasuk(id) {
  const p = petaRuang(id);
  JEL.id = id; JEL.rute = []; JEL.tujuan = null; JEL.duduk = 0; JEL.dekat = null; JEL.tanda = null; JEL.t = performance.now(); JEL.belakang = true; JEL.jauh = false;
  const ujung = [p.lebar - 1, p.tinggi - 1]; let pos = [p.lebar - 1.5, p.tinggi - 1.2];
  if (!titikBebas(p, ...pos)) { const r = jalurRuang(p, ujung, (cx, cy) => petakBebas(p, cx, cy)); pos = r.length ? r[0] : [2, 2]; }
  [JEL.x, JEL.y] = pos; document.body.classList.add('di-ruang');
  $('#dpad').hidden = false; $('#petunjukRuang').hidden = false; $('#infoRuang').hidden = true; $('#periksa').hidden = true;
  JEL.pjl = -1; if (PEMANDU[id]) setTimeout(() => { if (JEL.id === id) infoRuang(`${PEMANDU[id].nama}, ${PEMANDU[id].jab}`, PEMANDU[id].sapa + ' Ketuk aku untuk penjelasan.'); }, 900);
}
function jelajahTutup() {
  JEL.id = null; document.body.classList.remove('di-ruang'); $('#periksa').hidden = true; $('#infoRuang').hidden = true;
  if (!tamu || !tamu.dalam) $('#dpad').hidden = !tamu;
}
function jelajahUpdate(t) {
  if (!tamu) return;
  if (JEL.id !== ruangAktif) jelajahMasuk(ruangAktif);
  const dt = Math.min(60, t - JEL.t); JEL.t = t;
  const p = petaRuang(JEL.id), vx = stik.x + (tombol.r ? 1 : 0) - (tombol.l ? 1 : 0), vy = stik.y + (tombol.d ? 1 : 0) - (tombol.u ? 1 : 0), mag = Math.min(1, Math.hypot(vx, vy));
  JEL.jalan = false;
  if (JEL.duduk > t) { JEL.dekat = null; $('#periksa').hidden = true; return; }
  if (JEL.duduk) { JEL.duduk = 0; }
  let gerak = null, laju = .0032 * dt;
  if (mag > .2) {
    JEL.rute = []; JEL.tujuan = null;
    // vektor layar ke vektor ruangan (proyeksi isometrik: sumbu x ke kanan-bawah, sumbu y ke kiri-bawah)
    const gx = vx + 2 * vy, gy = 2 * vy - vx, m = Math.hypot(gx, gy) || 1; gerak = [gx / m, gy / m, mag]; laju *= mag; JEL.belakang = vy < -.2 || (Math.abs(vy) <= .2 && vx < 0 && false);
  } else if (JEL.rute.length) {
    const [tx, ty] = JEL.rute[0], dx = tx - JEL.x, dy = ty - JEL.y, d = Math.hypot(dx, dy);
    if (d <= laju) { JEL.x = tx; JEL.y = ty; JEL.rute.shift(); JEL.jalan = true; }
    else { JEL.x += dx / d * laju; JEL.y += dy / d * laju; JEL.jalan = true; JEL.belakang = dx + dy < 0; }
    if (!JEL.rute.length && JEL.tujuan) { const b = JEL.tujuan; JEL.tujuan = null; if (b.agen) sapaDiRuang(b.agen); else periksaBenda(b); }
  }
  if (gerak) {
    const nx = JEL.x + gerak[0] * laju, ny = JEL.y + gerak[1] * laju;
    if (titikBebas(p, nx, ny)) { JEL.x = nx; JEL.y = ny; JEL.jalan = true; } else if (titikBebas(p, nx, JEL.y)) { JEL.x = nx; JEL.jalan = true; } else if (titikBebas(p, JEL.x, ny)) { JEL.y = ny; JEL.jalan = true; }
    JEL.x = Math.min(p.lebar - .3, Math.max(.3, JEL.x)); JEL.y = Math.min(p.tinggi - .3, Math.max(.3, JEL.y));
    { const py = pintuY(JEL.id) + .5, jarak = Math.hypot(JEL.x, JEL.y - py); if (jarak > 2.5) JEL.jauh = true; else if (JEL.jauh && JEL.x < .75 && Math.abs(JEL.y - py) < .9) { JEL.jauh = false; periksaBenda({ jenis: 'pintuKeluar' }); return; } }
  }
  // benda terdekat
  let dekat = null, jauh = 1.05;
  for (const b of p.benda) { const j = jarakKotak(b, JEL.x, JEL.y); if (j < jauh) { jauh = j; dekat = b; } }
  if (dekat !== JEL.dekat) { JEL.dekat = dekat; const tb = $('#periksa'); tb.hidden = !dekat; if (dekat) tb.textContent = 'Periksa ' + NAMA_BENDA[dekat.jenis]; }
}

// ---- gambar: sorotan lantai dan karakter pemain (dipanggil dari gambarRuang)
function jelajahSorot(id) {
  if (JEL.id !== id) return;
  if (JEL.dekat) lantai(JEL.dekat.x - .1, JEL.dekat.y - .1, JEL.dekat.w + .2, JEL.dekat.h + .2, '#5ef0a044');
  if (JEL.tanda) lantai(JEL.tanda[0] - .35, JEL.tanda[1] - .35, .7, .7, '#e9c46a88');
}
function jelajahGambar(tambah, id, t) {
  if (JEL.id !== id || !tamu) return;
  const duduk = JEL.duduk > t, x = JEL.x, y = JEL.y;
  tambah(x - .25, y - .25, .5, .5, () => {
    const [sx, sy] = P(x, y), pose = duduk ? 3 : JEL.jalan ? 1 + (Math.floor(t / 170) % 2) : 0;
    lonjong(sx, sy + 2, 8, 3.5, '#0004'); g.imageSmoothingEnabled = false;
    g.drawImage(sprite(tamu, JEL.belakang, pose), sx - 10, sy - 30 + (duduk ? 3 : 0));
    plakat(tamu.nama, sx, sy - 38 + (duduk ? 3 : 0), 5.5 * FZ_RUANG(id), '#5ef0a0', '#06281c');
  });
}
const FZ_RUANG = id => RUANG[id].W ? 2.2 : 1;

// ---- ketuk di kanvas ruangan
function jelajahKetuk(e) {
  if (JEL.id !== ruangAktif || !window.ruangO) return;
  const cvr = $('#kanvasRuang'), r = cvr.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * rW, py = (e.clientY - r.top) / r.height * rH, [ox, oy] = window.ruangO, p = petaRuang(JEL.id);
  // orang dulu
  const R = RUANG[JEL.id], orang = semua().filter(a => a.dalam === JEL.id && a.tipe !== 'tamu' && a.rj?.id === JEL.id);
  for (const a of orang) { const [sx, sy] = P(a.rj.x, a.rj.y); if (Math.abs(px - sx) < 9 && py > sy - 34 && py < sy + 4) return pergiKe({ agen: a }, a.rj.x, a.rj.y, p); }
  // benda: periksa tinggi 0 sampai 56 px supaya ketukan di bagian atas benda juga kena
  let kena = null;
  for (let z = 0; z <= 56; z += 8) {
    const u = (px - ox) / 16, v = (py + z - oy) / 8, x = (u + v) / 2, y = (v - u) / 2;
    for (const b of p.benda) if (x >= b.x - .05 && x <= b.x + b.w + .05 && y >= b.y - .05 && y <= b.y + b.h + .05 && (!kena || b.x + b.y > kena.x + kena.y)) kena = b;
  }
  if (kena) return pergiKe(kena, kena.x + kena.w / 2, kena.y + kena.h / 2, p);
  const u = (px - ox) / 16, v = (py - oy) / 8, x = (u + v) / 2, y = (v - u) / 2, cx = Math.floor(x), cy = Math.floor(y);
  if (x < 0 || y < 0 || x > p.lebar || y > p.tinggi) return;
  JEL.tujuan = null; JEL.duduk = 0; JEL.tanda = [x, y];
  JEL.rute = petakBebas(p, cx, cy) ? jalurRuang(p, [JEL.x, JEL.y], (a, b) => a === cx && b === cy, [x, y]) : jalurRuang(p, [JEL.x, JEL.y], (a, b) => Math.hypot(a + .5 - x, b + .5 - y) < 1.3);
}
function pergiKe(sasaran, cxx, cyy, p) {
  JEL.duduk = 0; JEL.tujuan = sasaran; JEL.tanda = [cxx, cyy];
  const dekatSudah = sasaran.agen ? Math.hypot(JEL.x - cxx, JEL.y - cyy) < 1.4 : jarakKotak(sasaran, JEL.x, JEL.y) < 1.05;
  if (dekatSudah) { JEL.rute = []; JEL.tujuan = null; return sasaran.agen ? sapaDiRuang(sasaran.agen) : periksaBenda(sasaran); }
  JEL.rute = jalurRuang(p, [JEL.x, JEL.y], (a, b) => sasaran.agen ? Math.hypot(a + .5 - cxx, b + .5 - cyy) < 1.3 : jarakKotak(sasaran, a + .5, b + .5) < .9);
  if (!JEL.rute.length) JEL.tujuan = null;
}

// ---- isi pemeriksaan
function infoRuang(judul, teks) { const e = $('#infoRuang'); e.replaceChildren(el('b', judul), el('span', teks)); e.hidden = false; clearTimeout(infoRuang.t); infoRuang.t = setTimeout(() => e.hidden = true, 9000); }
// ahli di tiap pabrik: menyambut pengunjung, menjelaskan platform, dan menawarkan untuk membukanya
const PEMANDU = {
  pabrikea: { nama: 'Pak Rendra', baju: '#2d6a4f', jab: 'Ahli Pabrik EA Pro Investing', sapa: 'Selamat datang di Pabrik EA Pro Investing! Mau saya jelaskan apa yang dibuat di sini?', jelas: ['Di sini dibuat EA Pro Investing, situs edukasi dan riset saham. Isinya materi belajar dan bahan riset supaya orang paham sebelum mengambil keputusan.', 'Penting: semua isinya untuk edukasi, bukan ajakan investasi. Keputusan dan risikonya tetap di tangan masing-masing.', 'Pemilik platformnya Prof. Dito. Tombol tautan di bawah gambar ruangan ini membuka situsnya kalau kamu mau lihat langsung.'] },
  pabriklearn: { nama: 'Bu Laila', baju: '#2563eb', jab: 'Ahli Pabrik LearnHub', sapa: 'Halo! Ini Pabrik LearnHub. Mau tahu belajar apa saja yang bisa dilakukan di platform kami?', jelas: ['AIFesta LearnHub adalah tempat latihan soal dari TK sampai kuliah. Ada juga persiapan BUMN, CPNS, dan TOEFL.', 'Soalnya dikelompokkan jadi paket, dan ada jalur belajar yang bertahap, mirip belajar bahasa di aplikasi populer. Ada pula pembuat CV.', 'Pemiliknya Prof. Festi. Pakai tautan di bawah ruangan ini kalau mau langsung mencoba soalnya.'] },
  pabrikporto: { nama: 'Mas Dimas', baju: '#7c3aed', jab: 'Ahli Pabrik Portofolio', sapa: 'Selamat datang di Pabrik Portofolio! Mau lihat karya apa saja yang dirapikan di sini?', jelas: ['Di sini disusun Portofolio AIFesta DigitalHub: kumpulan karya dan proyek CV AIFesta DigitalHub.', 'Setiap proyek dirapikan jadi halaman yang enak dilihat, supaya orang mudah memahami apa yang sudah dikerjakan.', 'Pemiliknya Prof. Fesa, rektor kampus ini. Tautan di bawah ruangan ini membuka portofolionya.'] }
};
const pilihAcakJ = arr => arr[acak(arr.length)];
function periksaBenda(b) {
  const id = JEL.id, R = RUANG[id], nama = NAMA_BENDA[b.jenis], rapat = state.tema ? `“${state.tema}”` : 'belum ada, rapat pertama belum berlangsung';
  let teks;
  switch (b.jenis) {
    case 'papan': teks = state.siklus ? `Catatan rapat terakhir: tema ${rapat}. Putusan: ${state.putusan || '-'}. ${state.ringkasan ? state.ringkasan.slice(0, 160) : ''}` : 'Papan masih kosong, rapat pertama belum berlangsung.'; break;
    case 'meja': teks = pilihAcakJ([`Laptop menyala. Layarnya menampilkan notulen rapat terakhir: ${rapat}.`, 'Setumpuk berkas dan secangkir kopi yang sudah dingin.', 'Ada catatan tempel: "jangan lupa backup datanya".', 'Layar laptop sedang membuka dokumen proposal, kursornya masih berkedip.']); break;
    case 'rak': {
      const m = mhs.length ? pilihAcakJ(mhs) : null;
      teks = id === 'perpus' && m ? `Kamu mengambil satu buku dari rak: ${m.skill.repo.split('/')[1]}. Isinya: ${m.skill.kegunaan}.` : pilihAcakJ(['Rak penuh map arsip dan notulen yang tertata rapi.', 'Buku-bukunya diurutkan menurut warna. Ada yang tidak pada tempatnya.', 'Di sela buku ada selembar catatan lama berisi daftar ide.']);
      break;
    }
    case 'rapat': case 'rapatBesar': teks = `Meja rapat. Kursinya masih hangat. Tema rapat terakhir: ${rapat}.`; break;
    case 'tanaman': teks = 'Tanaman ini disiram Pak Taman tiap pagi. Daunnya segar dan tanahnya lembap.'; break;
    case 'sofa': teks = 'Kamu duduk sebentar di sofa. Empuk.'; JEL.duduk = performance.now() + 5000; [JEL.x, JEL.y] = [b.x + .55 + (JEL.x > b.x + 1 ? .9 : 0), b.y + .6]; JEL.rute = []; JEL.belakang = false; break;
    case 'kanvas': teks = pilihAcakJ(['Kanvas berisi sketsa ide setengah jadi, ada coretan "versi 2?".', 'Cat di palet masih basah. Jangan disentuh.', 'Sketsa denah kampus dengan banyak tanda panah.']); break;
    case 'server': teks = `Lampunya berkedip hijau. ${skills.filter(s => s.status === 'disetujui').length} skill yang sudah disetujui tercatat di sini, suhunya normal.`; break;
    case 'lab': teks = pilihAcakJ(['Tabung warna-warni berbuih pelan. Ada tanda: "jangan disentuh sembarangan".', 'Sampel data sedang dianalisis. Progresnya 73 persen.', 'Hologram kecil berputar di atas meja, entah apa isinya.']); break;
    case 'mesinKopi': teks = 'Kamu menyeduh kopi. Aromanya enak, kamu jadi lebih semangat.'; try { Suara.ding(); } catch { } break;
    case 'bar': teks = 'Menu hari ini: es kopi susu, teh tarik, dan roti bakar keju.'; break;
    case 'konveyor': { const pm = warga.find(a => a.pabrik === id); teks = pm?.platform ? `Sabuk produksi berjalan. Yang dibuat di sini: ${pm.platform.nama}, ${pm.platform.ket}.` : 'Sabuk produksi berjalan pelan, kotak-kotak lewat satu per satu.'; break; }
    case 'kasur': teks = 'Kasur periksa dengan seprai bersih. Di sampingnya ada tensimeter.'; break;
    case 'beban': teks = 'Kamu coba angkat satu beban. Berat juga, napas langsung ngos-ngosan.'; break;
    case 'treadmill': teks = 'Kamu coba berlari pelan di treadmill, lumayan buat pemanasan.'; break;
    case 'pantry': teks = pilihAcakJ(['Wastafel pantry. Di rak ada piring dan cangkir bersih yang ditata rapi, plus sendok di lacinya.', `Cangkir bekas kopi dicuci di sini. ${typeof GELAS !== 'undefined' && GELAS.dicuci ? GELAS.dicuci + ' gelas sudah dicuci hari ini.' : 'Belum ada gelas kotor hari ini.'}`, 'Spons, sabun cuci, dan lap bersih tersedia. Tertulis: cuci gelasmu sendiri ya.']); break;
    case 'pemandu': { const pm = PEMANDU[id]; if (!pm) { teks = 'Halo!'; break; } JEL.pjl = ((JEL.pjl ?? -1) + 1) % pm.jelas.length; infoRuang(`${pm.nama}, ${pm.jab}`, pm.jelas[JEL.pjl] + (JEL.pjl < pm.jelas.length - 1 ? ' Ketuk aku lagi untuk lanjut.' : ' Ada lagi yang mau ditanyakan?')); return; }
    case 'pintuKeluar': try { Suara.pintu(); } catch { } tutupPanel('ruang'); return;
    case 'tangga': try { Suara.pintu(); } catch { } bukaRuang(({ kantin: 'kantin2', kantin2: 'kantin', rs: 'rs2', rs2: 'rs' })[id] || 'kantin'); return;
    case 'panggung': { const l = typeof Suara !== 'undefined' ? Suara.lagu() : ''; teks = `Panggung kecil dengan drum, gitar, keyboard, dan mikrofon. ${l ? 'Sedang dimainkan: ' + l + '.' : 'Nyalakan Suara untuk mendengar lagunya.'}`; break; }
    case 'rakBaca': teks = pilihAcakJ(['Rak buku untuk bersantai: novel ringan, komik, dan majalah teknologi.', 'Kamu mengambil satu buku, membaca beberapa halaman, lalu mengembalikannya.', 'Ada catatan: "Boleh dibaca di tempat, jangan lupa kembalikan."']); break;
    case 'mejaMakan': teks = 'Meja makan dengan piring, cangkir, dan sendok di tiap kursi. Siap untuk makan bersama.'; break;
    case 'mihrab': teks = 'Mihrab, relung yang menandai arah kiblat. Imam berdiri di depannya saat memimpin salat.'; break;
    case 'mimbarMasjid': teks = 'Mimbar kayu bertingkat untuk khotbah Jumat.'; break;
    case 'sajadah': teks = 'Sajadah tergelar rapi dalam saf. Alas kaki ditinggal di rak sepatu.'; break;
    case 'rakQuran': teks = 'Rak berisi Al-Quran dan buku tuntunan ibadah untuk jamaah.'; break;
    case 'kaligrafi': teks = 'Kaligrafi Arab berhuruf emas di atas latar hijau.'; break;
    case 'wudhu': teks = 'Tempat wudu: keran berderet dan lantai keramik, supaya jamaah suci sebelum salat.'; break;
    case 'bedug': teks = 'Bedug besar yang dipukul menjelang azan.'; break;
    case 'bangkuGereja': teks = 'Bangku panjang dari kayu jati. Jemaat duduk berjajar menghadap altar.'; break;
    case 'altar': teks = 'Altar berkain putih dengan salib besar dan dua lilin menyala.'; break;
    case 'mimbarGereja': teks = 'Mimbar tempat firman dibacakan dan khotbah disampaikan.'; break;
    case 'organ': teks = 'Organ pipa yang mengiringi nyanyian jemaat.'; break;
    case 'lilin': teks = 'Lilin menyala sebagai tanda doa.'; break;
    case 'kacaPatri': teks = 'Kaca patri berwarna menyaring cahaya menjadi bercak merah, biru, dan emas.'; break;
    case 'padmasana': teks = 'Padmasana, tahta batu tempat persembahan kepada Sang Hyang Widhi.'; break;
    case 'arca': teks = 'Arca penjaga dari batu dengan kain poleng.'; break;
    case 'sesajen': teks = 'Canang berisi bunga warna-warni dan dupa yang mengepul pelan.'; break;
    case 'gamelan': teks = 'Perangkat gamelan yang dimainkan saat upacara.'; break;
    case 'kulkul': teks = 'Kulkul, kentongan kayu yang dipukul untuk memanggil warga banjar.'; break;
    case 'altarBuddha': teks = 'Patung Buddha emas duduk bersila di atas teratai, diapit lilin yang menyala.'; break;
    case 'dupaStand': teks = 'Pedupaan dengan tiga batang dupa menyala.'; break;
    case 'bantalMeditasi': teks = 'Bantal meditasi berjajar untuk duduk bersila dan menenangkan napas.'; break;
    case 'lonceng': teks = 'Lonceng perunggu yang dipukul sebelum puja bakti.'; break;
    case 'lampion': teks = 'Lampion merah berpendar hangat.'; break;
    case 'rakSutra': teks = 'Rak kitab sutra dan buku ajaran Dharma.'; break;
    case 'mejaBundar': teks = 'Meja bundar dengan taplak kotak-kotak. Ada menu kecil dan lilin.'; break;
    case 'papanTubuh': teks = 'Poster anatomi tubuh manusia dengan label otot dan organ. Berguna buat pelajaran pertolongan pertama.'; break;
    case 'papanGrafik': teks = 'Grafik cakupan imunisasi, kebiasaan cuci tangan, dan kasus penyakit musiman di kampus. Angkanya contoh untuk edukasi.'; break;
    case 'papanSaham': teks = 'Papan harga bergerak: hijau naik, merah turun. Ini simulasi untuk belajar, bukan saran beli atau jual.'; break;
    case 'trading': teks = pilihAcakJ(['Tiga layar menampilkan grafik candlestick emas, mata uang, dan indeks. Akun demo, bukan uang sungguhan.', 'Catatan di samping keyboard: "stop loss dulu, baru entry".', 'Jurnal trading terbuka, isinya evaluasi kesalahan minggu lalu.']); break;
    case 'rangka': teks = pilihAcakJ(['Model kerangka manusia. Ada 206 tulang pada orang dewasa.', 'Tulang paha adalah tulang terpanjang dan terkuat di tubuh.', 'Kerangka ini dipakai untuk latihan menunjuk nama tulang.']); break;
    case 'lemariObat': teks = 'Lemari obat berlabel rapi dan terkunci. Isinya obat ringan, perban, dan antiseptik. Kuncinya dipegang perawat.'; break;
    case 'maket': teks = 'Maket gedung kampus skala kecil lengkap dengan taman. Atapnya ditempel satu per satu.'; break;
    case 'kasir': teks = 'Meja kasir dengan mesin hitung dan toples permen kecil. Struk selalu keluar rapi.'; break;
    case 'ringBasket': teks = 'Ring basket dengan jaring putih. Kamu mencoba satu lemparan, hampir masuk.'; break;
    case 'papanSkor': teks = 'Papan skor digital untuk turnamen antarfakultas.'; break;
    case 'lokerStaf': teks = 'Loker petugas lapangan. Ada seragam, topi, dan sepatu kerja yang tersusun rapi.'; break;
    case 'trolley': teks = 'Troli kebersihan: sapu, pel, kain lap, dan kantong sampah cadangan.'; break;
    case 'mimbar': teks = state.tema ? `Mimbar tempat Rektor memimpin. Tema rapat terakhir: “${state.tema}”.` : 'Mimbar tempat Rektor memimpin rapat. Belum ada rapat hari ini.'; break;
    case 'figuran': infoRuang(`${b.f.nama}, ${b.f.peran}`, `“${b.f.teks}”`); misiTandai('periksa', b.key); return;
    default: teks = 'Tidak ada yang aneh di sini.';
  }
  infoRuang(nama, teks); misiTandai('periksa', b.key);
}
function sapaDiRuang(a) {
  misiTandai('kenal', a.id); harianCek('temui', a.id);
  const kg = a.kegiatanRuang || 'ngobrol', cel = a.celetuk?.length ? pilihAcakJ(a.celetuk) : '';
  infoRuang(`${a.nama}, ${a.jabatan}`, `Lagi ${kg}.${cel ? ` “${cel}”` : ''} Suasana hati: ${suasanaHati(a)}.`);
}

addEventListener('keydown', e => { if (JEL.id && JEL.dekat && !e.target.matches('input,textarea') && ['Enter', 'f', 'e'].includes(e.key)) periksaBenda(JEL.dekat); });
