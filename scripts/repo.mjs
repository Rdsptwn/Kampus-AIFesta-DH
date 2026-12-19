// Menyinkronkan repo publik milik pemilik ke data/repos.json supaya rapat, obrolan, dan perintah berpijak pada proyek nyata.
// Repo kampus sendiri tidak ikut ditulis supaya alamatnya tidak tersebar.
// Fork milik pemilik ikut dibaca (mis. repo yang dilanjutkan dari akun lama).
import { teks, baca, simpan, urlAman } from './aturan.mjs';
import { gh } from './periksa.mjs';

const pemilik = (process.env.GITHUB_REPOSITORY || 'Rdsptwn/Kampus-AIFesta-DH').split('/');
const diri = pemilik[1].toLowerCase();
const agen = await baca('data/agents.json');
const lama = await baca('data/repos.json', []);
const r = await gh(`/users/${pemilik[0]}/repos?per_page=40&sort=pushed&type=owner`);
if (!r.ok) { console.log(`::warning::Daftar repo tidak terbaca (${r.status}), data lama dipertahankan.`); process.exit(0); }
const hasil = [];
for (const d of (await r.json()).filter(d => !d.private && d.name.toLowerCase() !== diri).slice(0, 12)) {
  let commit = [];
  try {
    const c = await gh(`/repos/${d.full_name}/commits?per_page=3`);
    if (c.ok) commit = (await c.json()).map(x => teks(x.commit.message.split('\n')[0], 90));
  } catch {}
  const pabrik = agen.find(a => a.platform && a.platform.url && a.platform.url.toLowerCase().includes(`/${d.name.toLowerCase()}`))?.id || '';
  hasil.push({ nama: d.name, url: d.html_url, deskripsi: teks(d.description, 160), bahasa: d.language || '', topik: (d.topics || []).slice(0, 5), halaman: urlAman(d.homepage), diperbarui: String(d.pushed_at).slice(0, 10), commit, pemilikAgen: pabrik });
}
// Repo private tidak terbaca API publik: entri manual di data/repos-manual.json (hanya deskripsi dan halaman publik) ikut digabung.
for (const m of await baca('data/repos-manual.json', [])) {
  if (!/^[\w.-]+$/.test(m?.nama || '') || !/^https:\/\//.test(m.url || '') || hasil.some(h => h.nama.toLowerCase() === m.nama.toLowerCase())) continue;
  hasil.push({ nama: m.nama, url: m.url, deskripsi: teks(m.deskripsi, 160), bahasa: teks(m.bahasa, 30), topik: (m.topik || []).slice(0, 5).map(t => teks(t, 30)), halaman: urlAman(m.halaman), diperbarui: teks(m.diperbarui, 10), commit: [], pemilikAgen: teks(m.pemilikAgen, 20) });
}
if (JSON.stringify(hasil) !== JSON.stringify(lama)) await simpan('data/repos.json', hasil);
console.log(`Repo pemilik: ${hasil.length}`);
