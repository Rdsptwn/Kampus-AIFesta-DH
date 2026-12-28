# Otomasi GitHub Actions

## Persiapan sekali saja
1. Buat repo publik `kampus-ai` (runner standar gratis untuk repo publik)
2. Buat API key gratis di https://console.groq.com/keys (tanpa kartu)
3. Settings > Secrets and variables > Actions: secret `GROQ_API_KEY`, variable `GROQ_MODEL` (misalnya openai/gpt-oss-20b, cek daftar model di Groq)

GitHub Models sudah dipensiunkan sejak 30 Juli 2026, jadi jangan dipakai.
freeLLMAPI di komputer sendiri tidak bisa dijangkau runner GitHub lewat localhost.

## Jadwal (.github/workflows/kampus.yml)
Workflow ini butuh scripts/think.mjs, scout.mjs, dan validate.mjs yang belum ditulis.

```yaml
name: Kampus Hidup
on:
  schedule:
    - cron: '17 */6 * * *'   # berpikir tiap 6 jam
    - cron: '43 1 * * *'     # scout harian (08.43 WIB)
  workflow_dispatch:
permissions:
  contents: write
concurrency:
  group: kampus
jobs:
  jalan:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Cari skill
        if: github.event.schedule == '43 1 * * *' || github.event_name == 'workflow_dispatch'
        run: node scripts/scout.mjs
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GROQ_API_KEY: ${{ secrets.GROQ_API_KEY }}
          GROQ_MODEL: ${{ vars.GROQ_MODEL }}
      - name: Berpikir
        if: github.event.schedule != '43 1 * * *'
        run: node scripts/think.mjs
        env:
          GROQ_API_KEY: ${{ secrets.GROQ_API_KEY }}
          GROQ_MODEL: ${{ vars.GROQ_MODEL }}
      - name: Validasi lalu simpan
        run: |
          node scripts/validate.mjs
          git config user.name "kampus-bot"
          git config user.email "kampus-bot@users.noreply.github.com"
          git add data
          git diff --cached --quiet || git commit -m "kampus: update"
          git push
```

## Pencari talent dan skill (scout.mjs)
1. Cari lewat GitHub Search API: topik per divisi (ai-agents, claude-skills, design-system, finance)
2. Saring: ada lisensi, aktif 90 hari terakhir, belum ada di katalog
3. Baca README saja, lalu LLM memberi skor relevansi 1-10 dan ringkasan
4. Skor 7 ke atas masuk data/skills.json beserta tautan dan lisensi
5. "Talent" = agen baru dibuat dari skill terpilih, maksimal 20 agen

**Kode dari repo temuan tidak pernah diunduh untuk dijalankan.** Repo asing bisa berisi kode pencuri API key atau instruksi tersembunyi.

## Supaya minim perawatan
- Satu panggilan LLM per siklus untuk semua agen yang ikut (hemat kuota)
- Kena limit (429): lewati siklus, coba lagi di jadwal berikutnya
- Balasan bukan JSON valid: buang, pakai state lama
- Gagal 3 kali beruntun: buka GitHub Issue otomatis (perlu izin `issues: write`)
- Jadwal di repo publik dimatikan kalau 60 hari tanpa aktivitas; cek sesekali apakah masih jalan

## Alur otomatis terbaru

| Jam (WIB) | Tahap | Skrip |
|---|---|---|
| 08.17, 11.17, 14.17, 17.17 | Kelas diskusi dan perencanaan. Tiap dosen bicara sesuai persona dan keahliannya. Penguji (Dr. Nala dan ahli bidang) memeriksa keamanan dan manfaat, lalu Rektor memutuskan. Rektor tidak bisa meluluskan kalau ada penguji yang bilang tidak aman. | `scripts/think.mjs` |
| 08.43 | Dosen mencari skill di GitHub dengan kata kunci masing-masing, lalu menilai sendiri. Hasilnya berstatus `diusulkan`. | `scripts/scout.mjs` |
| 08.43 | Pemeriksaan: pindai berkas (read-only, kode tidak pernah diunduh atau dijalankan), tiga pemeriksa (ahli bidang, keamanan, lisensi), lalu ACC Rektor. Status jadi `disetujui` atau `ditolak`. | `scripts/review.mjs` |

Skill yang disetujui jadi mahasiswa dan tinggal di kost (maks 14). Yang punya halaman web mendapat gedung PT sendiri (maks 8). Daftar lengkap ada di `data/SKILLS.md`.

Batasan: kuota Groq bisa berubah, dan GitHub menonaktifkan workflow terjadwal setelah 60 hari repo tanpa aktivitas.
Buku tamu dan parkir hanya tersimpan di browser pengunjung.

## Server (Cloudflare Worker): buku tamu dan Ruang Komando

Kode di `worker/`. Fungsinya: buku tamu publik (daftar tamu dan mobil di parkiran), login staf, dan pengirim perintah ke workflow `perintah.yml`.

Login staf: nama Raka atau Ewoks, asal Bekasi atau Tambun, lalu kata sandi. Nama dan asal saja tidak aman karena siapa pun bisa mengetik, jadi kata sandi dicek di server (rahasia `ADMIN_KEY`) dan sesi berlaku 12 jam.

Pasang sekali di Settings, Secrets and variables, Actions:

| Rahasia | Isi |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Token API Cloudflare dengan izin Edit Cloudflare Workers |
| `CLOUDFLARE_ACCOUNT_ID` | ID akun Cloudflare |
| `KAMPUS_ADMIN_KEY` | Kata sandi staf buatanmu sendiri, panjang dan acak |
| `KAMPUS_GH_PAT` | Fine-grained token GitHub, repo ini saja, izin Actions: read and write |

Setelah itu jalankan workflow "Deploy Worker". Alamat Worker otomatis ditulis ke `data/config.json`. Jangan kirim kata sandi atau token ke chat.

Perintah dari Ruang Komando dikerjakan `scripts/perintah.mjs`: Rektor dan Raka membagi tugas, tiap agen mengerjakan sesuai keahlian (draft Markdown atau mockup HTML tanpa JavaScript), Rektor memeriksa lalu memberi ACC. Hasil ada di `data/hasil/` dan riwayatnya di `data/perintah.json`.


## Hasil kerja, repo pemilik, dan obrolan (pembaruan)

