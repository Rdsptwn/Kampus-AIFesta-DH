// Hari Minggu libur, dan rapat dadakan: staf memanggil, peserta naik mobil dari rumah dan berkumpul di Gedung Rapat Utama dalam 1-3 menit.
const QS = new URLSearchParams(location.search);
const FMT_HARI = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', weekday: 'short' });
const mingguan = () => QS.get('hari') ? QS.get('hari') === 'minggu' : FMT_HARI.format(new Date()) === 'Sun';
const SKALA = Math.max(1, +QS.get('cepat') || 1);          // ?cepat=10 mempercepat waktu kumpul untuk uji coba
let dadakan = null, dadakanId = null, bicaraDadakan = 0, bicaraMinggu = 0;

const LIBUR = ['Minggu enaknya santai di taman.', 'Libur dulu hari ini, kerjaan Senin aja.', 'Udara pagi di taman seger banget.', 'Hari ini nggak ada rapat, tenang.', 'Mau jalan-jalan lihat burung ah.', 'Ikan koinya gemuk-gemuk ya.', 'Anak-anak main di taman, rame banget.', 'Istirahat itu bagian dari kerja juga.'];
const BARIS = [
  'Soal "{t}", dari bidang {b} saya siap bantu.',
  'Setuju. Untuk "{t}", saya usul tugasnya dibagi per bidang.',
  'Risikonya perlu dicek dulu sebelum "{t}" dijalankan.',
  'Saya catat dulu, nanti ditindaklanjuti tim {b}.',
  'Kalau ada data pendukung "{t}", tolong dibagikan ke saya.',
  'Dari sisi {b}, "{t}" masih bisa dikejar hari ini.'
];
const kataKunci = s => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter(k => k.length > 3 && !['yang', 'dengan', 'untuk', 'dan', 'dari', 'dosen', 'kampus', 'ketua', 'kepala', 'bidang'].includes(k));

// siapa yang dipanggil: yang disebut namanya, atau yang bidangnya nyambung. Rektor selalu hadir. Kata "semua" memanggil seluruh dosen.
function pesertaDadakan(topik) {
  return warga.filter(a => !a.kendali && a !== tur?.ayu);   // seluruh dosen dipanggil supaya yang hadir ramai
}

