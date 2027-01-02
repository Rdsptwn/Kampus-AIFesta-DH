# Panduan Pakai Create Pull Request di GitHub Actions

Ditulis oleh Prof. Raka. Sumber ide: [peter-evans/create-pull-request](https://github.com/peter-evans/create-pull-request) (lisensi MIT); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Digunakan saat workflow otomatis menghasilkan perubahan kode yang perlu direview

## Langkah
1. 1. Tambah aksi di file workflow
2. 2. Atur branch target dan judul PR
3. 3. Beri token akses (seperti GITHUB_TOKEN)
4. 4. Jalankan workflow
5. 5. Review dan merge PR yang dibuat

## Waspada
- Pastikan token punya hak write
- Jangan overwrite commit yang penting
- Hindari PR duplikat dengan cek branch
