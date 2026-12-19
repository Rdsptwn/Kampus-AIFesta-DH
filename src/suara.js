// Suara: musik latar yang dibuat langsung di browser (tanpa berkas audio) dan efek kecil. Mati secara bawaan.
const Suara = (() => {
  let ctx = null, aktif = false, penghitung = null, urut = 0;
  const SKALA_SIANG = [0, 2, 4, 7, 9, 12, 14], SKALA_MALAM = [0, 3, 5, 7, 10, 12, 15];
  const hz = (n, dasar) => dasar * 2 ** (n / 12);
  function nada(f, mulai, lama, { tipe = 'triangle', vol = .05, ke } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipe; o.frequency.value = f;
    g.gain.setValueAtTime(0, mulai); g.gain.linearRampToValueAtTime(vol, mulai + .03); g.gain.exponentialRampToValueAtTime(.0001, mulai + lama);
    o.connect(g); g.connect(ke || ctx.destination); o.start(mulai); o.stop(mulai + lama + .05);
  }
  function jamSekarang() { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 420) * 60000); return d.getHours(); }
  function langkahMusik() {
    if (!aktif || !ctx || document.hidden) return;
    const malam = jamSekarang() >= 18 || jamSekarang() < 5, skala = malam ? SKALA_MALAM : SKALA_SIANG, dasar = malam ? 196 : 262, t = ctx.currentTime + .05;
    const n = skala[Math.floor(Math.random() * skala.length)];
    nada(hz(n, dasar), t, malam ? 2.6 : 1.6, { vol: malam ? .035 : .045 });
    if (urut % 4 === 0) nada(hz(skala[0] - 12, dasar), t, 3.4, { tipe: 'sine', vol: .04 });
    if (!malam && Math.random() < .5) nada(hz(skala[Math.floor(Math.random() * skala.length)] + 12, dasar), t + .4, .9, { vol: .02 });
    urut++;
  }
  function nyalakan() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ctx = new A(); }
    ctx.resume(); aktif = true; clearInterval(penghitung); penghitung = setInterval(langkahMusik, 1500); langkahMusik(); return true;
  }
  function matikan() { aktif = false; clearInterval(penghitung); }
  const efek = (fn) => () => { if (aktif && ctx) try { fn(ctx.currentTime); } catch {} };
  return {
    nyala: () => aktif,
    ganti() { return aktif ? (matikan(), false) : nyalakan(); },
    klik: efek(t => nada(660, t, .08, { tipe: 'square', vol: .02 })),
    pintu: efek(t => { nada(180, t, .18, { tipe: 'square', vol: .04 }); nada(130, t + .12, .25, { tipe: 'square', vol: .035 }); }),
    langkah: efek(t => nada(90 + Math.random() * 25, t, .06, { tipe: 'square', vol: .015 })),
    ding: efek(t => { nada(988, t, .35, { tipe: 'sine', vol: .07 }); nada(1319, t + .12, .5, { tipe: 'sine', vol: .06 }); }),
    kopi: efek(t => { nada(523, t, .2, { tipe: 'sine', vol: .04 }); nada(659, t + .1, .25, { tipe: 'sine', vol: .04 }); })
  };
})();
