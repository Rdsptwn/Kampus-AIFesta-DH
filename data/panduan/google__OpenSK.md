# Panduan Penggunaan OpenSK di Kampus

Ditulis oleh Ghani. Sumber ide: [google/OpenSK](https://github.com/google/OpenSK) (lisensi Apache-2.0); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Gunakan saat mengimplementasikan autentikasi FIDO pada sistem IoT kampus

## Langkah
1. 1. Siapkan modul OpenSK di server Rust
2. 2. Konfigurasikan protokol FIDO U2F atau FIDO2 sesuai kebutuhan
3. 3. Hubungkan kunci keamanan ke perangkat IoT
4. 4. Uji proses login dengan kunci
5. 5. Pantau log keamanan secara berkala

## Waspada
- 1. Pastikan firmware kunci keamanan up-to-date
- 2. Hindari penyimpanan kunci secara tidak aman
- 3. Verifikasi sertifikat FIDO sebelum implementasi
