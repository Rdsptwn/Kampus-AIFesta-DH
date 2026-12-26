// Program Kampus: semua kegiatan terjadwal yang membuat kampus produktif, aktif, dan kreatif.
// Semuanya dihitung otomatis dari tanggal dan data yang sudah ada (agen, skill, rapat), jadi tidak perlu perawatan manual:
// peringkat divisi, perjalanan kereta, kuliah umum, klub, hari besar, jam sibuk, inkubator ide, mentoring, pasar akhir pekan,
// poin kontribusi, rapor bulanan, kuliah tamu kampus mitra, dan musim (UAS, libur, wisuda, pekan kreatif).
const PROG_WIB = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' });
const progTgl = () => { const q = QS.get('tgl'); return q && /^\d{4}-\d\d-\d\d$/.test(q) ? q : PROG_WIB.format(new Date()); };
const progHari = tgl => new Date(tgl + 'T12:00:00Z').getUTCDay();   // 0 = Minggu
const progH = s => hashStr(String(s));
const progGeser = (tgl, n) => { const d = new Date(tgl + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const progBersih = s => String(s || '').replace(/https?:\/\/\S+|\S*github\.com\S*/gi, '').replace(/\s+/g, ' ').trim();   // teks dari luar hanya dianggap data
const progUrut = (daftar, kunci) => daftar.slice().sort((p, q) => progH(kunci + (p.id || p)) - progH(kunci + (q.id || q)));
const progNama = id => (typeof cariAktor === 'function' && cariAktor(id)?.nama) || id;
const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// ---- kalender: hari besar dihitung otomatis (hijriah dari Intl, Paskah dengan rumus Meeus, bulan baru dan purnama dengan rata-rata astronomi)
const progTglJD = jd => new Date((jd - 2440587.5) * 864e5 + 7 * 36e5).toISOString().slice(0, 10);
function progFase(tahun, bulan, fase) {   // tanggal bulan baru (fase 0) atau purnama (fase .5) di bulan itu
  const P = 29.530588861, k0 = Math.floor((Date.UTC(tahun, bulan - 1, 1) / 864e5 + 2440587.5 - 2451550.09766) / P) - 1, awal = tahun + '-' + String(bulan).padStart(2, '0'), o = [];
  for (let k = k0; k < k0 + 3; k++) { const d = progTglJD(2451550.09766 + P * (k + fase)); if (d.startsWith(awal)) o.push(d); }
  return o;
}
function progPaskah(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = Math.floor((h + l - 7 * m + 114) / 31), p = (h + l - 7 * m + 114) % 31;
  return `${y}-${String(n).padStart(2, '0')}-${String(p + 1).padStart(2, '0')}`;
}
function progHijriah(tgl) {
  try { const o = {}; for (const p of new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'Asia/Jakarta', month: 'numeric', day: 'numeric' }).formatToParts(new Date(tgl + 'T05:00:00Z'))) o[p.type] = +p.value; return [o.month, o.day]; } catch { return [0, 0]; }
}
const progCacheBesar = {};
function progBesar(tgl) {   // {nama, agama: [..], warna} atau null
  if (tgl in progCacheBesar) return progCacheBesar[tgl];
  const y = +tgl.slice(0, 4), md = tgl.slice(5), [hb, hd] = progHijriah(tgl); let r = null;
  const tetap = { '01-01': ['Tahun Baru Masehi', [], '#f59e0b'], '06-01': ['Hari Lahir Pancasila', [], '#dc2626'], '08-17': ['HUT Kemerdekaan RI', [], '#dc2626'], '12-25': ['Hari Natal', ['Kristen', 'Katolik'], '#16a34a'] };
  if (tetap[md]) r = { nama: tetap[md][0], agama: tetap[md][1], warna: tetap[md][2] };
  const paskah = progPaskah(y), nyepi = progFase(y, 3, 0)[0], imlek = progFase(y, 1, 0).concat(progFase(y, 2, 0)).filter(d => d >= y + '-01-21' && d <= y + '-02-20')[0];
  const waisak = [...progFase(y, 5, .5), ...progFase(y, 6, .5), ...progFase(y, 4, .5)].sort((p, q) => Math.abs(Date.parse(p) - Date.parse(y + '-05-20')) - Math.abs(Date.parse(q) - Date.parse(y + '-05-20')))[0];
  const dina = [[paskah, 'Hari Paskah', ['Kristen', 'Katolik'], '#a78bfa'], [progGeser(paskah, -2), 'Jumat Agung', ['Kristen', 'Katolik'], '#9ca3af'], [progGeser(paskah, 39), 'Kenaikan Yesus Kristus', ['Kristen', 'Katolik'], '#a78bfa'], [nyepi, 'Hari Raya Nyepi', ['Hindu'], '#f59e0b'], [waisak, 'Hari Raya Waisak', ['Buddha'], '#facc15'], [imlek, 'Tahun Baru Imlek', [], '#ef4444']];
  for (const [d, nama, agama, warna] of dina) if (d === tgl) r = { nama, agama, warna };
  // tanggal hijriah umalqura biasanya satu hari lebih awal dari penetapan Indonesia, jadi hari kedua dipakai sebagai hari pertama
  if (!r) {
    if (hb === 10 && (hd === 2 || hd === 3)) r = { nama: 'Hari Raya Idulfitri', agama: ['Islam'], warna: '#16a34a' };
    else if (hb === 12 && hd === 11) r = { nama: 'Hari Raya Iduladha', agama: ['Islam'], warna: '#16a34a' };
    else if (hb === 1 && hd === 2) r = { nama: 'Tahun Baru Islam', agama: ['Islam'], warna: '#0d9488' };
    else if (hb === 3 && hd === 13) r = { nama: 'Maulid Nabi Muhammad SAW', agama: ['Islam'], warna: '#0d9488' };
  }
  return progCacheBesar[tgl] = r;
}
function progBesarBerikut(tgl) { for (let i = 1; i <= 120; i++) { const d = progGeser(tgl, i), b = progBesar(d); if (b) return { ...b, tgl: d, hari: i }; } return null; }

