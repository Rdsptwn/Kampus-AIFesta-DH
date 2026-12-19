// Menyinkronkan repo publik milik pemilik ke data/repos.json supaya rapat, obrolan, dan perintah berpijak pada proyek nyata.
// Repo kampus sendiri tidak ikut ditulis supaya alamatnya tidak tersebar.
// Fork milik pemilik ikut dibaca (mis. repo yang dilanjutkan dari akun lama).
import { teks, baca, simpan, urlAman } from './aturan.mjs';
import { gh } from './periksa.mjs';


// Mencari logo tiap proyek dari halaman publiknya (ikon di <head>, lalu og:image, lalu nama berkas umum). Hanya alamat gambar https yang disimpan.
async function adaGambar(u) {
  try {
    const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
    const tipe = r.headers.get('content-type') || '', ukuran = +(r.headers.get('content-length') || 0);
    return r.ok && /^image\//.test(tipe) && ukuran < 1.5e6 ? r.url : '';
  } catch { return ''; }
}
export async function cariLogo(halaman) {
  const dasar = urlAman(halaman); if (!dasar || /^https:\/\/(www\.)?github\.com\//i.test(dasar)) return '';
  const calon = [];
  try {
    const r = await fetch(dasar, { signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const html = (await r.text()).slice(0, 200000);
      const tag = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).filter(t => /rel=["'][^"']*(icon|apple-touch-icon)[^"']*["']/i.test(t));
      const href = t => (t.match(/href=["']([^"']+)["']/i) || [])[1];
      for (const t of tag.sort((a, b) => (/svg/i.test(b) ? 1 : 0) - (/svg/i.test(a) ? 1 : 0))) if (href(t)) calon.push(href(t));
    }
  } catch {}
  for (const n of ['favicon.svg', 'logo.svg', 'assets/logo.svg', 'assets/brand/logo.svg', 'img/logo.png', 'img/logo.svg', 'assets/logo.png', 'favicon.png', 'favicon.ico']) calon.push(n);
  for (const c of calon) { let u; try { u = new URL(c, dasar).href; } catch { continue; } if (!/^https:\/\//.test(u)) continue; const ok = await adaGambar(u); if (ok) return urlAman(ok); }
  return '';
}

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
  hasil.push({ nama: d.name, url: d.html_url, deskripsi: teks(d.description, 160), bahasa: d.language || '', topik: (d.topics || []).slice(0, 5), halaman: urlAman(d.homepage), diperbarui: String(d.pushed_at).slice(0, 10), commit, pemilikAgen: pabrik, logo: await cariLogo(d.homepage) || (lama.find(x => x.nama === d.name)?.logo || '') });
}
// Repo private tidak terbaca API publik: entri manual di data/repos-manual.json (hanya deskripsi dan halaman publik) ikut digabung.
for (const m of await baca('data/repos-manual.json', [])) {
  if (!/^[\w.-]+$/.test(m?.nama || '') || !/^https:\/\//.test(m.url || '') || hasil.some(h => h.nama.toLowerCase() === m.nama.toLowerCase())) continue;
  hasil.push({ nama: m.nama, url: m.url, deskripsi: teks(m.deskripsi, 160), bahasa: teks(m.bahasa, 30), topik: (m.topik || []).slice(0, 5).map(t => teks(t, 30)), halaman: urlAman(m.halaman), diperbarui: teks(m.diperbarui, 10), commit: [], pemilikAgen: teks(m.pemilikAgen, 20), logo: await cariLogo(m.halaman) || urlAman(m.logo) || '' });
}
if (JSON.stringify(hasil) !== JSON.stringify(lama)) await simpan('data/repos.json', hasil);
console.log(`Repo pemilik: ${hasil.length}`);

// Logo skill mahasiswa yang punya halaman web (untuk plang gedung PT): cache di data/logo-skill.json, maksimal 8 pencarian baru per siklus.
try {
  const skills = await baca('data/skills.json', []), peta = await baca('data/logo-skill.json', {});
  let baru = 0;
  for (const k of Array.isArray(skills) ? skills : []) {
    if (k.status !== 'disetujui' || !k.homepage || !/^[\w.-]+\/[\w.-]+$/.test(k.repo || '') || k.repo in peta || baru >= 8) continue;
    peta[k.repo] = await cariLogo(k.homepage); baru++;
  }
  if (baru) { await simpan('data/logo-skill.json', peta); console.log(`Logo skill: ${baru} dicari.`); }
} catch (e) { console.log(`::warning::Logo skill dilewati: ${e.message}`); }
