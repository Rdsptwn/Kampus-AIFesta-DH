// Hubungan antar agen (kenal, teman, sahabat, rival sehat), suasana hati, dan misi pengunjung dengan lencana.
// Semua dihitung otomatis di browser; data kecil disimpan di localStorage pengunjung (aman bila diblokir).
const simpanLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const muatLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

// ---------- hubungan ----------
const HUB = muatLS('kampus.hub', {});
const kunciHub = (a, b) => [a.id, b.id].sort().join('|');
const hashHub = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const jumlahObrol = (a, b) => HUB[kunciHub(a, b)] || 0;
const rival = (a, b) => !!a.gedung && a.gedung === b.gedung && a.id !== b.id && hashHub(kunciHub(a, b)) % 5 === 0;
const tingkat = (a, b) => { const n = jumlahObrol(a, b); return n >= 8 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; };   // 3 sahabat, 2 teman, 1 kenal
const NAMA_TINGKAT = ['', 'kenal', 'teman', 'sahabat'];
let hubSimpanTimer = 0;
function catatNgobrol(a, b) {
  if (a.tipe === 'tamu' || b.tipe === 'tamu') return;
  HUB[kunciHub(a, b)] = jumlahObrol(a, b) + 1;
  clearTimeout(hubSimpanTimer); hubSimpanTimer = setTimeout(() => simpanLS('kampus.hub', HUB), 4000);
}
function sapaHubungan(a, b) {   // kalimat pembuka sesuai hubungan, atau null
  const lv = tingkat(a, b), A = namaPendek(a), B = namaPendek(b), pilih = l => l[acak(l.length)];
  if (rival(a, b)) return [{ dari: a, ke: b, teks: pilih([`Awas ya ${B}, kali ini aku yang duluan di-ACC.`, `${B}, jangan kira aku kalah terus.`, `Halo saingan sehatku, ${B}!`]) }, { dari: b, ke: a, teks: pilih([`Hehe, kita lihat saja, ${A}.`, `Siap, ${A}. Yang menang traktir kopi.`, `Tenang ${A}, kita sama-sama dapat nilai bagus.`]) }];
  if (lv === 3) return [{ dari: a, ke: b, teks: pilih([`${B}, sahabatku! Cerita dong.`, `Eh ${B}, kangen ngobrol sama kamu.`, `Nah ini dia ${B}, tempat curhat favoritku.`]) }];
  if (lv === 2) return [{ dari: a, ke: b, teks: pilih([`Eh ${B}, ketemu lagi!`, `${B}, lagi sempat ngobrol nih?`, `Halo ${B}, gimana kerjaannya?`]) }];
  return null;
}
function ringkasHubungan(a) {   // untuk kartu profil
  const l = warga.filter(w => w !== a).map(w => ({ w, n: jumlahObrol(a, w), r: rival(a, w) }));
  const sah = l.filter(x => x.n >= 3).sort((p, q) => q.n - p.n).slice(0, 3).map(x => `${namaPendek(x.w)} (${NAMA_TINGKAT[tingkat(a, x.w)]})`);
  const sai = l.filter(x => x.r).map(x => namaPendek(x.w));
  return [sah.length ? 'Dekat dengan ' + sah.join(', ') + '.' : 'Belum punya teman dekat, masih kenalan.', sai.length ? 'Saingan sehat: ' + sai.join(', ') + '.' : ''].filter(Boolean).join(' ');
}
function suasanaHati(a) {
  const j = jamWIB(), baru = (a.ngobrolLagi || 0) > performance.now() + 20000;
  let s = baru ? 1 : 0; const ikut = (state.peserta || []).includes(a.id);
  if (ikut && state.putusan === 'acc') s += 1; else if (ikut && (state.putusan === 'tolak' || state.putusan === 'revisi')) s -= 1;
  if (j >= 16 || j < 6) s -= 1; if (acaraNow) s += 1;
  return s >= 1 ? '😄 semangat' : s === 0 ? '🙂 tenang' : '😮‍💨 agak lelah';
}

