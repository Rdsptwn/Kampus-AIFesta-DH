// Suara: musik kotak musik yang dibuat langsung di browser (tanpa berkas audio), suara hujan/petir mengikuti cuaca, dan efek kecil.
// Mati secara bawaan. Volume diatur lewat penggeser dan diingat di browser.
const Suara = (() => {
  let ctx = null, master = null, aktif = false, penjadwal = null, nanti = 0, vol = .7, hujan = null, cuacaKini = { hujan: 0 };
  try { const v = parseFloat(localStorage.getItem('volume')); if (v >= 0 && v <= 1) vol = v; } catch {}
  const hz = (n, dasar) => dasar * 2 ** (n / 12);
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
  // ---------- lagu
  // Semua lagu memakai melodi domain publik (lagu rakyat atau karya komponis yang hak ciptanya sudah habis)
  // atau gubahan asli kampus ini. Notasi ditulis sendiri sebagai data, bukan rekaman. Nada: "C5:2" = C oktaf 5 selama 2 satuan, "R:2" = jeda.
  // iringan: "Am:6" = kord Am selama 6 satuan, dipetik berurutan. Satuan = u detik.
  const LAGU = [
    { id: 'susanna', judul: 'Oh! Susanna (lagu rakyat Amerika, domain publik)', u: .2, inst: 'marimba', ib: 'gitar', w: 'ps', mel: 'C5:1 D5:1 E5:2 G5:2 G5:2 A5:2 G5:2 E5:2 C5:2 D5:2 E5:2 E5:2 D5:2 C5:2 D5:4 R:2 C5:1 D5:1 E5:2 G5:2 G5:2 A5:2 G5:2 E5:2 C5:2 D5:2 E5:2 D5:2 C5:2 D5:2 C5:6 R:2 G5:2 G5:2 A5:2 A5:2 G5:2 G5:2 E5:2 C5:2 D5:2 E5:2 E5:2 D5:2 C5:2 D5:4 R:2', ir: 'C:8 C:8 G:8 C:8 C:8 C:8 G:8 C:8 C:8 F:8 C:8 G:8' },
    { id: 'ode', judul: 'Ode to Joy (Beethoven, domain publik)', u: .3, inst: 'seruling', ib: 'gitar', w: 'ps', mel: 'E5:2 E5:2 F5:2 G5:2 G5:2 F5:2 E5:2 D5:2 C5:2 C5:2 D5:2 E5:2 E5:3 D5:1 D5:4 E5:2 E5:2 F5:2 G5:2 G5:2 F5:2 E5:2 D5:2 C5:2 C5:2 D5:2 E5:2 D5:3 C5:1 C5:4', ir: 'C:8 C:8 G:8 C:8 C:8 C:8 G:8 C:8' },
    { id: 'greensleeves', judul: 'Greensleeves (lagu rakyat Inggris, domain publik)', u: .22, inst: 'seruling', ib: 'gitar', w: 'sr', mel: 'A4:2 C5:4 D5:2 E5:3 F5:1 E5:2 D5:3 B4:1 G4:2 A4:2 B4:2 C5:2 A4:3 A4:1 G#4:2 A4:2 B4:2 G#4:2 E4:6 A4:2 C5:4 D5:2 E5:3 F5:1 E5:2 D5:3 B4:1 G4:2 A4:2 B4:2 C5:2 B4:3 A4:1 G#4:2 F#4:2 G#4:2 A4:2 A4:6', ir: 'Am:6 C:6 G:6 Am:6 Am:6 E:6 Am:6 C:6 G:6 Am:6 E:6 Am:6' },
    { id: 'canon', judul: 'Canon in D (Pachelbel, domain publik)', u: .3, inst: 'gitar', ib: 'gitar', w: 'ps', mel: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:1 F#5:1 A5:1 G5:1 F#5:1 D5:1 F#5:1 E5:1 D5:1 B4:1 D5:1 A5:1 G5:1 B5:1 A5:1 G5:1 F#5:1 D5:1 E5:1 C#5:1 D5:1 F#5:1 A5:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 D5:8', ir: 'D:8 A:8 Bm:8 F#m:8 G:8 D:8 G:8 A:8 D:8 A:8 Bm:8 F#m:8 G:8 D:8 G:8 A:8' },
    { id: 'grace', judul: 'Amazing Grace (himne tradisional, domain publik)', u: .28, inst: 'seruling', ib: 'gitar', w: 'rm', mel: 'D4:2 G4:4 B4:1 G4:1 B4:4 A4:2 G4:4 E4:2 D4:6 D4:2 G4:4 B4:1 G4:1 B4:4 A4:2 D5:6 R:2 B4:2 D5:3 B4:1 D5:1 B4:1 G4:4 D4:2 E4:2 G4:1 E4:1 D4:2 D4:2 G4:6', ir: 'G:6 G:6 C:6 G:6 G:6 G:6 C:6 G:6 G:6 C:6 G:6 D:6 G:6' },
    { id: 'elise', judul: 'Für Elise (Beethoven, domain publik)', u: .17, inst: 'piano', ib: 'piano', w: 'rmh', mel: 'E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 A4:6 R:2 C4:2 E4:2 A4:2 B4:6 R:2 E4:2 G#4:2 B4:2 C5:6 R:2 E4:2 E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 A4:6 R:2 C4:2 E4:2 A4:2 B4:6 R:2 E4:2 C5:2 B4:2 A4:8', ir: 'Am:8 Am:8 E:8 Am:8 Am:8 E:8 Am:8' },
    { id: 'brahms', judul: 'Wiegenlied (Brahms, domain publik)', u: .3, inst: 'kotak', ib: 'kotak', w: 'mh', mel: 'E5:1 E5:1 G5:4 E5:1 E5:1 G5:4 E5:1 G5:1 C6:2 B5:2 A5:2 A5:2 G5:4 D5:1 E5:1 F5:2 D5:1 D5:1 E5:1 F5:2 D5:1 F5:1 B5:2 A5:2 G5:2 C6:6 R:2', ir: 'C:6 C:6 F:6 C:6 G:6 C:6 G:6 C:6' },
    { id: 'auld', judul: 'Auld Lang Syne (lagu rakyat Skotlandia, domain publik)', u: .27, inst: 'marimba', ib: 'gitar', w: 'ms', mel: 'G4:2 C5:3 C5:1 C5:2 E5:2 D5:3 C5:1 D5:2 E5:2 C5:3 C5:1 E5:2 G5:2 A5:6 R:2 A5:2 G5:3 E5:1 E5:2 C5:2 D5:3 C5:1 D5:2 A4:2 G4:3 G4:1 A4:2 C5:2 E5:3 C5:1 D5:3 D5:1 C5:8', ir: 'C:8 C:8 C:8 F:8 C:8 C:8 F:8 G:8 C:8' },
    { id: 'padang', judul: 'Padang Pagi (gubahan asli Kampus AIFesta)', u: .24, inst: 'seruling', ib: 'gitar', w: 'p', mel: 'G5:2 A5:2 C6:4 A5:2 G5:2 E5:4 G5:2 A5:2 C6:2 D6:2 C6:4 A5:4 G5:2 E5:2 D5:2 E5:2 G5:4 E5:4 D5:2 E5:2 G5:2 A5:2 G5:4 C5:4', ir: 'C:8 Am:8 F:8 C:8 C:8 Am:8 F:8 G:8' },
    { id: 'senja', judul: 'Senja di Taman (gubahan asli Kampus AIFesta)', u: .26, inst: 'piano', ib: 'gitar', w: 'rh', mel: 'E5:3 D5:1 C5:2 D5:2 E5:4 G5:4 A5:3 G5:1 E5:2 D5:2 C5:6 R:2 D5:3 E5:1 G5:2 E5:2 D5:4 C5:4 A4:3 C5:1 D5:2 C5:2 A4:8', ir: 'C:8 Am:8 F:8 C:8 G:8 C:8 F:8 Am:8' },
    { id: 'bintang', judul: 'Bintang Kampus (gubahan asli Kampus AIFesta)', u: .42, inst: 'kotak', ib: 'kotak', w: 'm', mel: 'G5:2 E5:2 D5:2 C5:2 D5:2 E5:4 R:2 G5:2 A5:2 G5:2 E5:2 D5:4 C5:4 R:2 E5:2 D5:2 C5:2 A4:2 C5:4 D5:4 R:2', ir: 'C:8 Am:8 F:8 G:8 C:8 F:8' },
    { id: 'kopi', judul: 'Kopi Sore (gubahan asli Kampus AIFesta)', u: .19, inst: 'gitar', ib: 'gitar', w: 'ks', mel: 'E5:2 G5:2 A5:3 G5:1 E5:2 D5:2 C5:4 D5:2 E5:2 G5:3 E5:1 D5:2 C5:2 A4:4 C5:2 D5:2 E5:3 D5:1 C5:2 A4:2 G4:4 A4:2 C5:2 D5:3 C5:1 A4:2 G4:2 A4:6 R:2', ir: 'C:8 Am:8 F:8 G:8 C:8 Am:8 Dm:8 G:8' }
  ];
  // w: p pagi, s siang, r sore, m malam, h boleh saat hujan, k cocok untuk kafe (huruf lain dipakai sesuai arti di ambilLagu)
  const NAMA_NADA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const frek = (n) => { const m = n.match(/^([A-G])(#|b)?(\d)$/); const s = NAMA_NADA[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12; return 440 * 2 ** ((s - 69) / 12); };
  const KORD = { '': [0, 4, 7], m: [0, 3, 7] };
  const frekKord = (k, oktaf) => { const m = k.match(/^([A-G])(#|b)?(m?)$/); const dasar = frek(m[1] + (m[2] || '') + oktaf); return KORD[m[3]].map(i => dasar * 2 ** (i / 12)); };
  const kompilasi = lg => {
    if (lg.ev) return lg.ev;
    const ev = []; let t = 0;
    for (const tok of lg.mel.split(' ')) { const [n, d] = tok.split(':'), du = Number(d); if (n !== 'R') ev.push({ t: t * lg.u, f: frek(n), d: du * lg.u * 1.05, i: lg.inst, v: 1 }); t += du; }
    const total = t, kord = lg.ir.split(' '); let tk = 0, k = 0;
    while (tk < total) {
      const [nm, d] = kord[k % kord.length].split(':'), du = Number(d), [r, tr, li] = frekKord(nm, 3);
      const pola = [r / 2, tr, li, tr * 2, li, tr];   // dipetik naik turun
      for (let u = 0, j = 0; u < du && tk + u < total; u += 2, j++) ev.push({ t: (tk + u) * lg.u, f: j === 0 ? r / 2 : pola[j % pola.length], d: lg.u * (j === 0 ? 4 : 2.5), i: lg.ib, v: j === 0 ? .8 : .5 });
      tk += du; k++;
    }
    ev.sort((a, b) => a.t - b.t); lg.ev = ev; lg.durasi = total * lg.u; return ev;
  };
  let sedang = null, urutLagu = 0, tempat = '', terakhirId = '';
  const kafeOn = () => tempat === 'kafe';
  function pilihLagu() {
    const h = jamSekarang(), w = h >= 5 && h < 10 ? 'p' : h >= 10 && h < 15 ? 's' : h >= 15 && h < 18 ? 'r' : 'm', hujan = cuacaKini.hujan > .3;
    let calon = LAGU.filter(l => l.w.includes(w) && (!hujan || l.w.includes('h') || l.w.includes('m')));
    if (kafeOn()) calon = LAGU.filter(l => l.w.includes('k') || l.inst === 'gitar' || l.w.includes('s'));
    if (!calon.length) calon = LAGU;
    const lain = calon.filter(l => l.id !== terakhirId); const dari = lain.length ? lain : calon;
    return dari[Math.floor(Math.random() * dari.length)];
  }
  // ---------- alat musik
  function seruling(f, t, d, v) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; l.frequency.value = 5.2; lg.gain.value = f * .004; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .16, t + .07); g.gain.setValueAtTime(v * .14, t + Math.max(.08, d - .12)); g.gain.exponentialRampToValueAtTime(.0001, t + d + .08);
    const g2 = ctx.createGain(); g2.gain.value = .12; o2.connect(g2); g2.connect(g); o.connect(g); g.connect(master); for (const x of [o, o2, l]) { x.start(t); x.stop(t + d + .15); }
  }
  function petik(f, t, d, v, terang) {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f;
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(terang ? 3200 : 1800, t); fl.frequency.exponentialRampToValueAtTime(380, t + .5); fl.Q.value = 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .13, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + Math.min(1.4, d + .5));
    o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + 1.6);
  }
  function marimba(f, t, d, v) { nada(f, t, .6, { vol: v * .2 }); nada(f * 3.9, t, .09, { vol: v * .07 }); nada(f * 2, t, .25, { vol: v * .06, tipe: 'triangle' }); }
  function piano(f, t, d, v) { nada(f, t, 1.3, { vol: v * .16 }); nada(f * 2, t, .8, { vol: v * .06, tipe: 'triangle' }); nada(f * 3, t, .4, { vol: v * .025 }); }
  const MAIN = { seruling, gitar: (f, t, d, v) => petik(f, t, d, v, true), marimba, piano, kotak: (f, t, d, v) => denting(f, t, 1.1, v * .14) };
  function sekuens() {
    if (!aktif || !ctx) return;
    if (!sedang) { if (nanti > ctx.currentTime) return; const l = pilihLagu(); kompilasi(l); sedang = { l, mulai: Math.max(ctx.currentTime + .15, nanti), i: 0 }; terakhirId = l.id; urutLagu++; }
    const ev = sedang.l.ev, batas = ctx.currentTime + .4;
    while (sedang.i < ev.length && sedang.mulai + ev[sedang.i].t < batas) { const e = ev[sedang.i++], at = Math.max(ctx.currentTime, sedang.mulai + e.t); if (!document.hidden) MAIN[e.i](e.f, at, e.d, e.v); }
    if (sedang.i >= ev.length && ctx.currentTime > sedang.mulai + sedang.l.durasi) { nanti = ctx.currentTime + 2.5 + Math.random() * 3; sedang = null; }
  }
  const jadwal = sekuens;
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
    ctx.resume(); aktif = true; nanti = 0; sedang = null; clearInterval(penjadwal); penjadwal = setInterval(jadwal, 90); jadwal(); atasHujan(); return true;
  }
  function matikan() { aktif = false; clearInterval(penjadwal); if (hujan) hujan.gain.setTargetAtTime(0, ctx.currentTime, .2); }
  const efek = fn => () => { if (aktif && ctx) try { fn(ctx.currentTime); } catch {} };
  return {
    nyala: () => aktif,
    ganti() { return aktif ? (matikan(), false) : nyalakan(); },
    volume: () => vol,
    atur(v) { vol = Math.max(0, Math.min(1, v)); try { localStorage.setItem('volume', String(vol)); } catch {} if (master) master.gain.setTargetAtTime(keras(), ctx.currentTime, .05); },
    tempat(t) { if (t !== tempat) { tempat = t; if (aktif && sedang) { sedang = null; nanti = ctx.currentTime + .3; } } },
    uji: () => LAGU.map(l => { kompilasi(l); return { id: l.id, judul: l.judul, detik: Math.round(l.durasi), n: l.ev.length }; }),
    lagu: () => (aktif && sedang ? sedang.l.judul : ''),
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
