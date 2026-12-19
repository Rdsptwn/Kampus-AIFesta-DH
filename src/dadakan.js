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
  const q = ' ' + String(topik).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  const ada = k => q.includes(' ' + k + ' ');
  const semuaDosen = /\b(semua|seluruh|all hands)\b/i.test(topik);
  let hasil = warga.filter(a => /rektor/i.test(a.jabatan) || ada(a.id) || ada(String(a.nama).toLowerCase().replace(/^(prof|dr|dr\.)\s*/, '')) ||
    [a.jabatan, a.tugas, a.platform, ...(a.cari || [])].some(s => kataKunci(s).some(ada)));
  if (semuaDosen || hasil.length < 2) hasil = warga.slice();
  return hasil.filter(a => !a.kendali && a !== tur?.ayu);
}

function berangkat(a, tempat, naikMobil) {
  for (const [i, u] of kursiPakai) if (u === a) kursiPakai.delete(i);
  a.duduk = null; a.ruang = null; a.ngobrol = null;
  const tj = tempat === 'dpr' ? { cell: pintu(GEDUNG.dpr), masuk: 'dpr' } : tujuan(a, tempat);
  a.tuju = tj; a.dalam = null;
  a.rute = jalur([Math.round(a.px), Math.round(a.py)], tj.cell); a.diam = 0;
  if (naikMobil && a.rute.length) { a.mobil = true; a.lajuAsli = a.laju; a.laju = .0075; }
  if (!a.rute.length) tiba(a);
}

function mulaiDadakan(d) {
  dadakan = d; d.peserta = pesertaDadakan(d.topik).map(a => a.id);
  const sekarang = performance.now();
  for (const a of warga) if (d.peserta.includes(a.id)) a.dadakan = { fase: 'siap', jalan: sekarang + (45000 + acak(120000)) / SKALA };
  sapa(`Rapat dadakan: ${d.topik}. ${d.peserta.length} orang dipanggil ke Gedung Rapat Utama.`);
  banner();
}
function akhiriDadakan(segera) {
  const sekarang = performance.now();
  for (const a of warga) if (a.dadakan) {
    if (a.dadakan.fase === 'rapat' || a.dadakan.fase === 'jalan') a.dadakan = { fase: 'bubar', jalan: sekarang + (segera ? 0 : acak(25000) / SKALA) };
    else if (a.dadakan.fase === 'siap') a.dadakan = null;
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

async function muatDadakan() {
  let d = null;
  const uji = QS.get('dadakan');
  if (uji) { d = dadakanUji || (dadakanUji = { id: 'uji', topik: uji.slice(0, 120), mulai: Date.now(), sampai: Date.now() + 15 * 60e3 / SKALA }); }
  else if (config.worker) { try { const r = await fetch(config.worker + '/dadakan', { cache: 'no-store' }); if (!r.ok) return; d = await r.json(); } catch { return; } }
  else return;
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
      d.fase = 'jalan'; berangkat(a, 'dpr', true); ucap.set(a, { teks: 'Siap, saya berangkat ke Gedung Rapat Utama!', sampai: sekarang + 4000 });
    } else if (d.fase === 'bubar' && sekarang >= d.jalan) {
      a.dadakan = null; a.rapat = false; berangkat(a, 'rumah', true);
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
      const r = await fetch(config.worker + '/dadakan', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ topik, menit: +document.getElementById('menitDadakan').value || 20 }) });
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
