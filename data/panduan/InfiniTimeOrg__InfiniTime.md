# Panduan Penggunaan InfiniTime Firmware

Ditulis oleh Ghani. Sumber ide: [InfiniTimeOrg/InfiniTime](https://github.com/InfiniTimeOrg/InfiniTime) (lisensi GPL-3.0); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Digunakan saat prototyping smartwatch, testing fitur, atau pengembangan aplikasi wearable

## Langkah
1. 1. Siapkan board Pinetime dan hubungkan ke PC.
2. 2. Clone repo InfiniTime dan instal dependensi C++/FreeRTOS.
3. 3. Konfigurasi build dengan CMake, pilih target board.
4. 4. Build dan flash firmware ke Pinetime menggunakan segger J-Link.
5. 5. Verifikasi fungsi smartwatch lewat serial log.

## Waspada
- Periksa lisensi dan keamanan sebelum dipakai di luar kampus.