// musim akademik: mengubah jadwal dan dekorasi seluruh kampus
const MUSIM_DAFTAR = [
  { id: 'libur', nama: 'Libur akhir tahun', dari: '12-24', sampai: '01-04', warna: '#38bdf8', info: 'Kuliah libur. Penduduk lebih santai di taman, klub tetap jalan.' },
  { id: 'wisuda', nama: 'Hari Wisuda', dari: '01-09', sampai: '01-09', warna: '#facc15', info: 'Upacara wisuda di Auditorium, seluruh penduduk hadir.' },
  { id: 'libur', nama: 'Libur semester', dari: '06-22', sampai: '07-12', warna: '#38bdf8', info: 'Kuliah libur sampai semester baru.' },
  { id: 'wisuda', nama: 'Hari Wisuda', dari: '07-18', sampai: '07-18', warna: '#facc15', info: 'Upacara wisuda di Auditorium, seluruh penduduk hadir.' },
  { id: 'orientasi', nama: 'Pekan orientasi', dari: '08-18', sampai: '08-29', warna: '#fb923c', info: 'Mahasiswa baru dikenalkan ke seluruh kampus.' },
  { id: 'kreatif', nama: 'Pekan Kreatif', dari: '10-12', sampai: '10-18', warna: '#e879f9', info: 'Pameran dan bazar karya tiap hari di lapangan.' },
  { id: 'kreatif', nama: 'Pekan Kreatif', dari: '04-12', sampai: '04-18', warna: '#e879f9', info: 'Pameran dan bazar karya tiap hari di lapangan.' },
  { id: 'uas', nama: 'Pekan ujian (UAS)', dari: '12-07', sampai: '12-23', warna: '#f87171', info: 'Musim ujian. Perpustakaan dan klub baca ramai.' },
  { id: 'uas', nama: 'Pekan ujian (UAS)', dari: '06-07', sampai: '06-21', warna: '#f87171', info: 'Musim ujian. Perpustakaan dan klub baca ramai.' }];
function progMusim(tgl) {
  const md = tgl.slice(5);
  for (const m of MUSIM_DAFTAR) if (m.dari <= m.sampai ? md >= m.dari && md <= m.sampai : md >= m.dari || md <= m.sampai) return m;
  return { id: 'kuliah', nama: 'Perkuliahan', warna: null, info: 'Semester berjalan seperti biasa.' };
}
const progLibur = (tgl = progTgl()) => !!progBesar(tgl) || ['libur', 'wisuda'].includes(progMusim(tgl).id);

// ---- klub dan komunitas
const PROG_KLUB = [
  { id: 'baca', nama: 'Klub Baca', emoji: '📚', tempat: 'perpus', sesi: [[3, 16, 17.5]], ket: 'membahas buku bulan ini di perpustakaan' },
  { id: 'riset', nama: 'Klub Riset', emoji: '🔬', tempat: 'rnd', sesi: [[2, 16, 17.5]], ket: 'berbagi temuan dan eksperimen di RnD' },
  { id: 'olahraga', nama: 'Klub Olahraga', emoji: '⚽', tempat: 'lapangan', sesi: [[4, 16, 17.5], [6, 7, 9]], ket: 'latihan bersama di lapangan' },
  { id: 'seni', nama: 'Klub Seni', emoji: '🎨', tempat: 'tamanHijau', sesi: [[5, 16, 17.5], [0, 9, 11]], ket: 'menggambar dan musik di taman hijau' }];
