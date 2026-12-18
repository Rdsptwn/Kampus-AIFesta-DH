// Aturan bentuk data + pembantu bersama
import { readFile, writeFile } from 'node:fs/promises';

export const PUTUSAN = ['lulus', 'revisi', 'tolak'];
export const TEMPAT = ['gedung', 'kantin', 'taman', 'rektorat', 'rumah', 'lapangan', 'bem'];
export const STATUS = ['diusulkan', 'disetujui', 'ditolak', 'pensiun'];
export const teks = (v, maks) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, maks) : '');
export const baca = async (f, cadangan) => {
  try { return JSON.parse(await readFile(f, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT' && cadangan !== undefined) return cadangan; throw e; }
};
export const simpan = (f, d) => writeFile(f, JSON.stringify(d, null, 1) + '\n');
export const tidur = ms => new Promise(r => setTimeout(r, ms));
export const urlAman = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href.slice(0, 200) : ''; } catch { return ''; } };

export function cekState(s) {
  const salah = [];
  if (!s || typeof s !== 'object') return ['state bukan objek'];
  if (!Number.isInteger(s.siklus) || s.siklus < 0) salah.push('siklus');
  if (!Array.isArray(s.obrolan) || s.obrolan.length > 40 || !s.obrolan.every(o => teks(o?.id, 20) && teks(o?.teks, 320))) salah.push('obrolan');
  if (s.siklus > 0 && (!teks(s.tema, 200) || !PUTUSAN.includes(s.putusan))) salah.push('tema/putusan');
  if (s.aktivitas && (typeof s.aktivitas !== 'object' || Object.values(s.aktivitas).some(v => !TEMPAT.includes(v?.tempat)))) salah.push('aktivitas');
  return salah;
}
export function cekSkills(d) {
  if (!Array.isArray(d)) return ['skills bukan array'];
  return d.every(s => /^[\w.-]+\/[\w.-]+$/.test(s?.repo || '') && STATUS.includes(s.status)) ? [] : ['skills tidak sah'];
}

// versi baca untuk manusia
export async function tulisDaftar(agen, daftar) {
  const aman = s => String(s ?? '').replace(/[|<>\[\]\n]/g, ' ');
  const nama = id => agen.find(a => a.id === id)?.nama || id;
  const baris = daftar.map(s => `| [${s.repo}](https://github.com/${s.repo}) | ${nama(s.penemu || s.untuk)} | ${nama(s.untuk)} | ${aman(s.kegunaan)} | ${aman(s.manfaat)} | ${aman(s.sampai)} | ${s.lisensi} | ${s.status} | ${aman((s.ulasan || []).map(u => `${nama(u.id)}: ${u.aman ? 'aman' : 'BAHAYA'}, ${u.bermanfaat ? 'bermanfaat' : 'kurang manfaat'}`).join('; '))} |`);
  await writeFile('data/SKILLS.md', `# Daftar Mahasiswa (Skill)\n\nDiperbarui otomatis. Penilaian dibuat AI, cek sendiri sebelum dipakai.\nAlur: ditemukan dosen, diperiksa ahli bidang, keamanan, dan lisensi, lalu di-ACC Rektor.\n"pensiun": repo diarsipkan, hilang, atau tidak diperbarui 180 hari.\n\n| Repo | Penemu | Dosen | Kegunaan | Manfaat | Pakai sampai | Lisensi | Status | Pemeriksaan |\n|---|---|---|---|---|---|---|---|---|\n${baris.join('\n')}\n`);
}
