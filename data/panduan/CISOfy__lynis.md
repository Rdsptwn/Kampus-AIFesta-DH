# Panduan Singkat Penggunaan Lynis

Ditulis oleh Naufal. Sumber ide: [CISOfy/lynis](https://github.com/CISOfy/lynis) (lisensi GPL-3.0); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Gunakan sebelum dan sesudah deploy, rutin tiap bulan, atau bila ada perubahan konfigurasi penting.

## Langkah
1. 1. Install Lynis di server target
2. 2. Jalankan "lynis audit system" untuk audit lengkap
3. 3. Periksa laporan & rekomendasi hardening
4. 4. Terapkan perbaikan yang disarankan
5. 5. Lakukan audit ulang untuk konfirmasi

## Waspada
- 1. Jangan terlewatkan update Lynis
- 2. Hati‑hati pada perubahan konfigurasi kritis
- 3. Pastikan backup data sebelum hardening