- **Perintah Raka punya efek nyata.** Repo GitHub yang ditulis di perintah (maks 3) langsung didaftarkan sebagai mahasiswa dengan label "dari Raka", lalu diperiksa (pindai aman, ahli bidang, keamanan, lisensi, ACC Rektor) di jalan yang sama dengan skill hasil scouting. Pagar keamanan tidak dilonggarkan. Kalau kost penuh, statusnya tetap "Pertimbangan / proses".
- **Daftar Mahasiswa dipisah**: Lulus, Pertimbangan / proses, Ditolak, Pensiun.
- **Bentuk hasil kerja**: `slide` (presentasi dengan grafik, ikon piksel, tautan, catatan pembicara, bisa diunduh PPTX atau HTML), `mockup` (HTML + SVG, tautan aktif), dan `draft` (Markdown dengan tabel dan tautan, bisa diunduh).
- **Data nyata, bukan karangan**: sebelum menulis, `scripts/riset.mjs` membaca repo GitHub yang disebut, repo milik pemilik (`data/repos.json`), Wikipedia, dan harga kripto 7 hari dari CoinGecko. Tautan di hasil hanya berasal dari daftar sumber ini (kode S1, S2, ...). Grafik angka hanya dari data itu; grafik buatan AI diberi label "angka contoh".
- **Repo pemilik**: `scripts/repo.mjs` menyalin daftar repo publik pemilik (tanpa repo kampus ini) beserta kegiatan terbarunya ke `data/repos.json` tiap siklus. Rapat, perintah, obrolan, dan Tanya Ayu memakainya. Kegiatan terbaru tampil di dalam gedung pabrik.
- **Obrolan**: rapat kini saling menyambung dan mengikuti perintah Raka serta proyek terbaru. Tiap siklus AI juga menulis bank percakapan (`data/obrolan.json`). Di peta, pasangan yang cocok memakai bank itu, sisanya memakai mesin percakapan yang menyambungkan tugas, rapat, proyek, dan bidang masing-masing.

## Pembaruan: kuota, AI Ayu, revisi, dan fitur lain

- **Kuota Groq per jenis** (`scripts/kuota.mjs`, catatan di `data/kuota.json`, reset 07.00 WIB): rapat 36, obrolan 16, scout 12, review 18, perintah 30 panggilan per hari. Jatah habis atau kena batas harian, otomatis pindah ke model cadangan `llama-3.1-8b-instant`. Satu jenis tidak bisa menghabiskan jatah jenis lain.
- **Bank obrolan menumpuk**: tiap siklus membuat beberapa percakapan kecil (per pasangan agen + umum) dan menambahkannya ke `data/obrolan.json` (maks 40 pasangan, 24 umum, tanpa duplikat).
- **Gambar di slide**: hanya foto dari Wikipedia/Wikimedia yang ditemukan riset, selalu dengan kredit dan tautan sumber. Tidak ada gambar buatan AI.
- **Aturan penolakan skill**: ditolak hanya bila berisiko tinggi atau ada pemeriksa yang menilai tidak aman. Yang aman dan bermanfaat lulus kalau Rektor setuju, sisanya antre. Skill yang lulus dibuatkan panduan dengan kata sendiri di `data/panduan/` (kodenya tidak pernah diunduh atau dijalankan).
- **Revisi hasil**: tulis di Ruang Komando `[REVISI <id>/<agen>] perubahan yang diminta` (tombol Revisi di riwayat mengisinya otomatis).
- **Tanya Ayu dan ngobrol dengan agen pakai AI**: lewat Worker `/tanya`. Pasang kunci Groq sebagai GitHub secret `KAMPUS_GROQ_KEY`; workflow `worker.yml` meneruskannya sebagai secret Worker `GROQ_KEY`. Batas 3 pertanyaan per pengunjung per hari (staf 30), 120 per hari total. Tanpa kunci atau kuota habis, jatuh ke jawaban berbasis aturan.
- **Riwayat dan pencarian hasil kerja**, **edit teks slide** (hanya di layar, ikut terunduh), **suara/musik** (mati secara bawaan), **notifikasi saat perintah selesai**, dan **tombol bahasa ID/EN** (hanya teks antarmuka).

## Cuaca dan suara
- **Cuaca Tambun, Bekasi** (`src/cuaca.js`): dibaca langsung dari browser lewat Open-Meteo (tanpa kunci, diperbarui tiap 10 menit). Hujan, hujan lebat, petir, mendung, berkabut, dan panas terik tampil di peta, tampil di jam bagian atas, dan jadi bahan obrolan agen. Untuk mencoba: tambahkan `?cuaca=hujan` (juga `petir`, `lebat`, `gerimis`, `mendung`, `kabut`, `panas`, `cerah`) di alamat.
- **Suara**: musik kotak musik yang lebih riang (malam lebih pelan), suara hujan dan petir mengikuti cuaca, dan penggeser volume yang muncul saat suara dinyalakan (diingat di browser).
- Saat hujan agen berpayung (warna sesuai bajunya), celetukan dan obrolan mereka ikut cuaca, dan saat tur pengunjung berjalan secepat Ayu sambil Ayu menjelaskan tempat tujuan di sebelahnya.
- **Arsip notulen**: tiap rapat ditambahkan ke `data/rapat.json` (31 hari terakhir), dan panel Notulen punya pilihan rapat per tanggal. Di peta, balon obrolan menampilkan "Pembicara → Lawan bicara" dengan garis putus-putus ke lawannya.
- **Logo**: logo kampus ada di `assets/logo.svg` (dipakai di header dan tab browser; dua alternatif ada di `assets/logo-1-toga.svg` dan `assets/logo-3-buku.svg`). Logo tiap proyek dicari otomatis oleh `scripts/repo.mjs` dari halaman publik repo (ikon di `<head>`, lalu nama berkas umum), disimpan di `data/repos.json` kolom `logo`, dan tampil di plang depan pabrik serta di dinding dalam pabrik.
- **Cuaca mengikuti lokasi pengunjung**: saat masuk, kolom "Dari mana?" dicari lewat geocoding Open-Meteo dan cuaca kota itu dipakai (jam atas menampilkan nama kotanya). Kalau kota tidak ketemu, dipakai lokasi perangkat (browser meminta izin), dan kalau tetap gagal dipakai Tambun. Pilihan lokasi diingat di browser.
- **Logo gedung PT**: skill mahasiswa yang punya halaman web dicarikan logonya (disimpan di `data/logo-skill.json`, maksimal 8 pencarian baru per siklus), tampil sebagai lencana di depan gedung PT dan di kartu profil mahasiswa. Kalau tidak ada logo, lencana menampilkan huruf awal.
- **Identitas kampus**: setiap gedung berbendera logo kampus di atapnya, dan lambang yang sama ada di dinding dalam tiap ruang (pabrik memakai logo proyeknya sendiri).
- **Peta melebar otomatis**: kapasitas dasar 14 kost dan 8 PT. Saat mahasiswa lulus atau PT melebihi itu, peta bertambah ke selatan dengan jalan baru, "Perumahan Mahasiswa II" dan "Kawasan PT II" (satu baris lahan per dua penghuni baru, plus satu baris cadangan; batas 30 baris kost dan 10 baris PT). `index.html` membaca `data/skills.json` dulu, mengisi `window.KAPASITAS`, baru memuat berkas peta berurutan. Jumlah pabrik tetap tiga, sesuai pemilik platform.