// ---- perjalanan: jalan ke garasi, nyetir lewat aspal ke lahan parkir, jalan kaki ke gedung. Pulangnya kebalikannya.
const slotParkir = a => SLOT_PARKIR[a.no % SLOT_PARKIR.length];   // [x, y, menyamping]
function jalanKaki(a, cell, masuk = null) {
  for (const [i, u] of kursiPakai) if (u === a) kursiPakai.delete(i);
  a.duduk = null; a.ruang = null; a.ngobrol = null; a.dalam = null; a.tuju = { cell, masuk }; a.diam = 0;
  a.rute = jalur([Math.round(a.px), Math.round(a.py)], cell);
  return a.rute.length > 0;
}
function nyetir(a, dari, ke) {
  a.px = dari[0]; a.py = dari[1]; a.pos = dari.slice(0, 2); a.mobil = true; a.mobilDi = 'jalan';
  if (a.lajuAsli === undefined) a.lajuAsli = a.laju ?? null; a.laju = .0075;
  a.rute = jalurMobil(dari, ke); a.diam = 0;
  if (!a.rute.length) { a.px = ke[0]; a.py = ke[1]; a.pos = ke.slice(0, 2); }
  return a.rute.length > 0;
}
function turunMobil(a) { a.mobil = false; if (a.lajuAsli !== undefined) { a.laju = a.lajuAsli ?? undefined; a.lajuAsli = undefined; } }
// ---- komuter harian: dosen yang bepergian jauh (rumah ke kampus atau sebaliknya) naik mobil, bukan jalan kaki
function komuterMobil(a, tj) {
  if (a.kendali || a.dadakan || a.komut || a.rapat || a === tur?.ayu || a.tipe !== 'dosen' || !a.rumah?.sel || !tj?.cell) return false;
  const dari = [Math.round(a.px), Math.round(a.py)];
  if (Math.hypot(dari[0] - tj.cell[0], dari[1] - tj.cell[1]) < 28 || Math.random() > .65) return false;
  if (tj.masuk === 'rumah') {   // pulang: jalan ke mobil di tepi jalan, lalu menyetir
    const awal = a.mobilDi === 'diaspal' && a.mobilPos ? a.mobilPos : aspalTerdekat(dari[0], dari[1]); if (!awal) return false;
    a.komut = { fase: 'kemobil', awal }; a.dalam = null; a.ruang = null;
    if (!jalanKaki(a, awal)) { a.komut = null; return false; }
    return true;
  }
  const ke = aspalTerdekat(tj.cell[0], tj.cell[1]); if (!ke || a.dalam !== 'rumah') return false;   // berangkat hanya dari rumah
  a.komut = { fase: 'berangkat', tj }; a.dalam = null; a.ruang = null; a.tuju = null; a.diam = 0;
  if (!nyetir(a, a.rumah.sel, ke)) { a.komut = null; return false; }
  return true;
}
function lanjutKomut(a) {
  const d = a.komut; if (!d) return false;
  if (d.fase === 'kemobil') { d.fase = 'pulang'; if (!nyetir(a, d.awal, a.rumah.sel)) lanjutKomut(a); return true; }
  if (d.fase === 'pulang') { turunMobil(a); a.mobilDi = 'garasi'; a.mobilPos = null; d.fase = 'kerumah'; if (!jalanKaki(a, pintu(a.rumah), 'rumah')) { a.komut = null; return false; } return true; }
  if (d.fase === 'berangkat') { turunMobil(a); a.mobilDi = 'diaspal'; a.mobilPos = [Math.round(a.px), Math.round(a.py)]; d.fase = 'tiba'; if (!jalanKaki(a, d.tj.cell, d.tj.masuk)) { a.komut = null; return false; } return true; }
  a.komut = null; return false;
}
function berangkatGarasi(a) {
  const d = a.dadakan, dirumah = a.dalam === 'rumah';
  d.fase = 'kegarasi'; d.awal = dirumah ? a.rumah.sel : aspalTerdekat(Math.round(a.px), Math.round(a.py)) || a.rumah.sel;
  if (!jalanKaki(a, d.awal)) lanjutDadakan(a);
}
// dipanggil dari tiba() saat rute selesai; true berarti sudah ditangani di sini
function lanjutDadakan(a) {
  const d = a.dadakan; if (!d) return false;
  const sl = slotParkir(a);
  switch (d.fase) {
    case 'kegarasi': if (d.batal) { a.dadakan = null; return false; } d.fase = 'nyetir'; if (!nyetir(a, d.awal, sl)) lanjutDadakan(a); return true;
    case 'nyetir': turunMobil(a); a.mobilDi = 'parkir'; if (d.batal) { d.fase = 'kemobil'; return lanjutDadakan(a); }
      d.fase = 'kegedung'; if (!jalanKaki(a, pintu(GEDUNG.dpr), 'dpr')) lanjutDadakan(a); return true;
    case 'kegedung': if (d.batal) { d.fase = 'kemobil'; return lanjutDadakan(a); } a.dalam = 'dpr'; a.diam = 1e9; d.fase = 'rapat'; return true;
    case 'kemobil': d.fase = 'pulang'; if (!nyetir(a, sl, a.rumah.sel)) lanjutDadakan(a); return true;
    case 'pulang': turunMobil(a); a.mobilDi = 'garasi'; d.fase = 'kerumah'; if (!jalanKaki(a, pintu(a.rumah), 'rumah')) { a.dadakan = null; return false; } return true;
    case 'kerumah': a.dadakan = null; return false;
  }
  return false;
}

