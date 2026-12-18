import { baca, cekState, cekSkills } from './aturan.mjs';
const salah = [...cekState(await baca('data/state.json')), ...cekSkills(await baca('data/skills.json'))];
await baca('data/memory.json');
const agen = await baca('data/agents.json');
if (new Set(agen.map(a => a.id)).size !== agen.length || !agen.every(a => /^[a-z]+$/.test(a.id) && a.nama && a.jabatan && a.gedung)) salah.push('agents.json');
const perintah = await baca('data/perintah.json', []);
if (!Array.isArray(perintah) || !perintah.every(r => /^\d{14}$/.test(r.id) && (r.berkas || []).every(b => /^data\/hasil\/\d{14}\/[a-z]+\.(md|html|json)$/.test(b.file)))) salah.push('perintah.json');
const repos = await baca('data/repos.json', []);
if (!Array.isArray(repos) || !repos.every(r => /^[\w.-]+$/.test(r?.nama || '') && /^https:\/\//.test(r.url))) salah.push('repos.json');
const bank = await baca('data/obrolan.json', { pasangan: [], umum: [] });
const barisSah = l => Array.isArray(l) && l.length >= 3 && l.length <= 9 && l.every(x => ['a', 'b'].includes(x?.w) && typeof x.t === 'string' && x.t.length <= 260);
if (!Array.isArray(bank.pasangan) || !Array.isArray(bank.umum) || ![...bank.pasangan, ...bank.umum].every(d => barisSah(d.baris))) salah.push('obrolan.json');
const kerja = await baca('data/kerja.json', {});
if (typeof kerja !== 'object' || Array.isArray(kerja)) salah.push('kerja.json');
if (salah.length) { console.error('Data tidak sah:', salah.join(', ')); process.exit(1); }
console.log('Data sah.');
