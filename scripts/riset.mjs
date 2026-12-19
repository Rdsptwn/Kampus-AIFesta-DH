// Mengumpulkan data nyata untuk perintah: repo GitHub yang disebut, Wikipedia, dan harga kripto (CoinGecko).
// Hanya membaca sumber publik. Semua tautan di hasil kerja berasal dari daftar sumber ini, bukan karangan AI.
import { teks, urlAman } from './aturan.mjs';
import { gh } from './periksa.mjs';

const get = (url, opsi = {}) => fetch(url, { headers: { 'user-agent': 'kampus-aifesta', accept: 'application/json' }, signal: AbortSignal.timeout(20000), ...opsi });
export const urlRepo = s => [...new Set([...String(s).matchAll(/github\.com\/([\w.-]+)\/([\w.-]+)/gi)].map(m => `${m[1]}/${m[2].replace(/\.git$/i, '')}`))].slice(0, 5);

export async function riset(perintah, repoPemilik = []) {
  const sumber = [], fakta = [], dataset = {};
  const tambah = (judul, url, gambar) => { const u = urlAman(url); if (!u) return null; let s = sumber.find(x => x.url === u); if (!s) { s = { id: 'S' + (sumber.length + 1), judul: teks(judul, 100), url: u }; sumber.push(s); } const g = urlAman(gambar); if (g && /^https:\/\/upload\.wikimedia\.org\//.test(g)) s.gambar = g; return s.id; };

  // 1. repo GitHub yang disebut di perintah
  for (const r of urlRepo(perintah)) {
    try {
      const m = await gh(`/repos/${r}`); if (!m.ok) continue;
      const d = await m.json(), md = await gh(`/repos/${r}/readme`, 'application/vnd.github.raw+json');
      const id = tambah(d.full_name, d.html_url);
      fakta.push({ sumber: id, teks: `Repo ${d.full_name}: ${teks(d.description, 200) || 'tanpa deskripsi'}. Bahasa ${d.language || '-'}, ${d.stargazers_count} bintang, lisensi ${d.license?.spdx_id || 'tidak ada'}, terakhir diperbarui ${String(d.pushed_at).slice(0, 10)}.${md.ok ? ' README: ' + teks(await md.text(), 600) : ''}` });
    } catch {}
  }

  // 2. repo milik pengelola yang namanya atau kata kuncinya disebut
  const low = perintah.toLowerCase();
  for (const r of repoPemilik) {
    if (!low.includes(r.nama.toLowerCase().replace(/-/g, ' ')) && !low.includes(r.nama.toLowerCase())) continue;
    const id = tambah(r.nama, r.url);
    fakta.push({ sumber: id, teks: `Proyek pengelola ${r.nama}: ${r.deskripsi || ''}. Kegiatan terbaru: ${(r.commit || []).join('; ')}` });
  }

  // 3. kripto: harga 7 hari dari CoinGecko
  const koin = /\b(bitcoin|btc)\b/i.test(perintah) ? ['bitcoin', 'Bitcoin'] : /\b(ethereum|eth)\b/i.test(perintah) ? ['ethereum', 'Ethereum'] : null;
  if (koin) {
    try {
      const r = await get(`https://api.coingecko.com/api/v3/coins/${koin[0]}/market_chart?vs_currency=usd&days=7&interval=daily`);
      if (r.ok) {
        const p = (await r.json()).prices.slice(-8), id = tambah(`CoinGecko: ${koin[1]}`, `https://www.coingecko.com/en/coins/${koin[0]}`);
        dataset.harga7hari = { judul: `Harga ${koin[1]} 7 hari terakhir (USD)`, label: p.map(x => new Date(x[0]).toISOString().slice(5, 10)), nilai: p.map(x => Math.round(x[1] * 100) / 100), satuan: 'USD', sumber: id };
        const a = p[0][1], b = p.at(-1)[1];
        fakta.push({ sumber: id, teks: `${koin[1]} dari ${dataset.harga7hari.label[0]} ke ${dataset.harga7hari.label.at(-1)}: ${Math.round(a)} ke ${Math.round(b)} USD (${((b - a) / a * 100).toFixed(1)}%). Terendah ${Math.round(Math.min(...p.map(x => x[1])))}, tertinggi ${Math.round(Math.max(...p.map(x => x[1])))}.` });
      }
    } catch {}
  }

  // 4. Wikipedia (ringkasan konsep), tanpa kunci
  const kata = teks(perintah.replace(/https?:\/\/\S+/g, ' ').replace(/[^\p{L}\p{N} ]/gu, ' '), 120);
  if (kata.length > 8) for (const bhs of ['id', 'en']) {
    try {
      const r = await get(`https://${bhs}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(kata)}&gsrlimit=2&prop=extracts|info|pageimages&inprop=url&exintro=1&explaintext=1&exchars=700&piprop=thumbnail&pithumbsize=640&format=json`);
      const pages = r.ok ? Object.values((await r.json()).query?.pages || {}) : [];
      for (const p of pages.sort((a, b) => a.index - b.index)) if (p.extract) { const id = tambah(`Wikipedia: ${p.title}`, p.fullurl, p.thumbnail?.source); fakta.push({ sumber: id, teks: `${p.title}: ${teks(p.extract, 600)}` }); }
      if (pages.length) break;
    } catch {}
  }
  return { sumber, fakta, dataset };
}