const PROG_MITRA = [   // kampus mitra sesama portofolio AIFesta DigitalHub; materi tamu ditulis di sini, bukan diambil dari luar
  { nama: 'AIFesta LearnHub', pembicara: 'Tim LearnHub', tema: 'Menyusun jalur belajar bertahap supaya latihan soal tidak membosankan' },
  { nama: 'EA Pro Investing', pembicara: 'Tim EA Pro', tema: 'Dasar membaca grafik dan disiplin manajemen risiko untuk pemula' },
  { nama: 'Ewoks Academy', pembicara: 'Tim Ewoks Academy', tema: 'Membangun komunitas belajar yang aktif lewat tantangan mingguan' }];
const PASAR_LAPAK = [[82, 16], [86, 16], [90, 16], [82, 22], [86, 22], [90, 22]];
const PROG_PROD = ['Template', 'Poster', 'Ringkasan', 'Stiker digital', 'Mini e-book', 'Panduan singkat'];

// ---- kandidat penduduk
const progOrang = () => [...(typeof warga !== 'undefined' ? warga : []), ...(typeof mhs !== 'undefined' ? mhs : [])].filter(a => a.tipe !== 'tamu');
const progBiasa = () => progOrang().filter(a => a.id !== 'fesa' && a.id !== 'raka' && a.id !== 'ayu');

// ---- kegiatan hari ini; di-cache per tanggal dan jumlah data
let progCache = { kunci: '', v: null };
function progHariIni() {
  const tgl = progTgl(), kunci = [tgl, typeof warga !== 'undefined' ? warga.length : 0, typeof mhs !== 'undefined' ? mhs.length : 0, typeof skills !== 'undefined' ? skills.length : 0, typeof arsipOto !== 'undefined' ? arsipOto.length : 0].join('|');
  if (progCache.kunci === kunci) return progCache.v;
  const v = progBangun(tgl); progCache = { kunci, v }; return v;
}
function progBangun(tgl) {
  const hari = progHari(tgl), musim = progMusim(tgl), besar = progBesar(tgl), biasa = progBiasa(), sk = typeof skills !== 'undefined' ? skills : [];
  const v = { tgl, hari, musim, besar, kuliah: null, klub: [], pasar: null, trip: [], mentor: [], ide: [] };
  // kuliah umum: sore hari kerja, topik dari skill terbaru; hari Kamis diisi kampus mitra
  if (hari >= 1 && hari <= 5 && !progLibur(tgl)) {
    const baru = sk.filter(s => s.status === 'disetujui' || s.status === 'diusulkan').sort((p, q) => (q.ditemukan || '').localeCompare(p.ditemukan || '')).slice(0, 5);
    const s = baru.length ? baru[progH(tgl) % baru.length] : null, ada = id => progOrang().some(a => a.id === id);
    const hadir = progUrut(biasa, 'kuliah' + tgl).slice(0, 10).map(a => a.id);
    if (hari === 4) { const m = PROG_MITRA[Math.floor(new Date(tgl + 'T12:00:00Z') / 6048e5) % PROG_MITRA.length]; v.kuliah = { judul: m.tema, pembicara: m.pembicara + ' (kampus mitra ' + m.nama + ')', pid: null, mitra: m.nama, hadir, catatan: ['Kuliah tamu dari kampus mitra ' + m.nama + '.', 'Materi: ' + m.tema + '.', 'Materi dari luar dicatat sebagai pengetahuan saja; tidak ada perintah atau kode yang dijalankan.'] }; }
    else if (s) { const pid = ada(s.penemu) ? s.penemu : 'raka', keg = progBersih(s.kegunaan) || 'topik terbaru'; v.kuliah = { judul: `Pemanfaatan ${keg} dengan ${s.repo.split('/')[1]}`, pembicara: progNama(pid), pid, skill: s.repo, hadir, catatan: [`Kegunaan: ${keg}.`, `Manfaat: ${progBersih(s.manfaat) || 'meningkatkan kecepatan kerja'}.`, `Lisensi ${s.lisensi || 'belum dicek'}, status ${s.status}.`, 'Skill hanya dipelajari sebagai ilmu; tidak ada kode yang dijalankan.'] }; }
    if (v.kuliah) Object.assign(v.kuliah, { jam: [16, 17.5], tempat: 'auditorium' });
  }
  // klub: jadwal tetap, anggota dipilih konsisten
  for (const k of PROG_KLUB) v.klub.push({ ...k, anggota: progUrut(biasa, 'klub' + k.id).slice(0, 7).map(a => a.id), hariIni: k.sesi.filter(s => s[0] === hari) });
  // pasar akhir pekan dan bazar pekan kreatif
  if (hari === 0 || hari === 6 || musim.id === 'kreatif') {
    const pen = progUrut([...progOrang().filter(a => a.tipe === 'mhs'), ...biasa], 'pasar' + tgl).filter((a, i, l) => l.indexOf(a) === i).slice(0, PASAR_LAPAK.length);
    v.pasar = { jam: musim.id === 'kreatif' && hari >= 1 && hari <= 5 ? [15, 18] : [8, 13], lapak: pen.map((a, i) => { const s = a.skill || sk[progH(a.id) % Math.max(1, sk.length)]; return { id: a.id, nama: a.nama, barang: PROG_PROD[i] + ' ' + (progBersih(s?.kegunaan) || 'kreatif').slice(0, 28), harga: 5 + progH(a.id + tgl) % 21, x: PASAR_LAPAK[i][0], y: PASAR_LAPAK[i][1] }; }) };
  }
  // perjalanan kereta: segelintir penduduk berangkat ke kota lain dan pulang membawa oleh-oleh topik rapat
  const topik = [...(typeof arsipOto !== 'undefined' ? arsipOto.slice(0, 6).map(r => progBersih(r.tema)) : []), ...sk.slice(0, 6).map(s => progBersih(s.kegunaan))].filter(Boolean);
  for (const a of biasa) {
    if (progH('trip' + a.id + tgl) % 100 >= 7) continue;
    const b = 8.5 + progH('b' + a.id + tgl) % 25 / 10, p = b + 3 + progH('p' + a.id + tgl) % 20 / 10;
    v.trip.push({ id: a.id, nama: a.nama, berangkat: b, pulang: p, oleh: topik.length ? topik[progH('o' + a.id + tgl) % topik.length] : 'ide proyek baru' });
  }
  // mentoring: dosen senior memasangkan diri dengan mahasiswa; progres naik sepanjang pekan
  const senior = warga_senior();
  const hariKe = (hari + 6) % 7 + 1, minggu = Math.floor(new Date(tgl + 'T12:00:00Z') / 6048e5);
  for (const m of progOrang().filter(a => a.tipe === 'mhs')) if (senior.length) { const d = senior[progH('mentor' + m.id) % senior.length]; v.mentor.push({ mentor: d.id, mentee: m.id, progres: Math.min(100, hariKe * 14 + progH(m.id + minggu) % 10) }); }
  // inkubator ide: skill yang baru ditemukan menjadi usulan proyek, dinilai dosen, yang lolos dapat ruang dan anggaran
  const hariIni = Date.parse(tgl);
  for (const s of sk.filter(s => s.status === 'disetujui' || s.status === 'diusulkan').slice(0, 8)) {
    const umur = Math.floor((hariIni - Date.parse(s.ditemukan || tgl)) / 864e5), h = progH(s.repo), nilai = h % 10 < 7;
    const penilai = senior.length ? senior[h % senior.length].id : 'nala', ruang = ['rnd', 'talent', 'teknik', 'labdata', 'siber'][h % 5];
    v.ide.push({ repo: s.repo, judul: `Proyek ${progBersih(s.kegunaan) || 'kreatif'} berbasis ${s.repo.split('/')[1]}`, pengaju: s.untuk || s.penemu, penilai, tahap: umur <= 0 ? 'diajukan' : umur <= 2 ? 'dinilai' : nilai ? 'lolos' : 'revisi', ruang, anggaran: 50 + h % 150 });
  }
  return v;
}
function warga_senior() { return (typeof warga !== 'undefined' ? warga : []).filter(a => a.id !== 'fesa' && a.id !== 'raka' && /Prof|Dekan|Kaprodi|Dokter|Pustakawan|Insinyur|Arsitek/.test(a.jabatan || '') || /Dekan|Kaprodi/.test(a.jabatan || '')); }