## Taman perumahan & Gedung Rapat Utama
- `src/taman.js`: taman hijau (kolam ikan, air mancur, taman bermain, taman burung, jalur jogging), NPC anak/jogger/petugas, burung terbang, ikan koi. Semua dibuat di browser, tanpa data/aksi tambahan.
- Gedung Rapat Utama (`GEDUNG.dpr`, ruang dalam `RUANG.dpr`) dengan petugas/pengurus di plaza depan.
- Lahan kosong kost/PT selalu tampil (minimal 4 baris kost, 3 baris PT) dan melebar otomatis.

## Libur Minggu dan rapat dadakan
- Setiap hari Minggu (WIB) semua agen libur: di rumah, taman hijau, taman kota, lapangan, atau kafe. Rapat terjadwal di Actions dilewati saat jadwal otomatis (`scripts/think.mjs`). Uji di browser: `?hari=minggu`.
- Rapat dadakan: staf menulis topik di Ruang Komando lalu menekan "Panggil rapat dadakan". Worker menyimpan di KV (`/dadakan`), semua pengunjung membacanya tiap 20 detik. Yang dipanggil: yang disebut namanya, yang bidangnya nyambung dengan topik, Rektor selalu, atau semua jika ada kata "semua". Mereka naik mobil dari rumah dan tiba dalam sekitar 1 sampai 3 menit di Gedung Rapat Utama, rapat sampai waktu habis (default 20 menit), lalu pulang naik mobil. Tombol "Bubarkan" menghentikan lebih awal. Uji tanpa Worker: `?dadakan=topik&cepat=10`.
- Rapat terjadwal sekarang juga memakai Gedung Rapat Utama, bukan Balai Rapat BEM.
- Worker perlu dideploy ulang agar rute `/dadakan` aktif: workflow Deploy Worker jalan otomatis saat merge ke main.

## Perumahan KPR, garasi, dan lahan parkir
- Rumah dosen: dua deret (36 rumah), tiap rumah punya garasi dan jalan masuk beraspal langsung ke jalan raya. Mobil pemilik terlihat di garasi kalau sedang di rumah, dan hilang kalau sedang dipakai.
- Mobil hanya jalan di petak beraspal (`ASPAL_CELL`, `jalurMobil` di `src/dunia.js`). Rapat dadakan: jalan ke garasi, nyetir ke lahan parkir Gedung Rapat Utama (32 petak, `SLOT_PARKIR`), jalan kaki ke gedung. Mobil tetap terparkir selama rapat, lalu pulangnya nyetir balik ke garasi.

## Jalan tengah perumahan, parkiran, aula
- Perumahan dosen punya jalan tengah (x47-48) dan area putar balik (lahan aspal di antara dua deret rumah), jadi mobil tidak perlu memutar jauh.
- Parkiran: lahan utara (32 petak), lahan barat dekat plaza gedung (12 petak), dan parkir tamu diperluas dengan dua deret tambahan. `SLOT_PARKIR` di `src/dunia.js` memetakan agen ke petak (lahan barat dipakai dulu karena paling dekat).
- Aula Gedung Rapat Utama 32x24: tiap peserta punya meja, kursi melingkar mengelilingi mimbar di tengah; pembicara berdiri di mimbar.
- Taman burung: dua pohon besar, burung hinggap dan pindah dahan, atap jaring tertutup.

## Momen kasih makan dan kunjungan ke pabrik
- Pak Taman (penjaga) tiap 2 sampai 3 menit (pukul 07.00-17.30, tidak saat hujan lebat) jalan ke tepi kolam atau ke sangkar burung, lalu menebar pakan. Ikan koi berkerumun di titik pakan, burung berkumpul dan mematuk di nampan, lalu semuanya bubar. Uji cepat: `?pakan=ikan` atau `?pakan=burung`.
- Pemilik platform sering main ke pabriknya (peluang 45% tiap keputusan jam kerja), dosen lain kadang berkunjung (7%), jadi ruang pabrik tidak sepi.

## Bak sampah dan petugas kebersihan
- Sekitar 24 bak sampah hijau di samping bangku dan tiang lampu. Sampah kecil (kertas, kaleng, kulit pisang) muncul tiap 20 sampai 40 detik dari orang yang lewat di luar ruangan (maksimal 7 sekaligus).
- Petugas Kebersihan (rompi oranye, jam 07.00-20.00) menyapu, memungut sampai 3 buah, lalu membuangnya ke bak terdekat, dan seterusnya.

## Petugas di depan Gedung Rapat Utama
- Satpam, protokol, pengurus, dan humas hanya muncul sekitar 25 menit sebelum rapat terjadwal sampai rapat selesai, atau saat ada rapat dadakan. Mereka keluar dari pintu gedung lalu jalan ke posnya. Di luar itu plaza kosong. Uji: `?rapat=1`.
- Celetukan petugas dan anak-anak dijarangkan supaya tidak penuh balon bicara.

## Anak-anak lebih aktif
- Anak-anak di taman bicara lebih sering dan lebih luas: ucapan umum, sesuai peran (ayunan/jungkat-jungkit/komidi putar/lari), sesuai waktu (pagi/siang/sore), menyapa agen yang lewat, dan berkomentar saat momen kasih makan ikan/burung.
- Anak 'lari' sering menjelajah ke titik taman kampus (`titikTaman()`), dan ikut menonton saat Pak Taman memberi makan.
- Petugas tetap pendiam (muncul hanya dekat rapat). Semua otomatis, tidak perlu perawatan.

## Tampilan HP
- Di layar ≤640px: header ringkas, menu & tombol lebih kecil, joystick lebih kecil dan disembunyikan saat tur, kartu tur/profil/panel dibatasi tingginya dan tidak saling menimpa, input 16px (anti zoom iOS), mode landscape HP punya tata letak sendiri.

## NPC tambahan dan papan pengumuman
- Tukang Kebun (07.00-16.00, tidak saat hujan) berjalan ke pohon terdekat dan menyiram. Satpam Ronda (17.30-06.30) keliling taman, plaza, dan parkiran dengan senter.
- Papan Pengumuman (papan 3D di trotoar dekat parkir tamu + tombol "Pengumuman") dirangkai otomatis dari data: putusan rapat terakhir, jadwal rapat, rapat dadakan, jumlah mahasiswa, cuaca. Fungsi `daftarPengumuman()` di `src/acara.js`; fitur baru cukup menambah item ke daftar itu.

## Acara kampus dan dekor hari besar (otomatis)
- Jadwal tetap (WIB): Upacara Bendera Senin 07.00, Lomba Antar Divisi (tarik tambang) Jumat 15.00, Wisuda Mahasiswa Sabtu 10.00. Semua warga (dan mahasiswa) berkumpul di Lapangan Olahraga; Minggu tetap libur. Upacara HUT RI tiap 17 Agustus pukul 08.00 (juga saat Minggu).
- Dekor hari besar mengikuti tanggal otomatis: Agustus (umbul-umbul merah putih), 15-26 Desember (pohon dan lampu Natal), 31 Des-1 Jan (kembang api), Ramadan dan Idulfitri (lampion, ketupat) dihitung dari kalender Hijriah di browser, jadi tidak perlu diubah tiap tahun.
- Uji coba: `?acara=upacara|lomba|wisuda` dan `?dekor=natal|tahunbaru|merdeka|ramadan|lebaran` (tambah `&jam=7.3`).
- Menambah acara: tambah satu objek di `EVENTS` dalam `src/acara.js` (dan gambar propnya di `panggungAcara`). Papan Pengumuman otomatis menampilkan acara hari ini dan acara berikutnya.

