// Papan pengumuman: dirangkai otomatis dari data yang sudah ada (putusan rapat, jadwal, dadakan, mahasiswa, acara hari ini). Tanpa perawatan manual.
const PAPAN = { x: 0, y: 0, siap: false };
function tempatPapan() {   // cari petak bebas di trotoar dekat pintu masuk, bukan di aspal
  if (PAPAN.siap) return; PAPAN.siap = true;
  for (let r = 0; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) {
    const x = LOT.x - 4 + dx, y = LOT.y - 3 + dy; if (ASPAL_CELL.has(x + ',' + y) || ASPAL_CELL.has((x + 1) + ',' + y)) continue;
    const c = sekitar([x, y]); if (c[0] === x && c[1] === y) { PAPAN.x = x; PAPAN.y = y; return; }
  }
  PAPAN.x = LOT.x - 4; PAPAN.y = LOT.y - 3;
}
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ringkas = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

function jadwalBerikut(j) {
  if (mingguan()) return 'Hari Minggu libur, tidak ada rapat terjadwal.';
  const s = RAPAT.find(r => j < r);
  const fmt = r => { const h = Math.floor(r), m = Math.round((r - h) * 60); return String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0') + ' WIB'; };
  return s ? 'Rapat berikutnya pukul ' + fmt(s) + '.' : 'Rapat hari ini sudah selesai. Besok mulai pukul ' + fmt(RAPAT[0]) + '.';
}

function daftarPengumuman() {
  const j = jamWIB(), out = [];
  if (typeof acaraHariIni === 'function') for (const a of acaraHariIni(j)) out.push({ ikon: a.ikon || '🎉', judul: a.judul, teks: a.teks });
  if (dadakan) out.push({ ikon: '🚨', judul: 'Rapat dadakan', teks: ringkas(dadakan.topik, 140) + ' (peserta dipanggil ke Gedung Rapat Utama).' });
  out.push({ ikon: '🕘', judul: 'Jadwal rapat', teks: jadwalBerikut(j) });
  if (state.siklus) {
    const p = { acc: 'disetujui Rektor', revisi: 'diminta revisi', tolak: 'ditolak' }[state.putusan] || state.putusan || 'dibahas';
    out.push({ ikon: '📜', judul: 'Putusan rapat terakhir', teks: ringkas(state.tema, 80) + ': ' + p + '. ' + ringkas(state.ringkasan, 200) });
  }
  const lulus = skills.filter(s => s.status === 'lulus' || s.putusan === 'acc').length, proses = skills.filter(s => s.status === 'proses' || s.status === 'baru').length;
  if (skills.length) out.push({ ikon: '🎓', judul: 'Mahasiswa', teks: `${mhs.length || skills.length} mahasiswa terdaftar${lulus ? `, ${lulus} sudah lulus dan jadi PT` : ''}${proses ? `, ${proses} sedang diperiksa` : ''}.` });
  const c = Cuaca.kini(); out.push({ ikon: '🌤', judul: 'Cuaca kampus', teks: (c.suhu != null ? Math.round(c.suhu) + '°C, ' : '') + (c.hujan > .3 ? 'hujan, anak-anak dan pelari masuk dulu.' : 'aman buat jalan-jalan di taman.') });
  return out;
}

function bukaPengumuman() {
  const p = $('#umum'), ul = p.querySelector('ul'); ul.textContent = '';
  for (const a of daftarPengumuman()) {
    const li = document.createElement('li'), b = document.createElement('b'), d = document.createElement('div');
    b.textContent = a.ikon + ' ' + a.judul; d.textContent = a.teks; li.append(b, d); ul.append(li);
  }
  p.querySelector('p').textContent = NAMA_HARI[new Date(Date.now() + 7 * 36e5).getUTCDay()] + ' · diperbarui otomatis dari rapat dan data kampus';
  tutupPanel('rapat', 'skill', 'komando', 'tamu', 'tanya'); p.hidden = false;
}

function papanKampus(x, y, t) {
  const [a, b] = P(x, y), isi = daftarPengumuman()[0];
  lonjong(a, b + 2, 30, 8, '#0004');
  balok(x - .55, y - .1, .25, .25, 0, 16, '#6b4f2f'); balok(x + .95, y - .1, .25, .25, 0, 16, '#6b4f2f');
  const [l, r] = [P(x - .6, y), P(x + 1.25, y)];
  g.fillStyle = '#3b2a18'; g.fillRect(l[0] - 3, l[1] - 36, 66, 30);
  g.fillStyle = '#17352a'; g.fillRect(l[0], l[1] - 33, 60, 24);
  g.fillStyle = '#f7e7b2'; g.font = '700 7px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PENGUMUMAN', l[0] + 30, l[1] - 28);
  g.fillStyle = '#ffffffcc'; g.font = '500 6px Inter, system-ui, sans-serif';
  const s = ringkas(isi?.judul || 'Kampus AIFesta', 22), geser = Math.sin(t / 900) * 1.5;
  g.fillText(s, l[0] + 30 + geser, l[1] - 18);
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffd166', '#ef476f', '#06d6a0'][i]; g.fillRect(l[0] + 6 + i * 18, l[1] - 14, 10, 3); }
}
function acaraGambar(T, t, malam, j) {
  tempatPapan();
  T(PAPAN.x, PAPAN.y, 1.6, .6, () => papanKampus(PAPAN.x, PAPAN.y, t));
}
