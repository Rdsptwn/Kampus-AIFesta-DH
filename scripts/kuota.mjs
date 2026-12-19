// Catatan jatah permintaan AI per hari (reset 00.00 UTC = 07.00 WIB, sama dengan Groq).
// Tiap jenis tugas punya jatah sendiri supaya satu jenis tidak menghabiskan yang lain.
// Kalau jatah utama habis, permintaan dialihkan ke model cadangan (lebih kecil tapi kuotanya jauh lebih besar), bukan gagal.
import { readFile, writeFile } from 'node:fs/promises';
export const JATAH = { rapat: 36, obrolan: 16, scout: 12, review: 18, perintah: 30 };
const berkas = 'data/kuota.json', hari = () => new Date().toISOString().slice(0, 10);
async function muat() { try { const d = JSON.parse(await readFile(berkas, 'utf8')); if (d.hari === hari()) return d; } catch {} return { hari: hari(), utama: {}, cadangan: {} }; }
export async function ambilJatah(kategori) {
  const d = await muat(), pakai = d.utama[kategori] || 0, ada = pakai < (JATAH[kategori] ?? 10);
  const kunci = ada ? 'utama' : 'cadangan'; d[kunci][kategori] = (d[kunci][kategori] || 0) + 1;
  try { await writeFile(berkas, JSON.stringify({ ...d, jatah: JATAH }, null, 1) + '\n'); } catch {}
  return ada ? 'utama' : 'cadangan';
}
