# SOP Pelaporan Masalah Repository Mahasiswa

## 1. Tujuan
Menyusun prosedur standar bagi tim dan mahasiswa untuk melaporkan, menindaklanjuti, serta menutup masalah yang terkait dengan repository mahasiswa (repo).

## 2. Ruang Lingkup
- Semua repository mahasiswa yang dikelola di platform GitHub/GitLab.
- Masalah meliputi: akses, merge conflict, CI/CD, hak kepemilikan, dan integrasi dengan sistem kampus.

## 3. Proses Pelaporan
1. **Identifikasi Masalah** – Mahasiswa atau staff mencatat detail: nama repo, tanggal, deskripsi singkat, screenshot (jika perlu).
2. **Buat Ticket** – Gunakan sistem ticket (Jira/Trello) dengan label **`Repo‑Issue`**.
3. **Isi Formulir** – Template: 
   - *Judul*: [Repo] <nama repo> – <keterangan singkat>
   - *Deskripsi*: detail langkah reproduksi, hasil error, log.
   - *Attachment*: screenshot, log.
4. **Tandai Pihak Terkait** – @repo‑maintainer, @IT‑Support, @Kaprodi‑Ekonomi.
5. **Prioritas** – Berdasarkan dampak: High, Medium, Low.

## 4. Penanganan
| Tahap | Tugas | Pihak | Deadline |
|-------|-------|-------|----------|
| 1 | Verifikasi | IT‑Support | 2 jam |
| 2 | Analisis & Rekomendasi | Repo Maintainer | 24 jam |
| 3 | Implementasi | Developer | Sesuai rencana |
| 4 | Uji & Validasi | QA | 2 hari |
| 5 | Penutupan | Ticket Owner | 1 hari |

## 5. Komunikasi
- Update status setiap 12 jam.
- Komunikasi via email & channel Slack #repo‑issues.
- Catat semua keputusan di komentar ticket.

## 6. Dokumentasi
- Setiap tiket disimpan di folder **`Repo Issues Log`**.
- Data statistik (jumlah tiket, waktu resolusi, kategori) diolah setiap bulan.

## 7. Penutup
Setelah tiket ditandai **Closed**, lakukan review singkat 1 hari untuk memastikan tidak ada back‑up.

---

**Catatan**: Semua anggota tim harus mengikuti SOP ini. Jika ada perubahan, update di dokumen ini dan beri tahu semua pihak.
