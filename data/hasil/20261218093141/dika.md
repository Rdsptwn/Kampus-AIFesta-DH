## 1. Tujuan
- Memudahkan integrasi repo mahasiswa ke sistem AIFesta.
- Menjamin keamanan data dan kontrol akses.

## 2. Endpoints
| Method | Endpoint | Deskripsi | Otorisasi |
|--------|----------|-----------|-----------|
| POST | /api/repo | Tambah repo mahasiswa | JWT + role `admin` |
| GET | /api/repo/{id} | Ambil detail repo | JWT |
| PUT | /api/repo/{id} | Update repo | JWT + role `admin` |
| DELETE | /api/repo/{id} | Hapus repo | JWT + role `admin` |

## 3. Autentikasi
1. **Login** → `/auth/login` → kembalikan JWT (expires 1h).
2. **Refresh Token** → `/auth/refresh` → kembalikan token baru.
3. **Header**: `Authorization: Bearer <token>`.

## 4. Validasi Input
- `nama_repo`: string, 3-50 karakter.
- `url_git`: regex https?://.+
- `jurusan`: string, kode 2-4 huruf.

## 5. Error Handling
- 400: Bad Request – detail field error.
- 401: Unauthorized – token tidak valid.
- 403: Forbidden – akses tidak diizinkan.
- 404: Not Found – repo tidak ada.
- 500: Internal Server Error.

## 6. Logging
- Log setiap request ke `repo_audit.log` dengan: timestamp, user_id, method, endpoint, status.

## 7. Backup & Retention
- Backup DB setiap 6 jam.
- Retain data repo selama 1 tahun.

## 8. Kontrol Akses
- `admin`: CRUD.
- `mahasiswa`: hanya `GET` repo sendiri.

## 9. Penutup
- Semua data disimpan di database PostgreSQL terenkode.
- Pastikan SSL aktif di semua endpoint.
- Lakukan audit keamanan setiap 3 bulan.
