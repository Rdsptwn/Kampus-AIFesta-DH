# Laporan pengecekan bug tumpang tindih (24 Des 2026)

Pengecekan otomatis: tabrakan gedung, gedung di atas aspal, perabot saling menimpa atau keluar dinding di semua ruangan, orang berdiri di dalam perabot, pohon dan sampah di jalan.

## Ditemukan dan diperbaiki
| Area | Masalah | Perbaikan |
|---|---|---|
| Lab RnD | dua lab bertumpuk, mesin kopi menimpa meja, papan menimpa tanaman | lab dipindah, meja dan tanaman digeser |
| Pos Darurat | lemari obat di luar dinding | dihapus yang kedua |
| Stasiun | papan keluar dinding | digeser |
| Lab Siber | papan menimpa dua server, meja menimpa tanaman | server dan meja digeser |
| Perpustakaan, Lab Data, Lobi Hospitality, Asrama | tanaman menimpa meja atau papan | tanaman/papan digeser |
| Auditorium | dua meja rapat besar bertumpuk, tanaman menimpa papan | meja dan tanaman digeser |
| Inkubator Bisnis | dua mahasiswa berdiri di dalam mesin kopi dan meja rapat | posisi dipindah |
| Peta luar | satu pohon di tengah aspal (52,80) | dihapus |
| Kendaraan | bis, damkar, polisi, ambulans lewat lahan parkir dan halaman rumah, unit darurat di jalur lawan | hanya lewat jalan umum, parkir TKP di sisi jalur sendiri, jalur ditutup kerucut |
| Bis | berhenti di tengah jalan tanpa penumpang | berhenti di tepi, penumpang menunggu, naik, turun |
| Gelas dan piring | gelas statis di semua meja seperti sisa, tidak ada yang membersihkan | gelas statis dihapus; kotor muncul sesuai jumlah orang, diangkat pelayan (kafe) atau OB (ruangan lain) |
| Kafe | tidak ada penjaga di Kafe Taman | barista dan pelayan ditambahkan |

## Tidak ada masalah
Tidak ada gedung yang saling tumpang atau berdiri di atas aspal.

## Belum bisa dicek
- Posisi mobil parkir terhadap garis parkir (perlu lokasi persis dari screenshot).
- Petak aspal kosong di sekitar Pabrik LearnHub.
- Bentrok lapak pasar dengan acara Wisuda BEM di lapangan.
- Data cuaca asli (jaringan tes memblokir Open-Meteo).