function mulaiDadakan(d) {
  dadakan = d; d.peserta = pesertaDadakan(d.topik).map(a => a.id);
  const sekarang = performance.now();
  for (const a of warga) if (d.peserta.includes(a.id)) { if (a.komut) { turunMobil(a); a.komut = null; } a.dadakan = { fase: 'siap', jalan: sekarang + (6000 + acak(50000)) / SKALA }; }
  sapa(`Rapat dadakan: ${d.topik}. ${d.peserta.length} orang dipanggil ke Gedung Rapat Utama. Ketuk spanduk merah untuk melihat daftar hadir.`);
  if (d.pemrakarsa) d.topikLengkap = d.topik;
  banner();
}
function akhiriDadakan(segera) {
  const sekarang = performance.now();
  for (const a of warga) if (a.dadakan) {
    const f = a.dadakan.fase;
    if (f === 'rapat') a.dadakan = { fase: 'bubar', jalan: sekarang + (segera ? 0 : acak(25000) / SKALA) };
    else if (f === 'siap') a.dadakan = null;
    else if (['kegarasi', 'nyetir', 'kegedung'].includes(f)) a.dadakan.batal = true;
  }
  dadakan = null; banner(); sapa('Rapat dadakan selesai. Semua pulang.');
}
function banner() {
  const el = document.getElementById('dadakan'); if (!el) return;
  if (!dadakan) { el.hidden = true; return; }
  const hadir = warga.filter(a => a.dadakan?.fase === 'rapat').length;
  const t = `🚨 Rapat dadakan: ${dadakan.topik} · hadir ${hadir}/${dadakan.peserta.length}`;
  el.hidden = false; if (el.textContent !== t) el.textContent = t;
}
const STATUS_DADAKAN = { siap: 'Belum berangkat', kegarasi: 'Menuju garasi', nyetir: 'Di jalan, menyetir', kegedung: 'Jalan ke gedung', rapat: 'Hadir di rapat', bubar: 'Rapat usai', kemobil: 'Pulang', pulang: 'Pulang', kerumah: 'Pulang' };
let daftarHadirTerakhir = [];
function isiHadir() {
  const ul = document.getElementById('hadirDaftar'); if (!ul || document.getElementById('hadir').hidden) return;
  const baris = dadakan ? warga.filter(a => dadakan.peserta.includes(a.id)).map(a => ({ nama: a.nama, jabatan: a.jabatan, st: a.dadakan ? STATUS_DADAKAN[a.dadakan.fase] || '-' : 'Selesai atau tidak ikut', hadir: a.dadakan?.fase === 'rapat' })) : daftarHadirTerakhir;
  if (dadakan) daftarHadirTerakhir = baris;
  baris.sort((u, v) => v.hadir - u.hadir || u.nama.localeCompare(v.nama));
  document.getElementById('hadirInfo').textContent = dadakan ? `${dadakan.topik}. Hadir ${baris.filter(b => b.hadir).length} dari ${baris.length} yang dipanggil.` : 'Belum ada rapat dadakan yang berjalan. Ini daftar terakhir.';
  ul.replaceChildren(...baris.map(b => { const li = document.createElement('li'), n = document.createElement('div'), st = document.createElement('span'); n.textContent = `${b.nama} · ${b.jabatan}`; st.textContent = b.st; li.className = b.hadir ? 'hadir' : ''; li.append(n, st); return li; }));
}
{ const bn = document.getElementById('dadakan'); if (bn) bn.onclick = () => { tutupPanel('rapat', 'skill', 'komando', 'tamu', 'tanya'); document.getElementById('hadir').hidden = false; isiHadir(); }; setInterval(isiHadir, 1000); }

async function muatDadakan() {
  let d = null;
  const uji = QS.get('dadakan');
  if (uji) { d = dadakanUji || (dadakanUji = { id: 'uji', topik: uji.slice(0, 120), mulai: Date.now(), sampai: Date.now() + 15 * 60e3 / SKALA }); }
  else if (config.worker) { try { const r = await fetch(config.worker + '/dadakan', { cache: 'no-store' }); if (!r.ok) return; d = await r.json(); } catch { return; } }
  else return;
  if (config.worker) muatNotulenDadakan();
  if (d && d.id !== dadakanId && Date.now() < d.sampai && warga.length) { dadakanId = d.id; if (dadakan) akhiriDadakan(true); mulaiDadakan(d); }
  else if (dadakan && (!d || d.id !== dadakan.id)) akhiriDadakan(false);
}
let dadakanUji = null;
setInterval(muatDadakan, 20000); setTimeout(muatDadakan, 4000);