// ---------- misi pengunjung ----------
const MISI = [
  { id: 'kenal', ikon: '🤝', teks: 'Kenalan dengan 5 warga (klik orangnya)', target: 5 },
  { id: 'gedung', ikon: '🚪', teks: 'Masuk ke 3 gedung berbeda', target: 3 },
  { id: 'koi', ikon: '🐟', teks: 'Lihat ikan koi di kolam taman' },
  { id: 'burung', ikon: '🦜', teks: 'Lihat burung di aviary' },
  { id: 'pakan', ikon: '🍚', teks: 'Saksikan Pak Taman memberi makan hewan' },
  { id: 'airmancur', ikon: '⛲', teks: 'Mampir ke air mancur taman' },
  { id: 'dpr', ikon: '🏛', teks: 'Masuk Gedung Rapat Utama' },
  { id: 'perpus', ikon: '📚', teks: 'Masuk ke Perpustakaan Kampus' },
  { id: 'lab', ikon: '🧪', teks: 'Masuk ke Lab Data & AI' },
  { id: 'papan', ikon: '📋', teks: 'Baca Papan Pengumuman' },
  { id: 'bukutamu', ikon: '📖', teks: 'Buka Buku Tamu' },
  { id: 'acara', ikon: '🎉', teks: 'Hadiri acara kampus di lapangan' },
  { id: 'periksa', ikon: '🔎', teks: 'Periksa 8 benda di dalam gedung (jalan di dalam ruangan, ketuk bendanya)', target: 8 },
  { id: 'museum', ikon: '🏺', teks: 'Masuk ke Museum AIFesta' },
];
const LENCANA = [[3, '🥉', 'Tamu Penasaran'], [7, '🥈', 'Warga Kehormatan'], [12, '🥇', 'Alumni Kehormatan'], [14, '🏆', 'Penjelajah Sejati']];
const misi = muatLS('kampus.misi', { selesai: [], kenal: [], gedung: [] });
const lencana = () => LENCANA.filter(l => misi.selesai.length >= l[0]).pop();
function misiTandai(id, nilai) {
  const m = MISI.find(x => x.id === id); if (!m || misi.selesai.includes(id)) return;
  if (m.target) { misi[id] ||= []; if (nilai === undefined || misi[id].includes(nilai)) return; misi[id].push(nilai); if (misi[id].length < m.target) { simpanLS('kampus.misi', misi); return; } }
  misi.selesai.push(id); simpanLS('kampus.misi', misi);
  const lb = LENCANA.find(l => l[0] === misi.selesai.length);
  toast(`${m.ikon} Misi selesai: ${m.teks.replace(/ \(.*\)/, '')} (${misi.selesai.length}/${MISI.length})` + (lb ? ` · Lencana baru: ${lb[1]} ${lb[2]}!` : '')); try { Suara.ding(); } catch { }
  if (!$('#misi').hidden) isiMisi();
}
const dekat = (x, y, r) => tamu && !tamu.dalam && tamu.px >= r.x - 2 && tamu.px <= r.x + r.w + 2 && tamu.py >= r.y - 2 && tamu.py <= r.y + r.h + 2;
let misiCek = 0;
function misiUpdate(t) {
  if (!tamu || t < misiCek) return; misiCek = t + 700;
  if (dekat(0, 0, KOLAM)) misiTandai('koi'); if (dekat(0, 0, BURUNG)) misiTandai('burung'); if (dekat(0, 0, AIR2)) misiTandai('airmancur');
  if ((dekat(0, 0, KOLAM) || dekat(0, 0, BURUNG)) && (PAKAN.fase === 'tebar' || PAKAN.fase === 'makan')) misiTandai('pakan');
  if (acaraNow && dekat(0, 0, LAP)) misiTandai('acara');
}
function isiMisi() {
  const p = $('#misi'), ul = p.querySelector('ul'), lb = lencana(); ul.textContent = '';
  p.querySelector('p').textContent = `${misi.selesai.length} dari ${MISI.length} misi selesai` + (lb ? ` · ${lb[1]} ${lb[2]}` : ' · selesaikan 3 misi untuk lencana pertama');
  const mh = misiHarian(), hari = strHariIni(), sudah = harian.tgl === hari && harian.selesai, aktif = harian.terakhir === hari || harian.terakhir === strTgl(new Date(Date.now() - 864e5));
  if (mh) { const li = document.createElement('li'); li.className = sudah ? 'ok' : ''; li.textContent = (sudah ? '✅ ' : '📅 ') + 'Misi harian: ' + mh.teks + (aktif && harian.streak ? ` · rentetan ${harian.streak} hari` : ''); ul.append(li); }
  for (const m of MISI) {
    const li = document.createElement('li'), ok = misi.selesai.includes(m.id);
    li.className = ok ? 'ok' : ''; li.textContent = (ok ? '✅ ' : m.ikon + ' ') + m.teks + (m.target && !ok ? ` (${(misi[m.id] || []).length}/${m.target})` : '');
    ul.append(li);
  }
}
function bukaMisi() { const p = $('#misi'); if (!p.hidden) { p.hidden = true; return; } tutupPanel('rapat', 'skill', 'komando', 'tamu', 'tanya'); isiMisi(); p.hidden = false; }

