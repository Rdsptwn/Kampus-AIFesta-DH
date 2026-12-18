// Worker Cloudflare: buku tamu publik, login staf (Raka), dan pengirim perintah ke GitHub Actions.
const REPO = 'Rdsptwn/Kampus-AIFesta-DH';
const ASAL = ['https://rdsptwn.github.io', 'http://localhost:8123'];
const gagal = new Map(), terakhir = new Map(); // pembatas per isolate, cukup untuk menahan penyalahgunaan ringan
const enc = new TextEncoder();

const cors = (req) => {
  const o = req.headers.get('origin');
  return { 'access-control-allow-origin': ASAL.includes(o) ? o : ASAL[0], 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
};
const json = (req, d, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...cors(req), 'content-type': 'application/json', 'cache-control': 'no-store' } });
const bersih = (s, n) => String(s ?? '').replace(/[<>&"'`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const batas = (peta, kunci, detik) => { const sekarang = Date.now(), t = peta.get(kunci) || 0; if (sekarang - t < detik * 1000) return false; peta.set(kunci, sekarang); if (peta.size > 500) peta.clear(); return true; };

async function hmac(kunci, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const samaAman = async (a, b, kunci) => (await hmac(kunci, a)) === (await hmac(kunci, b));
async function buatToken(env) { const exp = Date.now() + 12 * 3600e3; return `${exp}.${await hmac(env.ADMIN_KEY, 'staf.' + exp)}`; }
async function cekToken(req, env) {
  const [exp, sig] = (req.headers.get('authorization') || '').replace(/^Bearer /, '').split('.');
  if (!env.ADMIN_KEY || !exp || !sig || Number(exp) < Date.now()) return false;
  return samaAman(sig, await hmac(env.ADMIN_KEY, 'staf.' + exp), env.ADMIN_KEY);
}
export const dikenali = (nama, asal) => /raka|ewoks/i.test(nama) && /bekasi|tambun/i.test(asal);

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url), ip = req.headers.get('cf-connecting-ip') || 'x';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    const body = req.method === 'POST' ? await req.json().catch(() => null) : null;

    if (pathname === '/' && req.method === 'GET') return new Response('Worker Kampus AIFesta aktif. Sandi staf terpasang: ' + (env.ADMIN_KEY ? 'ya' : 'belum') + '. Token GitHub terpasang: ' + (env.GH_TOKEN ? 'ya' : 'belum') + '.', { headers: { ...cors(req), 'content-type': 'text/plain; charset=utf-8' } });
    if (pathname === '/tamu' && req.method === 'GET') return json(req, JSON.parse(await env.TAMU.get('daftar') || '[]'));

    if (pathname === '/tamu' && req.method === 'POST') {
      const n = bersih(body?.nama, 16), a = bersih(body?.asal, 30);
      if (!n || !a) return json(req, { galat: 'nama dan asal wajib' }, 400);
      if (!batas(terakhir, 'tamu' + ip, 20)) return json(req, { galat: 'terlalu cepat' }, 429);
      const daftar = JSON.parse(await env.TAMU.get('daftar') || '[]');
      daftar.unshift({ n, a, w: new Date().toISOString() });
      await env.TAMU.put('daftar', JSON.stringify(daftar.slice(0, 60)));
      return json(req, { ok: true });
    }

    if (pathname === '/masuk' && req.method === 'POST') {
      const n = bersih(body?.nama, 30), a = bersih(body?.asal, 30), k = String(body?.kunci ?? '').slice(0, 200);
      const salah = gagal.get(ip) || { n: 0, t: Date.now() };
      if (Date.now() - salah.t > 600e3) { salah.n = 0; salah.t = Date.now(); }
      if (salah.n >= 5) return json(req, { galat: 'terlalu banyak percobaan, coba 10 menit lagi' }, 429);
      if (!env.ADMIN_KEY || !dikenali(n, a) || !(await samaAman(k, env.ADMIN_KEY, env.ADMIN_KEY))) { salah.n++; gagal.set(ip, salah); return json(req, { galat: 'tidak dikenali' }, 401); }
      return json(req, { token: await buatToken(env) });
    }

    if (pathname === '/perintah' && req.method === 'POST') {
      if (!(await cekToken(req, env))) return json(req, { galat: 'belum login' }, 401);
      const p = bersih(body?.perintah, 1000);
      if (p.length < 5) return json(req, { galat: 'perintah terlalu pendek' }, 400);
      if (!batas(terakhir, 'perintah', 30)) return json(req, { galat: 'tunggu 30 detik antar perintah' }, 429);
      const r = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/perintah.yml/dispatches`, {
        method: 'POST', headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'kampus-aifesta-worker', 'content-type': 'application/json' },
        body: JSON.stringify({ ref: 'main', inputs: { perintah: p } })
      });
      return r.status === 204 ? json(req, { ok: true }, 202) : json(req, { galat: 'GitHub menolak: ' + r.status }, 502);
    }
    return json(req, { galat: 'tidak ada' }, 404);
  }
};
