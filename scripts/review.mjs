// Pemeriksaan harian sebelum ACC. Usulan dari Raka didahulukan.
import { baca, simpan, tulisDaftar } from './aturan.mjs';
import { adaKunci } from './groq.mjs';
import { periksaSkill } from './periksa.mjs';
process.env.KUOTA_KATEGORI = 'review';

if (!adaKunci()) { console.log('GROQ_API_KEY belum dipasang, dilewati.'); process.exit(0); }
const agen = await baca('data/agents.json');
const daftar = await baca('data/skills.json', []);
// aturan baru: hanya yang berbahaya yang ditolak. Yang dulu ditolak tanpa bahaya (selain catatan lisensi) diperiksa ulang satu kali.
for (const s of daftar) if (s.status === 'ditolak' && !s.migrasi && s.risiko !== 'tinggi' && (s.ulasan || []).length && s.ulasan.filter(u => u.id !== 'arya').every(u => u.aman)) { s.status = 'diusulkan'; s.migrasi = true; s.tunda = false; }
const pending = daftar.filter(s => s.status === 'diusulkan' && !s.tunda).sort((a, b) => (b.sumber === 'raka') - (a.sumber === 'raka')).slice(0, 3);
for (const s of pending) {
  try { if (!(await periksaSkill(s, agen, daftar))) { console.log('Kost penuh, pemeriksaan ditunda.'); break; } }
  catch (e) { console.log(`::warning::Pemeriksaan ${s.repo} ditunda: ${e.message}`); }
}
await simpan('data/skills.json', daftar);
await tulisDaftar(agen, daftar);
