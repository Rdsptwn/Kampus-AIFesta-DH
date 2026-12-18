const $ = s => document.querySelector(s);
const layar = $('#layar');
const LEBAR = (W + H) * 16 + 32, TINGGI = (W + H) * 8 + ATAS + 40, RES = 2;
let dpr = 1, cw = 1, ch = 1, tanahCache = null, tanahRot = -1;
const cam = { wx: 32, wy: 18, zoom: 1, tx: null, ty: null };
const jangkar = () => { O.x = (V.rot % 2 ? V.W : V.H) * 16 + 16; O.y = ATAS; };

// ---- waktu Jakarta. ?jam=20 di alamat untuk mencoba
const paksa = new URLSearchParams(location.search).get('jam');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function jamWIB() {
  if (paksa !== null && !isNaN(paksa)) return +paksa % 24;
  const [h, m] = fmt.format(new Date()).split(':').map(Number);
  return h + m / 60;
}
const LANGIT = [[0,14,20,66,.56],[4.5,22,26,72,.52],[6,255,150,110,.22],[8,255,220,160,.06],[11,255,255,255,0],[15,255,255,255,0],[17,255,160,70,.18],[18,190,80,110,.3],[19.5,24,28,80,.5],[24,14,20,66,.56]];
function langit(j) { const i = LANGIT.findIndex(k => k[0] > j), a = LANGIT[i - 1], b = LANGIT[i], f = (j - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * f); }
const waktu = j => j < 4.5 || j >= 18.5 ? 'Malam' : j < 11 ? 'Pagi' : j < 15 ? 'Siang' : 'Sore';
const gelap = j => j < 6 || j >= 17.5;

// ---- data
let state = { siklus: 0, obrolan: [] }, skills = [], warga = [], mhs = [], tamu = null, pilih = null, tur = null;
const ucap = new Map();                    // aktor -> {teks, sampai}
const semua = () => [...warga, ...mhs, ...(tamu ? [tamu] : [])];
const cariAktor = id => warga.find(a => a.id === id) || mhs.find(m => m.kode === id);
const kapanStr = iso => new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const pendek = repo => repo.split('/')[1].slice(0, 14);
const warnaDari = s => `hsl(${hash(hashStr(s)) % 360} 55% 52%)`.replace(/hsl\((\d+) 55% 52%\)/, (_, h) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = `hsl(${h},55%,52%)`; return c.fillStyle; });

function buatAktor(o) { const pos = o.pos; return { rute: [], diam: acak(4000), dalam: null, belakang: false, px: pos[0], py: pos[1], ...o }; }

// ---- tempat dan rencana harian
function tujuan(a, tempat) {
  if (tempat === 'rumah' && a.rumah) return { cell: pintu(a.rumah), masuk: 'rumah' };
  if (tempat === 'taman' || tempat === 'rumah') return { cell: titikTaman(), masuk: null };
  if (tempat === 'kantin') return { cell: pintu(GEDUNG.kantin), masuk: 'kantin' };
  if (tempat === 'rektorat') return { cell: pintu(GEDUNG.rektorat), masuk: 'rektorat' };
  if (tempat === 'gedungLain') { const id = ['febh', 'ftkh', 'talent', 'rnd'][acak(4)]; return { cell: pintu(GEDUNG[id]), masuk: id }; }
  if (a.pt) return { cell: pintu(a.pt), masuk: 'pt' };
  const id = a.gedung in GEDUNG ? a.gedung : 'kantin';
  return { cell: pintu(GEDUNG[id]), masuk: id };
}
function rencana(a, j) {
  if (a.tipe === 'tamu') return ['taman', 'gedungLain', 'kantin', 'taman'][acak(4)];
  const r = Math.random();
  if (j < 5.5 || j >= 21.5) return 'rumah';
  if (j >= 17.5) return r < .7 ? 'rumah' : r < .85 ? 'taman' : 'kantin';
  if (j < 7 && a.dalam === 'rumah') return 'gedung';
  const akt = state.aktivitas?.[a.id], segar = state.waktu && Date.now() - Date.parse(state.waktu) < 8 * 3600e3;
  if (j >= 11.5 && j < 13.5 && r < .45) return 'kantin';
  if (akt && segar && r < .5) return akt.tempat;
  const x = Math.random();
  return x < .5 ? 'gedung' : x < .62 ? 'kantin' : x < .76 ? 'taman' : x < .9 ? 'gedungLain' : 'rektorat';
}
function mulai(a, j) {
  const tempat = rencana(a, j);
  a.aktivitas = state.aktivitas?.[a.id] && state.aktivitas[a.id].tempat === tempat ? state.aktivitas[a.id] : null;
  if (a.dalam === 'rumah' && tempat === 'rumah') { a.diam = 8000; return; }
  a.tuju = tujuan(a, tempat); a.dalam = null; a.ruang = null;
  a.rute = jalur([Math.round(a.px), Math.round(a.py)], a.tuju.cell); a.diam = 0;
  if (!a.rute.length) tiba(a);
}
function tiba(a) {
  const tj = a.tuju;
  if (tj?.masuk && (tj.masuk === 'rumah' || Math.random() < .8)) { a.dalam = tj.masuk; a.diam = tj.masuk === 'rumah' ? 25000 + acak(40000) : 18000 + acak(40000); }
  else a.diam = 2500 + acak(6000);
}
function gerak(a, dt, laju) {
  const [tx, ty] = a.rute[0], dx = tx - a.px, dy = ty - a.py, jarak = Math.hypot(dx, dy), maju = dt * laju;
  a.belakang = dx + dy < 0;
  if (jarak <= maju) { a.px = tx; a.py = ty; a.pos = a.rute.shift(); } else { a.px += dx / jarak * maju; a.py += dy / jarak * maju; }
}
function langkah(a, dt, j) {
  if (a.rute.length) { gerak(a, dt, .0022); if (!a.rute.length) { a.pos = [Math.round(a.px), Math.round(a.py)]; if (!a.kendali) tiba(a); } return; }
  if (a.kendali) return;
  if ((a.diam -= dt) < 0) mulai(a, j);
}

