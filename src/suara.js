// Suara: musik kotak musik yang dibuat langsung di browser (tanpa berkas audio), suara hujan/petir mengikuti cuaca, dan efek kecil.
// Mati secara bawaan. Volume diatur lewat penggeser dan diingat di browser.
const Suara = (() => {
  let ctx = null, master = null, aktif = false, penjadwal = null, langkahKe = 0, nanti = 0, vol = .7, hujan = null, cuacaKini = { hujan: 0 };
  try { const v = parseFloat(localStorage.getItem('volume')); if (v >= 0 && v <= 1) vol = v; } catch {}
  const hz = (n, dasar) => dasar * 2 ** (n / 12);
  // Pentatonik mayor yang riang untuk siang, pelan dan lembut untuk malam. Angka = setengah nada dari nada dasar, null = jeda.
  const LAGU_SIANG = [
    [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, null],
    [7, 9, 12, 9, 7, 4, 7, null, 4, 7, 9, 7, 4, 2, 0, null],
    [12, 9, 7, 9, 12, 14, 12, null, 9, 12, 14, 16, 14, 12, 9, null],
    [0, 2, 4, 7, 4, 2, 4, 0, 9, 7, 4, 7, 9, 4, 2, 0]
  ];
  const LAGU_MALAM = [[0, null, 4, null, 7, null, 4, null, 2, null, 4, null, 0, null, null, null], [7, null, 4, null, 2, null, 4, null, 0, null, 2, null, 4, null, null, null]];
  const BAS = [0, 7, 4, 7];
  const jamSekarang = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 420) * 60000).getHours();
  const keras = () => Math.pow(vol, 1.6) * 2.4;
  function pasang() {
    if (ctx) return true;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ctx = new A(); const k = ctx.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 6;
    master = ctx.createGain(); master.gain.value = keras(); master.connect(k); k.connect(ctx.destination); return true;
  }
  function nada(f, mulai, lama, { tipe = 'sine', vol: v = .1, ke } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipe; o.frequency.value = f;
    g.gain.setValueAtTime(0, mulai); g.gain.linearRampToValueAtTime(v, mulai + .008); g.gain.exponentialRampToValueAtTime(.0001, mulai + lama);
    o.connect(g); g.connect(ke || master); o.start(mulai); o.stop(mulai + lama + .05);
  }
  // Bunyi kotak musik / glockenspiel: nada dasar ditambah denting tinggi yang cepat hilang.
  function denting(f, t, lama, v) { nada(f, t, lama, { vol: v }); nada(f * 4, t, lama * .35, { vol: v * .28 }); nada(f * 2.01, t, lama * .6, { vol: v * .2, tipe: 'triangle' }); }
  function bunyiLangkah(t, malam, pelan) {
    const lagu = malam ? LAGU_MALAM : LAGU_SIANG, bar = Math.floor(langkahKe / 16), pola = lagu[bar % lagu.length], i = langkahKe % 16, n = pola[i], dasar = malam ? 330 : 523;
    if (n != null) denting(hz(n, dasar), t, malam ? 1.6 : 1.0, (malam ? .11 : .15) * (pelan ? .8 : 1));
    if (i % 4 === 0) nada(hz(BAS[(i / 4 + bar) % 4] - 24, dasar), t, malam ? 1.8 : .6, { vol: malam ? .1 : .13, tipe: 'triangle' });
    if (!malam && i % 8 === 4) nada(hz(12, dasar * 2), t + .02, .25, { vol: .04, tipe: 'triangle' });
    langkahKe++;
  }
  function jadwal() {
    if (!aktif || !ctx) return;
    const h = jamSekarang(), malam = h >= 18 || h < 5, lebat = cuacaKini.hujan > .3, selang = (malam ? .26 : lebat ? .22 : .17);
    if (nanti < ctx.currentTime) nanti = ctx.currentTime + .05;
    while (nanti < ctx.currentTime + .35) { if (!document.hidden) bunyiLangkah(nanti, malam, cuacaKini.hujan > 0); else langkahKe++; nanti += selang; }
  }
  const derau = () => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  function atasHujan() {
    if (!ctx) return;
    if (!hujan) {
      const s = ctx.createBufferSource(); s.buffer = derau(); s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .5;
      const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 6000; const gg = ctx.createGain(); gg.gain.value = 0;
      s.connect(f); f.connect(l); l.connect(gg); gg.connect(master); s.start(); hujan = gg;
    }
    hujan.gain.setTargetAtTime(aktif ? cuacaKini.hujan * .32 : 0, ctx.currentTime, .8);
  }
  function nyalakan() {
    if (!pasang()) return false;
    ctx.resume(); aktif = true; nanti = 0; clearInterval(penjadwal); penjadwal = setInterval(jadwal, 90); jadwal(); atasHujan(); return true;
  }
  function matikan() { aktif = false; clearInterval(penjadwal); if (hujan) hujan.gain.setTargetAtTime(0, ctx.currentTime, .2); }
  const efek = fn => () => { if (aktif && ctx) try { fn(ctx.currentTime); } catch {} };
  return {
    nyala: () => aktif,
    ganti() { return aktif ? (matikan(), false) : nyalakan(); },
    volume: () => vol,
    atur(v) { vol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('volume', String(vol)); } catch {} if (master) master.gain.setTargetAtTime(keras(), ctx.currentTime, .05); },
    cuaca(k) { cuacaKini = k || { hujan: 0 }; atasHujan(); },
    petir: efek(t => {
      const s = ctx.createBufferSource(); s.buffer = derau(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + 2.8); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 3);
    }),
    klik: efek(t => denting(880, t, .2, .1)),
    pintu: efek(t => { nada(196, t, .22, { tipe: 'square', vol: .1 }); nada(147, t + .12, .3, { tipe: 'square', vol: .09 }); }),
    langkah: efek(t => nada(110 + Math.random() * 25, t, .06, { tipe: 'square', vol: .03 })),
    ding: efek(t => { denting(988, t, .5, .18); denting(1319, t + .14, .7, .16); }),
    kopi: efek(t => { denting(523, t, .3, .12); denting(659, t + .1, .4, .12); })
  };
})();