## Hubungan antar agen dan misi pengunjung
- Tiap kali dua warga ngobrol, hubungan mereka naik (kenal, teman, sahabat). Teman dan sahabat saling menyapa dengan kalimat khusus; pasangan satu divisi tertentu jadi "saingan sehat" (stabil, dihitung dari id). Kartu profil menampilkan suasana hati (dari putusan rapat, jam, acara) dan teman dekat. Disimpan di localStorage pengunjung, tanpa server.
- Menu Misi: 10 misi otomatis terdeteksi (kenalan, masuk gedung, lihat koi/burung/pakan, air mancur, Gedung Rapat Utama, papan pengumuman, buku tamu, acara). Lencana: 3 misi, 6 misi, 10 misi. Menambah misi: tambah satu objek di `MISI` (`src/hubungan.js`) dan panggil `misiTandai('id')` di tempat yang sesuai.

## Perpustakaan dan Lab Data & AI
- Dua gedung baru di kawasan inovasi (antara Pabrik LearnHub dan Pabrik Portofolio), lengkap dengan interior (rak buku, meja baca; server dan meja lab). Warga mampir secara acak lewat tujuan "gedungLain", pengunjung bisa masuk dan menjalankan misi 📚 dan 🧪. Kafe Kampus sudah ada sejak awal (tempat ngopi dan ngobrol santai).
- Menambah gedung baru: satu entri di `GEDUNG` (`src/dunia.js`), satu entri di `RUANG` (`src/dalam.js`), tambahkan id di daftar `gedungLain` (`src/kampus.js`).

## Kecepatan muat (terutama di HP)
- Semua berkas skrip di-preload paralel dari `<head>`; font Google tidak lagi memblokir tampilan; ukuran lahan (jumlah kost/PT) diambil dari kunjungan sebelumnya (localStorage) sehingga reload tidak menunggu jaringan, lalu diperbarui di latar belakang.
- Peta langsung digambar tanpa menunggu data (skill, state, kerja, buku tamu, dll.); data menyusul begitu tiba. Tiap pengambilan data punya batas waktu 8 detik.

## Tes otomatis (CI)
- `.github/workflows/tes.yml` menjalankan `tests/smoke.mjs` di setiap pull request dan setiap perubahan di main: sintaks semua JS, JSON data valid, lalu 12 skenario halaman (desktop, HP, malam, Minggu, rapat dadakan, 3 acara, 4 dekor) harus terbuka tanpa error dan dunianya termuat. Fitur baru yang merusak yang lama (nama bentrok, error saat menggambar) akan membuat PR bertanda gagal.
- Jalankan lokal: `npm i --no-save playwright && npx playwright install chromium && node tests/smoke.mjs`.

## Isi gedung baru, prodi baru, perjalanan mahasiswa, misi harian
- Agen baru: Dr. Satya (Kaprodi Sains Data dan AI, Lab Data & AI), Lestari (Pustakawan dan Kaprodi Ilmu Perpustakaan, Perpustakaan), Tirta (Kaprodi Pasar Modal dan Investasi, edukasi risiko, bukan ajakan investasi). Tari kini juga Kaprodi Psikologi. Total 35 agen; rumah dosen jadi 36 (18 per deret). Prodi berikutnya (Keamanan Siber, Kewirausahaan, Hospitality) ditambah pelan-pelan agar kuota Groq gratis aman: cukup tambah satu entri di `data/agents.json`.
- Perjalanan mahasiswa dihitung dari tanggal disetujui: orientasi (0-1 hari), kuliah (2-4), tugas akhir (5-7), siap wisuda, wisuda di Sabtu pertama setelahnya (hanya yang wisuda hari itu yang bertoga), lalu alumni. Tahap tampil di kartu profil mahasiswa.
- Misi harian otomatis (berdasarkan tanggal WIB): temui satu warga tertentu atau masuk satu gedung tertentu, dengan hitungan hari berturut-turut. Tersimpan di browser.

## Prodi tenggara, tanggal di jam, cadangan jadwal rapat
- Tiga prodi baru dengan gedung sendiri di tenggara peta (lahan kosong x66 sampai 92, y65 ke bawah): Keamanan Siber (Naufal, gedung `siber`), Kewirausahaan (Salsa, `wirausaha`, Inkubator Bisnis), Hospitality dan Pariwisata (Anjani, `hotel`). Masing-masing punya ruang dalam di `src/dalam.js`. Total 38 agen.
- Empat rumah dosen tambahan (`RUMAH` indeks 36 sampai 39) di y66 menghadap jalan raya y63-64, jadi ada 40 rumah. Kalau agen bertambah lagi, tambah rumah di deret yang sama atau buat deret baru di lahan tenggara.
- Jam di header sekarang memuat hari dan tanggal WIB (ikut pilihan bahasa).
- Cron GitHub sering telat berjam-jam atau terlewat. Worker `kampus-aifesta` kini punya cron sendiri (08.35, 11.35, 14.35, 17.35 WIB, tidak jalan Minggu): kalau `data/state.json` menunjukkan rapat terakhir lebih dari 100 menit lalu, Worker memanggil `kampus.yml` dengan input `tugas=rapat`. `scripts/think.mjs` melewati siklus kalau rapat sebelumnya baru berlangsung kurang dari 50 menit, jadi tidak ada rapat dobel. Pemanggilan manual tanpa input tetap jalan seperti biasa.
- Jatah Groq: prodi baru tidak menambah jumlah panggilan, karena peserta rapat dipilih bergiliran (4 kaprodi per rapat), hanya putarannya yang lebih panjang.

## Peta diperluas, jalan tersambung, jelajah ruangan, perbaikan tur
- Peta kini 120 x 124 petak (sebelumnya 96 x 114). Jaringan jalan ditambah di `JALAN_BARU` (`src/dunia.js`): jalan lingkar utara dan selatan, jalan raya timur (x96), jalan prodi (y79), jalan selatan (y100), penghubung antar blok, dan tiga penghubung kawasan pabrik. Semua tersambung, tidak ada ujung buntu. Trotoar dipotong otomatis di persimpangan (`potongH`, `potongV`). Tes `jalan: semua gedung dan rumah terjangkau` menjaga ini.
- Enam gedung baru (Auditorium, Studio Media, Koperasi di timur; Asrama, Karir dan Alumni, Museum AIFesta di tenggara), semuanya dengan ruang dalam. Lahan kosong yang tersisa (timur y37 sampai 62 dan y65 sampai 78, selatan y103 sampai 118) bisa dipakai gedung berikutnya.
- `src/jelajah.js`: di dalam ruangan, karakter pengunjung bisa berjalan (WASD, panah, joystick, atau ketuk lantai) dan memeriksa benda (tombol Periksa, Enter, F atau E, atau ketuk bendanya). Ketuk penghuni untuk menyapa. Penghuni juga berpindah tempat sendiri setiap 15 sampai 40 detik lewat jalur BFS yang menghindari perabot. Ruang Gedung Rapat Utama tetap statik. Misi baru: periksa 8 benda, masuk Museum.
- Perbaikan bug tur: setelah tur dilewati atau selesai, karakter pengunjung dulu dilepas ke AI kampus sehingga berjalan sendiri kembali ke awal dan joystick diabaikan. Sekarang karakter pengunjung selalu dikendalikan pengunjung (`tipe === 'tamu'` tidak pernah dijalankan AI).