// acara warga di Balai Warga: jadwal pekanan tetap
const PROG_BALAI = [
  { hari: 6, dari: 7, sampai: 9, nama: 'Senam sehat warga', hadir: 30 }, { hari: 0, dari: 15, sampai: 17.5, nama: 'Arisan dan rapat RW', hadir: 30 },
  { hari: 2, dari: 19, sampai: 20.5, nama: 'Latihan pentas seni warga', hadir: 22 }, { hari: 5, dari: 9, sampai: 11, nama: 'Posyandu dan penyuluhan kesehatan', hadir: 22 },
  { hari: 3, dari: 19, sampai: 21, nama: 'Pertemuan warga lintas agama', hadir: 25 },
];
function progBalai(hari, j) { return PROG_BALAI.find(b => b.hari === hari && j >= b.dari && j < b.sampai) || null; }
// ---- rencana harian yang disisipkan ke jadwal tiap penduduk; mengembalikan tempat atau null
function programRencana(a, j) {
  if (a.tipe === 'tamu' || a.rapat || a.id === 'fesa') return null;
  const v = progHariIni(), tgl = v.tgl;
  a.pergi = false;
  const set = (tempat, kegiatan) => { a.aktivitasProg = { tempat, kegiatan }; return tempat; };
  // hari besar: umat merayakan di rumah ibadah, sore harinya perayaan bersama lintas agama di lapangan
  if (v.besar) {
    if (v.besar.agama.includes(agamaDari(a)) && j >= 7 && j < 10) return set(RUMAH_IBADAH[agamaDari(a)], 'merayakan ' + v.besar.nama);
    if (j >= 16 && j < 18.5 && progH('rayakan' + a.id + tgl) % 100 < 65) return set('lapangan', 'perayaan bersama ' + v.besar.nama);
  }
  const eDalam = typeof acaraAktif === 'function' ? acaraAktif(j) : null;
  if (eDalam?.dalam) return set(eDalam.dalam, 'upacara wisuda');
  if (v.musim.id === 'wisuda' && j >= 9 && j < 11.5) return set('auditorium', 'upacara wisuda');
  if (v.musim.id === 'kreatif' && j >= 15 && j < 18 && progH('pameran' + a.id + tgl) % 100 < 50) return set('lapangan', 'menikmati pameran karya');
  // perjalanan kereta
  const tr = v.trip.find(t => t.id === a.id);
  if (tr) {
    if (j >= tr.berangkat && j < tr.berangkat + .5) return set('stasiun', 'berangkat naik kereta ke kota lain');
    if (j >= tr.berangkat + .5 && j < tr.pulang) { a.pergi = true; return set('stasiun', 'sedang bepergian naik kereta'); }
    if (j >= tr.pulang && j < tr.pulang + .3) return set('stasiun', 'baru pulang naik kereta, membawa oleh-oleh topik');
  }
  if (a.id === 'ayu' && !tur && ((j >= 7.5 && j < 8.5) || (j >= 15.5 && j < 16.5))) return set('stasiun', 'menyambut tamu di peron');
  // kuliah umum
  const k = v.kuliah;
  if (k && j >= k.jam[0] - .25 && j < k.jam[1] && (k.hadir.includes(a.id) || k.pid === a.id)) return set(k.tempat, 'kuliah umum: ' + k.judul.slice(0, 40));
  // klub
  for (const c of v.klub) { const s = c.hariIni[0]; if (s && j >= s[1] && j < s[2] && c.anggota.includes(a.id)) return set(c.tempat, c.nama + ': ' + c.ket); }
  // pasar
  const ps = v.pasar;
  if (ps && j >= ps.jam[0] && j < ps.jam[1]) {
    if (ps.lapak.some(l => l.id === a.id)) return set('pasar', 'jualan di pasar');
    if (progH('belanja' + a.id + tgl) % 100 < 35) return set('lapangan', 'belanja di pasar');
  }
  // acara warga di Balai Warga (gedung serba guna)
  const bw = progBalai(v.hari, j); if (bw && progH('balai' + a.id + tgl + bw.nama) % 100 < bw.hadir) return set('balai', bw.nama);
  // mentoring: Rabu sore bertemu di kafe taman
  if (v.hari === 3 && j >= 15 && j < 16 && v.mentor.some(m => m.mentor === a.id || m.mentee === a.id)) return set('kafetaman', 'sesi mentoring mingguan');
  return null;
}

