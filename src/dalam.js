// Suasana dalam ruangan: ruang isometrik per gedung, lengkap dengan tempat duduk, minuman, dan kegiatan.
const RUANG = {
  rektorat: { judul: 'Ruang Rektorat', dinding: '#d9cdea', ubin: ['#8d5f3c', '#97683f'], karpet: '#6b4fbb', isi: ['meja:3,1', 'rak:0,0', 'rak:2,0', 'rapat:4,4', 'tanaman:9,0', 'sofa:0,5', 'mesinKopi:8,2', 'papan:6,0'] },
  febh: { judul: 'Ruang Ekonomi, Bisnis & Hukum', dinding: '#efd9c8', ubin: ['#a98363', '#b28c6a'], karpet: '#b5523b', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'meja:1,5', 'meja:4,5', 'rak:0,0', 'papan:4,0', 'tanaman:9,0', 'mesinKopi:8,5', 'sofa:7,6'] },
  ftkh: { judul: 'Studio Teknologi, Kreatif & Humaniora', dinding: '#cfe0ee', ubin: ['#56627a', '#5d6a83'], karpet: '#2f6f9f', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'kanvas:0,5', 'meja:4,5', 'sofa:7,6', 'server:0,0', 'papan:4,0', 'tanaman:9,0', 'mesinKopi:9,4'] },
  talent: { judul: 'Kantor Talent', dinding: '#e6d5ee', ubin: ['#9b7a5a', '#a68464'], karpet: '#8a5a9e', isi: ['meja:4,2', 'papan:2,0', 'sofa:1,5', 'sofa:6,5', 'rak:0,0', 'tanaman:9,0', 'mesinKopi:8,2'] },
  rnd: { judul: 'Lab RnD', L: 12, D: 9, dinding: '#cfe8df', ubin: ['#c9d3d6', '#d5dee1'], karpet: '#4f7d6d', isi: ['lab:1,3', 'lab:6,3', 'lab:3,6', 'server:0,0', 'server:2,0', 'papan:5,0', 'tanaman:11,0', 'mesinKopi:9,6', 'lab:6,6', 'meja:10,3', 'papan:8,0'], figuran: [{ x: 2.3, y: 2.6, baju: '#ffffff', nama: 'Peneliti Wisnu', peran: 'Menguji prototipe', no: 0, teks: 'Prototipenya masih galat satu persen, kita telusuri.' }, { x: 7.9, y: 2.6, baju: '#e5e7eb', nama: 'Peneliti Ayla', peran: 'Mencatat hasil uji', no: 2, p: 1, teks: 'Catat dulu setiap perubahan parameter.' }, { x: 10.1, y: 5.6, baju: '#2f6fb0', nama: 'Asisten Gita', peran: 'Menyusun laporan', duduk: 1, no: 3, p: 1, teks: 'Laporan mingguan harus selesai sebelum Jumat.' }] },
  teknik: { judul: 'Studio Teknik & Arsitektur', L: 11, D: 9, dinding: '#e3dccb', ubin: ['#9aa0a6', '#a6acb2'], karpet: '#a0522d', isi: ['rak:0,0', 'papan:3,0', 'rapat:8,0', 'maket:1,3', 'kanvas:4,3', 'kanvas:6,3', 'kanvas:8,3', 'meja:4,6', 'meja:7,6', 'server:10,5', 'tanaman:10,8'], figuran: [{ x: 3.7, y: 4.8, baju: '#f08a24', nama: 'Arsitek Tia', peran: 'Susun maket gedung', no: 1, p: 1, teks: 'Maket skala satu banding seratus, atapnya masih dirapikan.' }, { x: 4.9, y: 5.55, baju: '#3d5a80', nama: 'Insinyur Gilang', peran: 'Hitung struktur', duduk: 1, no: 0, teks: 'Beban rencana sudah dihitung, kolomnya cukup kuat.' }, { x: 7.9, y: 5.55, baju: '#a05a2c', nama: 'Drafter Sari', peran: 'Gambar denah', duduk: 1, no: 3, p: 1, teks: 'Denah lantai dua revisi ketiga, mudah-mudahan final.' }, { x: 5.5, y: 1.5, baju: '#f4a261', nama: 'Mandor Parman', peran: 'Cek gambar kerja', no: 2, teks: 'Gambar kerjanya jelas, lapangan tinggal ikuti.' }] },
  posdarurat: { judul: 'Pos Darurat Terpadu', L: 12, D: 9, dinding: '#f3e3e0', ubin: ['#e9e4e0', '#ddd6d1'], karpet: '#c0392b', isi: ['papan:2,0', 'server:6,0', 'rapat:4,3', 'sofa:0,6', 'lemariObat:9,0', 'kasur:9,4', 'kasur:9,6', 'mesinKopi:11,8', 'tanaman:0,0'], figuran: [
    { x: 4.9, y: 2.55, baju: '#1e3a8a', nama: 'Komandan Bu Sari', peran: 'Kepala pos, menerima laporan', duduk: 1, no: 3, p: 1, teks: 'Setiap laporan kecelakaan atau kebakaran masuk ke meja saya, lalu regu langsung berangkat.' },
    { x: 2.3, y: 5.6, baju: '#d62828', nama: 'Petugas Damkar Joko', peran: 'Regu pemadam', no: 0, teks: 'Mobil pemadam siap tiap saat. Kalau kontainer sampah terbakar, kami yang datang.' },
    { x: 10.2, y: 3.4, baju: '#22c55e', nama: 'Paramedis Rina', peran: 'Regu ambulans', no: 2, p: 1, teks: 'Ambulans selalu terisi penuh perlengkapan. Korban langsung diperiksa di lokasi.' },
    { x: 7.4, y: 5.9, baju: '#2563eb', nama: 'Polisi Agus', peran: 'Mengatur lalu lintas dan olah kejadian', no: 4, teks: 'Kami amankan lokasi dan atur arus kendaraan sampai jalan lancar lagi.' }] },
  masjid: { judul: 'Masjid Al-Ikhlas', L: 13, D: 9, dinding: '#f1efe4', ubin: ['#d8e8dc', '#cfe2d4'], karpet: '#1f7a4d', isi: ['kaligrafi:1,0', 'mihrab:5,0', 'mimbarMasjid:9,0', 'bedug:12,0', 'sajadah:3,3', 'sajadah:3,4', 'sajadah:3,5', 'sajadah:3,6', 'rakQuran:10,4', 'rakSepatu:0,7', 'wudhu:9,8', 'tanaman:12,8'], figuran: [{ x: 6.1, y: 1.7, baju: '#ffffff', nama: 'Ustaz Hasan', peran: 'Imam masjid', no: 0, teks: 'Mari salat berjamaah. Waktunya mengikuti azan, bukan jam kerja.' }, { x: 2.5, y: 2.4, baju: '#6b7280', nama: 'Pak Udin', peran: 'Marbot, merawat masjid', no: 2, teks: 'Karpet saya gulung tiap sore, biar bersih untuk Isya.' }, { x: 10.5, y: 5.9, baju: '#16a34a', nama: 'Bu Aminah', peran: 'Pengurus pengajian', no: 3, p: 1, teks: 'Pengajian ibu-ibu tiap Kamis sore, silakan ikut.' }] },
  gereja: { judul: 'Gereja Kasih', L: 13, D: 10, dinding: '#f6f1ea', ubin: ['#e5dccf', '#ddd2c3'], karpet: '#8d99ae', isi: ['kacaPatri:1,0', 'altar:5,0', 'kacaPatri:10,0', 'mimbarGereja:3,1', 'organ:9,1', 'lilin:4,2', 'lilin:8,2', 'bangkuGereja:1,4', 'bangkuGereja:7,4', 'bangkuGereja:1,6', 'bangkuGereja:7,6', 'bangkuGereja:1,8', 'bangkuGereja:7,8', 'tanaman:12,9'], figuran: [{ x: 6.0, y: 2.4, baju: '#111827', nama: 'Pastor Yohanes', peran: 'Pelayan gereja', no: 0, teks: 'Ibadah Minggu pukul tujuh dan sembilan. Misa Sabtu sore juga ada.' }, { x: 10.5, y: 2.5, baju: '#f8fafc', nama: 'Suster Maria', peran: 'Pelayan umat', no: 2, p: 1, teks: 'Pintu gereja terbuka untuk siapa saja yang ingin berdoa.' }, { x: 9.9, y: 5.9, baju: '#2563eb', nama: 'Pak Daniel', peran: 'Majelis jemaat', no: 3, teks: 'Kami menyiapkan paduan suara untuk Natal.' }] },
  pura: { judul: 'Pura Saraswati', L: 12, D: 9, dinding: '#d8cfc0', ubin: ['#c9bfae', '#bfb4a2'], karpet: '#b8860b', isi: ['kulkul:10,0', 'padmasana:5,0', 'arca:3,1', 'arca:8,1', 'sesajen:2,4', 'sesajen:8,4', 'gamelan:7,6', 'tanaman:0,4', 'tanaman:11,4', 'tanaman:0,8', 'tanaman:11,8'], figuran: [{ x: 6.1, y: 3.4, baju: '#f8fafc', nama: 'Pemangku Wayan', peran: 'Pemuka pura', no: 0, teks: 'Sembahyang tri sandhya pagi, siang, dan sore. Kalau purnama, dupa lebih banyak.' }, { x: 3.5, y: 5.5, baju: '#f59e0b', nama: 'Ibu Ketut', peran: 'Menyiapkan canang', no: 2, p: 1, teks: 'Canang ini dirangkai tiap pagi sebagai persembahan.' }, { x: 8.8, y: 3.2, baju: '#ffffff', nama: 'Pak Made', peran: 'Umat pura', no: 3, teks: 'Saya mampir sepulang kerja untuk sembahyang.' }] },
  stasiun: { judul: 'Stasiun Kereta Api', L: 12, D: 8, dinding: '#e8e2d0', ubin: ['#cfd6dc', '#c5ccd3'], karpet: '#1d4e89', isi: ['papanSaham:1,0', 'kasir:6,0', 'papan:9,0', 'sofa:2,4', 'sofa:5,4', 'sofa:8,4', 'rak:0,6', 'tanaman:11,7', 'tanaman:0,0'], figuran: [
    { x: 7.2, y: 1.9, baju: '#1d4e89', nama: 'Mbak Sinta', peran: 'Petugas tiket', duduk: 1, no: 1, p: 1, teks: 'Tiket kereta dijual di loket ini. Kereta datang bergantian dari utara dan selatan, berhenti sekitar sembilan detik.' },
    { x: 3.2, y: 6.2, baju: '#374151', nama: 'Pak Bambang', peran: 'Kepala stasiun', no: 3, teks: 'Sebelum kereta lewat, palang di jalan raya turun dulu. Mobil dan bus wajib menunggu di belakang garis.' },
    { x: 9.4, y: 6.0, baju: '#d62828', nama: 'Pak Darto', peran: 'Masinis', no: 4, p: 1, teks: 'Saya bawa lokomotif merah. Lewat perlintasan pelan-pelan, klakson kalau ada yang nekat.' }] },
  vihara: { judul: 'Vihara Dharma', L: 12, D: 9, dinding: '#f3e3b8', ubin: ['#e8d49a', '#e0ca8c'], karpet: '#c0392b', isi: ['lampion:1,0', 'altarBuddha:4,0', 'lampion:9,0', 'dupaStand:3,2', 'dupaStand:8,2', 'bantalMeditasi:3,4', 'bantalMeditasi:3,5', 'bantalMeditasi:3,6', 'lonceng:10,3', 'rakSutra:9,6', 'tanaman:0,8', 'tanaman:11,8'], figuran: [{ x: 5.9, y: 2.0, baju: '#d97706', nama: 'Biksu Dharma', peran: 'Pemuka vihara', no: 0, teks: 'Puja bakti Minggu pagi. Duduk tenang dulu sebelum memulai hari.' }, { x: 3.4, y: 5.6, baju: '#16a34a', nama: 'Umat Linda', peran: 'Berlatih meditasi', no: 2, p: 1, teks: 'Napas pelan dulu, pikiran ikut tenang.' }, { x: 8.3, y: 5.6, baju: '#2563eb', nama: 'Umat Hendra', peran: 'Menyalakan lilin', no: 3, teks: 'Lilin kecil ini sebagai pengingat untuk bersyukur.' }] },
  polsek: { judul: 'Kantor Polisi (Polsek)', L: 24, D: 14, dinding: '#dde6f3', ubin: ['#d5d9df', '#c8cdd5'], karpet: '#1d3557', isi: ['kasir:1,2', 'sofa:0,5', 'sofa:3,5', 'papan:6,0', 'papan:10,0', 'lokerStaf:14,0', 'lokerStaf:18,0', 'rapat:8,4', 'rapat:13,4', 'meja:4,9', 'meja:7,9', 'meja:10,9', 'meja:15,9', 'meja:18,9', 'rak:21,5', 'tanaman:0,0', 'tanaman:23,0', 'tanaman:0,13', 'mesinKopi:23,8', 'sofa:20,11'], figuran: [{ x: 2.5, y: 3.5, baju: '#1d3557', nama: 'Bripka Anton', peran: 'Petugas SPKT (pelayanan)', no: 0, teks: 'Mau lapor kehilangan atau bikin laporan? Isi formulirnya dulu ya.' }, { x: 9.5, y: 6.6, baju: '#1d3557', nama: 'Aipda Surya', peran: 'Penyidik', duduk: 1, no: 2, teks: 'Laporannya kami catat dan tindak lanjuti, nomor laporannya dicatat ya.' }, { x: 8.3, y: 10.7, baju: '#264653', nama: 'Kompol Budi', peran: 'Kapolsek', no: 3, teks: 'Patroli rutin berangkat lewat jalan raya tiap beberapa jam.' }, { x: 3.9, y: 6.4, baju: '#e9c46a', nama: 'Bu Marni', peran: 'Warga membuat laporan', duduk: 1, no: 1, p: 1, teks: 'Dompet saya hilang di pasar, tolong dicatat ya Pak.' }, { x: 16.3, y: 10.7, baju: '#1d3557', nama: 'Bripda Rina', peran: 'Staf administrasi', no: 4, p: 1, teks: 'Berkas laporan diarsipkan di sini, tahanan dititipkan ke Lapas di sebelah.' }, { x: 19.3, y: 10.7, baju: '#1d3557', nama: 'Iptu Dedi', peran: 'Kanit Reskrim', no: 0, teks: 'Perkara ringan kami selesaikan di sini, yang berat dilimpahkan.' }] },
  damkar: { judul: 'Pos Pemadam Kebakaran', L: 24, D: 14, dinding: '#f3e1de', ubin: ['#cfcfd2', '#c3c3c7'], karpet: '#9b1d20', isi: ['mobilDamkar:1,1', 'mobilDamkar:7,1', 'mobilDamkar:13,1', 'rakSelang:0,5', 'rakSelang:2.5,5', 'rakSelang:5,5', 'lokerStaf:9,5', 'lokerStaf:13,5', 'tiang:20,4', 'trolley:21,4', 'sofa:20,8', 'meja:15,10', 'meja:18,10', 'mesinKopi:23,11', 'papan:8,13', 'tanaman:0,13', 'tanaman:23,0'], figuran: [{ x: 6.2, y: 8, baju: '#f4a261', nama: 'Danru Hasan', peran: 'Komandan regu jaga', no: 0, teks: 'Dari alarm sampai berangkat harus di bawah dua menit.' }, { x: 12, y: 9.5, baju: '#d62828', nama: 'Pemadam Joni', peran: 'Cek peralatan', no: 2, teks: 'Selang dan tabung udara dicek tiap pergantian jaga.' }, { x: 21, y: 7.4, baju: '#d62828', nama: 'Pemadam Rudi', peran: 'Istirahat jaga', duduk: 1, no: 3, teks: 'Kalau alarm bunyi, turun lewat tiang itu, cepat.' }, { x: 10.5, y: 4.3, baju: '#e9c46a', nama: 'Mekanik Dirman', peran: 'Merawat mobil damkar', no: 1, teks: 'Pompa air mobil ini diservis tiap bulan.' }, { x: 16.5, y: 11.7, baju: '#d62828', nama: 'Pemadam Lina', peran: 'Menyusun jadwal latihan', no: 4, p: 1, teks: 'Latihan lari dan pemadaman di lapangan sebelah tiap pagi.' }] },
  rs: { judul: 'Rumah Sakit Kasih Sehat: Lantai 1 (IGD, Pendaftaran, Apotek)', L: 28, D: 16, dinding: '#e4f4f1', ubin: ['#eef5f6', '#e1ecee'], karpet: '#2a9d8f', isi: ['kasir:1,2', 'sofa:0,6', 'sofa:3,6', 'sofa:6,6', 'tanaman:0,0', 'tanaman:0,15', 'mesinKopi:9,7', 'meja:1,11', 'lemariObat:4,14', 'lemariObat:12,0', 'kasur:13,2', 'kasur:16,2', 'kasur:19,2', 'trolley:22,2', 'lemariObat:25,0', 'kasur:13,6', 'kasur:16,6', 'rontgen:20,6', 'meja:14,11', 'lemariObat:18,11', 'trolley:23,11', 'tangga:26,7', 'tanaman:27,15', 'meja:8,12'], figuran: [{ x: 2.5, y: 3.5, baju: '#2a9d8f', nama: 'Perawat Dewi', peran: 'Petugas pendaftaran', no: 1, p: 1, teks: 'Silakan ambil nomor antrean. IGD buka dua puluh empat jam. Rawat inap ada di lantai dua.' }, { x: 13.4, y: 3.7, baju: '#ffffff', nama: 'dr. Aryo', peran: 'Dokter IGD', no: 2, teks: 'Pasien kecelakaan dari jalan raya masuk lewat pintu IGD di sisi parkir ambulans.' }, { x: 16.9, y: 8.2, baju: '#7ec8c0', nama: 'Suster Tia', peran: 'Perawat IGD', no: 3, p: 1, teks: 'Jam kunjungan rawat inap pukul empat sampai enam sore, naik tangga di pojok.' }, { x: 9.2, y: 13.6, baju: '#ffffff', nama: 'Apoteker Lukman', peran: 'Apotek', no: 0, teks: 'Obat sudah siap, jangan lupa diminum sesuai aturan.' }, { x: 3.4, y: 7.4, baju: '#e8b4b8', nama: 'Pak Warto', peran: 'Menunggu antrean', duduk: 1, no: 4, teks: 'Sudah dua puluh menit nunggu, semoga sebentar lagi dipanggil.' }, { x: 11.5, y: 10, baju: '#ffffff', nama: 'dr. Kenzo', peran: 'Dokter jaga', no: 1, teks: 'Kasus berat kami rujuk, yang ringan langsung ditangani di IGD.' }] },
  rs2: { judul: 'Rumah Sakit Kasih Sehat: Lantai 2 (Rawat Inap)', L: 28, D: 16, dinding: '#e8f3f6', ubin: ['#f1f6f7', '#e4eef0'], karpet: '#5aa9c9', isi: ['kasur:1,1', 'kasur:4,1', 'kasur:7,1', 'kasur:10,1', 'kasur:13,1', 'kasur:16,1', 'kasur:19,1', 'kasur:22,1', 'kasur:1,5', 'kasur:4,5', 'kasur:7,5', 'kasur:10,5', 'kasir:17,5', 'lemariObat:25,0', 'trolley:21,5', 'kasur:1,9', 'kasur:4,9', 'kasur:7,9', 'kasur:10,9', 'kasur:14.5,9', 'sofa:1,13', 'sofa:4,13', 'mesinKopi:8,13', 'papan:11,13', 'tangga:26,7', 'tanaman:0,0', 'tanaman:27,15'], figuran: [{ x: 18.4, y: 6.6, baju: '#7ec8c0', nama: 'Suster Rina', peran: 'Jaga pos perawat', no: 3, p: 1, teks: 'Obat pasien dibagi tiga kali sehari, saya cek catatannya terus.' }, { x: 5.8, y: 3.6, baju: '#ffffff', nama: 'dr. Maya', peran: 'Visite pasien', no: 2, p: 1, teks: 'Visite pagi: tekanan darahnya sudah membaik.' }, { x: 1.4, y: 14.4, baju: '#e9c46a', nama: 'Bu Sari', peran: 'Menunggu keluarga', duduk: 1, no: 1, p: 1, teks: 'Suami saya dirawat tiga hari, katanya besok boleh pulang.' }, { x: 8.7, y: 7.4, baju: '#2a9d8f', nama: 'Perawat Gilang', peran: 'Mengantar makanan pasien', no: 0, teks: 'Makan siang pasien diantar sebelum jam dua belas.' }] },
  klinik: { judul: 'Klinik Kampus', L: 11, D: 9, dinding: '#dff1ee', ubin: ['#e8efef', '#dce6e6'], karpet: '#2a9d8f', isi: ['lemariObat:0,0', 'lemariObat:2,0', 'papanTubuh:4,0', 'rangka:8,0', 'kasur:3,3', 'kasur:6,3', 'kasur:9,3', 'meja:4,6', 'kasur:8,6', 'sofa:0,7', 'tanaman:10,0', 'tanaman:10,8', 'mesinKopi:10,6'], figuran: [{ x: 4.9, y: 5.55, baju: '#ffffff', nama: 'dr. Maya', peran: 'Dokter jaga', duduk: 1, no: 1, p: 1, teks: 'Silakan duduk. Keluhannya apa? Kalau cuma capek, istirahat dan minum air putih dulu ya.' }, { x: 4.6, y: 4.5, baju: '#7ec8c0', nama: 'Suster Rina', peran: 'Perawat', no: 2, p: 1, teks: 'Tensi dan suhu diperiksa dulu sebelum masuk ke dokter.' }, { x: 6.9, y: 3.5, baju: '#9ec5e8', nama: 'Pak Heru', peran: 'Sedang diperiksa', duduk: 1, no: 0, teks: 'Cuma pusing sedikit, katanya kurang tidur.' }, { x: 9.9, y: 3.5, baju: '#e8b4b8', nama: 'Bu Sari', peran: 'Istirahat', duduk: 1, no: 3, p: 1, teks: 'Lagi disuruh istirahat dulu lima belas menit.' }] },
  dpr: { judul: 'Gedung Rapat Utama', dinding: '#efe6d2', ubin: ['#d8cdb4', '#c9bb9c'], karpet: '#7a1f2b', W: 32, H: 24, T: 110, isi: [] },
  bem: { judul: 'Balai Rapat BEM', dinding: '#f2d6d6', ubin: ['#a2744f', '#ad7e57'], karpet: '#d1495b', isi: ['rapatBesar:2,3', 'papan:3,0', 'rak:0,0', 'sofa:0,6', 'tanaman:9,0', 'mesinKopi:8,1', 'sofa:7,6'] },
  gym: { judul: 'Gym & Sport', dinding: '#e8d5c9', ubin: ['#4a4f5c', '#555b69'], karpet: '#e4572e', figuran: [{ x: 1.5, y: 1.5, baju: '#e4572e', nama: 'Rafi', peran: 'Angkat beban', no: 0, teks: 'Dua belas kali, tiga set. Napasnya jangan ditahan.' }, { x: 4.5, y: 1.5, baju: '#2563eb', nama: 'Dimas', peran: 'Angkat beban', no: 3, teks: 'Beban hari ini lumayan berat.' }, { x: 5.6, y: 4.5, baju: '#111827', nama: 'Coach Vina', peran: 'Mengawasi latihan', no: 2, teks: 'Postur dulu, baru tambah beban.' }], isi: ['beban:0,0', 'beban:3,0', 'treadmill:6,1', 'treadmill:8,1', 'tanaman:9,6', 'sofa:0,6', 'mesinKopi:5,6'] },
  perpus: { judul: 'Perpustakaan Kampus', L: 13, D: 10, dinding: '#f1e6d2', ubin: ['#a07850', '#aa8158'], karpet: '#8e5a3c', isi: ['rak:0,0', 'rak:2,0', 'rak:4,0', 'rak:6,0', 'rak:8,0', 'meja:1,3', 'meja:4,3', 'meja:7,3', 'sofa:0,6', 'meja:4,6', 'tanaman:9,6', 'papan:7,7', 'rak:10,0', 'meja:10,3', 'tanaman:12,0', 'tanaman:12,9', 'meja:1,7'], figuran: [{ x: 11.5, y: 5.6, baju: '#8e5a3c', nama: 'Pustakawan Bu Dewi', peran: 'Menjaga layanan sirkulasi', no: 1, p: 1, teks: 'Buku yang dipinjam jangan lupa dikembalikan ya.' }, { x: 1.9, y: 2.55, baju: '#2563eb', nama: 'Arif', peran: 'Membaca jurnal', duduk: 1, no: 0, teks: 'Sedang cari referensi untuk skripsi.' }, { x: 4.9, y: 2.55, baju: '#ec4899', nama: 'Sari', peran: 'Mengerjakan tugas', duduk: 1, no: 2, p: 1, teks: 'Tenang di sini, enak buat fokus.' }, { x: 6, y: 1.7, baju: '#6b7280', nama: 'Pak Hartono', peran: 'Mencari buku', no: 4, teks: 'Katanya buku sejarah kampus ada di rak ujung.' }] },
  labdata: { judul: 'Lab Data & AI', L: 12, D: 9, dinding: '#d6e4f1', ubin: ['#c3cfd9', '#ced9e2'], karpet: '#2f6fb0', isi: ['server:0,0', 'server:2,0', 'server:4,0', 'lab:1,3', 'lab:6,3', 'meja:4,6', 'papan:7,0', 'tanaman:11,6', 'mesinKopi:9,3', 'server:6,0', 'meja:8,6'], figuran: [{ x: 2.3, y: 2.6, baju: '#2f6fb0', nama: 'Data Scientist Raka', peran: 'Melatih model', no: 0, teks: 'Modelnya hampir konvergen, tinggal tuning terakhir.' }, { x: 7.4, y: 2.6, baju: '#0ea5a4', nama: 'Analis Dina', peran: 'Membersihkan data', no: 2, p: 1, teks: 'Data kotor itu penyebab hasil aneh. Bersihkan dulu.' }, { x: 9.9, y: 5.6, baju: '#111827', nama: 'Engineer Yoga', peran: 'Memantau server', duduk: 1, no: 3, teks: 'Suhu server aman, GPU lagi sibuk.' }] },
  siber: { judul: 'Lab Keamanan Siber', L: 12, D: 9, dinding: '#d5dae6', ubin: ['#3a4250', '#444c5b'], karpet: '#334155', isi: ['server:0,0', 'server:2,0', 'server:4,0', 'papan:6,0', 'meja:1,3', 'meja:4,3', 'meja:7,3', 'sofa:0,6', 'tanaman:9,6', 'mesinKopi:9,3', 'server:10,0', 'server:11,0', 'meja:10,6'], figuran: [{ x: 2.3, y: 2.55, baju: '#111827', nama: 'Analis Keamanan Bima', peran: 'Memantau log serangan', duduk: 1, no: 0, teks: 'Ada percobaan login aneh semalam. Sudah diblokir.' }, { x: 5.3, y: 2.55, baju: '#334155', nama: 'Pentester Nina', peran: 'Uji penetrasi di lab tertutup', duduk: 1, no: 2, p: 1, teks: 'Semua pengujian dilakukan di lingkungan lab, bukan sistem orang.' }, { x: 8.3, y: 2.55, baju: '#475569', nama: 'Admin Fajar', peran: 'Memperbarui patch', duduk: 1, no: 3, teks: 'Patch keamanan harus rutin, jangan ditunda.' }] },
  wirausaha: { judul: 'Inkubator Bisnis', L: 13, D: 9, dinding: '#f3e6d0', ubin: ['#b08a5f', '#b89367'], karpet: '#c7791f', isi: ['rak:0,0', 'papan:3,0', 'kanvas:0,2', 'meja:1,4', 'meja:4,4', 'rapat:6,5', 'sofa:0,6', 'tanaman:9,0', 'mesinKopi:9,3', 'meja:8,4', 'rak:10,0', 'papan:6,0'], figuran: [{ x: 2.3, y: 5.4, baju: '#c7791f', nama: 'Founder Alya', peran: 'Menyusun rencana bisnis', duduk: 1, no: 2, p: 1, teks: 'Produk kita harus kena masalah nyata pelanggan.' }, { x: 5.3, y: 5.4, baju: '#2563eb', nama: 'Mentor Pak Surya', peran: 'Membimbing startup', duduk: 1, no: 0, teks: 'Hitung dulu biaya per pelanggan sebelum jualan.' }, { x: 10.6, y: 3.3, baju: '#10b981', nama: 'Mahasiswa Rendra', peran: 'Latihan pitching', no: 3, teks: 'Pitch tiga menit, tapi isinya padat.' }, { x: 6.3, y: 7.1, baju: '#ec4899', nama: 'Kreator Bella', peran: 'Membuat konten', no: 4, p: 1, teks: 'Konten produk perlu cerita, bukan hanya harga.' }] },
  hotel: { judul: 'Lobi Hospitality', L: 13, D: 9, dinding: '#f2dfe2', ubin: ['#c9b49a', '#d2bda3'], karpet: '#b0475e', isi: ['rak:0,0', 'sofa:0,2', 'bar:4,1', 'mejaBundar:3,4', 'mejaBundar:6,5', 'sofa:0,6', 'tanaman:9,0', 'tanaman:11,7', 'sofa:10,2', 'mejaBundar:9,5', 'rak:11,0'], figuran: [{ x: 6, y: 0.45, baju: '#b0475e', nama: 'Resepsionis Mira', peran: 'Melayani check-in', no: 1, p: 1, teks: 'Selamat datang, mau menginap atau cuma ngopi di lobi?' }, { x: 1.9, y: 2.9, baju: '#3b82f6', nama: 'Tamu Bagas', peran: 'Menunggu kamar', duduk: 1, no: 2, teks: 'Praktik hospitality di sini rasanya seperti hotel betulan.' }, { x: 10.8, y: 3.1, baju: '#10b981', nama: 'Chef Rendi', peran: 'Cek menu sarapan', no: 4, teks: 'Menu sarapan besok sedang kami uji coba.' }, { x: 9.9, y: 5.4, baju: '#f59e0b', nama: 'Tamu Lestari', peran: 'Menikmati teh', duduk: 1, no: 3, p: 1, teks: 'Tehnya enak, lobi ini nyaman sekali.' }] },
  auditorium: { judul: 'Auditorium', L: 26, D: 16, dinding: '#eadbe6', ubin: ['#5a3a55', '#644361'], karpet: '#7a3b69', isi: ['panggung:10,0', 'papan:2,0', 'papan:19,0', 'sofa:1,6', 'sofa:4,6', 'sofa:7,6', 'sofa:16,6', 'sofa:19,6', 'sofa:22,6', 'sofa:1,8', 'sofa:4,8', 'sofa:7,8', 'sofa:16,8', 'sofa:19,8', 'sofa:22,8', 'sofa:1,10', 'sofa:4,10', 'sofa:7,10', 'sofa:16,10', 'sofa:19,10', 'sofa:22,10', 'sofa:1,12', 'sofa:4,12', 'sofa:7,12', 'sofa:16,12', 'sofa:19,12', 'sofa:22,12', 'tanaman:0,15', 'tanaman:25,15', 'tanaman:25,0', 'mesinKopi:25,8'], figuran: [{ x: 12.4, y: 2.6, baju: '#7a3b69', nama: 'Moderator Pak Hasan', peran: 'Menyiapkan acara', no: 0, teks: 'Seminar dimulai sepuluh menit lagi, silakan duduk.' }, { x: 3.3, y: 4.2, baju: '#2563eb', nama: 'Panitia Vina', peran: 'Mengecek mikrofon', no: 2, p: 1, teks: 'Cek, satu dua. Suara belakang sudah kedengaran?' }, { x: 17, y: 13.4, baju: '#10b981', nama: 'Peserta Ilham', peran: 'Menunggu seminar', duduk: 1, no: 3, teks: 'Kursi depan penuh, saya duduk di belakang saja.' }, { x: 10.6, y: 3.9, baju: '#111827', nama: 'Wisudawan Danu', peran: 'Menunggu dipanggil wisuda', no: 4, teks: 'Hari wisuda diadakan di sini, jadi tidak perlu kepanasan di lapangan.' }, { x: 14.2, y: 3.9, baju: '#111827', nama: 'Wisudawati Ayu', peran: 'Memakai toga', no: 2, p: 1, teks: 'Toga ini disewa dari koperasi, pas sekali di badan.' }] },
  media: { judul: 'Studio Media', L: 13, D: 9, dinding: '#d9ecef', ubin: ['#3b4a50', '#455459'], karpet: '#1d7a8a', isi: ['kanvas:0,2', 'kanvas:2,2', 'meja:1,4', 'meja:5,4', 'server:0,0', 'server:2,0', 'papan:5,0', 'sofa:7,6', 'tanaman:9,3', 'mesinKopi:9,0', 'kanvas:6,2', 'kanvas:8,2', 'meja:10,5'], figuran: [{ x: 2.3, y: 5.6, baju: '#1d7a8a', nama: 'Videografer Tama', peran: 'Menyunting video', duduk: 1, no: 0, teks: 'Rendernya lama, sambil ngopi dulu.' }, { x: 6.3, y: 5.6, baju: '#f97316', nama: 'Desainer Kirana', peran: 'Merancang poster', duduk: 1, no: 2, p: 1, teks: 'Poster acara besok harus rampung sore ini.' }, { x: 9.6, y: 1.5, baju: '#111827', nama: 'Kameramen Joni', peran: 'Menata kamera', no: 3, teks: 'Cahayanya belum pas, geser lampu sedikit.' }] },
  lapas: { judul: 'Lapas (Rumah Tahanan)', L: 16, D: 10, dinding: '#c3c7ce', ubin: ['#9aa0a8', '#8f959d'], karpet: '#4b5563', isi: ['sel:0,0', 'sel:3.5,0', 'sel:7,0', 'sel:10.5,0', 'meja:7,5', 'lokerStaf:12.5,5', 'papan:0,6', 'sofa:0,8', 'tanaman:15,9', 'mesinKopi:15,5'], figuran: [{ x: 8, y: 7.2, baju: '#4b5563', nama: 'Sipir Gatot', peran: 'Penjaga blok tahanan', no: 0, teks: 'Jam kunjungan tahanan hanya hari Rabu dan Sabtu pagi.' }, { x: 13.5, y: 7.4, baju: '#4b5563', nama: 'Sipir Wahyu', peran: 'Cek keamanan', no: 2, teks: 'Semua sel diperiksa tiap pergantian jaga.' }, { x: 2.1, y: 3.4, baju: '#f4a261', nama: 'Tahanan Bimo', peran: 'Menjalani masa tahanan', duduk: 1, no: 3, teks: 'Dua bulan lagi bebas, saya ikut kelas keterampilan menjahit.' }, { x: 9.6, y: 3.2, baju: '#e9c46a', nama: 'Bu Tini', peran: 'Mengunjungi keluarga', no: 1, p: 1, teks: 'Saya bawakan buku dan makanan, boleh dititipkan di loker petugas.' }] },
  balai: { judul: 'Balai Warga (Gedung Serba Guna)', L: 26, D: 16, dinding: '#f6e3c2', ubin: ['#b8956a', '#c3a174'], karpet: '#c2410c', isi: ['papan:4,0', 'papan:11,0', 'papan:18,0', 'rapatBesar:2,5', 'rapatBesar:9,5', 'rapatBesar:16,5', 'rapatBesar:2,10', 'rapatBesar:9,10', 'rapatBesar:16,10', 'rak:0,0', 'tanaman:25,0', 'tanaman:0,15', 'sofa:22,13', 'mesinKopi:24,5'], figuran: [{ x: 8.5, y: 1.6, baju: '#7a1f2b', nama: 'Pak Hendro', peran: 'Ketua RW', no: 0, teks: 'Acara warga dimulai tepat waktu, silakan duduk dulu.' }, { x: 4.6, y: 8.2, baju: '#be185d', nama: 'Bu Sri', peran: 'Ketua PKK', no: 1, p: 1, teks: 'Kue dan teh sudah siap di meja belakang.' }, { x: 14.2, y: 8.2, baju: '#0d9488', nama: 'Pak Jaya', peran: 'Penjaga balai', no: 2, teks: 'Balai dipakai senam, arisan, posyandu, dan pentas warga.' }] },
  koperasi: { judul: 'Koperasi dan Minimarket', dinding: '#e3f0d8', ubin: ['#c8b894', '#d1c19d'], karpet: '#4d8f3a', isi: ['rak:0,0', 'rak:2,0', 'rak:4,0', 'rak:6,0', 'rak:8,0', 'rak:1,3', 'rak:6,3', 'kasir:3,6', 'mesinKopi:9,5', 'tanaman:9,7'], figuran: [{ x: 4.5, y: 5.55, baju: '#4d8f3a', nama: 'Kasir Lina', peran: 'Jaga kasir', no: 1, p: 1, teks: 'Belanja minimal sepuluh ribu bisa pakai kartu mahasiswa.' }, { x: 4.4, y: 2.3, baju: '#e9c46a', nama: 'Citra', peran: 'Pilih camilan', no: 3, teks: 'Camilan atau mie instan ya hari ini...' }, { x: 8, y: 2.3, baju: '#9b5de5', nama: 'Mbak Nia', peran: 'Tata rak', no: 2, teks: 'Stok minuman dingin baru datang, ditata dulu.' }] },
  asrama: { judul: 'Asrama Mahasiswa', dinding: '#e4dcf0', ubin: ['#a38a6c', '#ad9475'], karpet: '#6b4f9a', isi: ['kasur:0,1', 'kasur:3,1', 'kasur:6,1', 'meja:0,4', 'sofa:4,5', 'rak:8,0', 'tanaman:9,7', 'mesinKopi:9,3', 'pantry:5,3', 'mejaMakan:7,5'] },
  karir: { judul: 'Pusat Karir dan Alumni', dinding: '#dbe9f2', ubin: ['#8a96a3', '#939fac'], karpet: '#2e6f95', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'papan:3,0', 'rapat:6,5', 'sofa:0,6', 'rak:0,0', 'tanaman:9,0', 'mesinKopi:9,4'] },
  museum: { judul: 'Museum AIFesta', L: 13, D: 9, dinding: '#efe2cd', ubin: ['#b79a72', '#c1a47b'], karpet: '#9a6b2f', isi: ['kanvas:1,1', 'kanvas:4,1', 'kanvas:7,1', 'kanvas:1,5', 'kanvas:8,5', 'papan:3,6', 'sofa:5,3', 'tanaman:0,6', 'tanaman:9,0', 'kanvas:6,0', 'kanvas:8,0', 'rak:10,0', 'mejaBundar:5,4', 'tanaman:12,8'], figuran: [{ x: 10.8, y: 3, baju: '#9a6b2f', nama: 'Pemandu Bu Ratna', peran: 'Memandu kunjungan', no: 1, p: 1, teks: 'Museum ini menyimpan sejarah tumbuhnya kampus AIFesta.' }, { x: 3, y: 4.6, baju: '#2563eb', nama: 'Pengunjung Dedi', peran: 'Mengamati koleksi', no: 0, teks: 'Baru tahu kampus ini mulai dari satu agen saja.' }, { x: 7.5, y: 3.2, baju: '#ec4899', nama: 'Pengunjung Tiara', peran: 'Memotret lukisan', no: 2, p: 1, teks: 'Boleh foto asal tanpa blitz, katanya.' }] },
  pabrikea: { judul: 'Pabrik EA Pro Investing: Ruang Trading', L: 14, D: 9, dinding: '#d5e3db', ubin: ['#5b6370', '#666e7c'], karpet: '#2d6a4f', isi: ['papanSaham:2,0', 'papanSaham:8,0', 'server:0,0', 'server:13,0', 'trading:2,3', 'trading:6,3', 'trading:10,3', 'trading:2,6', 'trading:6,6', 'konveyor:9,6', 'tanaman:0,8', 'mesinKopi:13,4', 'pemandu:13,7'], figuran: [{ x: 3.5, y: 2.55, baju: '#1d3557', nama: 'Trader Aldo', peran: 'Pantau XAUUSD', duduk: 1, no: 0, teks: 'Emas lagi volatil, stop loss wajib dipasang.' }, { x: 7.5, y: 2.55, baju: '#6d597a', nama: 'Analis Mira', peran: 'Analisis teknikal', duduk: 1, no: 1, p: 1, teks: 'Support kuat di area ini, tapi tunggu konfirmasi candle.' }, { x: 11.5, y: 2.55, baju: '#2a9d8f', nama: 'Trader Bayu', peran: 'Uji EA di demo', duduk: 1, no: 2, teks: 'EA baru lagi diuji di akun demo selama dua minggu.' }, { x: 3.5, y: 5.55, baju: '#b56576', nama: 'Quant Dewi', peran: 'Backtest strategi', duduk: 1, no: 3, p: 1, teks: 'Backtest tiga tahun, drawdown masih di batas aman.' }, { x: 7.5, y: 5.55, baju: '#355070', nama: 'Risk Officer Hadi', peran: 'Cek manajemen risiko', duduk: 1, no: 0, teks: 'Risiko per transaksi maksimal dua persen. Disiplin dulu.' }, { x: 5.5, y: 1.6, baju: '#111827', nama: 'Manajer Investasi Pak Arman', peran: 'Pimpin sesi trading', no: 2, teks: 'Ingat, ini simulasi untuk belajar. Bukan ajakan beli atau jual.' }] },
  pabriklearn: { judul: 'Pabrik LearnHub', dinding: '#d5dfee', ubin: ['#5b6370', '#666e7c'], karpet: '#2563eb', isi: ['konveyor:1,3', 'konveyor:1,6', 'papan:3,0', 'rak:0,0', 'meja:7,3', 'tanaman:9,6', 'mesinKopi:9,0', 'pemandu:6,5'] },
  pabrikporto: { judul: 'Pabrik Portofolio', dinding: '#e0d8ee', ubin: ['#5b6370', '#666e7c'], karpet: '#7c3aed', isi: ['konveyor:1,3', 'konveyor:1,6', 'kanvas:3,0', 'server:0,0', 'meja:7,3', 'tanaman:9,6', 'mesinKopi:9,0', 'pemandu:6,5'] },
  kantin: { judul: 'Kafe Kampus', dinding: '#f0dcb8', ubin: ['#b08a5f', '#b89367'], karpet: '#c98a3a', isi: ['bar:5,1', 'pantry:2,0', 'mejaBundar:1,3', 'mejaBundar:5,5', 'mejaMakan:7,6', 'sofa:0,7', 'tanaman:9,0', 'rak:0,0', 'tangga:9,3'] },
  pelatihan: { judul: 'Pusat Pendidikan dan Pelatihan', dinding: '#f6ecc8', ubin: ['#a98363', '#b28c6a'], karpet: '#d4a017', isi: ['papan:3,0', 'rak:0,0', 'meja:1,2', 'meja:4,2', 'meja:7,2', 'meja:1,5', 'meja:4,5', 'sofa:7,6', 'tanaman:9,0', 'mesinKopi:9,3'] },
  kesmas: { judul: 'Prodi Kesehatan Masyarakat', L: 11, D: 9, dinding: '#dff3ef', ubin: ['#dfe9e7', '#d2e0de'], karpet: '#0f9d8a', isi: ['papanGrafik:0,0', 'papanTubuh:4,0', 'rangka:8,0', 'lemariObat:9,0', 'lab:1,3', 'meja:5,3', 'meja:8,3', 'meja:5,6', 'meja:8,6', 'sofa:0,7', 'tanaman:10,8', 'mesinKopi:10,5'], figuran: [{ x: 2.2, y: 1.5, baju: '#0f9d8a', nama: 'Bu Wati', peran: 'Penyuluh kesehatan', no: 1, p: 1, teks: 'Cuci tangan pakai sabun enam langkah, jangan cuma dibilas air.' }, { x: 5.9, y: 2.55, baju: '#5aa9c9', nama: 'Nadia', peran: 'Olah data survei', duduk: 1, no: 2, teks: 'Lagi hitung cakupan imunisasi kampus bulan ini.' }, { x: 8.9, y: 5.55, baju: '#e0a458', nama: 'Ahli Gizi Bu Rani', peran: 'Susun menu sehat', duduk: 1, no: 3, p: 1, teks: 'Menu kantin minggu ini kurang sayur, saya revisi.' }, { x: 3.5, y: 4.4, baju: '#ffffff', nama: 'Analis Fitri', peran: 'Periksa sampel air', no: 0, teks: 'Sampel air kolam aman, kadar kaporitnya pas.' }] },
  hening: { judul: 'Ruang Hening', dinding: '#efe9f7', ubin: ['#cbbfe3', '#d4c9e9'], karpet: '#8b7fc7', isi: ['tanaman:0,0', 'tanaman:9,0', 'rak:3,0', 'sofa:1,3', 'sofa:6,3', 'mejaBundar:4,5', 'tanaman:9,6'] },
  gor: { judul: 'GOR Kampus', L: 14, D: 9, dinding: '#f3e1d6', ubin: ['#c98a4a', '#d29653'], karpet: '#e4572e', isi: ['ringBasket:2,0', 'papanSkor:6,0', 'ringBasket:11,0', 'sofa:0,8', 'sofa:12,8', 'tanaman:13,5', 'mesinKopi:7,8'], figuran: [{ x: 5.5, y: 4.5, baju: '#e4572e', nama: 'Galih', peran: 'Latihan basket', no: 0, bola: 1, teks: 'Latihan lemparan bebas, lima dari sepuluh masuk.' }, { x: 8.5, y: 5.5, baju: '#2563eb', nama: 'Hasan', peran: 'Latihan basket', no: 2, bola: 1, teks: 'Besok turnamen antarfakultas, harus menang.' }, { x: 10.5, y: 3.8, baju: '#e4572e', nama: 'Reno', peran: 'Pemanasan', no: 3, teks: 'Pemanasan dulu biar nggak cedera.' }, { x: 7, y: 7.3, baju: '#111111', nama: 'Pak Joko', peran: 'Memimpin latihan', no: 1, teks: 'Peluit dibunyikan tiap tiga puluh menit.' }, { x: 3.5, y: 7.4, baju: '#f4a261', nama: 'Coach Bagas', peran: 'Memberi arahan', no: 2, teks: 'Fokus ke pertahanan dulu, serangan menyusul.' }] },
  outsource: { judul: 'Pos Outsourcing dan Fasilitas', dinding: '#fbe5d0', ubin: ['#9aa0a6', '#a6acb2'], karpet: '#e07b39', isi: ['lokerStaf:0,0', 'papan:4,0', 'pantry:7,0', 'meja:3,3', 'meja:6,3', 'trolley:9,3', 'sofa:0,7', 'mejaMakan:6,5', 'tanaman:9,7'], figuran: [{ x: 3.9, y: 2.55, baju: '#e07b39', nama: 'Koordinator Dedi', peran: 'Atur shift petugas', duduk: 1, no: 2, teks: 'Jadwal shift OB, taman, dan satpam diatur dari meja ini.' }, { x: 6.9, y: 2.55, baju: '#1d3557', nama: 'Kepala Satpam Pak Rudi', peran: 'Cek laporan patroli', duduk: 1, no: 0, teks: 'Laporan patroli malam aman, tidak ada kejadian.' }, { x: 8.5, y: 1.4, baju: '#2d6a9f', nama: 'OB Yanto', peran: 'Cuci gelas', no: 3, teks: 'Gelas dari kafe dicuci di sini juga kalau lagi banyak.' }, { x: 6.6, y: 4.55, baju: '#4d7a3a', nama: 'Pak Udin', peran: 'Istirahat makan', duduk: 1, no: 1, teks: 'Habis menyiram tanaman, makan siang dulu.' }, { x: 7.6, y: 4.55, baju: '#6b5b95', nama: 'OB Tono', peran: 'Istirahat makan', duduk: 1, no: 2, teks: 'Nasi sama telur dadar, cukup.' }] },
  kantin2: { judul: 'Kafe Lantai 2: Panggung dan Pojok Baca', dinding: '#f6e3c8', ubin: ['#a9784a', '#b3824f'], karpet: '#4f8f7a', isi: ['panggung:1,0', 'rakBaca:6,0', 'rakBaca:8,0', 'sofa:7,2', 'meja:7,4', 'mejaBundar:1,3', 'mejaBundar:3,5', 'sofa:0,7', 'tanaman:9,6', 'tangga:9,4'] },
  kafetaman: { judul: 'Kafe Taman', dinding: '#ffe3ec', ubin: ['#f3d9a8', '#f7e1b4'], karpet: '#7ccf9b', isi: ['bar:5,1', 'pantry:1,0', 'mejaBundar:1,3', 'mejaBundar:5,4', 'mejaMakan:6,6', 'sofa:0,7', 'tanaman:9,0', 'tanaman:9,3', 'tanaman:0,5'] }
};
const UKURAN = { sel: [3, 2], mobilDamkar: [5, 2], tiang: [1, 1], rontgen: [2, 2], rakSelang: [2, 1], meja: [2, 1], rak: [2, 1], rapat: [3, 2], tanaman: [1, 1], sofa: [2, 1], papan: [3, 1], kanvas: [1, 1], server: [1, 1], lab: [3, 1], mesinKopi: [1, 1], bar: [4, 1], mejaBundar: [2, 2], rapatBesar: [6, 2], kasur: [2, 1], konveyor: [4, 1], beban: [3, 1], treadmill: [1, 2], pantry: [3, 1], mejaMakan: [3, 2], panggung: [5, 2], tangga: [1, 2], rakBaca: [2, 1], pemandu: [1, 1], papanTubuh: [3, 1], papanGrafik: [3, 1], papanSaham: [4, 1], papanSkor: [3, 1], rangka: [1, 1], lemariObat: [2, 1], trading: [3, 1], maket: [2, 2], kasir: [3, 1], ringBasket: [1, 1], lokerStaf: [3, 1], trolley: [1, 1], mihrab: [3, 1], mimbarMasjid: [1, 1], sajadah: [6, 1], rakQuran: [2, 1], kaligrafi: [3, 1], wudhu: [3, 1], rakSepatu: [2, 1], bedug: [1, 1], bangkuGereja: [4, 1], altar: [3, 1], mimbarGereja: [1, 1], organ: [2, 1], lilin: [1, 1], kacaPatri: [2, 1], padmasana: [2, 2], arca: [1, 1], sesajen: [2, 1], gamelan: [3, 1], kulkul: [1, 1], altarBuddha: [3, 1], dupaStand: [1, 1], bantalMeditasi: [4, 1], lonceng: [1, 1], lampion: [2, 1], rakSutra: [2, 1] };
const DATAR = ['sajadah', 'bantalMeditasi'];   // alas lantai: bisa diinjak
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
    balok(x + .3, y + .55, .3, .25, 14, 17, '#f4f1de'); 
  },
  rak(x, y) {
    balok(x, y, 2, .7, 0, 46, '#7a5234');
    for (let z = 4; z < 40; z += 13) for (let i = 0; i < 9; i++) kiri(x + .1 + i * .2, y, .14, .7, z, z + 7 + i % 3, ['#e76f51', '#2a9d8f', '#e9c46a', '#577590'][(i + z) % 4]);
  },
  rapat(x, y) { balok(x + .2, y + .2, 2.6, 1.6, 0, 13, '#8c5a3c'); balok(x + 1, y + .7, .6, .4, 13, 15, '#f4f1de'); balok(x + 1.9, y + 1.1, .3, .25, 13, 19, '#e76f51'); },
  // ---- perabot rumah ibadah
  mihrab(x, y) { kiri(x, y - 1, 3, 1, 0, 52, '#e8e2d0'); kiri(x + .55, y - 1, 1.9, 1, 0, 40, '#14532d'); kiri(x + .75, y - 1, 1.5, 1, 0, 36, '#0b3d22'); const [a, b] = P(x + 1.5, y, 40); g.strokeStyle = '#f1c453'; g.lineWidth = 2.2; g.beginPath(); g.arc(a, b + 7, 20, Math.PI, 0); g.stroke(); g.fillStyle = '#f1c453'; g.beginPath(); g.arc(a, b - 18, 4, .5, 5.8); g.fill(); kiri(x + .2, y - 1, .15, 1, 0, 46, '#f1c453'); kiri(x + 2.65, y - 1, .15, 1, 0, 46, '#f1c453'); },
  mimbarMasjid(x, y) { balok(x + .1, y + .1, .8, .8, 0, 5, '#6b4423'); balok(x + .15, y + .2, .7, .6, 5, 10, '#7a5230'); balok(x + .2, y + .3, .6, .4, 10, 15, '#8a5f38'); balok(x + .1, y + .1, .8, .12, 15, 30, '#5a3921'); kiri(x + .15, y + .1, .7, .12, 18, 26, '#f1c453'); },
  sajadah(x, y) { for (let i = 0; i < 6; i++) { lantai(x + i + .08, y + .06, .84, .88, i % 2 ? '#0f766e' : '#1d4ed8', .15); lantai(x + i + .2, y + .18, .6, .64, i % 2 ? '#14b8a6' : '#60a5fa', .2); } },
  rakQuran(x, y) { balok(x, y, 2, .6, 0, 36, '#7a5234'); for (let z = 4; z < 34; z += 10) for (let i = 0; i < 7; i++) kiri(x + .1 + i * .26, y, .2, .6, z, z + 7, i % 2 ? '#166534' : '#e5e7eb'); },
  kaligrafi(x, y) { kiri(x, y - 1, 3, 1, 20, 56, '#f1c453'); kiri(x + .1, y - 1, 2.8, 1, 22, 54, '#0f3d2a'); for (let i = 0; i < 4; i++) kiri(x + .35 + i * .6, y - 1, .4 + (i % 2) * .15, 1, 32 + (i % 2) * 6, 36 + (i % 2) * 6, '#f1c453'); kiri(x + .5, y - 1, 2, 1, 26, 28, '#f1c453'); },
  wudhu(x, y) { balok(x, y, 3, .7, 0, 12, '#dbeafe'); balok(x + .05, y + .05, 2.9, .6, 12, 14, '#93c5fd'); for (let i = 0; i < 3; i++) { balok(x + .4 + i, y + .1, .15, .3, 14, 26, '#9ca3af'); balok(x + .35 + i, y + .1, .25, .15, 24, 27, '#9ca3af'); } kiri(x, y - 1, 3, 1, 14, 34, '#bfdbfe'); },
  rakSepatu(x, y) { balok(x, y, 2, .6, 0, 20, '#8b5e3c'); for (let i = 0; i < 4; i++) { kiri(x + .1 + i * .45, y, .35, .6, 3, 8, ['#111827', '#b91c1c', '#e5e7eb', '#1d4ed8'][i]); kiri(x + .1 + i * .45, y, .35, .6, 13, 18, ['#475569', '#16a34a', '#111827', '#f59e0b'][i]); } },
  bedug(x, y) { balok(x + .15, y + .15, .7, .7, 0, 5, '#5a3921'); const [a, b] = P(x + .5, y + .5, 18); lonjong(a, b, 12, 12, '#7a4a2a'); lonjong(a - 1, b - 1, 9, 9, '#d6a56a'); g.strokeStyle = '#5a3921'; g.lineWidth = 1.5; g.beginPath(); g.arc(a - 1, b - 1, 9, 0, 7); g.stroke(); },
  bangkuGereja(x, y) { balok(x + .05, y + .5, 3.9, .15, 0, 20, '#6b4423'); balok(x + .05, y + .1, 3.9, .5, 8, 11, '#8a5f38'); balok(x + .1, y + .1, .15, .5, 0, 8, '#4a2f18'); balok(x + 3.75, y + .1, .15, .5, 0, 8, '#4a2f18'); },
  altar(x, y) { kiri(x + .5, y - 1, 2, 1, 6, 70, '#f1c453'); kiri(x + .65, y - 1, 1.7, 1, 10, 66, '#f8fafc'); kiri(x + 1.35, y - 1, .3, 1, 18, 62, '#7a4a2a'); kiri(x + .9, y - 1, 1.2, 1, 42, 47, '#7a4a2a'); balok(x + .3, y + .05, 2.4, .8, 0, 16, '#8a5f38'); balok(x + .25, y + 0, 2.5, .9, 16, 18, '#f8fafc'); for (const dx of [.5, 2.4]) { balok(x + dx, y + .3, .12, .12, 18, 26, '#fff7d6'); const [a, b] = P(x + dx + .06, y + .36, 28); g.fillStyle = '#ffb703'; g.beginPath(); g.ellipse(a, b, 1.6, 3 + Math.sin(performance.now() / 120 + dx), 0, 0, 7); g.fill(); } },
  mimbarGereja(x, y) { balok(x + .25, y + .25, .5, .5, 0, 24, '#6b4423'); balok(x + .1, y + .1, .8, .7, 24, 30, '#8a5f38'); kiri(x + .1, y + .1, .8, .1, 20, 28, '#f1c453'); },
  organ(x, y) { balok(x, y, 2, .8, 0, 16, '#3b2a1e'); balok(x + .1, y + .5, 1.8, .4, 14, 16, '#f8fafc'); for (let i = 0; i < 9; i++) balok(x + .15 + i * .19, y, .09, .15, 16, 44 + (i % 3) * 5, '#c9ccd8'); },
  lilin(x, y) { balok(x + .4, y + .4, .2, .2, 0, 22, '#b8860b'); balok(x + .3, y + .3, .4, .4, 22, 24, '#f1c453'); balok(x + .45, y + .45, .1, .1, 24, 32, '#fff7d6'); const [a, b] = P(x + .5, y + .5, 34); g.fillStyle = '#ffb703'; g.beginPath(); g.ellipse(a, b, 1.6, 3 + Math.sin(performance.now() / 130 + x), 0, 0, 7); g.fill(); },
  kacaPatri(x, y) { kiri(x, y - 1, 2, 1, 14, 70, '#d1d5db'); const w = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7', '#f97316']; for (let i = 0; i < 6; i++) kiri(x + .15 + (i % 2) * .85, y - 1, .8, 1, 18 + Math.floor(i / 2) * 17, 33 + Math.floor(i / 2) * 17, w[i]); },
  padmasana(x, y) { balok(x + .2, y + .2, 1.6, 1.6, 0, 8, '#8f8a80'); balok(x + .4, y + .4, 1.2, 1.2, 8, 16, '#a8a296'); balok(x + .55, y + .55, .9, .9, 16, 40, '#8f8a80'); balok(x + .3, y + .3, 1.4, 1.4, 40, 46, '#c9c2b0'); balok(x + .75, y + .75, .5, .5, 46, 62, '#b45309'); kiri(x + .8, y + .75, .4, .5, 52, 60, '#fbbf24'); const [a, b] = P(x + 1, y + 1, 64); g.fillStyle = '#f97316'; g.beginPath(); g.ellipse(a, b, 2.5, 4, 0, 0, 7); g.fill(); },
  arca(x, y) { balok(x + .2, y + .2, .6, .6, 0, 10, '#7c7467'); balok(x + .3, y + .3, .4, .4, 10, 28, '#8f8a80'); const [a, b] = P(x + .5, y + .5, 32); lonjong(a, b, 4, 4, '#9c9588'); balok(x + .32, y + .28, .36, .1, 20, 24, '#b45309'); },
  sesajen(x, y) { balok(x + .1, y + .15, 1.8, .7, 0, 8, '#a16207'); for (let i = 0; i < 4; i++) { balok(x + .2 + i * .42, y + .3, .32, .32, 8, 11, '#fde68a'); lantai(x + .27 + i * .42, y + .37, .18, .18, ['#ef4444', '#f97316', '#ec4899', '#a855f7'][i], 11.2); } balok(x + 1.5, y + .4, .05, .05, 8, 24, '#7c2d12'); const [a, b] = P(x + 1.52, y + .42, 25); g.fillStyle = '#9ca3af99'; g.beginPath(); g.arc(a + Math.sin(performance.now() / 500) * 2, b - 4 - (performance.now() / 90) % 8, 2, 0, 7); g.fill(); },
  gamelan(x, y) { for (const [dx, dy, w] of [[.1, .15, 1.2], [1.6, .15, 1.2]]) { balok(x + dx, y + dy, w, .6, 0, 8, '#7c2d12'); for (let i = 0; i < 5; i++) balok(x + dx + .1 + i * w / 5.5, y + dy + .15, w / 7, .3, 8, 11, '#d4a017'); } balok(x + 1.2, y + .25, .3, .3, 0, 14, '#f1c453'); },
  kulkul(x, y) { balok(x + .15, y + .15, .1, .1, 0, 34, '#5a3921'); balok(x + .75, y + .15, .1, .1, 0, 34, '#5a3921'); balok(x + .1, y + .1, .8, .2, 34, 37, '#5a3921'); const [a, b] = P(x + .5, y + .25, 24); lonjong(a, b, 7, 9, '#92400e'); lonjong(a, b + 1, 4, 6, '#451a03'); },
  altarBuddha(x, y) { kiri(x + .3, y - 1, 2.4, 1, 6, 80, '#7f1d1d'); balok(x + .15, y + .05, 2.7, .85, 0, 14, '#7c2d12'); balok(x + .25, y + .1, 2.5, .75, 14, 16, '#dc2626'); const [a, b] = P(x + 1.5, y + .45, 18); lonjong(a, b + 2, 17, 6, '#f9a8d4'); lonjong(a, b, 15, 5, '#fbcfe8'); g.fillStyle = '#f1c453'; g.beginPath(); g.ellipse(a, b - 3, 13, 7, 0, 0, 7); g.fill(); g.fillRect(a - 7, b - 28, 14, 26); g.beginPath(); g.arc(a, b - 34, 8, 0, 7); g.fill(); g.fillStyle = '#b8860b'; g.beginPath(); g.arc(a, b - 44, 3.5, 0, 7); g.fill(); g.fillStyle = '#a16207'; g.fillRect(a - 12, b - 18, 5, 14); g.fillRect(a + 7, b - 18, 5, 14); for (const dx of [.4, 2.4]) { balok(x + dx, y + .3, .12, .12, 16, 24, '#fff7d6'); const [c, d] = P(x + dx + .06, y + .36, 26); g.fillStyle = '#ffb703'; g.beginPath(); g.ellipse(c, d, 1.6, 3 + Math.sin(performance.now() / 120 + dx), 0, 0, 7); g.fill(); } },
  dupaStand(x, y) { balok(x + .3, y + .3, .4, .4, 0, 14, '#b91c1c'); balok(x + .2, y + .2, .6, .6, 14, 18, '#f1c453'); for (const dx of [.4, .5, .6]) balok(x + dx, y + .45, .03, .03, 18, 34, '#7c2d12'); const [a, b] = P(x + .5, y + .5, 36); g.fillStyle = '#d1d5db99'; g.beginPath(); g.arc(a + Math.sin(performance.now() / 600) * 3, b - (performance.now() / 70) % 10, 2.2, 0, 7); g.fill(); },
  bantalMeditasi(x, y) { for (let i = 0; i < 4; i++) { lantai(x + i + .15, y + .15, .7, .7, '#f59e0b', .2); lantai(x + i + .3, y + .3, .4, .4, '#fbbf24', .3); } },
  lonceng(x, y) { balok(x + .1, y + .4, .8, .15, 38, 41, '#5a3921'); balok(x + .15, y + .4, .1, .15, 0, 38, '#5a3921'); balok(x + .75, y + .4, .1, .15, 0, 38, '#5a3921'); const [a, b] = P(x + .5, y + .47, 28); g.fillStyle = '#d4a017'; g.beginPath(); g.moveTo(a - 6, b + 8); g.quadraticCurveTo(a - 6, b - 8, a, b - 10); g.quadraticCurveTo(a + 6, b - 8, a + 6, b + 8); g.fill(); },
  lampion(x, y) { for (const [dx, h] of [[.4, 56], [1.4, 50]]) { const [a, b] = P(x + dx, y - .05, h); g.strokeStyle = '#7c2d12'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b - 30); g.lineTo(a, b - 8); g.stroke(); g.fillStyle = '#ef4444'; g.beginPath(); g.ellipse(a, b, 8, 10, 0, 0, 7); g.fill(); g.fillStyle = '#facc15'; g.fillRect(a - 5, b - 11, 10, 2); g.fillRect(a - 5, b + 9, 10, 2); g.fillStyle = '#fde04788'; g.beginPath(); g.ellipse(a - 2, b - 2, 3, 5, 0, 0, 7); g.fill(); } },
  rakSutra(x, y) { balok(x, y, 2, .6, 0, 40, '#7c2d12'); for (let z = 4; z < 36; z += 12) for (let i = 0; i < 7; i++) kiri(x + .1 + i * .26, y, .2, .6, z, z + 8, i % 2 ? '#f1c453' : '#b91c1c'); },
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
  },
  panggung(x, y) {   // panggung band: lantai kayu, drum, gitar, keyboard, mikrofon, dan tiga pemusik yang menghentak mengikuti irama
    const t = performance.now(), b = Math.sin(t / 230), orang = (px, py, z, baju, rambut, tangan) => {
      const [a, c] = P(px, py, z); g.imageSmoothingEnabled = false;
      const kode = Math.round(px * 7 + py * 3); g.drawImage(sprite({ id: 'band' + kode, no: 40 + kode % 3, baju, p: kode % 2 === 1 }, false, tangan && Math.sin(t / 150) > 0 ? 1 : 0), a - 10, c - 29 + b * 1.2);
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
  papanTubuh(x, y) { kiri(x, y - 1, 3, 1, 18, 56, '#8d8f99'); kiri(x + .1, y - 1, 2.8, 1, 20, 54, '#f7f4ea'); kiri(x + 1.25, y - 1, .5, 1, 24, 40, '#c1666b'); kiri(x + 1.3, y - 1, .4, 1, 41, 47, '#e8c39a'); kiri(x + .95, y - 1, .3, 1, 36, 38, '#c1666b'); kiri(x + 1.75, y - 1, .3, 1, 36, 38, '#c1666b'); for (const z of [30, 36, 42]) kiri(x + 2.05, y - 1, .6, 1, z, z + 1, '#2a9d8f'); for (const z of [28, 40]) kiri(x + .2, y - 1, .6, 1, z, z + 1, '#2a9d8f'); },
  papanGrafik(x, y) { kiri(x, y - 1, 3, 1, 18, 52, '#8d8f99'); kiri(x + .1, y - 1, 2.8, 1, 20, 50, '#fbfbff'); for (let i = 0; i < 6; i++) kiri(x + .25 + i * .42, y - 1, .28, 1, 22, 26 + (i * 5 + 3) % 17, ['#2a9d8f', '#e9c46a', '#e76f51'][i % 3]); },
  papanSaham(x, y) {
    kiri(x, y - 1, 4, 1, 16, 56, '#1f2937'); kiri(x + .08, y - 1, 3.84, 1, 18, 54, '#0b1220'); const tt = performance.now() / 900;
    for (let i = 0; i < 12; i++) { const a = Math.sin(tt + i * .9) * 6 + Math.sin(tt * .37 + i) * 4, naik = Math.cos(tt + i * .9) > 0; kiri(x + .22 + i * .3, y - 1, .18, 1, 26 + a, 33 + a + 4 + i % 3, naik ? '#22c55e' : '#ef4444'); }
    for (let i = 0; i < 3; i++) kiri(x + .2 + i * 1.25, y - 1, .9, 1, 46, 48, ['#22c55e', '#ef4444', '#facc15'][i]);
  },
  papanSkor(x, y) { kiri(x, y - 1, 3, 1, 26, 56, '#2b2d42'); kiri(x + .1, y - 1, 2.8, 1, 28, 54, '#111827'); kiri(x + .35, y - 1, .8, 1, 34, 48, '#e4572e'); kiri(x + 1.85, y - 1, .8, 1, 34, 48, '#2563eb'); },
  rangka(x, y) { balok(x + .25, y + .25, .5, .5, 0, 3, '#6b7280'); balok(x + .46, y + .46, .08, .08, 3, 50, '#9aa0a6'); const [a, b] = P(x + .5, y + .5, 40); g.fillStyle = '#f4f1e6'; g.beginPath(); g.arc(a, b - 10, 4, 0, 7); g.fill(); g.fillRect(a - 1, b - 6, 2, 22); for (let i = 0; i < 4; i++) g.fillRect(a - 5 + (i % 2) * 0, b - 4 + i * 4, 10, 1.4); g.fillRect(a - 7, b - 3, 3, 1.4); g.fillRect(a + 4, b - 3, 3, 1.4); g.fillRect(a - 3, b + 14, 2, 8); g.fillRect(a + 1, b + 14, 2, 8); g.fillStyle = '#14121f'; g.fillRect(a - 2, b - 11, 1.2, 1.2); g.fillRect(a + 1, b - 11, 1.2, 1.2); },
  lemariObat(x, y) { balok(x, y, 2, .7, 0, 48, '#eef2f3'); kiri(x + .1, y, 1.8, .7, 18, 44, '#d4e3e6'); kiri(x + .95, y, .05, .7, 18, 44, '#9fb4b8'); const [a, b] = P(x + 1, y, 36); g.fillStyle = '#d62839'; g.fillRect(a - 1, b - 4, 2, 8); g.fillRect(a - 4, b - 1, 8, 2); },
  trading(x, y) {
    balok(x + .05, y + .1, 2.9, .8, 0, 14, '#2b2d42'); balok(x, y + .05, 3, .9, 14, 16, '#3a3f58'); const tt = performance.now() / 700;
    for (let m = 0; m < 3; m++) { const mx = x + .2 + m * .95; balok(mx, y + .2, .8, .1, 16, 31, '#111827'); kiri(mx + .05, y + .2, .7, .1, 19, 29, '#07131f'); for (let k = 0; k < 4; k++) { const a = Math.sin(tt + k * 1.1 + m * 2) * 2.5, naik = Math.cos(tt + k * 1.1 + m * 2) > 0; kiri(mx + .1 + k * .16, y + .2, .1, .1, 21 + a, 25 + a + k % 2 * 2, naik ? '#22c55e' : '#ef4444'); } }
    balok(x + 2.4, y + .6, .4, .25, 16, 17, '#f4f1de'); mug(x + .15, y + .7, 16);
  },
  maket(x, y) { balok(x, y, 2, 2, 0, 12, '#8c5a3c'); balok(x + .05, y + .05, 1.9, 1.9, 12, 13, '#7ea35c'); for (const [dx, dy, w, h, c] of [[.2, .2, .5, .5, '#e7d3b4'], [1, .3, .6, .4, '#c9d6df'], [.3, 1.1, .4, .6, '#f0c987'], [1.1, 1.0, .6, .7, '#d9a79a']]) { balok(x + dx, y + dy, w, h, 13, 19 + (dx * 10) % 7, c); balok(x + dx - .03, y + dy - .03, w + .06, h + .06, 19 + (dx * 10) % 7, 20.5 + (dx * 10) % 7, '#b5523b'); } },
  kasir(x, y) { balok(x, y, 3, .8, 0, 15, '#7a5234'); balok(x - .05, y - .05, 3.1, .9, 15, 17, '#d8c9a8'); balok(x + .3, y + .15, .8, .5, 17, 25, '#2b2d42'); kiri(x + .35, y + .15, .7, .5, 21, 25, '#5ef0a0'); balok(x + 1.8, y + .2, .5, .4, 17, 19, '#e9c46a'); mug(x + 2.5, y + .5, 17); },
  ringBasket(x, y) { balok(x + .4, y + .4, .2, .2, 0, 60, '#6b7280'); kiri(x + .1, y + .35, .8, .1, 56, 78, '#f7f7ff'); const [a, b] = P(x + .5, y + .55, 62); g.strokeStyle = '#e4572e'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(a, b + 2, 5, 2.4, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffffff99'; g.lineWidth = .6; for (let i = -3; i <= 3; i += 2) { g.beginPath(); g.moveTo(a + i, b + 3); g.lineTo(a + i * .5, b + 9); g.stroke(); } },
  lokerStaf(x, y) { balok(x, y, 3, .7, 0, 50, '#6b7a8a'); for (let i = 0; i < 6; i++) { kiri(x + .06 + i * .49, y, .43, .7, 4, 46, i % 2 ? '#8497aa' : '#7a8ca0'); kiri(x + .38 + i * .49, y, .06, .7, 24, 28, '#e9c46a'); } },
  trolley(x, y) { balok(x + .15, y + .2, .7, .6, 4, 8, '#4a4f5c'); balok(x + .2, y + .25, .6, .5, 8, 20, '#2d6a9f'); balok(x + .75, y + .2, .08, .08, 20, 38, '#9aa0a6'); balok(x + .2, y + .3, .12, .12, 20, 30, '#e9c46a'); },
  tangga(x, y) { for (let i = 0; i < 8; i++) balok(x + .05, y + .05 + i * .24, 1.0, .24, 0, 4 + i * 5, i % 2 ? '#b98a5c' : '#c99a6b'); balok(x, y, .07, 2, 0, 24, '#6b4226'); balok(x + 1.0, y, .07, 2, 0, 24, '#6b4226'); for (let i = 0; i < 4; i++) balok(x, y + .1 + i * .5, .07, .07, 24 + i * 2, 44 + i * 4, '#5a3820'); balok(x + 1.0, y + 1.7, .07, .07, 24, 56, '#5a3820'); const [sx, sy] = P(x + .5, y + 1.0, 62); plakat('↑↓ Lantai', sx, sy, 5.5, '#fff', '#8c5a3ccc'); },
  rakBaca(x, y) {
    balok(x, y, 2, .7, 0, 30, '#8c5a3c'); balok(x + .05, y + .05, 1.9, .6, 4, 28, '#5b3a22');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) kiri(x + .1 + i * .3, y + .02, .22, .6, 6 + r * 8, 12 + r * 8, ['#e76f51', '#2a9d8f', '#e9c46a', '#4ea8de', '#9b5de5', '#f4a261'][(i + r) % 6]);
  },
  konveyor(x, y) { balok(x, y + .1, 4, .8, 0, 8, '#2b2d42'); balok(x + .05, y + .15, 3.9, .7, 8, 10, '#4a4f5c'); const n = performance.now() / 1800; for (let i = 0; i < 3; i++) { const f = (n + i / 3) % 1; balok(x + .2 + f * 3, y + .3, .5, .5, 10, 17, ['#e76f51', '#2a9d8f', '#e9c46a'][i]); } },
  rapatBesar(x, y) { balok(x + .2, y + .2, 5.6, 1.6, 0, 13, '#8c5a3c'); for (const dx of [.8, 2.4, 4]) { balok(x + dx, y + .6, .5, .35, 13, 15, '#f4f1de') } balok(x + 2.7, y + .8, .5, .4, 13, 19, '#e76f51'); },
  sel(x, y) { balok(x, y, 3, .12, 0, 34, '#6b7280'); balok(x, y, .12, 2, 0, 34, '#6b7280'); balok(x + 2.88, y, .12, 2, 0, 34, '#6b7280'); balok(x + .2, y + .3, 1.6, .7, 0, 8, '#9aa3ad'); balok(x + .25, y + .35, 1.5, .6, 8, 10, '#b9c1cc'); balok(x + .2, y + 1.1, 1.6, .7, 12, 20, '#9aa3ad'); for (let i = 0; i < 9; i++) balok(x + .15 + i * .32, y + 1.9, .07, .07, 0, 34, '#374151'); balok(x, y + 1.9, 3, .07, 33, 35, '#374151'); balok(x + 2.1, y + .2, .6, .6, 0, 7, '#e5e7eb'); },
  mobilDamkar(x, y) { balok(x, y + .15, 5, 1.7, 5, 18, '#d62828'); balok(x + 3.5, y + .15, 1.5, 1.7, 18, 28, '#c1121f'); kiri(x + 3.6, y + .15, 1.3, 1.7, 20, 27, '#9fd3e6'); balok(x + .2, y + .15, 3, 1.7, 18, 21, '#e8e8e8'); for (let i = 0; i < 6; i++) balok(x + .2 + i * .5, y + .6, .06, .8, 21, 26 + i * .1, '#e5e7eb'); balok(x + .1, y + .2, 4.8, 1.6, 12, 13, '#f1c40f'); for (const dx of [.8, 3.9]) { balok(x + dx, y + .02, .8, .2, 0, 6, '#1f2937'); balok(x + dx, y + 1.78, .8, .2, 0, 6, '#1f2937'); } kiri(x + .3, y + .15, 4.4, 1.7, 7, 11, '#a31621'); },
  tiang(x, y) { lonjong(...P(x + .5, y + .5), 7, 3, '#1f2937'); balok(x + .45, y + .45, .1, .1, 0, 60, '#c9a227'); balok(x + .25, y + .25, .5, .5, 0, 1.5, '#9aa3ad'); },
  rontgen(x, y) { balok(x, y, 2, 2, 0, 5, '#cfd8dc'); balok(x + .3, y + .6, 1.4, .8, 5, 9, '#90a4ae'); balok(x + .4, y + .3, .35, 1.4, 9, 40, '#eceff1'); balok(x + .4, y + .3, 1.2, .35, 36, 44, '#78909c'); kiri(x + 1.9, y, .1, 2, 8, 20, '#37474f'); },
  rakSelang(x, y) { balok(x, y, 2, .6, 0, 40, '#4b5563'); for (let i = 0; i < 3; i++) { const [a, b] = P(x + .4 + i * .6, y + .62, 28 - i * 8); g.strokeStyle = '#d62828'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(a, b, 5, 3, 0, 0, 7); g.stroke(); } },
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
    if (jenis === 'trading') for (const dx of [.55, 2.45]) slot.push({ x: x + dx, y: y - .45, j: 'duduk', kursi: 1 });
    if (jenis.startsWith('papan')) slot.push({ x: x + 1.5, y: y + 1.2, j: 'berdiri' });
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
  [rW, rH] = R?.W ? [(R.W + R.H) * 16 + 44, (R.T || 74) + 14 + (R.W + R.H) * 8 + 24] : R?.L ? [(R.L + R.D) * 16 + 44, (R.T || 74) + 14 + (R.L + R.D) * 8 + 24] : [320, 250];
  const dpr = Math.min(devicePixelRatio || 1, 3), maks = Math.min(el.parentElement.clientWidth - 8, R?.W ? 900 : 720);
  ruangRes = Math.max(R?.W ? 1 : 2, Math.floor(maks * dpr / rW)); ruangZ = R?.W ? Math.min(1.6, maks * dpr / (rW * ruangRes)) : 1;
  el.width = Math.round(rW * ruangRes * ruangZ); el.height = Math.round(rH * ruangRes * ruangZ);
  el.style.width = (el.width / dpr) + 'px'; el.style.height = 'auto'; el.style.maxWidth = '100%';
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
  const R = RUANG[id], Wd = R.W || R.L || 10, Hd = R.H || R.D || 8, tinggi = R.T || 74, FZ = R.W ? 2.2 : 1;
  O.x = R.W || R.L ? Hd * 16 + 22 : 150; O.y = tinggi + 14; window.ruangO = [O.x, O.y];
  poli(gelapkan(R.dinding, .92), P(0, 0), P(Wd, 0), P(Wd, 0, tinggi), P(0, 0, tinggi));
  poli(gelapkan(R.dinding, .78), P(0, 0), P(0, Hd), P(0, Hd, tinggi), P(0, 0, tinggi));
  const langit = malam ? '#1b2250' : '#9fd8ff', dy = pintuY(id);
  if (R.W) { // aula besar: jendela tinggi sepanjang dinding, bendera, lambang negara di belakang presidium
    for (let x = 2; x < Wd - 2; x += 4) { kiri(x - .1, -1, 1.7, 1, 30, 86, '#fffaf0'); kiri(x, -1, 1.5, 1, 33, 83, langit); kiri(x + .72, -1, .06, 1, 33, 83, '#fffaf0'); }
    for (let y = 2; y < Hd - 1; y += 4) if (Math.abs(y - dy) > 2.2) { kanan(-1, y - .1, 1, 1.7, 30, 86, '#fffaf0'); kanan(-1, y, 1, 1.5, 33, 83, langit); kanan(-1, y + .72, 1, .06, 33, 83, '#fffaf0'); }
    for (const [fx, w] of [[Wd / 2 - 5.5, 2.4], [Wd / 2 + 3.1, 2.4]]) { poli('#d62839', P(fx, .05, 80), P(fx + w, .05, 80), P(fx + w, .05, 62), P(fx, .05, 62)); poli('#ffffff', P(fx, .05, 62), P(fx + w, .05, 62), P(fx + w, .05, 44), P(fx, .05, 44)); }
  } else for (const x of [1.2, Wd - 2.2]) { kiri(x - .1, -1, 1.4, 1, 24, 60, '#fffaf0'); kiri(x, -1, 1.2, 1, 27, 57, langit); kiri(x + .57, -1, .06, 1, 27, 57, '#fffaf0'); }
  for (const y of [2, 5, 8, 11].filter(v => v < Hd - 1)) if (Math.abs(y - dy) > 1.5) { kanan(-1, y - .1, 1, 1.4, 24, 60, '#fffaf0'); kanan(-1, y, 1, 1.2, 27, 57, langit); }
  {   // pintu keluar di dinding kiri
    kanan(-1, dy - .1, 1, 1.5, 0, 58, '#5a3a22'); kanan(-1, dy, 1, 1.3, 0, 54, '#9a6b3f'); kanan(-1, dy + .08, 1, .5, 30, 52, '#c8e6f5'); kanan(-1, dy + .72, 1, .5, 30, 52, '#c8e6f5');
    const [kx, ky] = P(0, dy + 1.1, 26); g.fillStyle = '#ffd166'; g.fillRect(kx - 1, ky - 1, 2.4, 2.4);
    const [lx, ly] = P(0, dy + .65, R.W ? 66 : 66); g.fillStyle = '#e9f7ef'; g.fillRect(lx - 9, ly - 4, 18, 8); g.fillStyle = '#2a9d8f'; g.font = 'bold 6px sans-serif'; g.fillText('KELUAR', lx - 8, ly + 2);
  }
  for (let x = 0; x < Wd; x++) for (let y = 0; y < Hd; y++) lantai(x, y, 1.02, 1.02, R.ubin[(x + y) % 2]);
  if (R.W) { const [cx, cy] = PUSAT_DPR; elips(cx, cy, 15.4, 11.4, 0, R.karpet); elips(cx, cy, 14.9, 10.9, 0, '#d9b44a'); elips(cx, cy, 14.6, 10.6, 0, R.karpet); elips(cx, cy, 3.4, 2.4, 0, '#d9b44a'); elips(cx, cy, 3.1, 2.15, 1, '#f1e6c8'); }
  else lantai(Wd * .25, Hd * .44, Wd * .5, Hd * .4, R.karpet + 'aa');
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
  if (typeof kotorRuangGambar === 'function') kotorRuangGambar(id, R, tambah, t);
  for (const f of R.figuran || []) {   // staf dan pengunjung tetap yang membuat ruangan terasa ramai
    tambah(f.x - .25, f.y - .25, .5, .5, () => {
      const [sx, sy] = P(f.x, f.y), turun = f.duduk ? 3 : 0, kerja = !f.duduk || /trading|trader|analis/i.test(f.peran + f.nama) ? 0 : 0, naik = !f.duduk && f.bola ? Math.abs(Math.sin(t / 260 + f.x)) * 2.5 : f.duduk ? 0 : Math.max(0, Math.sin(t / 700 + f.x)) * .6;
      lonjong(sx, sy + 2, 8, 3.5, '#0004'); g.imageSmoothingEnabled = false;
      g.drawImage(sprite({ id: 'fig' + f.nama, no: f.no ?? 1, baju: f.baju, p: !!f.p }, !!f.belakang, f.duduk ? 3 : 0), sx - 10, sy - 30 + turun - naik);
      if (f.bola) { const bz = Math.abs(Math.sin(t / 260 + f.x)) * 14; g.fillStyle = '#e8772e'; g.beginPath(); g.arc(sx + 9, sy - 2 - bz, 2.6, 0, 7); g.fill(); g.strokeStyle = '#7a3b12'; g.lineWidth = .5; g.stroke(); }
    });
    if (f.duduk) tambah(f.x - .3, f.y - .3, .6, .6, () => kursi(f.x, f.y, f.belakang));
  }
  for (const s of slot) if (s.kursi) tambah(s.x - .3, s.y - .3 + (s.belakang ? .2 : 0), .6, .6, () => kursi(s.x, s.y, s.belakang));
  const barista = id === 'kantin' ? penghuni.find(a => a.id === 'juno') : null;
  if ((id === 'kantin' && !barista) || id === 'kafetaman') tambah(4.3, 1.2, .6, .6, () => { // barista tetap di balik meja, meracik kopi
    const [sx, sy] = P(4.6, 1.5), seduh = Math.sin(t / 420), nm = id === 'kantin' ? 'Barista' : 'Barista Lia'; lonjong(sx, sy, 8, 3.5, '#0004'); g.imageSmoothingEnabled = false;
    g.drawImage(sprite({ id: 'barista' + id, no: id === 'kantin' ? 2 : 3, baju: id === 'kantin' ? '#2b2d42' : '#7a3b52', p: id !== 'kantin' }, false, 0), sx - 10, sy - 33 - Math.max(0, seduh) * .8); plakat(nm, sx, sy - 40, 5.5, '#fff', '#151327cc');
    const [uy, ux] = [P(5.4, .5, 22)[1], P(5.4, .5, 22)[0]]; g.fillStyle = '#ffffff66'; for (let i = 0; i < 3; i++) g.fillRect(ux + Math.sin(t / 300 + i * 2) * 1.2, uy - 3 - ((t / 90 + i * 5) % 12), 1.4, 2);   // uap mesin kopi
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
    let s = a === barista ? { x: 6.9, y: .5, j: 'berdiri' } : R.W && bicara?.get(a.id) ? { x: PUSAT_DPR[0], y: PUSAT_DPR[1] + 1.1, j: 'berdiri' } : slot[a.slot] || { x: 1 + (-a.slot % 8), y: R.W ? Hd - 1 : Hd - .8, j: 'berdiri' };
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
  if (malam) { g.fillStyle = '#10163a33'; g.fillRect(0, 0, rW, rH); for (const x of R.W ? [6, 16, 26] : [Wd * .3, Wd * .7]) cahaya(...P(x, R.W ? 12 : 4, R.W ? 80 : 40), R.W ? 120 : 70, '#ffd98030'); }
  // nama dan kegiatan di atas kepala
  const terisi = [], tabrak = (x, y, w, h) => terisi.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]);   // label tidak boleh bertumpuk
  caption.sort((p, q) => P(p[1].x, p[1].y)[1] - P(q[1].x, q[1].y)[1]);
  for (const [a, s, kegiatan] of caption) {
    const [sx, sy] = P(s.x, s.y); let y0 = sy - 38 + (!['berdiri', 'olahraga', 'periksa', 'operasi'].includes(s.j) ? 3 : 0);
    const wn = a.nama.length * 3.6 * FZ + 8, wk = kegiatan.length * 2.9 * FZ + 8, hn = 7.5 * FZ;
    for (let i = 0; i < 6 && (tabrak(sx - wn / 2, y0 - hn / 2, wn, hn) || tabrak(sx - wk / 2, y0 + 8 - hn / 2, wk, hn)); i++) y0 -= 8 * FZ;
    terisi.push([sx - wn / 2, y0 - hn / 2, wn, hn]); const tampilK = !tabrak(sx - wk / 2, y0 + 8 - hn / 2, wk, hn); if (tampilK) terisi.push([sx - wk / 2, y0 + 8 - hn / 2, wk, hn]);
    plakat(a.nama, sx, y0, 5.5 * FZ, '#fff', '#151327cc');
    const u = bicara?.get(a.id) || lokal.get(a.id);
    if (u) {
      g.font = `500 ${5.6 * FZ}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
      const baris = ['']; for (const k of u.split(' ')) { const c = (baris.at(-1) + ' ' + k).trim(); if (g.measureText(c).width > 92 * FZ && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = c; }
      const w = Math.max(...baris.map(b => g.measureText(b).width)) + 8, h = baris.length * 7 * FZ + 6, x = Math.min(Math.max(sx - w / 2, 2), rW - 2 - w), y = Math.max(y0 - 8 - h, 2);
      g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = .6; g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); g.stroke();
      g.fillStyle = '#151327'; baris.forEach((b, i) => g.fillText(b, x + 4, y + 6 * FZ + i * 7 * FZ));
    } else if (tampilK) plakat(kegiatan, sx, y0 + 8, 4.6 * FZ, '#f7e7b2', '#151327a0');
  }
  for (const f of R.figuran || []) { const [sx, sy] = P(f.x, f.y), y0 = sy - 38 + (f.duduk ? 3 : 0); plakat(f.nama, sx, y0, 5.5 * FZ, '#fff', '#151327cc'); plakat(f.peran, sx, y0 + 8, 4.6 * FZ, '#f7e7b2', '#151327a0'); }
  for (const [dari, ke, f] of tawarAktif) { // gelas kopi berpindah tangan
    const sd = dari === barista ? { x: 6.9, y: .5 } : slot[dari.slot], sk = slot[ke.slot]; if (!sd || !sk) continue;
    const [x1, y1] = P(sd.x, sd.y, 14), [x2, y2] = P(sk.x, sk.y, 14), e = Math.min(1, f * 1.6), x = x1 + (x2 - x1) * e, y = y1 + (y2 - y1) * e - Math.sin(e * Math.PI) * 6;
    g.fillStyle = '#f4f1de'; g.fillRect(x - 2, y - 4, 4, 4); g.fillStyle = '#6b4226'; g.fillRect(x - 1.5, y - 4, 3, 1);
  }
  V.rot = rotAsli;
  if (!penghuni.length) plakat('Lagi sepi, penghuninya lagi di luar', rW / 2, rH - 15, 6 * FZ, '#f7e7b2');
  pakai(cv.getContext('2d'));
}
