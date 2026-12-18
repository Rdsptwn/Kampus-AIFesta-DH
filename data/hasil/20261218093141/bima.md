# Pengelolaan Repo Mahasiswa

## 1. Alur Masuk Repo
1. Mahasiswa minta akses via *form request* di portal.
2. Admin review dan verifikasi status mahasiswa.
3. Jika valid, repo otomatis ditambahkan ke *student‑repo* group.
4. Notifikasi dikirim ke mahasiswa dan admin.

## 2. Struktur Repo
- `README.md` : Info singkat.
- `CONTRIBUTING.md` : Panduan kontribusi.
- `LICENSE` : MIT.
- `src/` : Source code.
- `docs/` : Dokumentasi.

## 3. Integrasi Dashboard
- API endpoint: `/api/repos/{student_id}`
- Response: JSON list of repos.
- Auth: JWT bearer token.

## 4. API & Autentikasi
- `GET /api/repos` – list semua repo.
- `POST /api/repos` – buat repo baru.
- `DELETE /api/repos/{id}` – hapus repo.
- Token expiry: 24h, refresh endpoint `/api/refresh`.

## 5. SOP Pelaporan Masalah
1. Mahasiswa kirim tiket via portal.
2. Admin cek status repo.
3. Jika issue, buka *GitHub issue* dan beri label `student‑issue`.
4. Tindak lanjuti dalam 48 jam.
5. Update tiket status.

## 6. Tim & Tugas
- **Mira**: Mockup halaman onboarding repo.
- **Kenzo**: Halaman integrasi repo pada dashboard.
- **Dika**: Draft panduan API & autentikasi.
- **Sinta**: Draft SOP pelaporan masalah.

# Catatan
- Semua repo berada di `github.com/aifesta/student-repos`.
- Backup otomatis tiap *push*.
- Gunakan *branch* `dev` untuk development, merge ke `main` setelah review.