// ---- mahasiswa: skill yang lolos ACC tinggal di kost; yang punya halaman web punya PT sendiri
function sinkronMahasiswa() {
  const lolos = skills.filter(s => s.status === 'disetujui').slice(0, KOST.length);
  const punyaWeb = lolos.filter(s => s.homepage).slice(0, PT.length);
  const baru = [];
  lolos.forEach((s, i) => {
    let m = mhs.find(x => x.skill.repo === s.repo);
    if (!m) {
      const pos = pintu(KOST[i]), asal = warga.find(a => a.id === s.untuk);
      m = buatAktor({ id: 'mhs:' + s.repo, kode: 'mhs:' + pendek(s.repo), nama: pendek(s.repo), jabatan: 'Mahasiswa', tipe: 'mhs', no: hashStr(s.repo), p: hashStr(s.repo) % 2 === 0,
        baju: warnaDari(s.repo), pos, skill: s, gedung: asal?.gedung || 'kantin', dalam: jamWIB() < 6 || jamWIB() >= 21.5 ? 'rumah' : null });
    }
    m.skill = s; m.rumah = KOST[i]; m.kost = i;
    const k = punyaWeb.indexOf(s); m.pt = k >= 0 ? PT[k] : null; m.ptIdx = k;
    baru.push(m);
  });
  mhs = baru;
}
function muatAgen(data) {
  warga = data.map((a, no) => {
    const rumah = RUMAH[no], malam = jamWIB() < 6 || jamWIB() >= 21.5, pos = malam ? pintu(rumah) : pintu(GEDUNG[a.gedung] || GEDUNG.kantin);
    return buatAktor({ ...a, tipe: 'dosen', no, rumah, pos, dalam: malam ? 'rumah' : (Math.random() < .5 ? (a.gedung in GEDUNG ? a.gedung : 'kantin') : null) });
  });
}

