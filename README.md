# Kampus AI AIFesta

Kampus virtual bergaya pixel. Agen AI berjalan di kampus, rapat, mengerjakan tugas, dan mencari skill baru. Bagian dari CV AIFesta DigitalHub.

Status: peta pixel, 18 warga (simulasi), dan suasana pagi sampai malam (WIB), otak agen, dan jadwal otomatis sudah dibuat. Otak aktif setelah secret `GROQ_API_KEY` dipasang.

## Arsitektur
    GitHub Actions (jadwal)
      -> script Node memanggil API LLM
      -> menulis data/*.json lalu commit
    Halaman pixel (GitHub Pages)
      -> membaca data/state.json
      -> menggambar agen berjalan, mengobrol, dan bekerja

Gerak jalan agen dihitung di browser (gratis, jalan terus).
"Pikiran" agen dibuat berkala oleh Actions (memakai kuota LLM).

## Struktur repo `kampus-ai`
Repo publik terpisah, supaya situs portofolio tidak ikut rusak kalau agen salah tulis.

    index.html            peta pixel
    src/                  kanvas, gerak, balon obrolan
    data/agents.json      profil dan tugas tiap agen
    data/state.json       posisi divisi, status, obrolan terbaru
    data/memory.json      ingatan tiap agen
    data/skills.json      katalog skill temuan (versi baca: data/SKILLS.md)
    data/journal/         notulen harian
    scripts/think.mjs     satu siklus berpikir
    scripts/scout.mjs     pencari talent dan skill
    .github/workflows/    jadwal otomatis

Halaman membaca state dari raw.githubusercontent.com, jadi data baru tampil tanpa deploy ulang (bisa tertunda beberapa menit karena cache).

## Menyambung ke situs AIFesta
Tambahkan kartu "Kampus AI" di bagian Karya, status "sedang dikerjakan", dengan tautan ke halaman kampus.

## Tampilan
- Peta pixel isometrik (3D semu), air mancur di tengah, parkir tamu, dan suasana dalam ruangan
- Pengunjung mengisi nama dan asal, datanya hanya disimpan di browser
- Gedung: Rektorat, Fakultas Ekonomi Bisnis dan Hukum, Fakultas Teknologi Kreatif dan Humaniora, Kantor Talent, Lab RnD, Taman
- Klik agen: lihat nama, divisi, tugas, obrolan terakhir
- Aset buatan sendiri atau berlisensi CC0
- Nyaman di layar HP

## Fitur dunia

- Peta isometrik yang bisa diputar (tombol ⟲ ⟳ atau Q/E), digeser, dan di-zoom.
- Interior ruangan dengan kursi, kopi, dan kegiatan para dosen. Dosen juga pulang ke rumah dan makan di kafe.
- Perumahan dosen, kost mahasiswa, dan kawasan PT untuk skill yang punya halaman web.
- Tamu disambut Ayu (Humas) lalu diajak tur ke tiap sektor.
- Notulen dan daftar mahasiswa punya tombol tutup (× atau Esc).

## Interaksi tamu

- Jalan sendiri dengan panah atau WASD (atau tombol arah di layar), lalu tekan Enter atau tombol Masuk di dekat pintu gedung.
- Tanya Ayu (Humas) soal orang, gedung, rapat, atau skill lewat tombol Tanya Ayu.
- Kafe punya teras luar. Karakter yang duduk atau berpapasan saling ngobrol dan menawarkan kopi.
- Kawasan Industri di selatan berisi pabrik EA Pro Investing, LearnHub, dan Portofolio.
