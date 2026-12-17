import { readFile } from 'node:fs/promises';
import { cekState } from './aturan.mjs';

const salah = cekState(JSON.parse(await readFile('data/state.json', 'utf8')));
JSON.parse(await readFile('data/memory.json', 'utf8'));
if (!Array.isArray(JSON.parse(await readFile('data/skills.json', 'utf8')))) salah.push('skills');
if (salah.length) { console.error('Data tidak sah:', salah.join(', ')); process.exit(1); }
console.log('Data sah.');
