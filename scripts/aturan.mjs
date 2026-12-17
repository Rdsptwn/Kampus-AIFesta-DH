// Aturan bentuk data, dipakai think.mjs dan validate.mjs
export const PUTUSAN = ['lulus', 'revisi', 'tolak'];
export const teks = (v, maks) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, maks) : '');

export function cekState(s) {
  const salah = [];
  if (!s || typeof s !== 'object') return ['state bukan objek'];
  if (!Number.isInteger(s.siklus) || s.siklus < 0) salah.push('siklus');
  if (!Array.isArray(s.obrolan) || s.obrolan.length > 20 || !s.obrolan.every(o => teks(o?.id, 20) && teks(o?.teks, 300))) salah.push('obrolan');
  if (s.siklus > 0 && (!teks(s.tema, 200) || !PUTUSAN.includes(s.putusan))) salah.push('tema/putusan');
  return salah;
}