## Cuaca: lokasi otomatis, anti hujan palsu, koreksi manual
- Keluhan: web menampilkan hujan padahal di lokasi pengunjung tidak hujan. Penyebab yang ditutup: (1) lokasi bukan tempat pengunjung (dulu bawaan Tambun atau hasil ketikan kolom asal), (2) cuaca lama tertahan kalau pembacaan gagal, (3) kode hujan model tanpa curah hujan nyata.
- Lokasi sekarang otomatis: Worker punya endpoint `/lokasi` (perkiraan tingkat kota dari jaringan pengunjung lewat `request.cf`, tidak disimpan). Urutan: kota pilihan manual, lalu lokasi otomatis dari Worker, lalu isian "Dari mana?", lalu lokasi perangkat, lalu Tambun.
- Pembacaan gagal lebih dari 40 menit: tampilan kembali cerah dan diberi label "Cuaca belum terbaca". Cuaca dimuat ulang tiap kali tab kembali aktif atau jaringan kembali.
- Kode hujan dari Open-Meteo tanpa curah hujan (di bawah 0,1 mm) dianggap mendung, bukan hujan.
- Tombol "Cuaca" di menu: menampilkan lokasi, sumbernya, dan data mentah; pengunjung bisa melaporkan cuaca yang benar (berlaku 3 jam) atau mengganti kota. Data Open-Meteo adalah model, jadi hujan lokal kecil bisa meleset. Koreksi manual untuk itu.
- Perbaikan lanjutan: perkiraan lokasi dari jaringan bisa salah total (pengunjung dengan VPN atau relay terbaca di Ashburn, Amerika). Sekarang isian "Dari mana?" yang tersimpan didahulukan (dicoba seluruh teks, lalu tiap katanya, jadi "Tambun Bekasi" tetap ketemu), perkiraan jaringan hanya fallback, dan diabaikan kalau zona waktunya beda dengan perangkat. Pilihan kota manual dari tombol Cuaca tetap paling utama.

## Ngobrol dengan agen: bidang dan ingatan
- Klik agen lalu ngobrol: Worker `/tanya` menerima `riwayat` (maks 4 giliran) dan `ingat` (maks 6 fakta pendek), semuanya dibersihkan dan dianggap data, bukan perintah. Prompt agen memuat bidang dan topik keahliannya (`tugas`, `cari`).
- Ingatan disimpan di browser pengunjung (`localStorage` kunci `kampus.ingat`), per agen: beberapa giliran terakhir dan fakta sederhana (nama, asal, kesukaan). Tidak ada yang disimpan di server.
- Jatah AI: 12 pertanyaan per pengunjung per hari (staf 60), 400 per hari untuk semua. Perlu dicek kalau kuota Groq berubah.
- Saat AI tidak tersedia, `src/pakar.js` menjawab sesuai bidang agen dan merujuk ke warga yang lebih ahli, bukan celetukan acak. Bank tips per bidang ada di `BIDANG` dan boleh ditambah.
- Balon obrolan yang berdekatan otomatis disusun ke atas supaya tidak saling menimpa.

## OB, pantry, dan hewan kampus
- `src/ob.js`: tiga OB (gelas, sapu, sampah) bekerja jam 06.30 sampai 19.30. Orang yang selesai duduk meninggalkan gelas di meja atau membawanya sendiri ke pantry kafe dan mencucinya. OB gelas mengumpulkan sisanya (maks 3 sekali jalan) dan mencucinya di pantry. OB sapu berkeliling jalan setapak, OB sampah memungut sampah dan mengosongkan bak.
- Pantry (wastafel, rak piring, cangkir, sendok) dan meja makan ada di Kafe dan Asrama. Bendanya `pantry` dan `mejaMakan` di `dalam.js`.
- Hewan: 4 kucing dan 3 anjing berkeliaran sendiri, kucing tidur malam hari, anjing kadang mengikuti orang. Tambah hewan lewat `HEWAN_DAFTAR`.

## Musik latar, Kafe Taman, dan lantai 2 kafe
- `src/suara.js`: 12 lagu dibuat langsung di browser dari data nada (tanpa berkas audio). Isinya melodi domain publik (Oh! Susanna, Ode to Joy, Greensleeves, Canon in D, Amazing Grace, Für Elise, Wiegenlied Brahms, Auld Lang Syne) dan 4 gubahan asli kampus. Alat: seruling, gitar petik, marimba, piano, kotak musik. Lagu dipilih menurut jam dan cuaca, dekat atau di dalam kafe memutar set akustik. Judul lagu tampil di tooltip tombol Suara. Menambah lagu: tambahkan satu objek di `LAGU`, dan hanya pakai melodi domain publik atau karya sendiri (tes mensyaratkan judul memuat "domain publik" atau "gubahan asli").
- Setiap ruangan punya pintu keluar di dinding kiri (berjalan ke pintu atau tombol Periksa). Kafe punya tangga ke lantai 2 (`kantin2`): panggung band, rak dan sofa baca.
- `src/musik.js`: Kafe Taman (gedung `kafetaman`, halaman payung warna-warni, balon, bendera, panggung) dengan dua pemusik live pukul 10.00 sampai 21.00 saat tidak hujan.

## Taman dan kawasan industri
- Beringin besar di kuadran tenggara taman (`BERINGIN` di `dunia.js`) dengan empat tikar piknik. Sebagian warga yang ke taman memilih piknik di sini. Pohon lain memakai sembilan ragam (bulat, cemara, palem, berbunga merah muda, musim gugur, hijau kebiruan) dan tiga ukuran.
- Tiap pabrik (EA Pro, LearnHub, Portofolio) punya ahli (`PEMANDU` di `jelajah.js`). Saat pengunjung masuk, ahli menyapa dan menawarkan penjelasan, ketuk ahli untuk mendengar tiga penjelasan bertahap. Teks penjelasan ada di `PEMANDU`, perbarui bila platform berubah. Tautan repo pengelola tidak ditampilkan.

