import { tidur } from './aturan.mjs';
import { ambilJatah } from './kuota.mjs';
export const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
export const modelCadangan = process.env.GROQ_MODEL_CADANGAN || 'llama-3.1-8b-instant';
export const adaKunci = () => !!process.env.GROQ_API_KEY;

// satu panggilan LLM, balasan JSON. Coba lagi kalau kena limit atau JSON rusak.
export async function tanya(sistem, pengguna, { maks = 3000, kategori = process.env.KUOTA_KATEGORI || 'rapat' } = {}) {
  let alasan = '', pakai = (await ambilJatah(kategori)) === 'utama' ? model : modelCadangan;
  for (let i = 0; i < 5; i++) {
    const model = pakai;
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model, response_format: { type: 'json_object' }, max_completion_tokens: Math.round(maks * (1 + Math.min(i, 3) * .6)), temperature: 0.8,
          ...(model.includes('gpt-oss') && { reasoning_effort: 'low' }),
          messages: [{ role: 'system', content: sistem }, { role: 'user', content: JSON.stringify(pengguna) }]
        }),
        signal: AbortSignal.timeout(90000)
      });
      if (r.status === 429 || r.status >= 500) {
        alasan = `Groq ${r.status}`;
        // kuota harian model utama habis atau macet berulang: alihkan ke model cadangan
        if (model !== modelCadangan && (i >= 1 || /per day|harian/i.test((await r.clone().text()).slice(0, 400)))) { pakai = modelCadangan; console.log(`::notice::Beralih ke model cadangan (${modelCadangan})`); continue; }
        await tidur(Math.min(Number(r.headers.get('retry-after')) || 10, 30) * 1000);
        continue;
      }
      if (r.status === 400) {
        const isi = (await r.text()).slice(0, 300);
        alasan = `Groq 400: ${isi}`;
        if (/json_validate_failed|max completion tokens|failed_generation/i.test(isi)) { await tidur(2000); continue; }
        throw new Error(alasan);
      }
      if (!r.ok) throw new Error(`Groq ${r.status}`);
      return JSON.parse((await r.json()).choices[0].message.content);
    } catch (e) { alasan = e.message; if (/Groq 4\d\d/.test(alasan) && !/json_validate/.test(alasan)) throw e; await tidur(3000); }
  }
  throw new Error(alasan || 'Groq gagal');
}
export const persona = a => `Kamu ${a.nama}, ${a.jabatan} di Kampus AIFesta. ${a.persona} Gaya bicara: ${a.gaya}.`;
