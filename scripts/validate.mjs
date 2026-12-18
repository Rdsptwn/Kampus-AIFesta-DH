import { baca, cekState, cekSkills } from './aturan.mjs';
const salah = [...cekState(await baca('data/state.json')), ...cekSkills(await baca('data/skills.json'))];
await baca('data/memory.json');
if (salah.length) { console.error('Data tidak sah:', salah.join(', ')); process.exit(1); }
console.log('Data sah.');