## Roadmap 3 dan 4: prodi baru, gedung timur, tur, acara BEM
- Agen baru Nisa (Kaprodi Pendidikan dan Pelatihan) dan Adit (Kaprodi Kesehatan Masyarakat), 40 agen dan 40 rumah. Gedung baru: Pendidikan dan Pelatihan, Kesehatan Masyarakat, Ruang Hening (tempat tenang lintas keyakinan), dan GOR Kampus di lahan timur.
- Tur Ayu kini singgah di semua gedung baru (16 pemberhentian tambahan).
- Papan Pengumuman memuat acara bulanan BEM yang bergilir menurut minggu dalam bulan (bazar, seminar, turnamen, kampus bersih).
- Halte di jalan timur dan bus kampus yang bolak-balik, berhenti 6 detik di halte.
- Jadwal kuliah Senin sampai Jumat (08.00 sampai 10.30, 13.00 sampai 15.30): dosen pengajar menuju gedungnya dan berkegiatan "mengajar kelas"; ada di Papan Pengumuman.
- Taman dirapikan: zona di depan pintu semua gedung bebas pohon, lampu, dan bangku; tukang taman berdiri di samping tanaman dan menyiram ke arahnya.
- Gedung Outsourcing dan Fasilitas (markas OB, petugas taman, satpam) di utara kampus, TPS di sebelahnya (`src/kebersihan.js`). Enam OB, petugas TPS, dan satpam siang. OB sampah menyetor ke TPS tiap tiga bak. Truk sampah datang Senin sampai Sabtu pukul 07.30 dan 15.00 lewat jalan utara, petugas TPS memuat, lalu truk pergi. Gelas yang tak terambil 90 detik disapu otomatis.
- Interior bertema dan berukuran mengikuti gedung (`L` dan `D` di `RUANG`), dengan `figuran` (staf dan pengunjung tetap) yang bisa disapa: Klinik, Kesmas, Ruang Trading EA Pro (papan saham dan meja trading), Teknik, GOR, Gym, Koperasi, Outsourcing.
- Gedung Rapat Utama bisa dijelajahi (pintu keluar, mimbar, meja peserta). Pemain tertahan oleh mobil, bus, truk, dan warga di petak tujuan.

## Ayu paham kampus
- Tiap pertanyaan ke Ayu membawa ringkasan fakta terbaru (`faktaAyu` di `ayu.js`): jam dan cuaca, notulen rapat terakhir lengkap dengan peserta, tugas dan pemeriksaan, dosen yang cocok dengan pertanyaan beserta lokasinya sekarang, gedung yang disebut, dan pengumuman hari ini. Worker `/tanya` dengan `agen: 'ayu'` memakai fakta itu sebagai data, menjawab sendiri dengan gaya santai, dan tidak memanggil agen lain. Ayu juga ingat obrolan dengan pengunjung. Tanpa AI, jawaban aturan tetap menjelaskan notulen dan merujuk ke dosen yang tepat.

## Rapat dadakan (diperbarui)
- Semua dosen dipanggil (kecuali yang sedang dikendalikan dan Ayu), bukan hanya yang nyambung topik.
- Spanduk rapat dadakan bisa diklik: membuka daftar hadir live (menuju / sudah hadir / belum).
- Setelah rapat selesai (atau tombol "Akhiri rapat dan buat rencana"), Worker menyusun notulen: pembahasan per dosen, putusan, ringkasan, dan rencana (tugas, PIC, tenggat). Tersimpan di KV `dadakan:riwayat`.
- Notulen dadakan muncul di panel Notulen; rencana lengkap hanya untuk staf lewat `GET /dadakan/rencana` (token staf). Worker deploy otomatis saat merge.

## Pengelolaan sampah (diperbarui)
- OB memungut sampah ke tong kecil, lalu menyetor ke kontainer di pinggir jalan (10 kontainer, terisi bertahap).
- Tiga truk sampah berangkat Senin sampai Sabtu pukul 07.00 dan 13.00 (menyusul tiap 15 menit), mengangkut kontainer terpenuh lewat jalan raya, lalu bongkar di TPS.
- TPS di pojok tenggara (jauh dari keramaian), berpagar dengan gerbang, punya tempat daur ulang, tumpukan sampah, beko yang memindahkan sampah ke tungku pembakaran, petugas pemilah dan petugas pembakaran.
- Parkir belakang kampus (45,3) terpisah dari TPS.
- Uji cepat: tambahkan `?truk=1` ke alamat situs.

## Fitur ala Sims (pengunjung)
- Halte: 13 halte (depan kampus, belakang kampus, taman, kafe taman, gedung rapat utama, tiga kawasan industri, kawasan PT, perumahan, GOR, auditorium, timur) terpasang otomatis di jalan raya. Dekati halte, tekan "Naik bus", pilih tujuan.
- Mobil: pilih model (city car, SUV, sport, matic, pickup) dan warna saat masuk; bisa diganti lewat tombol Mobilku. Pilihan tersimpan di peramban. Dekati mobil, tekan "Naik mobilku", pilih tujuan; mobil tertinggal di tujuan.
- Dekat kolam atau kandang burung: kasih makan. Dekat bangku: duduk (gerak untuk berdiri).
- HP: undang warga datang (telepon) atau buka chat WA. Warga yang sedang rapat menolak; undangan berakhir 90 detik setelah tiba.

## Kawasan timur (perluasan peta)
- Peta diperlebar ke timur (W=144): jalan lingkar timur baru, dua parkiran luas (Parkir Timur 1 dan 2), danau taman dengan gazebo, padang piknik, hutan kota, dan plaza tenggara dengan air mancur. Halte baru di tiap area.

## Daftar penduduk
- Tombol "Daftar penduduk" (di atas deretan nama) dan menu Penduduk: nama, jabatan, dan kegiatan terkini seluruh dosen, petugas, dan mahasiswa. Tombol 📍 menyorot orangnya di peta.
- Dosen dan staf yang pernah dibuka profil atau chatnya jadi "kenalan" (tersimpan di peramban) dan bisa diundang lewat telepon atau dichat lewat WA. Yang belum dikenal terkunci.
- Figuran di ruangan memakai nama orang, bukan sebutan generik.

## Lalu lintas dan kendaraan darurat
- Mobil jalan raya kini bersimulasi: menjaga jarak, tidak saling menembus, dan berhenti di lampu merah. Lampu dan rambu (batas kecepatan, P, STOP) terpasang di persimpangan jalan raya utama; siklus lampu 30 detik.
- Bus, truk sampah, mobil pengunjung, dan unit darurat mengikuti aturan yang sama (macet lebih dari 6 detik: dipersilakan lewat pelan agar tidak buntu).
- Mobil pengunjung diparkir otomatis (valet) di tempat parkir resmi terdekat (Parkir Timur 1 dan 2), tidak di tengah jalan. Lokasi mobil tampil di panel Mobilku.
- Pos darurat di timur laut: 1 ambulans, 1 pemadam, 1 polisi. Acak tiap 3 sampai 6 menit terjadi kecelakaan (dua mobil bertabrakan, lalu lintas mengantre) atau kontainer sampah terbakar; unit berangkat, bekerja sekitar 22 detik, lalu pulang. Uji cepat: `?darurat=tabrakan` atau `?darurat=api`.
- Sembilan ruangan tematik terakhir (hotel, RnD, perpustakaan, lab data, siber, museum, auditorium, media, wirausaha) kini lebih luas, berperabot sesuai fungsi, dan berisi tiga sampai empat orang bernama.