function dadakanUpdate(dt, t, j) {
  const sekarang = performance.now();
  if (dadakan && Date.now() >= dadakan.sampai) akhiriDadakan(false);
  for (const a of warga) {
    const d = a.dadakan; if (!d) continue;
    if (d.fase === 'siap' && sekarang >= d.jalan && !a.kendali) {
      berangkatGarasi(a); ucap.set(a, { teks: 'Siap, saya berangkat ke Gedung Rapat Utama!', sampai: sekarang + 4000 });
    } else if (d.fase === 'bubar' && sekarang >= d.jalan) {
      a.rapat = false; a.dalam = null; d.fase = 'kemobil'; a.diam = 0;
      if (!jalanKaki(a, slotParkir(a))) lanjutDadakan(a);
    }
  }
  if (dadakan) {
    banner();
    const di = warga.filter(a => a.dadakan?.fase === 'rapat');
    if (di.length >= 2 && sekarang > bicaraDadakan) {
      bicaraDadakan = sekarang + 4500;
      const rektor = di.find(a => /rektor/i.test(a.jabatan)), a = rektor && !dadakan.dibuka ? rektor : di[acak(di.length)];
      const b = (a.jabatan || '').replace(/^(Dekan|Kaprodi|Kepala|Ketua)\s+/i, '').slice(0, 26) || 'saya';
      const teks = rektor === a && !dadakan.dibuka ? `Terima kasih sudah hadir cepat. Kita bahas: "${dadakan.topik}".` : BARIS[acak(BARIS.length)].replaceAll('{t}', dadakan.topik.slice(0, 60)).replaceAll('{b}', b);
      dadakan.dibuka = true; ucap.set(a, { teks, sampai: sekarang + 4500, rapat: true });
    }
  } else if (mingguan() && sekarang > bicaraMinggu) {
    bicaraMinggu = sekarang + 7000 + acak(6000);
    const luar = warga.concat(mhs).filter(a => !a.dalam && !a.kendali && !a.ngobrol && !ucap.has(a) && a !== tur?.ayu);
    if (luar.length) ucap.set(luar[acak(luar.length)], { teks: LIBUR[acak(LIBUR.length)], sampai: sekarang + 4500 });
  }
}

// staf: kirim panggilan rapat dadakan lewat Worker
{
  const tbl = document.getElementById('kirimDadakan');
  if (tbl) {
  tbl.onclick = async () => {
    const topik = document.getElementById('topikDadakan').value.trim().replace(/\s+/g, ' '), tk = tokenSimpan(), st = document.getElementById('statusKomando');
    if (topik.length < 3) { st.textContent = 'Tulis topik rapat dadakan dulu.'; return; }
    if (!tk || !config.worker) { st.textContent = 'Sesi staf berakhir, masuk lagi.'; return; }
    tbl.disabled = true; st.textContent = 'Memanggil...';
    try {
      const r = await fetch(config.worker + '/dadakan', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ topik, menit: +document.getElementById('menitDadakan').value || 20, oleh: (() => { try { return JSON.parse(localStorage.getItem('tamu')).nama; } catch { return 'Staf'; } })() }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) st.textContent = d.galat || 'Gagal memanggil.';
      else { document.getElementById('topikDadakan').value = ''; st.textContent = 'Panggilan terkirim. Peserta berkumpul dalam 1 sampai 3 menit.'; muatDadakan(); }
    } catch { st.textContent = 'Server tidak terjangkau.'; }
    tbl.disabled = false;
  };
  const bt = document.getElementById('batalDadakan');
  if (bt) bt.onclick = async () => {
    const tk = tokenSimpan(); if (!tk || !config.worker) return;
    try { await fetch(config.worker + '/dadakan', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ batal: true }) }); muatDadakan(); } catch {}
  };
}
}