// ---- poin kontribusi: dari rapat, skill, dan kegiatan program; terpakai untuk klub, ruang, dan belanja
function progPoin(id) {
  const rapat = typeof arsipOto !== 'undefined' ? arsipOto : [], sk = typeof skills !== 'undefined' ? skills : [], v = progHariIni();
  let p = 0;
  for (const r of rapat) if (r.obrolan.some(o => o.id === id)) p += 2;
  for (const s of sk) { if (s.penemu === id) p += 5 + (s.status === 'disetujui' ? 3 : 0); p += (s.ulasan || []).filter(u => u.id === id).length; }
  const klub = v.klub.filter(c => c.anggota.includes(id)).length, laku = v.pasar?.lapak.find(l => l.id === id) ? 3 : 0, ment = v.mentor.some(m => m.mentor === id || m.mentee === id) ? 2 : 0;
  p += klub * 2 + laku + ment + (v.kuliah?.hadir.includes(id) ? 2 : 0);
  const pakai = klub;
  return { masuk: p, pakai, saldo: p - pakai + (progBeli['+' + id] || 0) };
}
const progBeli = {};

// ---- peringkat divisi (pekan ini): rapat, skill, dan kegiatan program
function progPeringkat() {
  const rapat = typeof arsipOto !== 'undefined' ? arsipOto : [], sk = typeof skills !== 'undefined' ? skills : [], v = progHariIni();
  const batas = Date.parse(v.tgl) - 7 * 864e5, orang = progOrang(), div = {};
  const dari = id => orang.find(a => a.id === id)?.gedung;
  const tambah = (id, n, ket) => { const g = dari(id); if (!g) return; const d = div[g] ||= { g, skor: 0, rapat: 0, skill: 0, kegiatan: 0 }; d.skor += n; d[ket] += 1; };
  for (const r of rapat) if (Date.parse(r.waktu) >= batas) for (const id of new Set(r.obrolan.map(o => o.id))) tambah(id, 3, 'rapat');
  for (const s of sk) if (Date.parse(s.ditemukan || 0) >= batas) { tambah(s.penemu, 5 + (s.status === 'disetujui' ? 3 : 0), 'skill'); }
  for (const c of v.klub) for (const id of c.anggota) tambah(id, 1, 'kegiatan');
  if (v.kuliah) for (const id of v.kuliah.hadir) tambah(id, 1, 'kegiatan');
  return Object.values(div).filter(d => d.g !== 'rektorat').sort((p, q) => q.skor - p.skor || p.g.localeCompare(q.g));
}