## Perbaikan kota (PR 4)
- Pencarian skill harian: cron GitHub 08.43 sering tidak jalan, jadi Worker memanggil workflow dengan `tugas=skill` bila hari ini (WIB) belum ada pencarian. Tugas ini hanya menjalankan pencarian dan peninjauan skill, bukan rapat.
- Bus kampus: dua bus berkeliling semua halte (rute lewat jalan aspal), berhenti sebentar di tiap halte, patuh lampu merah dan menjaga jarak. Penumpang memilih tujuan lalu menunggu di halte sampai bus berhenti di situ.
- Bundaran di jalan raya timur (tugu dan air mancur di tengah). Mobil jalan raya membelok mengelilingi pulau. Trotoar tidak lagi menutupi jalan, diganti zebra cross.
- Dosen yang bepergian jauh antara rumah dan kampus naik mobil (jalan ke mobil, menyetir, lalu jalan lagi).
- Pos darurat bisa diklik (Komandan, damkar, paramedis, polisi). Kebakaran kontainer digambar lebih besar, warga sekitar panik dan menjauh.
- Sentra Ibadah (masjid, gereja, pura, vihara) di timur. Tiap penduduk punya agama yang tetap (dari id) dan menjalankan jadwalnya: salat lima waktu dan Jumat, ibadah Minggu dan misa Sabtu, tri sandhya, puja bakti. Tambah tautan perpustakaan di `PERPUS_TAUTAN` (dalam.js).

### Rumah ibadah (PR 7)
- Interior tiap rumah ibadah dibuat sesuai tradisinya: masjid (mihrab, mimbar, saf sajadah, bedug, rak Quran, tempat wudu), gereja (altar, salib, bangku, kaca patri, organ, lilin), pura (padmasana, sesajen, gamelan, kulkul), vihara (altar Buddha, dupa, bantal meditasi, lonceng, lampion).
- Peta diperluas ke timur (W=204) jadi "Sentra Ibadah": keempat rumah ibadah berselang-seling utara/selatan jalan raya, jarak antar-bangunan >= 14 petak (dicek di tests/smoke.mjs). Jalan lingkar timur tetap di x=140, ada jalan lingkar baru di tepi timur dan dua halte bus baru.

## Armada bus dan kereta api (PR 8)
- Bus kampus sekarang 4 armada, tersebar rata di rute yang mengelilingi semua halte, sehingga waktu tunggu penumpang jauh lebih singkat.
- Peta diperluas lagi ke timur (W=224). Di tepi timur ada rel kereta api membujur utara-selatan, Stasiun Kereta Api (bisa dimasuki: loket, ruang tunggu, Kepala Stasiun, Petugas Tiket, Masinis), peron beratap, dan perlintasan sebidang dengan jalan raya utama.
- Kereta datang bergantian dari utara dan selatan tiap 1-2 menit, melambat, berhenti 9 detik di stasiun, lalu lanjut. Tidak ada yang perlu dijalankan manual: semuanya diatur `src/kereta.js`.
- Palang kereta: sekitar 4 detik sebelum kereta tiba palang turun, lampu merah berkedip bergantian, dan semua mobil di jalan raya berhenti di belakang garis; palang naik lagi setelah ekor kereta lewat. Jalan lain tidak memotong rel, jadi hanya ada satu perlintasan.
- Parameter `?kereta=1` pada URL mempercepat kemunculan kereta untuk uji coba.

## Program Kampus (PR 9)
Semua kegiatan di `src/program.js` dihitung otomatis dari tanggal dan data yang sudah ada (agen, skill, rapat), tanpa perawatan manual. Menu "🎓 Program" menampilkan:
- **Peringkat divisi** pekan ini (rapat, temuan skill, kegiatan) dan **poin kontribusi** per penduduk.
- **Kuliah umum** sore hari kerja di Auditorium, topiknya dari skill terbaru; hari Kamis diisi kuliah tamu dari kampus mitra (materi ditulis di kode, bukan diambil dari luar). Catatannya masuk menu Notulen.
- **Klub**: baca (perpus), riset (RnD), olahraga (lapangan), seni (taman hijau); anggota berkumpul sesuai jadwal.
- **Pasar akhir pekan** di lapangan (Sabtu, Minggu, dan tiap hari saat Pekan Kreatif) dengan 6 lapak dan tombol beli.
- **Perjalanan kereta**: beberapa penduduk berangkat dari stasiun, hilang dari peta beberapa jam, lalu pulang membawa oleh-oleh topik. Ayu menyambut tamu di peron pagi dan sore.
- **Inkubator ide** (skill baru menjadi usulan, dinilai dosen, yang lolos dapat ruang dan anggaran), **mentoring** (Rabu 15.00 di Kafe Taman), **kemampuan divisi** dari skill, dan **rapor bulanan** Prof. Fesa dengan rekomendasi otomatis.
- **Hari besar** dihitung otomatis (hijriah dari Intl, Paskah dengan rumus Meeus, Nyepi/Waisak/Imlek dari fase bulan, plus tanggal tetap): kuliah libur, umat beribadah pagi hari, perayaan bersama lintas agama jam 16.00, umbul-umbul di tiang lampu.
- **Musim akademik** (UAS, libur, wisuda, orientasi, Pekan Kreatif) mengubah jadwal dan dekorasi.
- **Jam sibuk** (06.30-08.30 dan 16.30-18.30 hari kerja): lalu lintas padat merayap dan polisi mengatur di bundaran.
- Parameter `?tgl=YYYY-MM-DD` mengubah tanggal simulasi untuk uji coba.

## PR 10: Bis di pinggir jalan, penumpang, dan adegan TKP
- Bis, ambulans, polisi, dan damkar hanya memakai jalan umum (`JALAN_UMUM` di `src/darurat.js`), tidak lagi lewat lahan parkir atau halaman rumah.
- Halte otomatis menempel ke sel jalan terdekat; bis berhenti di tepi jalan, penumpang menunggu, naik, dan turun.
- Kecelakaan: kerucut dan pita pembatas, petugas mengatur lalu lintas, olah TKP, tandu dibawa ke ambulans. Kebakaran: selang, semprotan air, area dibatasi.

## PR 11: Barista, pelayan, dan piring kotor
- Kafe Kampus dan Kafe Taman punya barista di balik bar; kafe juga punya pelayan yang berkeliling mengangkat gelas dan piring.
- Gelas dan piring kotor muncul di meja ruangan sesuai jumlah orang di dalam, lalu dibersihkan pelayan (kafe) atau OB gelas (ruangan lain). Tidak ada lagi gelas statis di meja yang tampak seperti sisa.

