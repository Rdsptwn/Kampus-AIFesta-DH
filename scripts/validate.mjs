import { baca, cekState, cekSkills } from './aturan.mjs';
const salah = [...cekState(await baca('data/state.json')), ...cekSkills(await baca('data/skills.json'))];
await baca('data/memory.json');
const agen = await baca('data/agents.json');
if (new Set(agen.map(a => a.id)).size !== agen.length || !agen.every(a => /^[a-z]+$/.test(a.id) && a.nama && a.jabatan && a.gedung)) salah.push('agents.json');
const perintah = await baca('data/perintah.json', []);
if (!Array.isArray(perintah) || !perintah.every(r => /^\d{14}$/.test(r.id) && (r.berkas || []).every(b => /^data\/hasil\/\d{14}\/[a-z]+\.(md|html)$/.test(b.file)))) salah.push('perintah.json');
const kerja = await baca('data/kerja.json', {});
if (typeof kerja !== 'object' || Array.isArray(kerja)) salah.push('kerja.json');
if (salah.length) { console.error('Data tidak sah:', salah.join(', ')); process.exit(1); }
console.log('Data sah.');
