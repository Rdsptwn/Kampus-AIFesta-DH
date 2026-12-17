// Satu siklus berpikir: satu panggilan LLM untuk semua peserta rapat.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { cekState, teks, PUTUSAN } from './aturan.mjs';

const baca = async (f, cadangan) => {
  try { return JSON.parse(await readFile(f, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT' && cadangan !== undefined) return cadangan; throw e; }
};
const simpan = (f, d) => writeFile(f, JSON.stringify(d, null, 1) + '\n');

const { GROQ_API_KEY: kunci, GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
if (!kunci) { console.log('GROQ_API_KEY belum dipasang, siklus dilewati.'); process.exit(0); }
const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

const agen = await baca('data/agents.json');
const lama = await baca('data/state.json', { siklus: 0, tema: '', ringkasan: '', obrolan: [] });
const ingatan = await baca('data/memory.json', {});

// 4 kaprodi bergiliran, ditambah dekan mereka, rektor, dan RnD
const kaprodi = agen.filter(a => a.jabatan.startsWith('Kaprodi'));
const giliran = [0, 1, 2, 3].map(i => kaprodi[(lama.siklus * 4 + i) % kaprodi.length]);
const dekan = { febh: 'dito', ftkh: 'festi' };
const ids = new Set(['fesa', 'raka', 'nala', ...giliran.map(a => a.id), ...giliran.map(a => dekan[a.gedung])]);
const peserta = agen.filter(a => ids.has(a.id));

const sistem = `Kamu menjalankan satu rapat di Kampus AIFesta, kampus virtual milik AIFesta Digital Hub (jasa web, desain, dan karya kreatif).
Tulis dalam bahasa Indonesia santai dan sopan. Tiap ucapan maksimal 30 kata, sesuai keahlian pembicara, dan menanggapi ucapan sebelumnya.
Urutan: Rektor membuka tema, Kaprodi memberi ide, Dekan merangkum, Dr. Nala (RnD) mengkritik, Rektor memutuskan.
Peserta yang punya platform boleh mengusulkan perbaikan untuk platformnya. Kamu tidak bisa membuka atau mengubah platform itu.
Lanjutkan pekerjaan sebelumnya. Kalau sudah lulus atau ditolak, pindah ke tema baru.
Politik harus netral. Bahasan hukum dan keuangan bukan nasihat profesional. Jangan mengarang fakta, angka, atau klaim sudah melakukan sesuatu.
Balas JSON saja: {"tema":"","obrolan":[{"id":"","teks":""}],"tugas":{"id":"tugas berikutnya"},"putusan":"lulus|revisi|tolak","ringkasan":"maksimal 80 kata","catatan":{"id":"hal yang perlu diingat"}}`;
const konteks = {
  temaSebelumnya: lama.tema, putusanSebelumnya: lama.putusan, ringkasan: lama.ringkasan,
  peserta: peserta.map(a => ({ id: a.id, nama: a.nama, jabatan: a.jabatan, keahlian: a.tugas, ...(a.platform && { platform: `${a.platform.nama}: ${a.platform.ket}` }), ingatan: (ingatan[a.id] || []).slice(-3) }))
};

async function laporGagal(alasan) {
  const n = (await baca('data/gagal.json', { beruntun: 0 })).beruntun + 1;
  await simpan('data/gagal.json', { beruntun: n, alasan });
  console.log(`::warning::Siklus gagal (${n}x): ${alasan}`);
  if (n === 3 && GITHUB_TOKEN) {
    const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/issues`, {
      method: 'POST', headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
      body: JSON.stringify({ title: 'Kampus gagal berpikir 3 kali beruntun', body: `Alasan terakhir: ${alasan}\nCek tab Actions, kunci Groq, dan nama model.` })
    });
    if (!r.ok) console.log('Issue tidak terbuat:', r.status);
  }
}

try {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${kunci}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model, response_format: { type: 'json_object' }, max_completion_tokens: 3000,
      ...(model.includes('gpt-oss') && { reasoning_effort: 'low' }),
      messages: [{ role: 'system', content: sistem }, { role: 'user', content: JSON.stringify(konteks) }]
    }),
    signal: AbortSignal.timeout(90000)
  });
  if (!r.ok) throw new Error(`Groq ${r.status}`);
  const h = JSON.parse((await r.json()).choices[0].message.content);

  const obrolan = (Array.isArray(h.obrolan) ? h.obrolan : [])
    .filter(o => ids.has(o?.id) && teks(o.teks, 300)).slice(0, 20).map(o => ({ id: o.id, teks: teks(o.teks, 300) }));
  const putusan = String(h.putusan).toLowerCase();
  if (obrolan.length < 3 || !PUTUSAN.includes(putusan)) throw new Error('balasan tidak lengkap');
  const tugas = {};
  for (const id of ids) { const v = teks(h.tugas?.[id], 160); if (v) tugas[id] = v; }
  const waktu = new Date().toISOString();
  const baru = { siklus: lama.siklus + 1, waktu, tema: teks(h.tema, 200), putusan, ringkasan: teks(h.ringkasan, 600), obrolan, tugas };
  const salah = cekState(baru);
  if (salah.length) throw new Error('data tidak sah: ' + salah.join(', '));

  for (const id of ids) { const v = teks(h.catatan?.[id], 200); if (v) ingatan[id] = [...(ingatan[id] || []), v].slice(-20); }
  await simpan('data/state.json', baru);
  await simpan('data/memory.json', ingatan);
  await simpan('data/gagal.json', { beruntun: 0 });

  // notulen harian, tanggal WIB
  const wib = new Date(Date.now() + 7 * 3600e3).toISOString();
  await mkdir('data/journal', { recursive: true });
  const nama = id => agen.find(a => a.id === id).nama;
  const catatan = `\n## ${wib.slice(11, 16)} WIB: ${baru.tema} (${putusan})\n\n` +
    obrolan.map(o => `- **${nama(o.id)}:** ${o.teks}`).join('\n') + '\n';
  await writeFile(`data/journal/${wib.slice(0, 10)}.md`, catatan, { flag: 'a' });
  console.log(`Siklus ${baru.siklus} selesai: ${baru.tema}`);
} catch (e) {
  await laporGagal(e.message);
}