// ---- tamu dan tur
let parkir = null;
const NAMA_TOUR = { taman: 'Air mancur', kost: 'Perumahan mahasiswa', pt: 'Kawasan PT' };
const hitungSkill = st => skills.filter(s => s.status === st).length;
const LANGKAH = [
  { cell: () => pintu(GEDUNG.rektorat), teks: () => `Ini Rektorat. Prof. Fesa memimpin, dan Prof. Raka (Mas Ewoks) mengurus repo kampus. Semua rencana harus diperiksa ahli dulu sebelum Rektor ACC.${state.siklus ? ` Rapat terakhir (${kapanStr(state.waktu)} WIB) membahas "${state.tema}", putusannya ${state.putusan}.` : ' Rapat otomatis belum pernah jalan.'}` },
  { cell: () => pintu(GEDUNG.febh), teks: () => `Fakultas Ekonomi, Bisnis dan Hukum, dekannya Prof. Dito. Prodinya: Ekonomi, Manajemen Bisnis, Akuntansi, Perkantoran, dan Hukum. Dito punya platform EA Pro Investing untuk edukasi saham.${state.tugas?.dito ? ` Tugas Dito sekarang: ${state.tugas.dito}.` : ''}` },
  { cell: () => pintu(GEDUNG.ftkh), teks: () => `Fakultas Teknologi, Kreatif dan Humaniora, dekannya Prof. Festi. Prodinya: Pendidikan, IT, DKV, Bahasa, dan Komunikasi. Festi punya AIFesta LearnHub untuk latihan soal.${state.tugas?.festi ? ` Tugas Festi sekarang: ${state.tugas.festi}.` : ''}` },
  { cell: () => pintu(GEDUNG.talent), teks: () => `Kantor Talent. Tiap pagi para dosen mencari skill di GitHub. Skill diperiksa ahli bidang, keamanan, dan lisensi, baru di-ACC Rektor. Saat ini ${hitungSkill('disetujui')} disetujui, ${hitungSkill('diusulkan')} menunggu, ${hitungSkill('ditolak')} ditolak.` },
  { cell: () => pintu(GEDUNG.rnd), teks: () => `Lab RnD. Dr. Nala si skeptis menguji dan mengkritik semua rencana.${state.pemeriksaan?.length ? ` Pemeriksaan terakhir: ${state.pemeriksaan.filter(p => p.aman && p.bermanfaat).length} dari ${state.pemeriksaan.length} pemeriksa bilang aman dan bermanfaat.` : ''}` },
  { cell: () => pintu(GEDUNG.kantin), teks: () => 'Kafe Kampus. Juno, magang merangkap barista, bikin es kopi susu. Banyak ide bagus lahir di sini.' },
  { cell: () => sekitar([AIR.x + 2, AIR.y + AIR.h + 1]), teks: () => 'Air mancur di tengah kampus, tempat nongkrong dan mikir sebelum rapat.' },
  { cell: () => sekitar([5, 16]), teks: () => `Perumahan mahasiswa. Tiap skill yang lolos ACC jadi mahasiswa dan dapat kamar kost. Sekarang ${mhs.length} penghuni dari ${KOST.length} kamar.` },
  { cell: () => sekitar([58, 12]), teks: () => `Kawasan PT. Skill yang punya halaman web sendiri dapat gedung sendiri. Sekarang ada ${mhs.filter(m => m.pt).length} PT dari ${PT.length} lahan.` },
  { cell: () => sekitar([32, 22]), teks: () => 'Itu tadi keliling kampus. Perumahan dosen ada di selatan, di seberang jalan raya. Silakan jalan-jalan sendiri, atau klik gedung buat lihat dalamnya.' }
];
function dekatGuide(c) { const k = sekitar([c[0] + 1, c[1]]); return k[0] === c[0] && k[1] === c[1] ? sekitar([c[0] - 1, c[1]]) : k; }
function mulaiTur() {
  const ayu = warga.find(a => a.id === 'ayu'); if (!ayu || !tamu) return;
  tur = { i: -1, fase: 'jemput', sampai: 0, ayu };
  ayu.kendali = true; tamu.kendali = true; ayu.dalam = null; ayu.aktivitas = null;
  ayu.rute = jalur([Math.round(ayu.px), Math.round(ayu.py)], sekitar([tamu.pos[0] + 1, tamu.pos[1]]));
  $('#tur').hidden = false; $('#tur b').textContent = 'Ayu, Humas'; $('#tur p').textContent = 'Ayu lagi jalan ke parkiran buat menyambut...';
}
function akhiriTur() {
  if (!tur) return;
  tur.ayu.kendali = false; tur.ayu.diam = 3000; if (tamu) { tamu.kendali = false; tamu.diam = 3000; }
  tur = null; $('#tur').hidden = true; cam.tx = null;
}
function ubahTur(t, now) {
  if (!tur) return;
  const { ayu } = tur;
  if (ayu.rute.length || tamu.rute.length) { cam.tx = (ayu.px + tamu.px) / 2; cam.ty = (ayu.py + tamu.py) / 2; return; }
  if (tur.fase === 'jemput') {
    tur.fase = 'bicara'; tur.i = -1; tur.sampai = now + 5500; ayu.belakang = false;
    const s = `Halo ${tamu.nama} dari ${parkir.asal}, selamat datang di Kampus AIFesta! Aku Ayu dari Humas. Yuk keliling, nanti kujelasin tiap bagiannya.`;
    $('#tur p').textContent = s; $('#tur small').textContent = 'Tur kampus'; ucap.set(ayu, { teks: `Halo ${tamu.nama}, selamat datang!`, sampai: now + 5500 }); return;
  }
  if (now < tur.sampai) return;
  if (tur.fase === 'bicara') {
    const i = tur.i + 1;
    if (i >= LANGKAH.length) return akhiriTur();
    tur.i = i; tur.fase = 'jalan';
    const c = LANGKAH[i].cell();
    ayu.rute = jalur([Math.round(ayu.px), Math.round(ayu.py)], c);
    tamu.rute = jalur([Math.round(tamu.px), Math.round(tamu.py)], dekatGuide(c));
    $('#tur p').textContent = 'Yuk, ikut aku ke sini...'; $('#tur small').textContent = `Langkah ${i + 1} dari ${LANGKAH.length}`;
    return;
  }
  // tiba di tempat: jelaskan
  const L = LANGKAH[tur.i], teks = L.teks();
  tur.fase = 'bicara'; tur.sampai = now + Math.max(7000, teks.length * 65);
  $('#tur p').textContent = teks; ayu.belakang = false; tamu.belakang = false;
  ucap.set(ayu, { teks: teks.split(/(?<=[.!?]) /)[0].slice(0, 90), sampai: tur.sampai });
}

function majuMobilTamu(dt) {
  if (!parkir) return;
  const lajur = PARKIR.y + 3.4, depan = PARKIR.y + .5;
  if (parkir.fase === 'masuk') { parkir.y -= dt * .004; if (parkir.y <= lajur) { parkir.y = lajur; parkir.fase = 'belok'; } }
  else if (parkir.fase === 'belok') { parkir.x -= dt * .004; if (parkir.x <= parkir.slot + .35) { parkir.x = parkir.slot + .35; parkir.fase = 'parkir'; } }
  else if (parkir.fase === 'parkir') {
    parkir.y -= dt * .002;
    if (parkir.y <= depan) {
      parkir.y = depan; parkir.fase = 'selesai';
      const pos = sekitar([parkir.slot, PARKIR.y - 1]);
      tamu = buatAktor({ id: 'tamu', tipe: 'tamu', no: 3, baju: '#10b981', nama: parkir.nama, jabatan: 'Tamu dari ' + parkir.asal, pos, gedung: 'taman', diam: 1e9, kendali: true });
      sapa(`Selamat datang, ${parkir.nama} dari ${parkir.asal}!`); mulaiTur();
    }
  }
}