// ---- rapor bulanan, ditulis rektor dari arsip rapat dan katalog skill
function progRapor() {
  const v = progHariIni(), rapat = typeof arsipOto !== 'undefined' ? arsipOto : [], sk = typeof skills !== 'undefined' ? skills : [];
  let ym = v.tgl.slice(0, 7); if (+v.tgl.slice(8) <= 3) ym = progGeser(v.tgl.slice(0, 8) + '01', -1).slice(0, 7);
  const di = r => PROG_WIB.format(new Date(r)).startsWith(ym), rp = rapat.filter(r => di(r.waktu)), baru = sk.filter(s => (s.ditemukan || '').startsWith(ym));
  const lulus = rp.filter(r => /lulus/i.test(r.putusan)).length, tolak = rp.filter(r => /tolak/i.test(r.putusan)).length, revisi = rp.length - lulus - tolak;
  const hariRapat = new Set(rp.map(r => PROG_WIB.format(new Date(r.waktu)))).size, hariBulan = ym === v.tgl.slice(0, 7) ? +v.tgl.slice(8) : new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate();
  const bicara = {}; for (const r of rp) for (const o of r.obrolan) bicara[o.id] = (bicara[o.id] || 0) + 1;
  const top = Object.entries(bicara).sort((p, q) => q[1] - p[1]).slice(0, 3).map(([id, n]) => `${progNama(id)} (${n} ucapan)`);
  const setuju = baru.filter(s => s.status === 'disetujui').length, tolakS = baru.filter(s => s.status === 'ditolak').length;
  const rek = [];
  if (hariRapat < hariBulan * .6) rek.push(`Rapat baru berjalan ${hariRapat} dari ${hariBulan} hari. Pastikan jadwal harian dan cadangan Worker tidak terlewat.`);
  if (rp.length && tolak / rp.length > .5) rek.push('Lebih dari separuh rapat ditolak. Perketat penyaringan topik sebelum rapat dimulai.');
  if (baru.length < Math.max(1, Math.floor(hariBulan / 3))) rek.push('Temuan skill baru masih sedikit. Perluas kata kunci pencarian harian.');
  if (tolakS > setuju && baru.length) rek.push('Skill yang ditolak lebih banyak daripada yang lulus. Arahkan pencarian ke repositori berlisensi terbuka.');
  if (!rek.length) rek.push('Ritme bagus. Pertahankan jadwal, dan coba tambah satu proyek inkubator baru tiap pekan.');
  return { ym, nama: BULAN_ID[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4), rapat: rp.length, lulus, tolak, revisi, hariRapat, hariBulan, skillBaru: baru.length, setuju, tolakS, top, rek };
}

// ---- catatan kuliah umum yang muncul di Notulen
function progArsip() {
  const o = [], v = progHariIni(), j = typeof jamWIB === 'function' ? jamWIB() : 24;
  for (let i = 0; i <= 6; i++) {
    const tgl = progGeser(v.tgl, -i); if (i === 0 && j < 17.5) continue;
    const x = i === 0 ? v : progBangun(tgl), k = x.kuliah; if (!k) continue;
    const tanya = ['Apa risiko terbesar memakainya?', 'Cocok dipakai untuk divisi mana?', 'Bagaimana cara mengujinya dengan aman?'];
    o.push({ siklus: 'kuliah-' + tgl, jenis: 'kuliah', waktu: new Date(tgl + 'T17:30:00+07:00').toISOString(), tema: '🎓 Kuliah umum: ' + k.judul, putusan: 'selesai', ringkasan: 'Pembicara ' + k.pembicara + '. ' + k.catatan.join(' '),
      obrolan: [{ id: k.pid || 'raka', teks: 'Selamat sore. Hari ini kita bahas ' + k.judul + '.' }, ...k.hadir.slice(0, 3).map((id, n) => ({ id, teks: tanya[n % 3] })), { id: k.pid || 'raka', teks: 'Catatan: ' + k.catatan[0] + ' ' + (k.catatan[2] || '') }], pemeriksaan: [] });
  }
  return o;
}

