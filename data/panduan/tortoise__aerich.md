# Panduan Penggunaan Aerich

Ditulis oleh Dika. Sumber ide: [tortoise/aerich](https://github.com/tortoise/aerich) (lisensi Apache-2.0); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Gunakan saat membuat, mengubah, atau memulihkan skema database TortoiseORM di lingkungan produksi.

## Langkah
1. 1. Install Aerich via pip. 2. Buat file konfigurasi database. 3. Jalankan `aerich init` untuk inisialisasi. 4. Buat migrasi dengan `aerich migrate`. 5. Terapkan migrasi menggunakan `aerich upgrade`.

## Waspada
- Data sensitif tidak disimpan di database migrasi. Pastikan backup database terjadwal. Verifikasi hak akses sebelum menjalankan migrasi.
