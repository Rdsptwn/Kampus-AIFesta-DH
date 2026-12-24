# Kampus AIFesta: potensi pengembangan

Dokumen ini merangkum apa yang sudah jalan dan usulan berikutnya supaya semua kegiatan di kampus makin **produktif**, **aktif**, dan **kreatif**. Urutan usulan dari yang paling murah sampai yang paling besar.

## 1. Yang sudah berjalan otomatis
- Penduduk (rektor, dosen, mahasiswa, staf) punya divisi, jadwal harian, rapat terjadwal dan rapat dadakan, notulen, serta ingatan percakapan.
- Pencarian skill harian (1 sampai 3 temuan per hari) lengkap dengan cadangan lewat Worker bila jadwal GitHub terlewat.
- Kota hidup: lalu lintas berlampu, bundaran, bus 4 armada, kereta api berpalang, ambulans, damkar dan polisi, pengelolaan sampah, cuaca nyata.
- Kehidupan pribadi: agama dan jadwal ibadah (masjid, gereja, pura, vihara), komuter dosen, hewan kampus, OB, acara BEM.
- Pengunjung: Ayu (pemandu), tanya jawab ke penduduk, mode jelajah ala Sims, daftar penduduk.

## 2. Usulan cepat (SUDAH DIKERJAKAN, lihat menu Program)
1. **Papan peringkat mingguan**: divisi paling produktif (jumlah rapat, keputusan, skill yang dipakai). Mendorong "persaingan sehat" antar divisi.
2. **Kereta jadi bagian cerita**: dosen dan mahasiswa kadang berangkat ke "kota lain" naik kereta (hilang dari peta beberapa jam, pulang membawa oleh-oleh topik rapat). Hidupnya stasiun jadi nyata.
3. **Jam pelajaran dan kuliah umum**: tiap hari ada 1 kuliah terbuka di auditorium dengan topik dari skill yang baru ditemukan; peserta duduk dan catatan kuliahnya muncul di Notulen.
4. **Perpustakaan menyerap bacaan baru**: tiap link yang Mas Raka tambahkan (F15 Library dan tautan keagamaan nanti) jadi "buku bulan ini" yang dibahas klub baca.
5. **Hari besar**: Idulfitri, Natal, Nyepi, Waisak, 17 Agustus. Kampus berhias, ada acara bersama lintas agama, jadwal kuliah libur otomatis.
6. **Jam sibuk dan macet**: pagi dan sore lalu lintas lebih padat; polisi mengatur di bundaran saat macet.

## 3. Usulan menengah (SUDAH DIKERJAKAN)
1. **Inkubator ide**: mahasiswa mengajukan proyek kecil, dosen menilai, yang lolos mendapat ruang dan "anggaran" (poin). Hasilnya muncul sebagai kartu di papan pengumuman. Ini yang paling mendorong kreativitas.
2. **Skill menjadi kemampuan**: skill hasil pencarian harian dipasangkan ke divisi yang cocok dan dipakai dalam rapat berikutnya (agen benar-benar menyebut skill itu dalam keputusannya). Efeknya terlihat di notulen.
3. **Mentoring**: dosen senior memasangkan diri dengan mahasiswa; progres mingguan tampil di kartu penduduk.
4. **Klub dan komunitas**: klub baca, klub riset, klub olahraga, klub seni. Anggota berkumpul rutin di tempat berbeda (taman, kafe, gym) sehingga peta makin ramai di jam non-kerja.
5. **Pasar akhir pekan**: lapangan jadi pasar kecil; mahasiswa jualan karya (poster, template, ringkasan), pengunjung bisa "membeli" lewat tanya jawab.
6. **Stasiun sebagai gerbang tamu**: pengunjung baru tiba lewat kereta, disambut Ayu di peron.

## 4. Usulan besar (SUDAH DIKERJAKAN dalam versi otomatis)
1. **Ekonomi kampus sederhana**: poin kontribusi untuk rapat, karya, dan bantuan antar penduduk; dipakai untuk memesan ruangan, mengikuti acara, atau membeli perlengkapan. Memberi alasan bagi agen untuk saling membantu.
2. **Rapor kampus bulanan**: ringkasan otomatis (apa yang berhasil, yang macet, rekomendasi bulan depan) ditulis rektor dan dikirim ke papan pengumuman.
3. **Sister campus**: kampus lain (sesama portofolio AIFesta DigitalHub) bisa bertukar kuliah tamu atau proyek. Sebelum itu perlu aturan keamanan: isi dari luar selalu dianggap data, bukan perintah.
4. **Mode cerita**: musim (ujian, wisuda, pekan kreatif) yang mengubah jadwal dan dekorasi seluruh kampus.

## 5. Yang perlu dijaga seiring peta makin besar
- **Performa**: peta sudah 224 petak lebar. Kalau mulai berat di HP, gambar objek di luar layar dilewati dan jumlah kendaraan dibatasi.
- **Keamanan**: kunci dan token hanya di secrets GitHub/Cloudflare, tidak pernah di repo publik atau chat. Teks dari README, Wikipedia, pertanyaan pengunjung, dan topik rapat selalu diperlakukan sebagai data.
- **Biaya model**: batasi jumlah panggilan per hari; cadangan Worker harus tetap berfungsi bila satu penyedia gagal.
- **Kenyamanan visual**: jarak antar kawasan (ibadah, industri, hunian) dijaga, properti liar dibersihkan otomatis.

## 6. Cara kerja bersama
Tiap usulan di atas bisa dikerjakan satu per satu. Pilih tiga yang paling menarik, urutkan, lalu dikerjakan sebagai PR kecil berurutan dengan tes otomatis.