// ---- gambar
function lapisTanah() {
  if (tanahRot === V.rot && tanahCache) return;
  const c = tanahCache || document.createElement('canvas'); c.width = LEBAR * RES; c.height = TINGGI * RES;
  const x = c.getContext('2d'); x.setTransform(RES, 0, 0, RES, 0, 0); jangkar(); tanahStatik(x);
  pakai(cv.getContext('2d')); tanahCache = c; tanahRot = V.rot;
}
const layarAktor = a => P(a.px + .5, a.py + .5);
function balonTeks(sx, sy, teks, y0) {
  g.font = '500 8px Inter, system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const baris = ['']; for (const k of teks.split(' ')) { const c = (baris.at(-1) + ' ' + k).trim(); if (g.measureText(c).width > 150 && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = c; }
  const w = Math.max(...baris.map(b => g.measureText(b).width)) + 14, h = baris.length * 10 + 9, x = sx - w / 2, y = sy - y0 - h;
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke();
  poli('#fffaf0', [sx - 3, y + h - .5], [sx + 3, y + h - .5], [sx, y + h + 4]);
  g.fillStyle = '#151327'; baris.forEach((b, i) => g.fillText(b, x + 7, y + 9.5 + i * 10));
}
function orang(a, t) {
  const [x, y] = layarAktor(a), jalan = a.rute.length; a.sx = x; a.sy = y;
  lonjong(x, y, 9, 4, '#0005');
  if (a === pilih || a === tamu) { g.strokeStyle = a === tamu ? '#5ef0a0' : '#f7d774'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 11, 5.5, 0, 0, 7); g.stroke(); }
  g.imageSmoothingEnabled = false; g.drawImage(sprite(a, a.belakang, jalan ? 1 + Math.floor(t / 170) % 2 : 0), x - 10, y - 31);
  if (a.aktivitas?.kegiatan && !jalan && /ngopi|kopi/.test(a.aktivitas.kegiatan)) { g.fillStyle = '#f4f1de'; g.fillRect(x + 6, y - 15, 4, 4); }
  g.imageSmoothingEnabled = true;
}
function suasana(t, j, malam) {
  const [r, gr, b, a] = langit(j);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${r | 0},${gr | 0},${b | 0},${a})`; g.fillRect(0, 0, LEBAR, TINGGI); g.globalCompositeOperation = 'source-over';
  if (!gelap(j)) return;
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of LAMPU) cahaya(...P(x + .5, y + .5, 22), 34, '#ffc85066');
  for (const q of semuaBangunan()) if (q.t > 20) for (let i = q.x + .9; i < q.x + q.w; i += 1.3) cahaya(...P(i, q.y + q.h, 18), 13, '#ffc85040');
  cahaya(...P(AIR.x + 2, AIR.y + 2, 10), 80, '#60c8ff30');
  for (let i = 0; i < 30; i++) cahaya((i * 137 + Math.sin(t / 1400 + i) * 26 + 1100) % LEBAR, (i * 89 + Math.cos(t / 1100 + i * 2) * 18 + 600) % (TINGGI - 150) + 100, 4, '#d9ff7acc');
  g.globalCompositeOperation = 'source-over';
}

let lalu = 0, pesanObrolan = { i: -1, sampai: 0 }, celetukSampai = 0;
function gambar(t) {
  const dt = Math.min(t - lalu, 50); lalu = t;
  const j = jamWIB(), malam = gelap(j), now = t;
  jangkar(); majuMobilTamu(dt);
  for (const a of semua()) langkah(a, dt, j);
  ubahTur(t, now);
  // kamera
  if (cam.tx != null) { cam.wx += (cam.tx - cam.wx) * .06; cam.wy += (cam.ty - cam.wy) * .06; }
  const c = cv.getContext('2d'); pakai(c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  lapisTanah(); jangkar();
  const [fx, fy] = P(cam.wx, cam.wy), z = cam.zoom * dpr;
  c.setTransform(z, 0, 0, z, dpr * cw / 2 - fx * z, dpr * ch / 2 - fy * z);
  c.imageSmoothingEnabled = true; c.drawImage(tanahCache, 0, 0, LEBAR, TINGGI);
  const lihat = (x, y, w = 1, h = 1) => { const [sx, sy] = P(x + w / 2, y + h / 2); return Math.abs(sx - fx) < cw / 2 / cam.zoom + 140 && Math.abs(sy - fy) < ch / 2 / cam.zoom + 160; };

  // suara: obrolan rapat bergilir, dan celetukan
  if (state.obrolan.length && t > pesanObrolan.sampai) {
    const i = (pesanObrolan.i + 1) % state.obrolan.length, o = state.obrolan[i], a = cariAktor(o.id);
    pesanObrolan = { i, sampai: t + Math.max(4000, o.teks.length * 75) };
    if (a && !(a === tur?.ayu)) ucap.set(a, { teks: o.teks, sampai: pesanObrolan.sampai, rapat: true });
  }
  if (t > celetukSampai) {
    celetukSampai = t + 3500 + Math.random() * 4000;
    const kandidat = warga.filter(a => !a.dalam && a.celetuk && !ucap.has(a) && a !== tur?.ayu);
    if (kandidat.length) { const a = kandidat[acak(kandidat.length)]; ucap.set(a, { teks: a.celetuk[acak(a.celetuk.length)], sampai: t + 4200 }); }
  }
  for (const [a, u] of ucap) if (u.sampai < t) ucap.delete(a);

  const benda = [], T = (x, y, w, h, fn) => { if (lihat(x, y, w, h)) benda.push({ wx: x, wy: y, ww: w, wh: h, gambar: fn }); };
  for (const b of Object.values(GEDUNG)) T(b.x - .2, b.y - .2, b.w + .4, b.h + .8, () => bangunan(b, { terang: malam }));
  const rumahTerang = new Set([...warga, ...mhs].filter(a => a.dalam === 'rumah').map(a => a.rumah));
  warga.forEach(a => T(a.rumah.x, a.rumah.y, a.rumah.w, a.rumah.h + .5, () => bangunan({ ...a.rumah, atap: a.baju }, { tembok: '#f4ead4', terang: rumahTerang.has(a.rumah) || malam })));
  KOST.forEach((k, i) => { const m = mhs.find(x => x.kost === i); T(k.x, k.y, k.w, k.h + .5, () => bangunan({ ...k, atap: m ? m.baju : '#8a8f9c' }, { tembok: '#f6efe0', terang: !!m && (malam || rumahTerang.has(k)), mati: !m })); });
  PT.forEach((p, i) => { const m = mhs.find(x => x.ptIdx === i); if (m) T(p.x, p.y, p.w, p.h + .5, () => bangunan({ ...p, atap: m.baju }, { tembok: '#dfe6ee', terang: malam })); else T(p.x, p.y, p.w, p.h, () => { lantai(p.x + .2, p.y + .2, p.w - .4, p.h - .4, '#cfc6ac'); lantai(p.x + .2, p.y + .2, p.w - .4, .15, '#b5523b'); }); });
  for (const [x, y] of POHON) T(x + .1, y + .1, .8, .8, () => pohon(x, y));
  for (const [x, y] of LAMPU) T(x + .3, y + .3, .4, .4, () => lampu(x, y, malam));
  for (const [x, y] of BANGKU) T(x + .1, y, .8, 1, () => { balok(x + .15, y, .2, 1, 0, 16, '#7a5234'); balok(x + .35, y, .45, 1, 5, 8, '#b07d4f'); });
  T(AIR.x, AIR.y, AIR.w, AIR.h, () => airMancur(t));
  for (const m of MOBIL_RAYA) { const [x, y] = posMobilRaya(m, t); T(x, y, 2, 1.3, () => mobil(x, y, m[0])); }
  if (parkir) { const arahX = parkir.fase === 'belok'; T(parkir.x, parkir.y, arahX ? 2 : 1.3, arahX ? 1.3 : 2, () => mobil(parkir.x, parkir.y, '#e11d48', arahX)); }
  for (const a of semua()) if (!a.dalam) T(a.px + .3, a.py + .3, .4, .4, () => orang(a, t));
  urutkan(benda).forEach(b => b.gambar());
  suasana(t, j, malam);

  // label dan balon
  for (const b of Object.values(GEDUNG)) { const [x, y] = P(b.x + b.w / 2, b.y + b.h, 0); plakat(b.nama, x, y + 14, 8); }
  plakat('PARKIR TAMU', ...P(PARKIR.x + 3, PARKIR.y + PARKIR.h, 0), 8);
  plakat('PERUMAHAN MAHASISWA', ...P(5, 1.2, 0), 9, '#c9f2ff'); plakat('KAWASAN PT', ...P(58.5, 1.2, 0), 9, '#ffe0a8');
  plakat('PERUMAHAN DOSEN', ...P(32, 37.6, 0), 9, '#ffd6e5'); plakat('JL. RAYA', ...P(32, 34, 0), 8, '#d8dae6');
  if (cam.zoom >= .7) {
    for (const a of semua()) if (!a.dalam && lihat(a.px, a.py)) plakat(a.nama, a.sx, a.sy - 37, 6.5, a === pilih ? '#151327' : a === tamu ? '#06281c' : '#fff', a === pilih ? '#f7d774' : a === tamu ? '#5ef0a0' : '#151327b3');
    KOST.forEach((k, i) => { const m = mhs.find(x => x.kost === i); if (m && lihat(k.x, k.y)) plakat(m.nama, ...P(k.x + 1.5, k.y + 3.1, 0), 6, '#c9f2ff'); });
    PT.forEach((p, i) => { const m = mhs.find(x => x.ptIdx === i); if (m && lihat(p.x, p.y)) plakat('PT ' + m.nama, ...P(p.x + 2, p.y + 4.2, 0), 6.5, '#ffe0a8'); });
  }
  if (cam.zoom >= 1.25) warga.forEach(a => { if (lihat(a.rumah.x, a.rumah.y)) plakat(a.nama, ...P(a.rumah.x + 2, a.rumah.y + 3.3, 0), 5.5, '#ffd6e5'); });
  for (const [a, u] of ucap) { if (a === tamu && !u) continue; const [sx, sy] = a.dalam ? P(a.px + .5, a.py + .5, 30) : [a.sx ?? layarAktor(a)[0], a.sy ?? layarAktor(a)[1]]; if (lihat(a.px, a.py)) balonTeks(sx, sy, u.teks, a.dalam ? 6 : 44); }

  // ruangan terbuka
  if (!$('#ruang').hidden) {
    const penghuni = semua().filter(a => a.dalam === ruangAktif), bicara = new Map();
    for (const [a, u] of ucap) bicara.set(a.id, u.teks);
    gambarRuang($('#kanvasRuang').getContext('2d'), ruangAktif, penghuni, t, malam, bicara); jangkar();
    pakai(cv.getContext('2d'));
    const daftar = penghuni.map(a => a.nama).join(', ');
    if ($('#isiRuang').textContent !== daftar) $('#isiRuang').textContent = daftar ? 'Di dalam: ' + daftar : 'Ruangan kosong.';
  }
  const teks = `${waktu(j)} · ${String(j | 0).padStart(2, '0')}.${String((j % 1 * 60) | 0).padStart(2, '0')} WIB`;
  if ($('#jam').textContent !== teks) $('#jam').textContent = teks;
  requestAnimationFrame(gambar);
}

// ---- antarmuka
let ruangAktif = 'rektorat';
const logis = (cx, cy) => { const r = cv.getBoundingClientRect(); jangkar(); const [fx, fy] = P(cam.wx, cam.wy); return [(cx - r.left - cw / 2) / cam.zoom + fx, (cy - r.top - ch / 2) / cam.zoom + fy]; };
function sapa(s) { const el = $('#sapa'); el.textContent = s; el.hidden = false; setTimeout(() => el.hidden = true, 6000); }
function kartu({ judul, sub, teks, kecil, tautan = [] }) {
  $('#profil').hidden = false; $('#profil h2').textContent = judul; $('#profil strong').textContent = sub || ''; $('#profil p').textContent = teks || ''; $('#profil small').textContent = kecil || '';
  $('#profil .platform').replaceChildren(...tautan.filter(t => t.url).map(t => { const e = document.createElement('a'); e.href = t.url; e.target = '_blank'; e.rel = 'noopener'; e.textContent = t.nama + ' ↗'; return e; }));
}
function buka(a) {
  pilih = a; if (!a) { $('#profil').hidden = true; return; }
  if (a.tipe === 'mhs') {
    const s = a.skill, dosen = warga.find(w => w.id === s.untuk);
    kartu({ judul: a.nama, sub: `Mahasiswa, bimbingan ${dosen?.nama || '-'}`, teks: `Kegunaan: ${s.kegunaan}. Manfaat: ${s.manfaat}. Dipakai sampai: ${s.sampai || '-'}.`,
      kecil: `${s.repo}, lisensi ${s.lisensi}. ${(s.ulasan || []).length ? 'Lolos pemeriksaan ' + s.ulasan.map(u => warga.find(w => w.id === u.id)?.nama).join(', ') + '.' : ''}`,
      tautan: [{ nama: 'Repo GitHub', url: 'https://github.com/' + s.repo }, { nama: a.pt ? 'Halaman web PT' : '', url: a.pt ? s.homepage : '' }] });
  } else if (a.tipe === 'tamu') kartu({ judul: a.nama, sub: a.jabatan, teks: 'Itu kamu. Klik gedung untuk lihat dalamnya, atau klik orang untuk kenalan.' });
  else {
    const u = state.obrolan.filter(o => o.id === a.id).pop(), akt = state.aktivitas?.[a.id];
    kartu({ judul: a.nama, sub: a.jabatan, teks: 'Tugas: ' + (state.tugas?.[a.id] || a.tugas),
      kecil: u ? `“${u.teks}”` : (state.siklus ? 'Belum ikut rapat terakhir.' : 'Obrolan muncul setelah rapat pertama.'), tautan: a.platform ? [{ nama: a.platform.nama, url: a.platform.url }] : [] });
    if (akt?.kegiatan) $('#profil small').textContent += ` Rencana: ${akt.kegiatan}.`;
  }
  jangkar(); cam.tx = a.px + .5; cam.ty = a.py + .5; setTimeout(() => { if (!tur) cam.tx = null; }, 1500);
}
function bukaRuang(id) {
  ruangAktif = id; buka(null); $('#ruang').hidden = false; tutupPanel('rapat', 'skill');
  $('#ruang h2').textContent = RUANG[id].judul; siapkanKanvasRuang($('#kanvasRuang'));
  $('#ruang .platform').replaceChildren(...warga.filter(a => a.gedung === id && a.platform).map(a => { const e = document.createElement('a'); e.href = a.platform.url; e.target = '_blank'; e.rel = 'noopener'; e.textContent = `${a.platform.nama} ↗`; return e; }));
  for (const b of $('#pilihRuang').children) b.setAttribute('aria-pressed', b.dataset.id === id);
}
function tutupPanel(...ids) { for (const id of ids) $('#' + id).hidden = true; }
function klikPeta(cx, cy) {
  const [X, Y] = logis(cx, cy);
  const a = semua().filter(a => !a.dalam).find(a => a.sx != null && Math.abs(a.sx - X) < 11 && Y > a.sy - 42 && Y < a.sy + 4);
  if (a) return buka(a);
  const kena = [];
  const coba = (b, jenis, idx) => { for (let z = 0; z <= b.t + 16; z += 6) { const [gx, gy] = layarKeDunia(X, Y + z); if (gx >= b.x && gx <= b.x + b.w && gy >= b.y && gy <= b.y + b.h) { const [rx, ry] = rotasi(b.x + b.w / 2, b.y + b.h / 2); kena.push({ b, jenis, idx, d: rx + ry }); return; } } };
  jangkar();
  for (const [id, b] of Object.entries(GEDUNG)) coba(b, 'gedung', id);
  KOST.forEach((b, i) => coba(b, 'kost', i)); PT.forEach((b, i) => coba(b, 'pt', i)); RUMAH.forEach((b, i) => coba(b, 'rumah', i));
  kena.sort((p, q) => q.d - p.d);
  const k = kena[0]; if (!k) return buka(null);
  if (k.jenis === 'gedung') return bukaRuang(k.idx);
  if (k.jenis === 'rumah') { const d = warga[k.idx]; return kartu({ judul: `Rumah ${d.nama}`, sub: d.jabatan, teks: 'Perumahan dosen. Malam hari lampunya menyala kalau penghuninya pulang.' }); }
  if (k.jenis === 'kost') { const m = mhs.find(x => x.kost === k.idx); return m ? buka(m) : kartu({ judul: 'Kamar kost kosong', teks: 'Akan terisi kalau ada skill yang lolos pemeriksaan dan di-ACC Rektor.' }); }
  const m = mhs.find(x => x.ptIdx === k.idx);
  return m ? kartu({ judul: 'PT ' + m.nama, sub: 'Punya halaman web sendiri', teks: `${m.skill.kegunaan}. ${m.skill.manfaat}.`, kecil: m.skill.repo, tautan: [{ nama: 'Buka halaman web', url: m.skill.homepage }, { nama: 'Repo GitHub', url: 'https://github.com/' + m.skill.repo }] })
    : kartu({ judul: 'Lahan PT kosong', teks: 'Skill yang punya halaman web sendiri akan dapat gedung di sini.' });
}

// kamera: geser, zoom, putar
function ubahZoom(f, cx, cy) { cam.zoom = Math.max(.45, Math.min(3, cam.zoom * f)); }
const titik = new Map(); let geseran = null, jarakAwal = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); titik.set(e.pointerId, [e.clientX, e.clientY]); geseran = { x: e.clientX, y: e.clientY, pindah: false }; jarakAwal = 0; cam.tx = null; });
cv.addEventListener('pointermove', e => {
  if (!titik.has(e.pointerId)) return; titik.set(e.pointerId, [e.clientX, e.clientY]);
  if (titik.size === 2) { const [p, q] = [...titik.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (jarakAwal) ubahZoom(d / jarakAwal); jarakAwal = d; geseran.pindah = true; return; }
  if (!geseran) return;
  const dx = e.clientX - geseran.x, dy = e.clientY - geseran.y;
  if (!geseran.pindah && Math.hypot(dx, dy) < 6) return;
  geseran.pindah = true; geseran.x = e.clientX; geseran.y = e.clientY; jangkar();
  const [fx, fy] = P(cam.wx, cam.wy), [nx, ny] = layarKeDunia(fx - dx / cam.zoom, fy - dy / cam.zoom);
  cam.wx = Math.max(0, Math.min(W, nx)); cam.wy = Math.max(0, Math.min(H, ny));
});
cv.addEventListener('pointerup', e => { titik.delete(e.pointerId); if (geseran && !geseran.pindah && !titik.size) klikPeta(e.clientX, e.clientY); if (!titik.size) geseran = null; });
cv.addEventListener('pointercancel', e => { titik.delete(e.pointerId); geseran = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); ubahZoom(e.deltaY < 0 ? 1.12 : .9); }, { passive: false });
$('#zoomIn').onclick = () => ubahZoom(1.25); $('#zoomOut').onclick = () => ubahZoom(.8);
const putar = n => { V.rot = (V.rot + n + 4) % 4; tanahRot = -1; };
$('#putarKiri').onclick = () => putar(-1); $('#putarKanan').onclick = () => putar(1);
addEventListener('keydown', e => { if (e.key === 'Escape') { tutupPanel('ruang', 'rapat', 'skill'); buka(null); } if (e.key === 'q') putar(-1); if (e.key === 'e') putar(1); });
for (const b of document.querySelectorAll('[data-tutup]')) b.onclick = () => tutupPanel(...b.dataset.tutup.split(','));
$('#tutup').onclick = () => buka(null);
$('#lewatiTur').onclick = akhiriTur;
$('#masukRuang').onclick = () => bukaRuang(ruangAktif);
$('#bukaRapat').onclick = () => { $('#rapat').hidden = !$('#rapat').hidden; $('#skill').hidden = true; };
$('#bukaSkill').onclick = async () => {
  const panel = $('#skill'); panel.hidden = !panel.hidden; if (panel.hidden) return;
  $('#rapat').hidden = true; await muatSkills(); tampilSkill();
};
$('#ulangTur').onclick = () => { if (tamu && !tur) { tamu.rute = []; mulaiTur(); } else if (!tamu) sapa('Isi nama dulu dan parkir ya.'); };
for (const id of Object.keys(RUANG)) { const b = document.createElement('button'); b.dataset.id = id; b.textContent = RUANG[id].judul.replace(/^(Ruang|Studio|Kantor|Lab) /, ''); b.onclick = () => bukaRuang(id); $('#pilihRuang').append(b); }
addEventListener('resize', () => { ukur(); if (!$('#ruang').hidden) siapkanKanvasRuang($('#kanvasRuang')); });
function ukur() { dpr = Math.min(devicePixelRatio || 1, 2); cw = layar.clientWidth; ch = layar.clientHeight; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; }

// buku tamu: hanya disimpan di browser pengunjung
const simpanan = () => { try { return JSON.parse(localStorage.getItem('tamu')) || {}; } catch { return {}; } };
const bersih = (s, n) => s.replace(/\s+/g, ' ').trim().slice(0, n);
$('#nama').value = simpanan().nama || ''; $('#asal').value = simpanan().asal || '';
$('#masuk form').onsubmit = e => {
  e.preventDefault();
  const nama = bersih($('#nama').value, 16), asal = bersih($('#asal').value, 30); if (!nama || !asal) return;
  try { localStorage.setItem('tamu', JSON.stringify({ nama, asal })); } catch {}
  $('#masuk').hidden = true;
  parkir = { nama, asal, slot: SLOT[acak(SLOT.length)], x: SLOT[4] + 2.35, y: 33.2, fase: 'masuk' };
  cam.tx = 33; cam.ty = 27; cam.zoom = Math.max(cam.zoom, 1.1);
};

// data terbaru langsung dari repo, karena commit bot tidak membangun ulang Pages
const BASE = location.hostname.endsWith('github.io') ? 'https://raw.githubusercontent.com/Rdsptwn/Kampus-AIFesta-DH/main/data/' : 'data/';
async function ambil(f) { const r = await fetch(BASE + f, { cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); }
async function muatState() {
  try { const s = await ambil('state.json'); if (Array.isArray(s.obrolan)) state = s; } catch { return; }
  if (!state.siklus) return;
  $('#status').textContent = `Rapat terakhir ${kapanStr(state.waktu)} WIB`;
  $('#rapat h2').textContent = state.tema;
  $('#rapat p').textContent = `Putusan Rektor: ${state.putusan}. ${state.ringkasan}`;
  const nm = id => cariAktor(id)?.nama || id;
  $('#rapat ul').replaceChildren(...state.obrolan.map(o => { const li = document.createElement('li'), n = document.createElement('b'); n.textContent = nm(o.id) + ': '; li.append(n, o.teks); return li; }),
    ...(state.pemeriksaan || []).map(p => { const li = document.createElement('li'); li.textContent = `Pemeriksaan ${nm(p.id)}: ${p.aman ? 'aman' : 'TIDAK aman'}, ${p.bermanfaat ? 'bermanfaat' : 'kurang bermanfaat'}.`; li.className = 'periksa'; return li; }));
  $('#bukaRapat').hidden = false;
}
async function muatSkills() { try { const d = await ambil('skills.json'); if (Array.isArray(d)) { skills = d; sinkronMahasiswa(); } } catch {} }
function tampilSkill() {
  const n = st => skills.filter(s => s.status === st).length;
  $('#skill p').textContent = skills.length ? `${n('disetujui')} disetujui, ${n('diusulkan')} menunggu, ${n('ditolak')} ditolak, ${n('pensiun')} pensiun. Penilaian dibuat AI, cek sendiri sebelum dipakai.` : 'Belum ada. Pencarian jalan tiap pagi.';
  const urut = { disetujui: 0, diusulkan: 1, ditolak: 2, pensiun: 3 };
  $('#skill ul').replaceChildren(...[...skills].sort((a, b) => urut[a.status] - urut[b.status]).map(s => {
    const li = document.createElement('li'), a = document.createElement('a'); a.href = 'https://github.com/' + s.repo; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.repo; li.append(a);
    const nm = id => warga.find(w => w.id === id)?.nama || id;
    const baris = [['Status', s.status + (s.risiko ? ` (risiko ${s.risiko})` : '')], ['Ditemukan', nm(s.penemu || s.untuk)], ['Kegunaan', s.kegunaan], ['Manfaat', s.manfaat], ['Pakai sampai', s.sampai], ['Pemeriksaan', (s.ulasan || []).map(u => `${nm(u.id)}: ${u.aman ? 'aman' : 'BAHAYA'}, ${u.bermanfaat ? 'bermanfaat' : 'kurang manfaat'}${u.catatan ? ` ("${u.catatan}")` : ''}`).join('; ')], ['Putusan Rektor', s.putusan ? `${s.putusan.hasil}. ${s.putusan.alasan}` : '']];
    for (const [l, v] of baris) if (v) { const d = document.createElement('div'); d.textContent = `${l}: ${v}`; li.append(d); }
    return li;
  }));
}

fetch('data/agents.json').then(r => r.json()).then(async data => {
  muatAgen(data);
  for (const a of warga) { const b = document.createElement('button'); b.textContent = a.nama; b.style.setProperty('--warna', a.baju); b.onclick = () => { tutupPanel('ruang'); buka(a); }; $('#daftar').append(b); }
  ukur(); cam.zoom = Math.max(.6, Math.min(1.3, cw / 1000));
  await muatSkills(); muatState(); requestAnimationFrame(gambar);
  setInterval(() => { muatState(); muatSkills(); }, 5 * 60000);
});