// garasi tiap rumah (mobil terparkir kalau pemiliknya di rumah) dan mobil yang diparkir di lahan Gedung Rapat Utama
const MOBIL_EKSTRA = ['#7c3aed', '#0891b2', '#ea580c', '#65a30d', '#db2777', '#475569', '#b91c1c', '#1d4ed8'];
function garasiGambar(T, t) {
  PARKIR_EKSTRA.forEach(([x, y], i) => { if ((i * 7 + 3) % 5 < 3) T(x + .35, y + .3, 1.3, 2, () => mobil(x + .35, y + .3, MOBIL_EKSTRA[i % MOBIL_EKSTRA.length], false)); });
  for (const a of warga) {
    const r = a.rumah; if (!r) continue;
    T(r.gx - .1, r.gy - .1, 2.2, 3.2, () => {
      const { gx, gy, baris } = r, belakang = baris ? gy : gy + 2.8;
      balok(gx, belakang, 2, .2, 0, 16, '#e9dfc7'); balok(gx + 1.85, gy, .15, 3, 0, 12, '#e9dfc7');
      if (!a.mobil && a.mobilDi !== 'parkir' && a.mobilDi !== 'diaspal') mobil(gx + .35, gy + .5, /^#/.test(a.baju) ? a.baju : '#2563c9', false);
      for (const [px, py] of baris ? [[gx, gy + 2.8], [gx + 1.8, gy + 2.8]] : [[gx, gy], [gx + 1.8, gy]]) balok(px, py, .2, .2, 0, 20, '#d9cfb8');
      for (const by of [gy, gy + 1.4, gy + 2.8]) balok(gx, by, 2, .12, 20, 22, '#7a5a3a');
    });
    if (a.mobilDi === 'diaspal' && a.mobilPos) { const [mx, my] = a.mobilPos, w = /^#/.test(a.baju) ? a.baju : '#2563c9'; T(mx - .5, my - .15, 2, 1.3, () => mobil(mx - .5, my - .15, w, true)); }
    if (a.mobilDi === 'parkir') { const [sx, sy, sam] = slotParkir(a), w = /^#/.test(a.baju) ? a.baju : '#2563c9'; sam ? T(sx, sy + .35, 2, 1.3, () => mobil(sx, sy + .35, w, true)) : T(sx + .35, sy, 1.3, 2, () => mobil(sx + .35, sy, w, false)); }
  }
}


// ---- notulen rapat dadakan (publik) dan rencana tindak lanjut (khusus staf)
let rencanaTerlihat = new Set();
async function muatNotulenDadakan() {
  try {
    const r = await fetch(config.worker + '/dadakan/riwayat', { cache: 'no-store' }); if (!r.ok) return;
    const daftar = await r.json(); if (Array.isArray(daftar) && typeof tambahArsipDadakan === 'function') tambahArsipDadakan(daftar);
  } catch {}
  const tk = typeof tokenSimpan === 'function' ? tokenSimpan() : null, el = document.getElementById('rencanaDadakan'); if (!tk || !el) return;
  try {
    const r = await fetch(config.worker + '/dadakan/rencana', { cache: 'no-store', headers: { authorization: 'Bearer ' + tk } }); if (!r.ok) return;
    const daftar = await r.json(); if (!Array.isArray(daftar)) return;
    const nm = id => cariAktor(id)?.nama || id, baru = daftar.filter(x => !rencanaTerlihat.has(x.id));
    if (rencanaTerlihat.size && baru.length) sapa(`Rencana rapat dadakan "${baru[0].topik.slice(0, 50)}" sudah masuk ke Ruang Komando.`);
    for (const x of daftar) rencanaTerlihat.add(x.id);
    el.replaceChildren(...daftar.map(x => {
      const kotak = document.createElement('div'), h = document.createElement('b'), ul = document.createElement('ul');
      kotak.className = 'rencana'; h.textContent = `Rencana: ${x.topik}`; ul.style.paddingLeft = '1.1em';
      for (const t of x.rencana) { const li = document.createElement('li'); li.textContent = `${t.tugas} (${nm(t.pic)}, ${t.tenggat})`; ul.append(li); }
      const p = document.createElement('p'); p.className = 'kecil'; p.textContent = `Putusan: ${x.putusan}. Diserahkan ke ${x.pemrakarsa}.`; kotak.append(h, p, ul); return kotak;
    }));
  } catch {}
}
{
  const bs = document.getElementById('selesaiDadakan');
  if (bs) bs.onclick = async () => {
    const tk = tokenSimpan(), st = document.getElementById('statusKomando'); if (!tk || !config.worker) { st.textContent = 'Sesi staf berakhir, masuk lagi.'; return; }
    bs.disabled = true; st.textContent = 'Menyusun notulen dan rencana...';
    try {
      const r = await fetch(config.worker + '/dadakan', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ selesai: true }) });
      const d = await r.json().catch(() => ({})); st.textContent = r.ok ? 'Rapat diakhiri, rencana sudah tersusun di bawah.' : d.galat || 'Gagal.';
      muatDadakan(); setTimeout(muatNotulenDadakan, 1500);
    } catch { st.textContent = 'Server tidak terjangkau.'; }
    bs.disabled = false;
  };
}