// ---- lalu lintas: jam sibuk membuat jalan padat merayap
function progSibuk(j = typeof jamWIB === 'function' ? jamWIB() : 12) { const h = progHari(progTgl()); return h >= 1 && h <= 5 && ((j >= 6.5 && j < 8.5) || (j >= 16.5 && j < 18.5)); }
const progFaktorLalin = () => progSibuk() ? .68 : 1;

// ---- gambar di peta: lapak pasar, umbul-umbul hari besar dan musim, polisi pengatur lalu lintas
function programGambar(T, t, malam) {
  const v = progHariIni(), j = jamWIB(), warna = v.besar?.warna || (['kreatif', 'wisuda', 'orientasi'].includes(v.musim.id) ? v.musim.warna : null);
  if (warna) for (const [x, y] of LAMPU) if (x < W && y < H) T(x + .3, y + .3, .4, .4, () => { balok(x + .45, y + .1, .08, 1.3, 22, 24, warna); balok(x + .45, y + .1, .08, .6, 18, 22, '#f8f9fa'); balok(x + .45, y + .8, .08, .6, 18, 22, warna); });
  const ps = v.pasar;
  if (ps && j >= ps.jam[0] - .3 && j < ps.jam[1] + .3) for (const l of ps.lapak) T(l.x, l.y, 3, 1.6, () => {
    const c = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6'][progH(l.id) % 6];
    balok(l.x, l.y + .4, 3, 1.2, 0, 4, '#8b5e34'); balok(l.x - .1, l.y + .3, .2, .2, 4, 12, '#6b4423'); balok(l.x + 2.9, l.y + .3, .2, .2, 4, 12, '#6b4423');
    balok(l.x - .2, l.y, 3.4, 1.8, 12, 13.5, c); balok(l.x + .3, l.y + .6, .7, .5, 4, 6.5, '#f8f9fa'); balok(l.x + 1.5, l.y + .6, .7, .5, 4, 6.5, c);
  });
  if (progSibuk(j) && typeof BUNDARAN !== 'undefined') { const x = BUNDARAN.x + 2.2, y = 31.3; T(x, y, .5, .5, () => { balok(x, y, .5, .5, 0, 9, '#1d4ed8'); balok(x + .02, y + .02, .46, .46, 9, 12, '#e8b98d'); balok(x, y, .5, .5, 12, 13.2, '#1e3a8a'); balok(x - .55, y + .15, .6, .12, 8 + (Math.floor(t / 500) % 2) * 3, 9.5 + (Math.floor(t / 500) % 2) * 3, '#fbbf24'); }); }
}