// ---------- perjalanan mahasiswa: orientasi, kuliah, tugas akhir, wisuda, alumni (dihitung dari tanggal disetujui) ----------
const strTgl = d => FMT_TGL.format(d);
function tahapMahasiswa(s) {
  const lahir = new Date((s.dicek || s.ditemukan || strTgl(new Date())) + 'T00:00:00+07:00'), hari = Math.floor((Date.now() - lahir.getTime()) / 864e5);
  let sabtu = new Date(lahir.getTime() + 8 * 864e5); while (new Date(sabtu.getTime() + 7 * 36e5).getUTCDay() !== 6) sabtu = new Date(sabtu.getTime() + 864e5);   // wisuda = Sabtu pertama setelah tugas akhir
  const hariWisuda = strTgl(sabtu), sekarang = strTgl(new Date());
  if (hari < 2) return { kode: 'baru', label: 'mahasiswa baru (orientasi)' };
  if (hari < 5) return { kode: 'kuliah', label: 'kuliah berjalan' };
  if (hari < 8) return { kode: 'ta', label: 'menyusun tugas akhir' };
  if (sekarang < hariWisuda) return { kode: 'siap', label: 'siap wisuda hari Sabtu ' + hariWisuda };
  if (sekarang === hariWisuda) return { kode: 'wisuda', label: 'wisuda hari ini', toga: true };
  return { kode: 'alumni', label: 'alumni (lulus ' + hariWisuda + ')' };
}

// ---------- misi harian + rentetan hari ----------
const GEDUNG_HARIAN = ['febh', 'ftkh', 'talent', 'rnd', 'teknik', 'klinik', 'gym', 'perpus', 'labdata', 'siber', 'wirausaha', 'hotel', 'auditorium', 'media', 'koperasi', 'asrama', 'karir', 'museum', 'kantin', 'kafetaman', 'pelatihan', 'kesmas', 'hening', 'gor'];
const strHariIni = () => FMT_TGL.format(new Date());
function misiHarian() {
  const tgl = strHariIni(), i = hashHub(tgl);
  if (i % 2) { const a = warga[i % warga.length]; return a ? { jenis: 'temui', target: a.id, teks: `Temui dan kenalan dengan ${a.nama} (${a.jabatan})`, ikon: '📅' } : null; }
  const g = GEDUNG_HARIAN[i % GEDUNG_HARIAN.length]; return { jenis: 'gedung', target: g, teks: `Masuk ke ${GEDUNG[g]?.nama || g}`, ikon: '📅' };
}
const harian = muatLS('kampus.harian', { tgl: '', selesai: false, streak: 0, terakhir: '' });
function harianCek(jenis, nilai) {
  const m = misiHarian(), tgl = strHariIni(); if (!m || m.jenis !== jenis || m.target !== nilai) return;
  if (harian.tgl !== tgl) { harian.tgl = tgl; harian.selesai = false; }
  if (harian.selesai) return;
  const kemarin = strTgl(new Date(Date.now() - 864e5));
  harian.selesai = true; harian.streak = harian.terakhir === kemarin ? harian.streak + 1 : 1; harian.terakhir = tgl; simpanLS('kampus.harian', harian);
  toast(`📅 Misi harian selesai! Rentetan ${harian.streak} hari berturut-turut.`); try { Suara.ding(); } catch { }
  if (!$('#misi').hidden) isiMisi();
}
