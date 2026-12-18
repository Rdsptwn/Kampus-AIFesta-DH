import { tidur } from './aturan.mjs';
export const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
export const adaKunci = () => !!process.env.GROQ_API_KEY;

// satu panggilan LLM, balasan JSON. Coba lagi kalau kena limit atau JSON rusak.
export async function tanya(sistem, pengguna, { maks = 3000 } = {}) {
  let alasan = '';
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model, response_format: { type: 'json_object' }, max_completion_tokens: maks, temperature: 0.8,
          ...(model.includes('gpt-oss') && { reasoning_effort: 'low' }),
          messages: [{ role: 'system', content: sistem }, { role: 'user', content: JSON.stringify(pengguna) }]
        }),
        signal: AbortSignal.timeout(90000)
      });
      if (r.status === 429 || r.status >= 500) {
        alasan = `Groq ${r.status}`;
        await tidur(Math.min(Number(r.headers.get('retry-after')) || 10, 30) * 1000);
        continue;
      }
      if (!r.ok) throw new Error(`Groq ${r.status}`);
      return JSON.parse((await r.json()).choices[0].message.content);
    } catch (e) { alasan = e.message; if (/Groq 4/.test(alasan)) throw e; await tidur(3000); }
  }
  throw new Error(alasan || 'Groq gagal');
}
export const persona = a => `Kamu ${a.nama}, ${a.jabatan} di Kampus AIFesta. ${a.persona} Gaya bicara: ${a.gaya}.`;