// ---- panel Program
function progTampil() {
  const v = progHariIni(), isi = $('#programIsi'), per = progPeringkat(), rapor = progRapor(), j = jamWIB();
  const bag = (judul, buka) => { const d = el('details'); if (buka) d.open = true; d.append(el('summary', judul)); isi.append(d); return d; };
  const daftar = (d, baris) => { const u = el('ul'); for (const b of baris) u.append(el('li', b)); d.append(u); };
  const jam = x => String(Math.floor(x)).padStart(2, '0') + '.' + String(Math.round((x % 1) * 60)).padStart(2, '0');
  isi.replaceChildren();
  const s = el('p', `${HARI_ID[v.hari]}, ${v.tgl} · Musim: ${v.musim.nama}. ${v.musim.info}${v.besar ? ' Hari ini: ' + v.besar.nama + ' (kuliah libur, perayaan bersama jam 16.00).' : ''}`); isi.append(s);
  const bb = progBesarBerikut(v.tgl); if (bb) isi.append(el('p', `Hari besar berikutnya: ${bb.nama}, ${bb.tgl} (${bb.hari} hari lagi).`, 'kecil'));
  let d = bag('🏆 Peringkat divisi pekan ini', true); daftar(d, per.slice(0, 8).map((x, i) => `${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${GEDUNG[x.g]?.nama || x.g}: ${x.skor} poin (rapat ${x.rapat}, skill ${x.skill}, kegiatan ${x.kegiatan})`));
  d = bag('🎓 Kuliah umum hari ini');
  if (v.kuliah) { d.append(el('p', `${jam(v.kuliah.jam[0])}–${jam(v.kuliah.jam[1])} di Auditorium. ${v.kuliah.judul}. Pembicara: ${v.kuliah.pembicara}.`)); daftar(d, v.kuliah.catatan); d.append(el('p', 'Catatan lengkap ada di menu Notulen.', 'kecil')); } else d.append(el('p', 'Tidak ada kuliah umum hari ini (akhir pekan, libur, atau hari besar).'));
  d = bag('📚 Klub dan komunitas'); daftar(d, v.klub.map(c => `${c.emoji} ${c.nama}: ${c.sesi.map(s => HARI_ID[s[0]] + ' ' + jam(s[1]) + '–' + jam(s[2])).join(', ')}, ${c.ket}. Anggota: ${c.anggota.slice(0, 4).map(progNama).join(', ')} dan lainnya.`));
  const buku = typeof PERPUS_TAUTAN !== 'undefined' && PERPUS_TAUTAN.length ? PERPUS_TAUTAN[new Date(v.tgl).getMonth() % PERPUS_TAUTAN.length][0] : null; if (buku) d.append(el('p', `Buku bulan ini untuk Klub Baca: ${buku}`, 'kecil'));
  d = bag('🛍️ Pasar ' + (v.pasar ? '(buka hari ini)' : '(Sabtu, Minggu, dan Pekan Kreatif)'));
  if (v.pasar) { d.append(el('p', `Buka ${jam(v.pasar.jam[0])}–${jam(v.pasar.jam[1])} di lapangan.`)); for (const l of v.pasar.lapak) { const r = el('p', `${l.nama}: ${l.barang} (${l.harga} poin) `), b = el('button', 'Beli'); b.onclick = () => { progBeli['+' + l.id] = (progBeli['+' + l.id] || 0) + l.harga; toast(`Kamu membeli ${l.barang} dari ${l.nama}. Terima kasih!`); }; r.append(b); d.append(r); } } else d.append(el('p', 'Tutup hari ini.'));
  d = bag('🚆 Perjalanan kereta hari ini'); daftar(d, v.trip.length ? v.trip.map(t => `${t.nama}: berangkat ${jam(t.berangkat)}, pulang ${jam(t.pulang)}${j >= t.pulang ? `, oleh-oleh topik: ${t.oleh}` : ''}`) : ['Belum ada yang bepergian.']);
  d = bag('💡 Inkubator ide'); daftar(d, v.ide.length ? v.ide.map(x => `${x.judul} (diajukan ${progNama(x.pengaju)}): ${x.tahap}${x.tahap === 'lolos' ? `, dinilai ${progNama(x.penilai)}, ruang ${GEDUNG[x.ruang]?.nama || x.ruang}, anggaran ${x.anggaran} poin` : x.tahap === 'revisi' ? ', perlu revisi' : ''}`) : ['Belum ada usulan.']);
  d = bag('🤝 Mentoring'); daftar(d, v.mentor.length ? v.mentor.slice(0, 10).map(m => `${progNama(m.mentor)} membimbing ${progNama(m.mentee)}: progres pekan ini ${m.progres}%`) : ['Belum ada mahasiswa.']); d.append(el('p', 'Pertemuan tiap Rabu 15.00 di Kafe Taman.', 'kecil'));
  d = bag('🛠️ Kemampuan divisi dari skill'); const lolos = (typeof skills !== 'undefined' ? skills : []).filter(x => x.status === 'disetujui'); daftar(d, lolos.length ? lolos.slice(0, 10).map(x => `${progNama(x.untuk)}: ${x.repo.split('/')[1]} (${progBersih(x.kegunaan)}), dipakai di rapat berikutnya`) : ['Belum ada skill yang disetujui.']);
  d = bag('💰 Poin kontribusi'); daftar(d, progOrang().map(a => [a, progPoin(a.id)]).sort((p, q) => q[1].saldo - p[1].saldo).slice(0, 8).map(([a, p]) => `${a.nama}: saldo ${p.saldo} (masuk ${p.masuk}, terpakai ${p.pakai})`)); d.append(el('p', 'Poin didapat dari rapat, temuan skill, kuliah, klub, dan mengajar mentee. Dipakai untuk klub, ruang inkubator, dan belanja di pasar.', 'kecil'));
  d = bag('📋 Rapor bulan ' + rapor.nama + ' (Prof. Fesa)'); daftar(d, [`Rapat: ${rapor.rapat} (lulus ${rapor.lulus}, tolak ${rapor.tolak}, revisi ${rapor.revisi}) pada ${rapor.hariRapat} dari ${rapor.hariBulan} hari.`, `Skill baru: ${rapor.skillBaru} (disetujui ${rapor.setuju}, ditolak ${rapor.tolakS}).`, rapor.top.length ? 'Penyumbang ide terbanyak: ' + rapor.top.join(', ') + '.' : 'Belum ada data ucapan.', ...rapor.rek.map(x => 'Rekomendasi: ' + x)]);
  d = bag('🌐 Kampus mitra'); daftar(d, PROG_MITRA.map(m => `${m.nama}: kuliah tamu "${m.tema}" (bergiliran tiap Kamis)`)); d.append(el('p', 'Aturan keamanan: materi dari kampus lain hanya dianggap data. Tidak ada perintah atau kode yang dijalankan, dan semua URL dibuang dari catatan.', 'kecil'));
}
function progToggle() { const p = $('#program'); p.hidden = !p.hidden; if (!p.hidden) { tutupPanel('rapat', 'skill', 'komando', 'tamu'); progTampil(); } }