## PR 12: Perbaikan bug dari laporan warga
- Kerumunan disebar melingkar; kalimat anak yang sudah pulang dihapus; pelayan kafe mengantar minuman dan mengangkat piring; barista berpindah ke sisi bar yang terbuka; tangga lantai 2 lebih besar dan berpapan.
- Pemusik di panggung memakai sprite yang sama dengan warga lain.
- Jalur pejalan kaki memilih zebra cross, tidak menyeberang sembarang. Penumpang menunggu di halte, bukan di jalan; bis memakai lajur absolut dan menepi di halte.
- Jalur batu sepanjang y=41 dibatasi di kampus barat; pohon acak di depan Gedung Rapat Utama dihapus; tempat sampah di samping bangku; kereta digambar setelah rel; lencana rumah ibadah lebih dekat ke atap.

## PR 13: Sensus warga, pedagang keliling, Balai Warga, penumpang kereta
- Semua penduduk non-agen (anak, pelari, petugas, pedagang) punya nama pribadi, pekerjaan, dan alamat rumah. Ringkasan sensus tampil di Daftar penduduk.
- Pedagang keliling bernama (cilok, es teh, bakso, jamu, kopi sepeda) berkeliling antar titik ramai pukul 08.00 sampai 17.30, berteriak, dan dihampiri warga yang sedang santai.
- Balai Warga (gedung serba guna) dengan ruangan sendiri; acara mingguan: senam, arisan RW, latihan pentas, posyandu, pertemuan lintas agama.
- Penumpang komuter bernama menunggu di peron, naik saat kereta berhenti, dan yang turun berjalan ke tempat tujuan.

## PR 14: Polisi, pemadam, dan rumah sakit terpisah
- Pos Darurat Terpadu dibongkar. Kantor Polisi (Polsek), Rumah Sakit Kasih Sehat, dan Pos Pemadam Kebakaran berdiri sendiri, berjauhan, masing-masing dengan interior lengkap dan petugasnya.
- Unit (patroli, ambulans, damkar) parkir di halaman gedungnya, lalu berangkat lewat jalan raya terdekat. Salib merah, bintang polisi, dan menara pemadam menandai gedungnya.

## PR 15: Lebar jalan seragam
- Jalan raya utama menyempit dari 4 menjadi 2 petak, sama dengan jalan lain: satu lajur per arah dengan garis tengah. Trotoar, jalan masuk rumah, perlintasan kereta, bundaran, dan lampu lalu lintas mengikuti.
- Unit darurat berhenti di lajur kejadian di belakang kerucut.

## Pembaruan terbaru (otomatis, tanpa perawatan manual)
- **Kawasan layanan darurat** (selatan peta): Polsek + Lapas, Rumah Sakit 2 lantai, Pos Damkar + lintasan lari/tenis/area latihan.
- **Sungai dan danau** di timur dengan jembatan di tiap jalan yang dilewati; **hidran** per blok jalan.
- **Warga baru**: 10 keluarga pindahan, satu tiap 2 hari mulai 2026-12-25 (jadwal dari tanggal), masing-masing punya rumah di Perumahan Tepi Sungai, tempat kerja, dan tercatat di sensus. Menambah warga: tambah entri di `PINDAHAN_DAFTAR` (src/sensus.js) dan rumah kosong di dunia.js.
- Mobil berhenti bila ada orang menyeberang di aspal.

- Jalur jalan raya: tiap arah 1 baris (y 32 dan 33), mobil lebar 0,96 sehingga tidak tumpang tindih; bis di y 32,5/33,5.
- Halte baru: Stasiun Kota, Polsek dan Lapas, Rumah Sakit, Pos Damkar.
- Petugas darurat memakai sprite ukuran normal; 9 petugas dinas bergantian jaga di kantor (di dalam) dan bertugas di lapangan (patroli, latihan, cek hidran, taman RS).
- Interior polsek (tanpa jeruji), damkar, RS lt1/lt2, balai, auditorium diperbesar. Wisuda berlangsung di Auditorium (event `dalam`), bukan di lapangan.
- Semua jalan raya diperlebar dari 2 ke 4 petak (fungsi lebarkanJalan di dunia.js): trotoar sejajar digeser ke luar, petak yang terhalang bangunan tidak dilebarkan. Jalan raya utama y 31 sampai 34, lajur mobil di y 32 dan 34.
- Lampu lalu lintas hanya di 5 persimpangan jalan utama. Semua jalan utama punya trotoar di kedua sisi (menyeberang jalan tegak lurus = zebra). Perabot (pohon, bangku, lampu taman) yang menghalangi jalan atau trotoar dibuang.
- Perumahan Dosen: deret utara digeser ke y39 dan semua rumah digeser agar ada ruang trotoar; jembatan ikut selebar jalan; tong sampah minimal 8 petak dari bangku; penumpang tanpa label di halte dan peron dihilangkan; semua orang di jalan diberi label nama dan peran.
- Perumahan tepi sungai dan rumah blok y66 digeser ke y68 dan y84; jalan tembus x47 antara rumah dosen diganti lorong pejalan; parkir ambulans, damkar, polsek dikecilkan dan diberi akses ke jalan raya; parkir dinas polisi disambung ke jalan; GOR digeser dekat parkir timur dan halte GOR dihapus; Lab RnD digeser 1 petak ke kanan; bis di lajur sisi jalan 4 petak; trotoar di tengah persimpangan, baris ganda, dan serpihan dibuang.

- Rapikan-4: pelebaran jalan menjembatani aspal yang sudah ada (avenue dan jalan y50/y63 kini 4 petak), trotoar paralel dalam jalur dihapus, GOR disesuaikan dengan sisa lahan (x100 w18 h10).

- Mobil dekoratif di slot parkir tamu x39/x41 (menempel Lab RnD) dihapus; tes jadwal kuliah tidak lagi gagal di hari libur.

- Rapikan-5: Kawasan PT satu lajur memanjang (PT_DASAR 5, lajur x54, pitch 5, maks 11 baris tambahan); rute mobil dosen lurus sepanjang jalan (biaya tikungan); mobil dosen tidak ngobrol/bicara saat menyetir; mobil komuter parkir di aspal tujuan lalu pulang ke garasi (tidak hilang); pulau trotoar di tengah jalan dibuang; gedung yang menempel aspal ditipiskan satu petak.

- Rapikan-6: PT dikecilkan jadi 3x3 di lajur x55 (tidak menutupi jalan), PT II selalu 11 baris, Kawasan PT III (8 lahan, deret memanjang di selatan jalan lingkar y125); ambulans parkir tidak tumpang tindih (slot unit 131.9, dekor tengah dihapus); trotoar/zebra di inti persimpangan dan trotoar terapit aspal dibuang.

- Kapasitas pemeriksaan skill dinaikkan dari 14 ke 74 (batas Perumahan Mahasiswa II di peta); catatan "Kost penuh" lama dihapus dari skills.json.
