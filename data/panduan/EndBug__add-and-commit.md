# Add & Commit GitHub Action

Ditulis oleh Prof. Raka. Sumber ide: [EndBug/add-and-commit](https://github.com/EndBug/add-and-commit) (lisensi MIT); panduan ini ditulis ulang dengan kata sendiri.

## Kapan dipakai
Saat workflow menghasilkan perubahan otomatis, seperti linting atau docs update

## Langkah
1. 1. Tambah langkah Action dengan uses: EndBug/add-and-commit@v10
2. 2. Tentukan argumen git add pada with
3. 3. Set nama user dan email di env
4. 4. Jalankan workflow
5. 5. Periksa commit otomatis

## Waspada
- Pastikan akses token memiliki write permissions
- Perubahan tidak dapat di-rollback tanpa backup
- Gunakan versi Action yang stabil
