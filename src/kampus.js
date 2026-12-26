const $ = s => document.querySelector(s);
const layar = $('#layar');
const LEBAR = (W + H) * 16 + 32, TINGGI = (W + H) * 8 + ATAS + 40, RES = Math.min(2, Math.sqrt(11e6 / (((W + H) * 16 + 32) * ((W + H) * 8 + ATAS + 40))));
let dpr = 1, cw = 1, ch = 1, tanahCache = null, tanahRot = -1;
const cam = { wx: 32, wy: 18, zoom: 1, tx: null, ty: null };
const jangkar = () => { O.x = (V.rot % 2 ? V.W : V.H) * 16 + 16; O.y = ATAS; };

// ---- waktu Jakarta. ?jam=20 di alamat untuk mencoba
const paksa = new URLSearchParams(location.search).get('jam');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const FMT_TGLJAM = { id: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), en: new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) };
const tglJamIni = () => FMT_TGLJAM[(typeof Bahasa !== 'undefined' && Bahasa.ambil()) || 'id'].format(new Date());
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
let repos = [], bankObrolan = { pasangan: [], umum: [] }, kerja = { tugas: {}, sampai: 0 }, config = { worker: '' }, daftarTamu = [], riwayat = [], staf = null;
const kerjaOf = a => kerja.tugas?.[a.id] && Date.parse(kerja.sampai) > Date.now() ? kerja.tugas[a.id] : null;
const RAPAT = [8.28, 11.28, 14.28, 17.28], jendelaRapat = j => !mingguan() && RAPAT.some(s => j >= s && j < s + .6);
let rapatAktif = false;
const ucap = new Map();                    // aktor -> {teks, sampai}
const semua = () => [...warga, ...mhs, ...(tamu ? [tamu] : [])];
const cariAktor = id => warga.find(a => a.id === id) || mhs.find(m => m.kode === id);
const kapanStr = iso => new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const pendek = repo => repo.split('/')[1].slice(0, 14);
const warnaDari = s => `hsl(${hash(hashStr(s)) % 360} 55% 52%)`.replace(/hsl\((\d+) 55% 52%\)/, (_, h) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = `hsl(${h},55%,52%)`; return c.fillStyle; });

const kursiPakai = new Map(), tawarLuar = [];
function buatAktor(o) { const pos = o.pos, h = hashStr(o.id || 'x'); return { rute: [], diam: acak(4000), dalam: null, belakang: false, px: pos[0], py: pos[1], jit: [(h % 5 - 2) * .1, (Math.floor(h / 5) % 5 - 2) * .1], ...o }; }

// ---- tempat dan rencana harian
function tujuan(a, tempat) {
  if (tempat === 'rumah' && a.rumah) return { cell: pintu(a.rumah), masuk: 'rumah' };
  if (tempat === 'taman' || tempat === 'rumah') return { cell: titikTaman(), masuk: null };
  if (tempat === 'acara') return { cell: slotAcara(a, acaraNow), masuk: null };
  if (tempat === 'lapangan') return { cell: sekitar([LAP.x + 1 + acak(LAP.w - 2), LAP.y + 1 + acak(LAP.h - 2)]), masuk: null, main: true };
  if (tempat === 'pabrik') { const id = a.pabrik || Object.keys(GEDUNG).filter(k => GEDUNG[k].pabrik)[acak(3)]; return { cell: pintu(GEDUNG[id]), masuk: id }; }
  if (tempat === 'teras') { const kosong = KURSI_TERAS.filter(k => !kursiPakai.has(k.idx)); if (kosong.length) { const k = kosong[acak(kosong.length)]; kursiPakai.set(k.idx, a); return { cell: [k.x, k.y], masuk: null, seat: k }; } return { cell: titikTaman(), masuk: null }; }
  if (IBADAH_ID.includes(tempat)) return { cell: pintu(GEDUNG[tempat]), masuk: tempat, ibadah: true };
  if (tempat === 'pasar') { const l = progHariIni().pasar?.lapak.find(q => q.id === a.id); if (l) return { cell: sekitar([l.x + 1, l.y + 2]), masuk: null }; return { cell: sekitar([LAP.x + 1 + acak(LAP.w - 2), LAP.y + 1 + acak(LAP.h - 2)]), masuk: null }; }
  if (tempat === 'bem') return { cell: pintu(GEDUNG.bem), masuk: 'bem' };
  if (tempat === 'dpr') return { cell: pintu(GEDUNG.dpr), masuk: 'dpr' };
  if (tempat === 'tamanHijau') return { cell: sekitar([TH.x + 2 + acak(TH.w - 4), TH.y + 2 + acak(TH.h - 4)]), masuk: null };
  if (tempat === 'kantin') return { cell: pintu(GEDUNG.kantin), masuk: 'kantin' };
  if (tempat === 'rektorat') return { cell: pintu(GEDUNG.rektorat), masuk: 'rektorat' };
  if (tempat === 'gedungLain') { const id = ['febh', 'ftkh', 'talent', 'rnd', 'teknik', 'klinik', 'gym', 'perpus', 'perpus', 'labdata', 'labdata', 'siber', 'wirausaha', 'hotel', 'auditorium', 'media', 'koperasi', 'kafetaman', 'pelatihan', 'kesmas', 'hening', 'gor', 'koperasi', 'asrama', 'karir', 'museum'][acak(21)]; return { cell: pintu(GEDUNG[id]), masuk: id }; }
  if (tempat !== 'gedung' && tempat in GEDUNG) return { cell: pintu(GEDUNG[tempat]), masuk: tempat, pasti: true };
  if (a.pt) return { cell: pintu(a.pt), masuk: 'pt' };
  const id = a.gedung in GEDUNG ? a.gedung : 'kantin';
  return { cell: pintu(GEDUNG[id]), masuk: id };
}
const jamKuliah = j => !mingguan() && !progLibur() && !/sabtu|saturday/i.test(QS.get('hari') || FMT_HARI.format(new Date())) && ((j >= 8 && j < 10.5) || (j >= 13 && j < 15.5));
const dosenPengajar = a => a.tipe !== 'mhs' && a.tipe !== 'tamu' && !['rektorat', 'rnd', 'talent', 'kantin', 'bem'].includes(a.gedung) && !a.rapat && !a.pabrik && !/Rektor|Dekan/.test(a.jabatan);
function rencana(a, j) {
  a.aktivitasProg = null;
  if (a.tipe === 'tamu') return ['taman', 'gedungLain', 'kantin', 'taman'][acak(4)];
  const ib = ibadahSekarang(a, j); if (ib) { a.aktivitasProg = { tempat: ib, kegiatan: 'beribadah (' + agamaDari(a) + ')' }; return ib; }
  const pg = programRencana(a, j); if (pg) return pg;
  const r = Math.random();
  if (acaraNow && !a.rapat && j >= 5.5 && j < 21.5) return 'acara';
  if (mingguan()) { if (j < 6.5 || j >= 21.5) return 'rumah'; return j < 8 ? (r < .5 ? 'rumah' : 'tamanHijau') : j >= 11.5 && j < 13.5 && r < .3 ? 'kantin' : r < .35 ? 'rumah' : r < .75 ? 'tamanHijau' : r < .85 ? 'taman' : r < .93 ? 'lapangan' : 'kantin'; }
  if (j < 5.5 || j >= 21.5) return 'rumah';
  if (a.rapat) return 'dpr';
  if (j >= 7 && j < 17.5 && r < (a.pabrik ? .45 : .07)) return 'pabrik';   // pemilik platform sering main ke kantornya, yang lain kadang berkunjung
  if (j >= 6.5 && j < 17.5 && a.id !== 'juno' && r < .17) return 'teras';
  a.kuliah = false; if (jamKuliah(j) && dosenPengajar(a) && r < .8) { a.kuliah = true; return 'gedung'; }   // jadwal kuliah: dosen mengajar di gedungnya
  if (kerjaOf(a) && j < 17.5) return 'gedung';
  if (a.gedung === 'gym' && j < 17.5 && r < .35) return 'lapangan';
  if (j >= 15.5 && j < 17.5 && r < .18) return 'lapangan';
  if (j >= 17.5) return r < .7 ? 'rumah' : r < .85 ? 'taman' : 'kantin';
  if (j < 7 && a.dalam === 'rumah') return 'gedung';
  const akt = state.aktivitas?.[a.id], segar = state.waktu && Date.now() - Date.parse(state.waktu) < 8 * 3600e3;
  if (j >= 11.5 && j < 13.5 && r < .45) return 'kantin';
  if (akt && segar && r < .5) return akt.tempat;
  const x = Math.random();
  return x < .5 ? 'gedung' : x < .62 ? 'kantin' : x < .76 ? 'taman' : x < .9 ? 'gedungLain' : 'rektorat';
}
function mulai(a, j) {
  if (a.duduk && a.tipe !== 'tamu' && obTinggalGelas(a)) return;   // selesai duduk: tinggalkan gelas atau pergi mencucinya
  const tempat = rencana(a, j), kj = kerjaOf(a);
  a.aktivitas = state.aktivitas?.[a.id] && state.aktivitas[a.id].tempat === tempat ? state.aktivitas[a.id] : a.aktivitasProg?.tempat === tempat ? a.aktivitasProg : null;
  if (tempat === 'gedung' && kj) a.aktivitas = { tempat, kegiatan: 'ngerjain: ' + kj.slice(0, 40) };
  if (tempat === 'tamanHijau' && !a.aktivitas) a.aktivitas = { tempat, kegiatan: 'libur, jalan santai di taman hijau' };
  if (tempat === 'lapangan' && !a.aktivitas) a.aktivitas = { tempat, kegiatan: a.gedung === 'gym' ? 'melatih tim' : 'main bola' };
  if (a.dalam === 'rumah' && tempat === 'rumah') { a.diam = 8000; return; }
  for (const [i, u] of kursiPakai) if (u === a) kursiPakai.delete(i);
  a.duduk = null;
  const tj = tujuan(a, tempat);
  if (a.dalam && tj.masuk === a.dalam) { a.diam = a.rapat ? 1e9 : 8000 + acak(20000); return; }
  if (komuterMobil(a, tj)) return;
  a.tuju = tj; a.dalam = null; a.ruang = null;
  a.rute = jalur([Math.round(a.px), Math.round(a.py)], a.tuju.cell); a.diam = 0;
  if (!a.rute.length) tiba(a);
}
function tiba(a) {
  if (a.tuju?.cuci && obCuci(a)) return;
  if (a.dadakan && lanjutDadakan(a)) return;
  if (a.komut && lanjutKomut(a)) return;
  const tj = a.tuju;
  if (tj?.seat) { a.duduk = tj.seat; a.px = tj.seat.x; a.py = tj.seat.y; a.belakang = false; a.diam = 15000 + acak(35000); return; }
  if (tj?.masuk && (tj.masuk === 'rumah' || tj.ibadah || tj.pasti || a.rapat || Math.random() < .8)) { a.dalam = tj.masuk; a.diam = a.rapat && tj.masuk === 'dpr' ? 1e9 : tj.masuk === 'rumah' ? 25000 + acak(40000) : 18000 + acak(40000); }
  else a.diam = 2500 + acak(6000);
}
function aturRapat(j) {
  const r = jendelaRapat(j); if (r === rapatAktif) return; rapatAktif = r;
  const ikut = new Set(state.peserta || []);
  for (const a of warga) {
    if (r && (ikut.has(a.id) || a.gedung === 'bem') && a !== tur?.ayu && !a.kendali) { a.rapat = true; a.rute = []; a.diam = 0; if (a.dalam !== 'dpr') a.dalam = null; }
    else if (!r && a.rapat) { a.rapat = false; a.diam = acak(4000); }
  }
}
function gerak(a, dt, laju) {
  const [tx, ty] = a.rute[0], dx = tx - a.px, dy = ty - a.py, jarak = Math.hypot(dx, dy), maju = dt * laju;
  a.belakang = dx + dy < 0; a.arahX = Math.abs(dx) >= Math.abs(dy);
  if (jarak <= maju) { a.px = tx; a.py = ty; a.pos = a.rute.shift(); } else { a.px += dx / jarak * maju; a.py += dy / jarak * maju; }
}
function langkah(a, dt, j) {
  if (a.rute.length) { gerak(a, dt, a.laju || .0022); if (!a.rute.length) { a.pos = [Math.round(a.px), Math.round(a.py)]; if (!a.kendali && a.tipe !== 'tamu') tiba(a); } return; }
  if (a.kendali || a.tipe === 'tamu') return;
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
  { cell: () => pintu(GEDUNG.rektorat), teks: () => `Ini Rektorat. Prof. Fesa memimpin, dan Prof. Raka (Mas Ewoks) mengelola jalannya kampus. Semua rencana harus diperiksa ahli dulu sebelum Rektor ACC.${state.siklus ? ` Rapat terakhir (${kapanStr(state.waktu)} WIB) membahas "${state.tema}", putusannya ${state.putusan}.` : ' Rapat otomatis belum pernah jalan.'}` },
  { cell: () => pintu(GEDUNG.febh), teks: () => `Fakultas Ekonomi, Bisnis dan Hukum, dekannya Prof. Dito. Prodinya: Ekonomi, Manajemen Bisnis, Akuntansi, Perkantoran, dan Hukum. Dito punya platform EA Pro Investing untuk edukasi saham.${state.tugas?.dito ? ` Tugas Dito sekarang: ${state.tugas.dito}.` : ''}` },
  { cell: () => pintu(GEDUNG.ftkh), teks: () => `Fakultas Teknologi, Kreatif dan Humaniora, dekannya Prof. Festi. Prodinya: Pendidikan, IT, DKV, Bahasa, dan Komunikasi. Festi punya AIFesta LearnHub untuk latihan soal.${state.tugas?.festi ? ` Tugas Festi sekarang: ${state.tugas.festi}.` : ''}` },
  { cell: () => pintu(GEDUNG.talent), teks: () => `Kantor Talent. Tiap pagi para dosen mencari skill di GitHub. Skill diperiksa ahli bidang, keamanan, dan lisensi, baru di-ACC Rektor. Saat ini ${hitungSkill('disetujui')} disetujui, ${hitungSkill('diusulkan')} menunggu, ${hitungSkill('ditolak')} ditolak.` },
  { cell: () => pintu(GEDUNG.rnd), teks: () => `Lab RnD. Dr. Nala si skeptis menguji dan mengkritik semua rencana.${state.pemeriksaan?.length ? ` Pemeriksaan terakhir: ${state.pemeriksaan.filter(p => p.aman && p.bermanfaat).length} dari ${state.pemeriksaan.length} pemeriksa bilang aman dan bermanfaat.` : ''}` },
  { cell: () => pintu(GEDUNG.teknik), teks: () => 'Kampus cabang di timur dimulai dari Studio Teknik dan Arsitektur. Ada Satria (insinyur sipil), Ghani (mesin dan elektro), Anindya (arsitek), dan Kirana, manajer proyek industri yang menyusun proposal dan anggaran.' },
  { cell: () => pintu(GEDUNG.klinik), teks: () => 'Klinik Kampus. dr. Maya dokter umum, dr. Bagas urusan gigi dan gizi, dan Tari psikolog kampus. Kesehatan fisik dan mental tim kami dijaga di sini.' },
  { cell: () => pintu(GEDUNG.bem), teks: () => 'Balai Rapat BEM. Bella ketua BEM dan Fajar menteri keuangan. Tiap jam rapat, para peserta berkumpul di sini untuk membahas rencana, dan Rektor memberi keputusan akhir.' },
  { cell: () => sekitar([LAP.x + 6, LAP.y + 5]), teks: () => 'Lapangan olahraga dan Gym. Coach Rio melatih kebugaran dan Coach Dewi menyiapkan turnamen antarfakultas. Sore hari lapangan rame.' },
  { cell: () => pintu(GEDUNG.pabrikea), teks: () => 'Kawasan Industri di selatan punya tiga pabrik platform. Ini Pabrik EA Pro Investing milik Prof. Dito, tempat edukasi dan riset saham diproduksi.' },
  { cell: () => pintu(GEDUNG.pabriklearn), teks: () => 'Pabrik LearnHub milik Prof. Festi. Dari sini paket soal dan jalur belajar diproduksi.' },
  { cell: () => pintu(GEDUNG.pabrikporto), teks: () => 'Pabrik Portofolio milik Prof. Fesa, tempat portofolio AIFesta DigitalHub dibuat dan dirapikan.' },
  { cell: () => pintu(GEDUNG.kantin), teks: () => 'Kafe Kampus, lengkap dengan teras luar. Juno, magang merangkap barista, bikin es kopi susu. Banyak ide bagus lahir di sini.' },
  { cell: () => sekitar([AIR.x + 2, AIR.y + AIR.h + 1]), teks: () => 'Air mancur di tengah kampus, tempat nongkrong dan mikir sebelum rapat.' },
  { cell: () => sekitar([5, 16]), teks: () => `Perumahan mahasiswa. Tiap skill yang lolos ACC jadi mahasiswa dan dapat kamar kost. Sekarang ${mhs.length} penghuni dari ${KOST.length} kamar.` },
  { cell: () => sekitar([58, 12]), teks: () => `Kawasan PT. Skill yang punya halaman web sendiri dapat gedung sendiri. Sekarang ada ${mhs.filter(m => m.pt).length} PT dari ${PT.length} lahan.` },
  { cell: () => pintu(GEDUNG.perpus), teks: () => 'Perpustakaan Kampus, dikelola Lestari. Rak-raknya menyimpan skill mahasiswa yang lulus sebagai buku.' },
  { cell: () => pintu(GEDUNG.labdata), teks: () => 'Lab Data dan AI, tempat Satya mengolah data kampus jadi grafik dan temuan.' },
  { cell: () => pintu(GEDUNG.siber), teks: () => 'Lab Keamanan Siber. Naufal menjaga supaya kunci dan token tidak bocor.' },
  { cell: () => pintu(GEDUNG.wirausaha), teks: () => 'Inkubator Bisnis, tempat Salsa membimbing ide jadi usaha.' },
  { cell: () => pintu(GEDUNG.hotel), teks: () => 'Lobi Hospitality, dipimpin Anjani. Tamu kampus disambut ramah di sini.' },
  { cell: () => pintu(GEDUNG.auditorium), teks: () => 'Auditorium untuk upacara, wisuda, dan seminar besar.' },
  { cell: () => pintu(GEDUNG.media), teks: () => 'Studio Media, tempat konten dan siaran kampus dibuat.' },
  { cell: () => pintu(GEDUNG.koperasi), teks: () => 'Koperasi dan Minimarket kampus, buka tiap hari, kadang ada bazar.' },
  { cell: () => pintu(GEDUNG.asrama), teks: () => 'Asrama Mahasiswa dengan pantry bersama untuk masak dan makan.' },
  { cell: () => pintu(GEDUNG.karir), teks: () => 'Pusat Karir dan Alumni, tempat latihan wawancara dan konsultasi CV.' },
  { cell: () => pintu(GEDUNG.museum), teks: () => 'Museum AIFesta, menyimpan sejarah dan karya kampus.' },
  { cell: () => pintu(GEDUNG.pelatihan), teks: () => 'Pusat Pendidikan dan Pelatihan, dipimpin Nisa, bekerja sama dengan LearnHub.' },
  { cell: () => pintu(GEDUNG.kesmas), teks: () => 'Prodi Kesehatan Masyarakat, dipimpin Adit, soal kebiasaan hidup sehat.' },
  { cell: () => pintu(GEDUNG.outsource), teks: () => 'Gedung Outsourcing, markas para OB, petugas taman, dan satpam. Sampah dari seluruh kampus diangkut tiga truk ke TPS di pojok tenggara, tempat ada daur ulang dan pembakaran.' },
  { cell: () => pintu(GEDUNG.hening), teks: () => 'Ruang Hening, tempat tenang untuk berdoa atau merenung bagi siapa pun, apa pun keyakinannya.' },
  { cell: () => pintu(GEDUNG.gor), teks: () => 'GOR Kampus untuk turnamen antarfakultas dan latihan olahraga.' },
  { cell: () => pintu(GEDUNG.kafetaman), teks: () => 'Kafe Taman, ceria dan penuh payung warna-warni. Ada live music tiap hari.' },
  { cell: () => sekitar([44, 30]), teks: () => 'Itu tadi keliling kampus. Perumahan dosen ada di selatan, di seberang jalan raya. Silakan jalan-jalan sendiri, atau klik gedung buat lihat dalamnya. Kamu juga bisa jalan sendiri pakai panah atau WASD, atau tanya aku apa saja.' }
];
function dekatGuide(c) { const k = sekitar([c[0] + 1, c[1]]); return k[0] === c[0] && k[1] === c[1] ? sekitar([c[0] - 1, c[1]]) : k; }
function mulaiTur() {
  const ayu = warga.find(a => a.id === 'ayu'); if (!ayu || !tamu) return;
  tur = { i: -1, fase: 'jemput', sampai: 0, ayu };
  ayu.kendali = true; tamu.kendali = true; ayu.dalam = null; ayu.aktivitas = null; tamu.lajuAsli = tamu.laju; tamu.laju = ayu.laju || .0022;
  ayu.rute = jalur([Math.round(ayu.px), Math.round(ayu.py)], sekitar([tamu.pos[0] + 1, tamu.pos[1]]));
  $('#tur').hidden = false; document.body.classList.add('tur-jalan'); $('#tur b').textContent = 'Ayu, Humas'; $('#tur p').textContent = 'Ayu lagi jalan ke parkiran buat menyambut...';
}
function akhiriTur() {
  if (!tur) return;
  tur.ayu.kendali = false; tur.ayu.diam = 3000; if (tamu) { tamu.kendali = true; tamu.diam = 1e9; tamu.rute = []; if (tamu.lajuAsli) tamu.laju = tamu.lajuAsli; }   // tamu selalu dikendalikan pengunjung, jangan dilepas ke AI
  tur = null; $('#tur').hidden = true; document.body.classList.remove('tur-jalan'); cam.tx = null;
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
    const ket = LANGKAH[i].teks(); $('#tur p').textContent = ket; $('#tur small').textContent = `Langkah ${i + 1} dari ${LANGKAH.length} · jalan bareng Ayu`; ucap.set(ayu, { teks: ket.split(/(?<=[.!?]) /)[0].slice(0, 90), sampai: now + 6000 });
    return;
  }
  // tiba di tempat: jelaskan
  const L = LANGKAH[tur.i], teks = L.teks();
  tur.fase = 'bicara'; tur.sampai = now + Math.max(7000, teks.length * 65);
  $('#tur p').textContent = teks; ayu.belakang = false; tamu.belakang = false;
  ucap.set(ayu, { teks: teks.split(/(?<=[.!?]) /)[0].slice(0, 90), sampai: tur.sampai });
}

function selesaiParkir() {
  const pos = parkir.staf ? sekitar([Math.round(parkir.x + 2.6), Math.round(parkir.y)]) : sekitar([parkir.slot, PARKIR.y - 1]);
  tamu = buatAktor({ id: 'tamu', tipe: 'tamu', no: 3, p: parkir.p, baju: parkir.warna || '#10b981', laju: .0042, nama: parkir.nama, jabatan: parkir.staf ? 'Pengelola (staf)' : 'Tamu dari ' + parkir.asal, pos, gedung: 'taman', diam: 1e9, kendali: true });
  if (parkir.staf) { sapa(`Selamat datang, ${parkir.nama}. Ruang Komando siap.`); bukaKomando(); }
  else { sapa(`Selamat datang, ${parkir.nama} dari ${parkir.asal}! Panah atau WASD buat jalan, Enter buat masuk pintu.`); mulaiTur(); setTimeout(() => toast('Ayu biasa menyambut tamu di peron Stasiun Kereta Api (pagi dan sore). Mampir kalau mau lihat kereta lewat.'), 6000); }
  $('#dpad').hidden = false; document.body.classList.add('ada-tamu');
}
function majuMobilTamu(dt) {
  if (!parkir) return;
  if (parkir.staf) { // mobil staf lewat Jl. Industri lalu masuk ke parkir staf di timur rektorat
    if (parkir.fase === 'masuk') { parkir.y -= dt * .006; if (parkir.y <= parkir.ty) { parkir.y = parkir.ty; parkir.fase = 'belok'; } }
    else if (parkir.fase === 'belok') { parkir.x -= dt * .004; if (parkir.x <= PARKIR_STAF.x + 4) { parkir.x = PARKIR_STAF.x + 4; parkir.fase = 'selesai'; selesaiParkir(); } }
    return;
  }
  const lajur = PARKIR.y + 3.4, depan = PARKIR.y + .5;
  if (parkir.fase === 'masuk') { parkir.y -= dt * .004; if (parkir.y <= lajur) { parkir.y = lajur; parkir.fase = 'belok'; } }
  else if (parkir.fase === 'belok') { parkir.x -= dt * .004; if (parkir.x <= parkir.slot + .35) { parkir.x = parkir.slot + .35; parkir.fase = 'parkir'; } }
  else if (parkir.fase === 'parkir') { parkir.y -= dt * .002; if (parkir.y <= depan) { parkir.y = depan; parkir.fase = 'selesai'; selesaiParkir(); } }
}

// ---- gambar
function lapisTanah() {
  if (tanahRot === V.rot && tanahCache) return;
  const c = tanahCache || document.createElement('canvas'); c.width = LEBAR * RES; c.height = TINGGI * RES;
  const x = c.getContext('2d'); x.setTransform(RES, 0, 0, RES, 0, 0); jangkar(); tanahStatik(x);
  pakai(cv.getContext('2d')); tanahCache = c; tanahRot = V.rot;
}
const layarAktor = a => P(a.px + .5 + (a.duduk || a.dalam ? 0 : a.jit?.[0] || 0), a.py + .5 + (a.duduk ? 0 : a.jit?.[1] || 0));

// ---- logo proyek (diambil otomatis dari halaman repo pemilik) untuk plang pabrik
const gambarLogo = new Map(); let logoSkill = {};
function ambilGambar(url) {
  if (!url) return null; let im = gambarLogo.get(url); if (!im) { im = new Image(); im.referrerPolicy = 'no-referrer'; im.onerror = () => { im.gagal = true; }; im.src = url; gambarLogo.set(url, im); }
  return im.complete && im.naturalWidth && !im.gagal ? im : null;
}
function logoPabrik(id) {
  const pemilik = warga.find(a => a.pabrik === id), r = pemilik && repos.find(x => x.pemilikAgen === pemilik.id);
  return { url: r?.logo, nama: r?.nama || pemilik?.platform?.nama || GEDUNG[id].nama.replace('PABRIK ', ''), warna: pemilik?.baju };
}
function logoPT(m) { const s = m.skill; return { url: logoSkill[s.repo], nama: s.repo.split('/')[1], warna: m.baju }; }
function lencanaLogo(c, sx, sy, r, info) {
  if (typeof info === 'string') info = logoPabrik(info);
  const gambar = ambilGambar(info.url), nama = info.nama;
  c.save(); c.fillStyle = '#fffaf0'; c.strokeStyle = '#e9c46a'; c.lineWidth = Math.max(1.5, r / 9); c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(sx, sy, r - 2, 0, 7); c.clip();
  if (gambar) { const k = Math.min((r * 1.6) / gambar.naturalWidth, (r * 1.6) / gambar.naturalHeight); c.imageSmoothingEnabled = true; c.drawImage(gambar, sx - gambar.naturalWidth * k / 2, sy - gambar.naturalHeight * k / 2, gambar.naturalWidth * k, gambar.naturalHeight * k); }
  else { c.fillStyle = info.warna && /^#/.test(info.warna) ? info.warna : '#475569'; c.fillRect(sx - r, sy - r, r * 2, r * 2); c.fillStyle = '#fff'; c.font = `700 ${r}px Inter, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((nama || '?')[0].toUpperCase(), sx, sy + 1); }
  c.restore();
}
// plang berdiri di depan pabrik (dipanggil dari pabrik() di dunia.js)
function plangPabrik(b) {
  const id = Object.keys(GEDUNG).find(k => GEDUNG[k] === b); if (!id) return;
  const px = b.x + b.w - 5.2, py = b.y + b.h + .35;
  balok(px, py, .25, .25, 0, 26, '#6b4a2f'); balok(px + 3.4, py, .25, .25, 0, 26, '#6b4a2f'); balok(px - .1, py - .05, 3.9, .3, 12, 28, '#f5efe0'); balok(px - .1, py - .05, 3.9, .3, 27, 29, '#b9ad98');
  const [sx, sy] = P(px + 1.8, py + .1, 24); lencanaLogo(g, sx, sy, 14, id);
}

// ---- identitas kampus: bendera berlogo di atap tiap gedung dan lambang di dinding tiap ruang
function lambangKampus(c, sx, sy, r) {
  const im = ambilGambar('assets/logo.svg'); if (!im) return;
  c.save(); c.imageSmoothingEnabled = false; c.drawImage(im, sx - r, sy - r, r * 2, r * 2); c.restore();
}
function simbolIbadah(id, cx, cy, z) {   // lambang agama kecil tepat di puncak atap, menggantikan bendera kampus
  const [sx, sy] = P(cx, cy, z); g.save(); g.lineWidth = 2; g.lineCap = 'round';
  if (id === 'masjid') { g.strokeStyle = g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(sx, sy - 9, 5, .55, Math.PI * 2 - .55); g.stroke(); g.beginPath(); g.moveTo(sx + 1, sy - 9); g.lineTo(sx + 7, sy - 9); g.stroke(); g.fillRect(sx - 1, sy - 3, 2, 3); }
  else if (id === 'gereja') { g.fillStyle = '#f5efe0'; g.fillRect(sx - 1.5, sy - 18, 3, 18); g.fillRect(sx - 5, sy - 14, 10, 3); g.strokeStyle = '#0003'; g.lineWidth = 1; g.strokeRect(sx - 1.5, sy - 18, 3, 18); }
  else if (id === 'pura') { g.fillStyle = '#f2c94c'; g.beginPath(); g.moveTo(sx - 5, sy); g.lineTo(sx, sy - 14); g.lineTo(sx + 5, sy); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(sx - 1, sy - 7, 2, 4); }
  else { g.strokeStyle = '#f2c94c'; g.beginPath(); g.arc(sx, sy - 9, 6, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(sx - Math.cos(a) * 6, sy - 9 - Math.sin(a) * 6); g.lineTo(sx + Math.cos(a) * 6, sy - 9 + Math.sin(a) * 6); g.stroke(); } }
  g.restore();
}
function hiasDarurat(id, b) {   // ciri khas bangunan pelayanan darurat: salib merah rumah sakit, bintang polisi, menara pemadam
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (id === 'rs') { balok(cx - 1.6, cy - .2, 3.2, .4, b.t, b.t + 3, '#ffffff'); balok(cx - .2, cy - 1.6, .4, 3.2, b.t, b.t + 3, '#ffffff'); balok(cx - 1.3, cy - .12, 2.6, .24, b.t + 3, b.t + 3.6, '#d62839'); balok(cx - .12, cy - 1.3, .24, 2.6, b.t + 3, b.t + 3.7, '#d62839'); }
  else if (id === 'polsek') { balok(cx - .08, cy - .08, .16, .16, b.t, b.t + 36, '#3d3d46'); const [sx, sy] = P(cx, cy, b.t + 40); g.fillStyle = '#1d3557'; g.fillRect(sx, sy - 5, 16, 10); g.fillStyle = '#f2c94c'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2 : 4.6, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(sx + 8 + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill(); }
  else if (id === 'damkar') { balok(b.x + b.w - 3, b.y + 1, 2, 2, 0, b.t + 22, '#b91c1c'); for (let z = 6; z < b.t + 22; z += 10) balok(b.x + b.w - 3.05, b.y + .95, 2.1, 2.1, z, z + 3, '#f8f9fa'); balok(b.x + b.w - 3.3, b.y + .7, 2.6, 2.6, b.t + 22, b.t + 25, '#7f1d1d'); balok(b.x + 1, b.y + b.h - .05, b.w - 5, .1, 4, 18, '#374151'); for (let i = 0; i < 3; i++) balok(b.x + 1.3 + i * ((b.w - 5.6) / 3), b.y + b.h - .02, (b.w - 5.6) / 3 - .3, .1, 0, 17, '#dc2626'); }
}
function benderaKampus(b) {
  if (b.dpr) return;
  const dk = Object.keys(GEDUNG).find(k => GEDUNG[k] === b); if (['rs', 'polsek', 'damkar'].includes(dk)) { hiasDarurat(dk, b); return; }
  const ibd = Object.keys(GEDUNG).find(k => GEDUNG[k] === b); if (['masjid', 'gereja', 'pura', 'vihara'].includes(ibd)) return;
  const besar = b.t > 24, cx = b.x + b.w / 2, cy = b.y + b.h / 2, z0 = b.t + (besar ? 14 : 8), tinggi = besar ? 26 : 20;
  balok(cx - .08, cy - .08, .16, .16, z0, z0 + tinggi, '#3d3d46');
  const [sx, sy] = P(cx, cy, z0 + tinggi + 10); g.fillStyle = '#e9c46a'; g.fillRect(sx - 15, sy + 12, 30, 3); lambangKampus(g, sx, sy, 15);
}
function balonTeks(sx, sy, teks, y0, ke) {
  g.font = '500 8px Inter, system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const baris = ['']; for (const k of teks.split(' ')) { const c = (baris.at(-1) + ' ' + k).trim(); if (g.measureText(c).width > 150 && baris.at(-1)) baris.push(k); else baris[baris.length - 1] = c; }
  const kep = ke ? 11 : 0, lebarTeks = Math.max(...baris.map(b => g.measureText(b).width));
  if (ke) { g.font = '700 7px Inter, system-ui, sans-serif'; } const lebarKep = ke ? g.measureText(ke).width : 0; g.font = '500 8px Inter, system-ui, sans-serif';
  const w = Math.max(lebarTeks, lebarKep) + 14, h = baris.length * 10 + 9 + kep, x = sx - w / 2, y = sy - y0 - h;
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#e9c46a'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke();
  poli('#fffaf0', [sx - 3, y + h - .5], [sx + 3, y + h - .5], [sx, y + h + 4]);
  if (ke) { g.fillStyle = '#b45309'; g.font = '700 7px Inter, system-ui, sans-serif'; g.fillText(ke, x + 7, y + 8.5); g.font = '500 8px Inter, system-ui, sans-serif'; }
  g.fillStyle = '#151327'; baris.forEach((b, i) => g.fillText(b, x + 7, y + 9.5 + kep + i * 10));
}
function orang(a, t) {
  const [x, y] = layarAktor(a), jalan = a.rute.length; a.sx = x; a.sy = y;
  if (a.mobil) { const ax = a.arahX !== false; mobil(ax ? a.px - .5 : a.px - .15, ax ? a.py - .15 : a.py - .5, /^#/.test(a.baju) ? a.baju : '#2563c9', ax); return; }
  lonjong(x, y, 9, 4, '#0005');
  if (a === pilih || a === tamu) { g.strokeStyle = a === tamu ? '#5ef0a0' : '#f7d774'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 11, 5.5, 0, 0, 7); g.stroke(); }
  g.imageSmoothingEnabled = false; g.drawImage(sprite(a, a.belakang, a.duduk ? 3 : jalan ? 1 + Math.floor(t / 170) % 2 : 0), x - 10, y - 31 + (a.duduk ? 4 : 0));
  if (!a.dalam && Cuaca.kini().hujan > 0) { const uy = y - 35 + (a.duduk ? 4 : 0); g.fillStyle = a.baju && /^#/.test(a.baju) ? a.baju : '#e11d48'; g.beginPath(); g.arc(x, uy, 14, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = '#0006'; g.lineWidth = 1; g.stroke(); g.strokeStyle = '#2b2b33'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, uy); g.lineTo(x, uy + 14); g.stroke(); g.fillStyle = '#fff6'; g.fillRect(x - 6, uy - 8, 3, 2); }
  if (a.aktivitas?.kegiatan && !jalan && /ngopi|kopi/.test(a.aktivitas.kegiatan)) { g.fillStyle = '#f4f1de'; g.fillRect(x + 6, y - 15, 4, 4); }
  if (a.tuju?.main && !jalan && !a.dalam) { const k = Math.abs(Math.sin(t / 260 + a.no)); lonjong(x + 12, y + 1, 3, 1.4, '#0004'); lonjong(x + 12, y - 2 - k * 12, 3, 3, '#fff'); g.fillStyle = '#e63946'; g.fillRect(x + 11, y - 3 - k * 12, 2, 1); }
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

const MOBIL_TAMU = ['#7c3aed', '#0891b2', '#ea580c', '#65a30d', '#db2777', '#475569'];
let lalu = 0, pesanObrolan = { i: -1, sampai: 0 }, celetukSampai = 0;
function gambar(t) { try { gambarIsi(t); } catch (e) { console.error('Gagal menggambar satu frame:', e); requestAnimationFrame(gambar); } }
function gambarIsi(t) {
  const dt = Math.min(t - lalu, 50); lalu = t;
  const j = jamWIB(), malam = gelap(j), now = t;
  jangkar(); majuMobilTamu(dt); aturRapat(j); sosial(t); kendaliTamu();
  for (const a of semua()) langkah(a, dt, j);
  tamanUpdate(dt, t, j); obUpdate(dt, t, j); simsUpdate(dt, t, j); lalinUpdate(dt, t); keretaUpdate(dt, t); penumpangUpdate(dt, t); sebarKerumunan(); pedagangUpdate(dt, t, j, Cuaca.kini().hujan > 0); pindahanUpdate(dt, t, j, Cuaca.kini().hujan > 0); dinasUpdate(dt, t, j, Cuaca.kini().hujan > 0); stasiunUpdate(dt, t); dadakanUpdate(dt, t, j); acaraUpdate(dt, t, j); misiUpdate(t);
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
  if (state.obrolan.length && !mingguan() && !dadakan && t > pesanObrolan.sampai) {
    const i = (pesanObrolan.i + 1) % state.obrolan.length, o = state.obrolan[i], a = cariAktor(o.id);
    pesanObrolan = { i, sampai: t + Math.max(4000, o.teks.length * 75) };
    const sebelum = state.obrolan[(i + state.obrolan.length - 1) % state.obrolan.length], lawan = sebelum && sebelum.id !== o.id ? cariAktor(sebelum.id) : null;
    if (a && !a.mobil && !(a === tur?.ayu)) ucap.set(a, { teks: o.teks, sampai: pesanObrolan.sampai, rapat: true, ke: i > 0 && lawan && !lawan.dalam && !lawan.mobil ? lawan : null });
  }
  if (t > celetukSampai) {
    celetukSampai = t + 3500 + Math.random() * 4000;
    const kandidat = warga.filter(a => !a.dalam && a.celetuk && !ucap.has(a) && a !== tur?.ayu);
    if (kandidat.length) { const a = kandidat[acak(kandidat.length)], kj = kerjaOf(a); const cc = Math.random() < .4 ? Cuaca.celetuk() : null; ucap.set(a, { teks: cc || (kj && Math.random() < .6 ? 'Lagi ngerjain: ' + kj.slice(0, 60) : a.celetuk[acak(a.celetuk.length)]), sampai: t + 4200 }); }
  }
  for (const [a, u] of ucap) if (u.sampai < t || a.aktif === false || a.sembunyi) ucap.delete(a);

  const benda = [], T = (x, y, w, h, fn) => { if (lihat(x, y, w, h)) benda.push({ wx: x, wy: y, ww: w, wh: h, gambar: fn }); };
  for (const b of Object.values(GEDUNG)) T(b.x - .2, b.y - .2, b.w + .4, b.h + .8, () => b.pabrik ? pabrik(b, { terang: malam }) : b.dpr ? gedungRapat(b, { terang: malam }) : bangunan(b, { terang: malam }));
  MEJA_TERAS.forEach(([x, y], i) => T(x, y, 1, 1, () => mejaTeras(x, y, i)));
  KURSI_TERAS.forEach(k => T(k.x + .1, k.y + .1, .8, .8, () => kursiTeras(k.x, k.y)));
  const rumahTerang = new Set([...warga, ...mhs].filter(a => a.dalam === 'rumah').map(a => a.rumah));
  warga.forEach(a => T(a.rumah.x, a.rumah.y, a.rumah.w, a.rumah.h + .5, () => bangunan({ ...a.rumah, atap: a.baju }, { tembok: '#f4ead4', terang: rumahTerang.has(a.rumah) || malam })));
  garasiGambar(T, t);
  for (const r of RUMAH) if (r.baru) { const n = NPC.find(q => q.jenis === 'pindahan' && q.rumah === r); T(r.x, r.y, r.w, r.h + .5, () => bangunan({ ...r, atap: n ? n.baju : '#8a8f9c' }, { tembok: '#f4ead4', terang: !!n && (malam || n.slot === 'rumah' && jamWIB() >= 17), mati: !n })); }   // rumah warga baru: abu-abu kosong sampai penghuninya pindah
  KOST.forEach((k, i) => { const m = mhs.find(x => x.kost === i); T(k.x, k.y, k.w, k.h + .5, () => bangunan({ ...k, atap: m ? m.baju : '#8a8f9c' }, { tembok: '#f6efe0', terang: !!m && (malam || rumahTerang.has(k)), mati: !m })); });
  PT.forEach((p, i) => { const m = mhs.find(x => x.ptIdx === i); if (m) T(p.x, p.y, p.w, p.h + .5, () => { bangunan({ ...p, atap: m.baju }, { tembok: '#dfe6ee', terang: malam }); const [lx, ly] = P(p.x + p.w / 2 + 1.2, p.y + p.h + .9, 8); lencanaLogo(g, lx, ly, 8, logoPT(m)); }); else T(p.x, p.y, p.w, p.h, () => { lantai(p.x + .2, p.y + .2, p.w - .4, p.h - .4, '#cfc6ac'); lantai(p.x + .2, p.y + .2, p.w - .4, .15, '#b5523b'); }); });
  for (const [x, y] of POHON) T(x + .1, y + .1, .8, .8, () => pohon(x, y));
  for (const [x, y] of LAMPU) T(x + .3, y + .3, .4, .4, () => lampu(x, y, malam));
  for (const [x, y] of BANGKU) T(x + .1, y, .8, 1, () => { balok(x + .15, y, .2, 1, 0, 16, '#7a5234'); balok(x + .35, y, .45, 1, 5, 8, '#b07d4f'); });
  T(AIR.x, AIR.y, AIR.w, AIR.h, () => airMancur(t));
  tamanGambar(T, t, malam, j); obGambar(T, t, malam); simsGambar(T, t, malam); lalinGambar(T, t, malam); keretaGambar(T, t, malam); programGambar(T, t, malam); penumpangGambar(T, t); daruratGambar(T, t, malam); kotaGambar(T, t, malam); kompleksGambar(T, t, malam); ibadahGambar(T, t, malam); musikGambar(T, t, malam); acaraGambar(T, t, malam, j);
  const lain = daftarTamu.filter(q => !(parkir && q.n === parkir.nama && q.a === parkir.asal)).slice(0, 4), idxSendiri = parkir ? SLOT.indexOf(parkir.slot) : -1;
  lain.forEach((q, i) => { const x = SLOT[i < idxSendiri || idxSendiri < 0 ? i : i + 1] + .35, y = PARKIR.y + .5; T(x, y, 1.3, 2, () => mobil(x, y, MOBIL_TAMU[hashStr(q.n) % MOBIL_TAMU.length], false)); });
  if (parkir && !parkir.naik) { const arahX = parkir.arah ?? (parkir.staf ? parkir.fase !== 'masuk' : parkir.fase === 'belok'); T(parkir.x, parkir.y, arahX ? 2 : 1.3, arahX ? 1.3 : 2, () => mobil(parkir.x, parkir.y, parkir.warnaMobil || (parkir.staf ? '#111827' : '#e11d48'), arahX, parkir.model)); }
  for (const a of semua()) if (!a.dalam && !a.naik) T(a.px + .3, a.py + .3, .4, .4, () => orang(a, t));
  urutkan(benda).forEach(b => b.gambar());
  burungLangit(t, j);
  for (let i = tawarLuar.length - 1; i >= 0; i--) { const q = tawarLuar[i], f = (t - q.mulai) / 3000; if (f > 1) { tawarLuar.splice(i, 1); continue; } const [x1, y1] = layarAktor(q.dari), [x2, y2] = layarAktor(q.ke), e = Math.min(1, f * 1.7); g.fillStyle = '#f4f1de'; g.fillRect(x1 + (x2 - x1) * e - 2, y1 + (y2 - y1) * e - 22 - Math.sin(e * Math.PI) * 6, 4, 4); g.fillStyle = '#6b4226'; g.fillRect(x1 + (x2 - x1) * e - 1.5, y1 + (y2 - y1) * e - 22 - Math.sin(e * Math.PI) * 6, 3, 1); }
  suasana(t, j, malam);

  // label dan balon
  for (const b of Object.values(GEDUNG)) { const [x, y] = P(b.x + b.w / 2, b.y + b.h, 0); plakat(b.nama, x, y + 14, 8); }
  plakat('PARKIR STAF', ...P(PARKIR_STAF.x + 5, PARKIR_STAF.y + PARKIR_STAF.h + .2, 0), 7, '#ffe9a8');
  plakat('PARKIR TAMU', ...P(PARKIR.x + 3, PARKIR.y + PARKIR.h, 0), 8);
  plakat('PERUMAHAN MAHASISWA', ...P(5, 1.2, 0), 9, '#c9f2ff'); plakat('KAWASAN PT', ...P(58.5, 1.2, 0), 9, '#ffe0a8');
  if (EKSTRA) { if (barisKost) plakat('PERUMAHAN MAHASISWA II', ...P(5, Y_EKSTRA - .8, 0), 9, '#c9f2ff'); if (barisPT) { plakat('KAWASAN PT II', ...P(58.5, Y_EKSTRA - .8, 0), 9, '#ffe0a8'); plakat('KAWASAN PT III', ...P(22, PT3_Y - 1.2, 0), 9, '#ffe0a8'); } }
  plakat('PERUMAHAN DOSEN', ...P(44, 37.6, 0), 9, '#ffd6e5'); plakat('PERUMAHAN TEPI SUNGAI', ...P(152, 64.6, 0), 9, '#ffe3c2'); plakat('KAMPUS CABANG', ...P(81, 1.2, 0), 9, '#c9f2d0'); plakat('LAPANGAN OLAHRAGA', ...P(LAP.x + 7, LAP.y - .6, 0), 8, '#d8f5e4'); plakat('JL. CABANG', ...P(65, 17, 0), 7, '#d8dae6'); plakat('KAWASAN INDUSTRI', ...P(48, 52.4, 0), 9, '#e0e3ea'); plakat('TERAS KAFE', ...P(20, 9.9, 0), 6.5, '#ffe9bf'); plakat('JL. RAYA', ...P(32, 34, 0), 8, '#d8dae6');
  if (cam.zoom >= .7) {
    for (const a of semua()) if (!a.dalam && lihat(a.px, a.py)) plakat(a.nama, a.sx, a.sy - (Cuaca.kini().hujan > 0 ? 52 : 37), 6.5, a === pilih ? '#151327' : a === tamu ? '#06281c' : '#fff', a === pilih ? '#f7d774' : a === tamu ? '#5ef0a0' : '#151327b3');
    for (const n of NPC) {   // semua orang di jalan diberi nama dan peran; hewan tidak diberi label
      if (n.jenis === 'hewan' || n.dalam || n.aktif === false || n.sx == null || (n.a ?? 1) < .4 || !lihat(n.px, n.py)) continue;
      const peran = n.jabatan || (n.jenis === 'pedagang' ? 'Pedagang' : n.jenis === 'anak' ? 'Anak taman' : n.jenis === 'pelari' ? 'Pelari pagi' : n.jenis === 'musisi' ? 'Pemusik' : n.peranKerja || (/^OB|^Petugas|^Satpam/.test(n.nama) ? '' : n.jenis === 'ob' ? 'Petugas kebersihan' : n.jenis === 'petugas' ? 'Petugas kampus' : ''));
      plakat(peran && !n.nama.includes(peran) ? n.nama + ' · ' + peran.split(',')[0] : n.nama, n.sx, n.sy - 37, 6, '#fff', '#334155cc');
    }
    KOST.forEach((k, i) => { const m = mhs.find(x => x.kost === i); if (m && lihat(k.x, k.y)) plakat(m.nama, ...P(k.x + 1.5, k.y + 3.1, 0), 6, '#c9f2ff'); });
    PT.forEach((p, i) => { const m = mhs.find(x => x.ptIdx === i); if (m && lihat(p.x, p.y)) plakat('PT ' + m.nama, ...P(p.x + 1.5, p.y + p.h + .9, 0), 6.5, '#ffe0a8'); });
  }
  if (cam.zoom >= 1.25) warga.forEach(a => { if (lihat(a.rumah.x, a.rumah.y)) plakat(a.nama, ...P(a.rumah.x + 2, a.rumah.y + 3.3, 0), 5.5, '#ffd6e5'); });
  const balonTerpakai = [];   // balon yang sudah digambar frame ini, supaya yang berdekatan tidak saling menimpa
  for (const [a, u] of ucap) { if (a === tamu && !u) continue; const [sx, sy] = a.dalam ? P(a.px + .5, a.py + .5, 30) : [a.sx ?? layarAktor(a)[0], a.sy ?? layarAktor(a)[1]];
    const jauh = u.ke && Math.hypot(a.px - u.ke.px, a.py - u.ke.py) > 4 || (u.ke && (a.dalam !== u.ke.dalam));
    if (u.ke && !jauh && !a.dalam && !u.ke.dalam && lihat(a.px, a.py) && u.ke.sx != null) { g.save(); g.setLineDash([3, 3]); g.strokeStyle = '#f7d774cc'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sx, sy - 14); g.lineTo(u.ke.sx, u.ke.sy - 14); g.stroke(); g.setLineDash([]); g.strokeStyle = '#f7d774'; g.beginPath(); g.ellipse(u.ke.sx, u.ke.sy, 12, 6, 0, 0, 7); g.stroke(); g.restore(); }
    let naik = a.dalam ? 6 : 44; if (lihat(a.px, a.py)) { for (let k = 0; k < 4 && balonTerpakai.some(([bx, by]) => Math.abs(bx - sx) < 130 * cam.zoom && Math.abs(by - (sy - naik)) < 44 * cam.zoom); k++) naik += 46; balonTerpakai.push([sx, sy - naik]); }
    if (lihat(a.px, a.py)) balonTeks(sx, sy, u.teks, naik, u.ke ? `${jauh ? '☎ ' : ''}${a.nama} → ${u.ke.nama}${jauh ? ' (lewat telepon)' : ''}` : null); }

  // ruangan terbuka
  if (!$('#ruang').hidden) {
    const penghuni = semua().filter(a => a.dalam === ruangAktif && a.tipe !== 'tamu' && !a.pergi), bicara = new Map();
    jelajahUpdate(t);
    for (const [a, u] of ucap) bicara.set(a.id, u.teks);
    gambarRuang($('#kanvasRuang').getContext('2d'), ruangAktif, penghuni, t, malam, bicara); jangkar();
    pakai(cv.getContext('2d'));
    const daftar = penghuni.map(a => a.nama).join(', ');
    if ($('#isiRuang').textContent !== daftar) $('#isiRuang').textContent = daftar ? 'Di dalam: ' + daftar : 'Ruangan kosong.';
  } else if (JEL.id) jelajahTutup();
  { const c2 = cv.getContext('2d'); c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0); Cuaca.lapis(c2, t, dt, cv.width, cv.height, !gelap(j)); c2.restore(); }
  const teks = `${tglJamIni()} · ${waktu(j)} · ${String(j | 0).padStart(2, '0')}.${String((j % 1 * 60) | 0).padStart(2, '0')} WIB · ${Cuaca.label()}${mingguan() ? ' · Libur Minggu' : ''}`;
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
  if (a && a.tipe !== 'tamu') { misiTandai('kenal', a.id); harianCek('temui', a.id); }
  if (a) simsKenal(a);
  pilih = a; $('#jawabAgen').hidden = true; $('#ngobrolForm').hidden = true; if (!a) { $('#profil').hidden = true; return; }
  if (a.tipe === 'mhs') {
    const s = a.skill, dosen = warga.find(w => w.id === s.untuk);
    const th = tahapMahasiswa(a.skill);
    kartu({ judul: a.nama, sub: `Mahasiswa, bimbingan ${dosen?.nama || '-'} · ${th.label}`, teks: `Kegunaan: ${s.kegunaan}. Manfaat: ${s.manfaat}. Dipakai sampai: ${s.sampai || '-'}.`,
      kecil: `${s.repo}, lisensi ${s.lisensi}. ${(s.ulasan || []).length ? 'Lolos pemeriksaan ' + s.ulasan.map(u => warga.find(w => w.id === u.id)?.nama).join(', ') + '.' : ''}`,
      tautan: [{ nama: 'Repo GitHub', url: 'https://github.com/' + s.repo }, { nama: a.pt ? 'Halaman web PT' : '', url: a.pt ? s.homepage : '' }] });
    const lg = a.pt && logoSkill[s.repo]; if (lg) { const im = document.createElement('img'); im.src = lg; im.alt = 'Logo ' + s.repo.split('/')[1]; im.className = 'logo-pt'; im.referrerPolicy = 'no-referrer'; im.onerror = () => im.remove(); $('#profil .platform').prepend(im); }
  } else if (a.tipe === 'tamu') kartu({ judul: a.nama, sub: a.jabatan + (lencana() ? ' · ' + lencana()[1] + ' ' + lencana()[2] : ''), teks: 'Itu kamu. Klik gedung untuk lihat dalamnya, atau klik orang untuk kenalan. Buka menu Misi untuk kumpulkan lencana.' });
  else {
    const u = state.obrolan.filter(o => o.id === a.id).pop(), akt = state.aktivitas?.[a.id];
    kartu({ judul: a.nama, sub: a.jabatan + ' · ' + agamaDari(a), teks: 'Tugas: ' + (state.tugas?.[a.id] || a.tugas),
      kecil: u ? `“${u.teks}”` : (state.siklus ? 'Belum ikut rapat terakhir.' : 'Obrolan muncul setelah rapat pertama.'), tautan: a.platform ? [{ nama: a.platform.nama, url: a.platform.url }] : [] });
    if (akt?.kegiatan) $('#profil small').textContent += ` Rencana: ${akt.kegiatan}.`;
    $('#profil small').textContent += ` Suasana hati: ${suasanaHati(a)}. ${ringkasHubungan(a)}`;
    $('#ngobrolForm').hidden = false; $('#ngobrolIsi').placeholder = 'Ngobrol dengan ' + a.nama.replace(/^(Prof\.|Dr\.|dr\.|Coach)\s+/, ''); $('#ngobrolIsi').value = '';
    if (Ingatan.ambil(a.id).n) { const j = $('#jawabAgen'); j.hidden = false; j.textContent = `${a.nama}: ${Pakar.sapaBalik(a)}`; }
  }
  jangkar(); cam.tx = a.px + .5; cam.ty = a.py + .5; setTimeout(() => { if (!tur) cam.tx = null; }, 1500);
}
// tautan yang boleh ditampilkan di perpustakaan (sudah mendapat izin pemiliknya); tambahkan di sini bila ada situs lain
const PERPUS_TAUTAN = [['F15 Library: kumpulan buku gratis', 'https://www.f15library.com']];
function bukaRuang(id) {
  if (tamu?.dalam) tamu.dalam = null;
  ruangAktif = id; buka(null); $('#ruang').hidden = false; tutupPanel('rapat', 'skill');
  $('#ruang h2').textContent = RUANG[id].judul; siapkanKanvasRuang($('#kanvasRuang'), id);
  $('#ruang .platform').replaceChildren(...warga.filter(a => a.pabrik === id && a.platform).map(a => { const e = document.createElement('a'); e.href = a.platform.url; e.target = '_blank'; e.rel = 'noopener'; e.textContent = `${a.platform.nama} ↗`; return e; }));
  if (id === 'perpus') for (const [n, u] of PERPUS_TAUTAN) { const e = document.createElement('a'); e.href = u; e.target = '_blank'; e.rel = 'noopener noreferrer'; e.textContent = n + ' ↗'; $('#ruang .platform').append(e); }
  const pemilikPabrik = warga.find(a => a.pabrik === id), proyek = repos.filter(r => pemilikPabrik && r.pemilikAgen === pemilikPabrik.id);
  if (proyek.length) { const w = $('#ruang .platform'); for (const r of proyek) w.append(el('small', `Kegiatan terbaru ${r.nama}: ${(r.commit || []).slice(0, 2).join('; ') || 'belum ada'}`)); }
  for (const b of $('#pilihRuang').children) b.setAttribute('aria-pressed', b.dataset.id === id);
}
function tutupPanel(...ids) { if (ids.length > 1) { $('#umum').hidden = true; $('#misi').hidden = true; } for (const id of ids) $('#' + id).hidden = true; if (ids.includes('ruang') && tamu?.dalam) { tamu.dalam = null; tamu.diam = 1e9; } }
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
  if (k.jenis === 'rumah' && k.idx >= 40) { const d = NPC.find(n => n.jenis === 'pindahan' && n.rumah.idx === k.idx); return kartu({ judul: d ? `Rumah ${d.nama}` : `Rumah No. ${k.idx + 1}`, sub: d ? d.jabatan : 'Perumahan Tepi Sungai', teks: d ? `Keluarga pindahan dari ${d.asal}, tiba ${d.datang}.` : 'Rumah kosong, menunggu penghuni baru yang dijadwalkan pindah.' }); }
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
addEventListener('keydown', e => { if (e.key === 'Escape') { tutupPanel('ruang', 'rapat', 'skill', 'komando', 'tamu', 'lihat', 'tanya'); buka(null); } if (e.target.matches('input,textarea')) return; if (e.key === 'q') putar(-1); if (e.key === 'e') putar(1); });
for (const b of document.querySelectorAll('[data-tutup]')) b.onclick = () => tutupPanel(...b.dataset.tutup.split(','));
$('#tutup').onclick = () => buka(null);
$('#lewatiTur').onclick = akhiriTur;
$('#masukRuang').onclick = () => bukaRuang(ruangAktif);
$('#kanvasRuang').addEventListener('click', jelajahKetuk); $('#periksa').onclick = () => JEL.dekat && periksaBenda(JEL.dekat);
if ($('#pilihRapat')) $('#pilihRapat').onchange = e => { rapatDipilih = +e.target.value; tampilRapat(arsipRapat[rapatDipilih]); };
$('#bukaMisi').onclick = bukaMisi;
function isiCuaca() {
  const p = $('#cuacaPanel'), i = Cuaca.info(), m = i.mentah, SUM = { ip: 'perkiraan dari jaringanmu', manual: 'kota pilihanmu', asal: 'dari isian "Dari mana?"', perangkat: 'lokasi perangkat', tersimpan: 'tersimpan dari kunjungan lalu', bawaan: 'bawaan, Tambun' };
  p.querySelector('p').textContent = `${Cuaca.label()}. Lokasi: ${i.lokasi.nama} (${SUM[i.sumber]}).` + (i.lapor ? ` Kamu melaporkan "${Cuaca.nama_[i.lapor.jenis]}" sampai ${new Date(i.lapor.sampai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })}.` : '');
  const pil = $('#cuacaPilih'); pil.replaceChildren();
  for (const [kode, nama] of [[null, 'Ikuti otomatis'], ...['cerah', 'berawan', 'mendung', 'gerimis', 'hujan', 'lebat', 'petir'].map(j => [j, Cuaca.nama_[j]])]) { const b = el('button', nama); b.setAttribute('aria-pressed', String((i.lapor?.jenis || null) === kode)); b.onclick = () => { Cuaca.setLapor(kode); setTimeout(isiCuaca, 50); }; pil.append(b); }
  $('#cuacaInfo').textContent = m ? `Data Open-Meteo: kode ${m.kode}, awan ${m.awan}%, curah ${m.curah} mm, pembacaan ${m.waktu}. Kalau tidak cocok dengan keadaan di tempatmu, pilih cuaca yang benar di atas (berlaku 3 jam).` : 'Belum ada data cuaca terbaca. Kamu bisa memilih cuaca sendiri di atas.';
}
$('#bukaCuaca').onclick = () => { const p = $('#cuacaPanel'); if (!p.hidden) { p.hidden = true; return; } tutupPanel('rapat', 'skill', 'komando', 'tamu', 'tanya'); isiCuaca(); p.hidden = false; };
$('#cuacaKota').onsubmit = async e => { e.preventDefault(); const v = $('#cuacaKota input').value; const ok = await Cuaca.setKota(v); $('#cuacaInfo').textContent = ok ? 'Lokasi diganti, cuaca dimuat ulang.' : 'Kota tidak ditemukan.'; if (ok) setTimeout(isiCuaca, 1500); };
$('#bukaUmum').onclick = () => { if ($('#umum').hidden) bukaPengumuman(); else $('#umum').hidden = true; };
$('#bukaProgram').onclick = progToggle;
$('#bukaRapat').onclick = () => { $('#rapat').hidden = !$('#rapat').hidden; tutupPanel('skill', 'komando', 'tamu'); };
$('#bukaSkill').onclick = async () => {
  const panel = $('#skill'); panel.hidden = !panel.hidden; if (panel.hidden) return;
  tutupPanel('rapat', 'komando', 'tamu'); await muatSkills(); tampilSkill();
};
$('#ulangTur').onclick = () => { if (tamu && !tur) { tamu.rute = []; mulaiTur(); } else if (!tamu) sapa('Isi nama dulu dan parkir ya.'); };
for (const id of Object.keys(RUANG)) { const b = document.createElement('button'); b.dataset.id = id; b.textContent = RUANG[id].judul.replace(/^(Ruang|Studio|Kantor|Lab) /, ''); b.onclick = () => bukaRuang(id); $('#pilihRuang').append(b); }
addEventListener('resize', () => { ukur(); if (!$('#ruang').hidden) siapkanKanvasRuang($('#kanvasRuang'), ruangAktif); });
function ukur() { dpr = Math.min(devicePixelRatio || 1, 2); cw = layar.clientWidth; ch = layar.clientHeight; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; }

// buku tamu: hanya disimpan di browser pengunjung
const simpanan = () => { try { return JSON.parse(localStorage.getItem('tamu')) || {}; } catch { return {}; } };
const bersih = (s, n) => s.replace(/\s+/g, ' ').trim().slice(0, n);
$('#nama').value = simpanan().nama || ''; $('#asal').value = simpanan().asal || '';
const dikenali = (n, a) => /raka|ewoks/i.test(n) && /bekasi|tambun/i.test(a);
const tokenSah = t => { const e = Number((t || '').split('.')[0]); return e > Date.now() ? t : null; };
const tokenSimpan = () => { try { return tokenSah(localStorage.getItem('staf')); } catch { return null; } };
let modeStaf = false;
function aturMode(staf) {
  modeStaf = staf; $('#modeTamu').setAttribute('aria-pressed', !staf); $('#modeStaf').setAttribute('aria-pressed', staf);
  $('#barisKunci').hidden = !staf || !!tokenSimpan(); $('#galat').textContent = staf && !config.worker ? 'Server staf belum aktif.' : '';
  $('#masuk form > button:not([type=button])').textContent = staf ? 'Masuk sebagai staf' : 'Parkir dan masuk';
  $('#masuk h2').textContent = staf ? 'Pintu masuk staf' : 'Selamat datang di Kampus AIFesta';
}
$('#modeTamu').onclick = () => aturMode(false); $('#modeStaf').onclick = () => aturMode(true);
$('#masuk form').onsubmit = async e => {
  e.preventDefault();
  const nama = bersih($('#nama').value, 30), asal = bersih($('#asal').value, 30); if (!nama || !asal) return;
  let adaStaf = false;
  if (modeStaf) {
    if (!config.worker) { $('#galat').textContent = 'Server staf belum aktif.'; return; }
    if (!dikenali(nama, asal)) { $('#galat').textContent = 'Nama atau asal tidak dikenali sebagai staf.'; return; }
    if (!tokenSimpan()) {
      const kunci = $('#kunci').value; if (!kunci) { $('#galat').textContent = 'Masukkan kata sandi staf.'; return; }
      $('#galat').textContent = 'Memeriksa...';
      try {
        const r = await fetch(config.worker + '/masuk', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nama, asal, kunci }) });
        const d = await r.json(); if (!r.ok) { $('#galat').textContent = d.galat || 'Gagal masuk.'; return; }
        try { localStorage.setItem('staf', d.token); } catch {}
      } catch (err) { $('#galat').textContent = `Server tidak terjangkau (${err.name}: ${String(err.message).slice(0, 60)}).`; return; }
    }
    adaStaf = true; staf = tokenSimpan();
  }
  const nm = bersih(nama, 16);
  try { localStorage.setItem('tamu', JSON.stringify({ nama: nm, asal })); } catch {}
  Cuaca.dariAsal(asal);
  if (!adaStaf && config.worker) fetch(config.worker + '/tamu', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nama: nm, asal }) }).then(() => muatTamu()).catch(() => {});
  $('#masuk').hidden = true; if (adaStaf) $('#bukaKomando').hidden = false;
  const ukuranSlot = Math.min(daftarTamu.filter(q => !(q.n === nm && q.a === asal)).length, 4);
  parkir = { nama: nm, asal, staf: adaStaf, p: $('#gender').value === 'w', warna: $('#warna').value, model: $('#modelMobil').value, warnaMobil: $('#warnaMobil').value, slot: SLOT[ukuranSlot], x: adaStaf ? 52.35 : SLOT[4] + 2.35, y: 33.2, ty: SLOT_STAF[acak(SLOT_STAF.length)], fase: 'masuk' };
  smSimpanMobil($('#modelMobil').value, $('#warnaMobil').value);
  if (adaStaf) { cam.tx = 47; cam.ty = 8; cam.zoom = Math.max(cam.zoom, 1.1); } else { cam.tx = 33; cam.ty = 27; cam.zoom = Math.max(cam.zoom, 1.1); }
};

// data terbaru langsung dari repo, karena commit bot tidak membangun ulang Pages. Parameter waktu menghindari cache CDN.
const ROOT = location.hostname.endsWith('github.io') ? 'https://raw.githubusercontent.com/Rdsptwn/Kampus-AIFesta-DH/main/' : '';
const BASE = ROOT + 'data/';
async function ambil(f, teksSaja) { const r = await fetch(`${ROOT}${f.includes('/') ? '' : 'data/'}${f}?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; return teksSaja ? r.text() : r.json(); }
let arsipRapat = [], arsipOto = [], arsipDad = [], rapatDipilih = 0;
const gabungRapat = () => { arsipRapat = [...arsipOto, ...arsipDad, ...progArsip()].sort((a, b) => new Date(b.waktu) - new Date(a.waktu)); };
// notulen rapat dadakan masuk ke daftar yang sama dengan rapat otomatis
function tambahArsipDadakan(daftar) {
  if (arsipDad.length === daftar.length && arsipDad.every((d, i) => d.siklus === 'dadakan-' + daftar[i].id)) return;
  arsipDad = daftar.map(x => ({ siklus: 'dadakan-' + x.id, waktu: new Date(x.selesai || x.mulai).toISOString(), tema: '🚨 Rapat dadakan: ' + x.topik, putusan: x.putusan, ringkasan: `${x.ringkasan} Seluruh dosen dipanggil. Pemrakarsa: ${x.pemrakarsa}.`, obrolan: x.pembahasan, peserta: x.peserta }));
  gabungRapat(); if (!arsipRapat.length) return; rapatDipilih = Math.min(rapatDipilih, arsipRapat.length - 1); isiPilihanRapat(); tampilRapat(arsipRapat[rapatDipilih]);
}
function tampilRapat(r) {
  $('#rapat h2').textContent = r.tema;
  $('#rapat p').textContent = `${kapanStr(r.waktu)} WIB · ${r.jenis === 'kuliah' ? '' : 'Putusan Rektor: ' + r.putusan + '. '}${r.ringkasan}`;
  const nm = id => cariAktor(id)?.nama || id;
  $('#rapat ul').replaceChildren(...r.obrolan.map((o, i) => { const li = document.createElement('li'), n = document.createElement('b'), pb = r.obrolan[i - 1]; n.textContent = `${nm(o.id)} → ${i === 0 ? 'semua peserta' : pb.id === o.id ? 'melanjutkan' : nm(pb.id)}: `; li.append(n, o.teks); return li; }),
    ...(r.pemeriksaan || []).map(p => { const li = document.createElement('li'); li.textContent = `Pemeriksaan ${nm(p.id)}: ${p.aman ? 'aman' : 'TIDAK aman'}, ${p.bermanfaat ? 'bermanfaat' : 'kurang bermanfaat'}.`; li.className = 'periksa'; return li; }));
}
function isiPilihanRapat() {
  const sel = $('#pilihRapat'); if (!sel) return;
  const hari = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long' });
  const jam = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  sel.replaceChildren(...arsipRapat.map((r, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${hari.format(new Date(r.waktu))} ${jam.format(new Date(r.waktu)).replace(':', '.')} · ${r.tema.slice(0, 50)}`; return o; }));
  sel.value = rapatDipilih; sel.hidden = arsipRapat.length < 2;
  $('#rapatCatatan').textContent = arsipRapat.length > 1 ? `${arsipRapat.length} rapat tersimpan (maksimal 31 hari terakhir).` : '';
}
async function muatState() {
  try { const s = await ambil('state.json'); if (Array.isArray(s.obrolan)) state = s; } catch { return; }
  if (!state.siklus) return;
  $('#status').textContent = `Rapat terakhir ${kapanStr(state.waktu)} WIB`;
  try { const a = await ambil('rapat.json'); if (Array.isArray(a) && a.length) arsipOto = a; } catch {}
  if (!arsipOto.length || arsipOto[0].siklus < state.siklus) arsipOto = [state, ...arsipOto.filter(r => r.siklus !== state.siklus)];
  gabungRapat();
  rapatDipilih = Math.min(rapatDipilih, arsipRapat.length - 1); isiPilihanRapat(); tampilRapat(arsipRapat[rapatDipilih]);
  $('#bukaRapat').hidden = false;
}
async function muatKerja() {
  try {
    const k = await ambil('kerja.json'); if (!k || typeof k !== 'object') return;
    const baru = k.id && k.id !== kerja.id;
    kerja = { tugas: {}, sampai: 0, ...k };
    if (baru && Date.parse(k.sampai) > Date.now()) for (const a of warga) if (kerjaOf(a) && !a.kendali && !a.rapat) { a.rute = []; a.diam = 0; }
  } catch {}
}
async function muatTamu() { if (!config.worker) return; try { const r = await fetch(config.worker + '/tamu'); if (r.ok) daftarTamu = await r.json(); } catch {} }
async function muatLogoSkill() { try { const d = await ambil('logo-skill.json'); if (d && typeof d === 'object' && !Array.isArray(d)) logoSkill = d; } catch {} }
async function muatRepos() { try { const d = await ambil('repos.json'); if (Array.isArray(d)) repos = d; } catch {} }
async function muatBank() { try { const d = await ambil('obrolan.json'); if (Array.isArray(d.pasangan) && Array.isArray(d.umum)) bankObrolan = d; } catch {} }
async function muatSkills() { try { const d = await ambil('skills.json'); if (Array.isArray(d)) { skills = d; sinkronMahasiswa(); } } catch {} }
let tabSkill = 'disetujui';
function tampilSkill() {
  const n = st => skills.filter(s => s.status === st).length;
  $('#skill p').textContent = skills.length ? 'Penilaian dibuat AI, cek sendiri sebelum dipakai. Alur: ditemukan dosen, diperiksa ahli bidang, keamanan, dan lisensi, lalu di-ACC Rektor.' : 'Belum ada. Pencarian jalan tiap pagi.';
  const nm = id => warga.find(w => w.id === id)?.nama || id;
  const BAGIAN = [['disetujui', 'Lulus', 'Sudah di-ACC Rektor dan tinggal di kost.', 'lulus'], ['diusulkan', 'Pertimbangan / proses', 'Masih menunggu pemeriksaan atau antre kost.', 'proses'], ['ditolak', 'Ditolak', 'Tidak lolos pemeriksaan keamanan, manfaat, atau lisensi.', 'tolak'], ['pensiun', 'Pensiun', 'Diarsipkan, hilang, atau lama tidak diperbarui.', 'pensiun']];
  const kartu = s => {
    const li = document.createElement('li'), a = document.createElement('a'); a.href = 'https://github.com/' + s.repo; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.repo; li.append(a);
    if (s.sumber === 'raka') li.append(el('span', 'dari Raka', 'chip raka'));
    const baris = [['Risiko', s.risiko], ['Ditemukan', nm(s.penemu || s.untuk)], ['Dosen pembimbing', nm(s.untuk)], ['Kegunaan', s.kegunaan], ['Manfaat', s.manfaat], ['Pakai sampai', s.sampai], ['Alasan Rektor', s.putusan ? `${s.putusan.alasan}` : s.catatanAntre || ''], ['Catatan keamanan', (s.bendera || []).join('; ')],
      ['Pemeriksaan', (s.ulasan || []).map(u => `${nm(u.id)}: ${u.aman ? 'aman' : 'BAHAYA'}, ${u.bermanfaat ? 'bermanfaat' : 'kurang manfaat'}${u.catatan ? ` ("${u.catatan}")` : ''}`).join('; ')]];
    for (const [l, v] of baris) if (v) { const d = document.createElement('div'); d.textContent = `${l}: ${v}`; li.append(d); }
    if (s.panduan) { const b = el('button', 'Panduan dari dosen', 'panduan'); b.onclick = () => lihat({ jenis: 'draft', judul: 'Panduan ' + s.repo.split('/')[1], file: s.panduan }); li.append(b); }
    return li;
  };
  const ada = BAGIAN.filter(([st]) => n(st));
  if (!ada.some(([st]) => st === tabSkill)) tabSkill = ada[0]?.[0] || 'disetujui';
  const bar = el('div', null, 'tabskill'); bar.setAttribute('role', 'tablist');
  for (const [st, judul, , kelas] of BAGIAN) {
    const t = el('button', `${judul.split(' /')[0]} (${n(st)})`, 'tab ' + kelas); t.type = 'button'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', st === tabSkill); t.disabled = !n(st);
    t.onclick = () => { tabSkill = st; Suara.klik(); tampilSkill(); }; bar.append(t);
  }
  const [st, judul, ket, kelas] = BAGIAN.find(x => x[0] === tabSkill), b = el('section', null, 'bagian ' + kelas), ul = document.createElement('ul');
  b.append(el('h3', `${judul} (${n(st)})`), el('small', ket));
  ul.append(...skills.filter(x => x.status === st).sort((x, y) => (y.sumber === 'raka') - (x.sumber === 'raka')).map(kartu)); b.append(ul);
  $('#skillIsi').replaceChildren(...(skills.length ? [bar, b] : []));
}

// ---- Ruang Komando (staf) dan buku tamu
const nmAgen = id => warga.find(w => w.id === id)?.nama || id;
const el = (tag, teks, kelas) => { const e = document.createElement(tag); if (teks != null) e.textContent = teks; if (kelas) e.className = kelas; return e; };
function bukaKomando() { if (!tokenSimpan()) return; $('#komando').hidden = false; tutupPanel('rapat', 'skill', 'tamu'); muatPerintah(); }
async function muatPerintah() {
  try { const d = await ambil('perintah.json'); if (Array.isArray(d)) riwayat = d; } catch {}
  await muatKerja(); tampilPerintah(); muatKuota(); cekSelesai();
}
let tampilBanyak = 12, statusLama = null;
const NAMA_JENIS = { mockup: 'Mockup', slide: 'Slide', draft: 'Draft' };
function cocokCari(r, q, jenis) {
  if (jenis && !(r.berkas || []).some(b => b.jenis === jenis)) return false;
  if (!q) return true;
  const gudang = [r.perintah, r.judul, r.ringkasan, ...(r.agen || []).map(nmAgen), ...(r.berkas || []).map(b => b.judul)].join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).every(k => gudang.includes(k));
}
function tampilPerintah() {
  const q = $('#cariRiwayat').value.trim(), jenis = $('#filterJenis').value, cocok = riwayat.filter(r => cocokCari(r, q, jenis));
  $('#lagiRiwayat').hidden = cocok.length <= tampilBanyak;
  $('#riwayat').replaceChildren(...(cocok.length ? cocok.slice(0, tampilBanyak) : [el('li', 'Tidak ada perintah yang cocok.')]).map(r => {
    if (!r.id) return r;
    const li = el('li'), kepala = el('div', null, 'kepala');
    kepala.append(el('b', r.judul || r.perintah.slice(0, 60)), el('span', r.status === 'selesai' ? (r.putusan === 'setuju' ? 'selesai, di-ACC' : 'selesai, revisi') : r.status, 'chip ' + r.status));
    li.append(kepala, el('small', `${kapanStr(r.waktu)} WIB. Perintah: ${r.perintah}`));
    if (r.agen?.length) li.append(el('div', 'Tim: ' + r.agen.map(id => `${nmAgen(id)} (${r.tugas?.[id] || ''})`).join('; '), 'tim'));
    if (r.ringkasan) li.append(el('p', r.ringkasan));
    if (r.alasan) li.append(el('small', 'Rektor: ' + r.alasan));
    if (r.mahasiswa?.length) li.append(el('div', 'Mahasiswa: ' + r.mahasiswa.map(m => `${m.repo.split('/')[1]} (${{ disetujui: 'lulus', diusulkan: 'diproses', ditolak: 'ditolak', pensiun: 'pensiun' }[m.status] || m.status})`).join(', '), 'tim'));
    for (const b of r.berkas || []) {
      const bar = el('div', null, 'platform'), t = el('button', `${NAMA_JENIS[b.jenis] || 'Berkas'} ${nmAgen(b.oleh)}: ${b.judul}`); t.onclick = () => { Suara.klik(); lihat(b); }; bar.append(t);
      const rv = el('button', 'Revisi', 'revisi'); rv.title = 'Minta ' + nmAgen(b.oleh) + ' memperbaiki hasil ini';
      rv.onclick = () => { $('#perintah').value = `[REVISI ${r.id}/${b.oleh}] `; $('#perintah').focus(); $('#statusKomando').textContent = `Tulis apa yang mau diperbaiki dari "${b.judul}", lalu kirim. ${nmAgen(b.oleh)} akan merevisinya.`; };
      bar.append(rv); li.append(bar);
    }
    return li;
  }));
  const kerjaan = Object.keys(kerja.tugas || {}).filter(id => kerjaOf({ id }));
  $('#statusKomando').textContent = kerjaan.length ? `Sedang bekerja: ${kerjaan.map(nmAgen).join(', ')}.` : 'Tim siap menerima perintah.';
}
$('#cariRiwayat').oninput = $('#filterJenis').onchange = () => { tampilBanyak = 12; tampilPerintah(); };
$('#lagiRiwayat').onclick = () => { tampilBanyak += 12; tampilPerintah(); };
async function muatKuota() {
  try { const d = await ambil('kuota.json'); const nm = { rapat: 'rapat', obrolan: 'obrolan', scout: 'cari skill', review: 'periksa skill', perintah: 'perintah' };
    $('#kuota').textContent = 'Jatah AI hari ini (reset 07.00 WIB): ' + Object.keys(d.jatah || {}).map(k => `${nm[k] || k} ${d.utama?.[k] || 0}/${d.jatah[k]}${d.cadangan?.[k] ? ` (+${d.cadangan[k]} cadangan)` : ''}`).join(', ') + '. Kalau jatah utama habis, kampus memakai model cadangan.'; } catch { $('#kuota').textContent = ''; }
}
// pemberitahuan saat perintah selesai (hanya untuk staf yang sedang login)
function toast(teks) { const t = el('div', teks, 'toast'); document.body.append(t); setTimeout(() => t.remove(), 9000); }
function cekSelesai() {
  const sekarang = Object.fromEntries(riwayat.map(r => [r.id, r.status]));
  if (statusLama) for (const r of riwayat) if (statusLama[r.id] === 'dikerjakan' && r.status !== 'dikerjakan') {
    const pesan = r.status === 'selesai' ? `Perintah selesai: ${r.judul || r.perintah.slice(0, 50)}` : `Perintah gagal: ${r.ringkasan || r.perintah.slice(0, 50)}`;
    toast(pesan); Suara.ding(); try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Kampus AIFesta', { body: pesan }); } catch {}
  }
  statusLama = sekarang;
}
$('#beriTahu').onclick = async () => { try { const h = await Notification.requestPermission(); $('#beriTahu').textContent = h === 'granted' ? 'Pemberitahuan aktif' : 'Pemberitahuan ditolak browser'; } catch { $('#beriTahu').textContent = 'Browser tidak mendukung'; } };
async function lihat(b) {
  if (!/^data\/(hasil\/\d{14}\/[a-z]+\.(md|html|json)|panduan\/[\w.-]+\.md)$/.test(b.file)) return;
  $('#lihat').hidden = false; $('#lihat h2').textContent = b.judul; const isi = $('#isiLihat'); isi.replaceChildren(el('p', 'Memuat...')); $('#lihat .kartu').classList.toggle('lebar', b.jenis === 'slide');
  try {
    const t = await ambil(b.file, true);
    if (b.jenis === 'slide') {
      const d = JSON.parse(t); if (!Array.isArray(d.slide)) throw 0;
      Tampil.deck(d, isi);
    } else if (b.jenis === 'mockup') {
      const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox'); f.srcdoc = '<base target="_blank">' + t; f.title = b.judul;
      const u = el('button', 'Unduh HTML', 'unduh'); u.onclick = () => Tampil.simpan(Tampil.namaBerkas(b.judul) + '.html', t, 'text/html');
      isi.replaceChildren(f, u);
    } else {
      const u = el('button', 'Unduh Markdown', 'unduh'); u.onclick = () => Tampil.simpan(Tampil.namaBerkas(b.judul) + '.md', t, 'text/markdown');
      isi.replaceChildren(Tampil.md(t), u);
    }
  } catch { isi.replaceChildren(el('p', 'Berkas belum bisa dimuat. Coba lagi sebentar lagi.')); }
}
$('#kirim').onclick = async () => {
  const p = bersih($('#perintah').value, 1000), tk = tokenSimpan(); if (p.length < 5) return;
  if (!tk || !config.worker) { $('#statusKomando').textContent = 'Sesi staf berakhir, masuk lagi.'; return; }
  $('#kirim').disabled = true; $('#statusKomando').textContent = 'Mengirim...';
  try {
    const r = await fetch(config.worker + '/perintah', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ perintah: p }) });
    const d = await r.json();
    if (r.status === 401) { try { localStorage.removeItem('staf'); } catch {} $('#komando').hidden = true; $('#bukaKomando').hidden = true; sapa('Sesi staf berakhir, masuk lagi.'); }
    else if (!r.ok) $('#statusKomando').textContent = d.galat || 'Gagal mengirim.';
    else { $('#perintah').value = ''; $('#statusKomando').textContent = 'Terkirim. Tim mulai bekerja dalam sekitar satu menit.'; sapa('Perintah diterima Prof. Fesa dan tim.'); setTimeout(muatPerintah, 20000); }
  } catch { $('#statusKomando').textContent = 'Server tidak terjangkau.'; }
  $('#kirim').disabled = false;
};
$('#bukaKomando').onclick = () => { $('#komando').hidden ? bukaKomando() : tutupPanel('komando'); };
$('#bukaTamu').onclick = async () => {
  const pn = $('#tamu'); pn.hidden = !pn.hidden; if (pn.hidden) return; misiTandai('bukutamu'); tutupPanel('rapat', 'skill', 'komando');
  await muatTamu();
  $('#tamu p').textContent = config.worker ? `${daftarTamu.length} tamu terakhir. Nama dan asal yang diisi tampil di sini.` : 'Buku tamu online belum aktif.';
  $('#tamu ul').replaceChildren(...daftarTamu.map(q => el('li', `${q.n} dari ${q.a}, ${kapanStr(q.w)} WIB`)));
};
setInterval(() => { if (!$('#komando').hidden) muatPerintah(); }, 12000);

// ---- obrolan berpasangan di luar ruangan: yang duduk atau berpapasan saling ngobrol, ada yang menawarkan kopi
let sosialSampai = 0;
function sosial(t) {
  if (t < sosialSampai || acaraNow?.id === 'upacara') return; sosialSampai = t + 1500;
  const calon = warga.concat(mhs).filter(a => !a.dalam && !a.mobil && !a.kendali && !a.rapat && !a.ngobrol && (a.ngobrolLagi || 0) <= t);
  for (const a of calon) {
    if (a.ngobrol) continue;
    const b = calon.filter(x => x !== a && !x.ngobrol && Math.hypot(x.px - a.px, x.py - a.py) <= 2.6 && (a.duduk ? x.duduk && x.duduk.meja === a.duduk.meja : !x.duduk)).sort((p, q) => (a.tipe === 'tamu' || q.tipe === 'mhs' ? 0 : tingkat(a, q)) - (p.tipe === 'mhs' ? 0 : tingkat(a, p)))[0];
    if (b && Math.random() < (a.rute.length && b.rute.length ? .25 : .7)) mulaiNgobrol(a, b, t);
  }
}
function mulaiNgobrol(a, b, t) {
  const dlg = buatDialog(a, b, a.duduk ? 'kopi' : (a.tuju?.main || b.tuju?.main) ? 'olahraga' : 'santai'), sapa = sapaHubungan(a, b); if (sapa) dlg.unshift(...sapa); catatNgobrol(a, b);
  const lama = dlg.length * 4200 + 800;
  for (const x of [a, b]) { x.ngobrol = { mitra: x === a ? b : a }; x.rute = []; x.diam = lama + 500; x.ngobrolLagi = t + lama + 30000; }
  a.belakang = b.px + b.py < a.px + a.py; b.belakang = a.px + a.py < b.px + b.py;
  dlg.forEach((l, i) => setTimeout(() => { if (a.ngobrol && b.ngobrol) { const n = performance.now(); ucap.set(l.dari, { teks: l.teks, sampai: n + 4000, ke: l.ke }); if (l.tawar) tawarLuar.push({ dari: l.dari, ke: l.ke, mulai: n }); } }, i * 4200));
  setTimeout(() => { a.ngobrol = b.ngobrol = null; for (const x of [a, b]) if (!x.duduk) x.diam = 500; }, lama);
}

// ---- kontrol karakter tamu: WASD/panah atau joystick di layar (gerak bebas), dan masuk lewat pintu
const tombol = { u: false, d: false, l: false, r: false };
const KUNCI = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
addEventListener('keydown', e => { if (e.target.matches('input,textarea')) return; const k = KUNCI[e.key]; if (k && tamu) { tombol[k] = true; e.preventDefault(); } if ((e.key === 'Enter' || e.key === 'f') && pintuDekat) masukGedung(); });
addEventListener('keyup', e => { const k = KUNCI[e.key]; if (k) tombol[k] = false; });
// joystick di layar: geser kenop ke arah mana pun (360 derajat), makin jauh makin cepat
const stik = { x: 0, y: 0 };
{
  const pad = $('#dpad'), kenop = $('#stikKenop'), R = 46;
  const atur = e => { const r = pad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.hypot(dx, dy) || 1, k = Math.min(m, R) / m; stik.x = dx * k / R; stik.y = dy * k / R; kenop.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
  const lepas = () => { stik.x = stik.y = 0; kenop.style.transform = ''; pad.classList.remove('tarik'); };
  pad.onpointerdown = e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); pad.classList.add('tarik'); atur(e); };
  pad.onpointermove = e => { if (pad.classList.contains('tarik')) atur(e); };
  pad.onpointerup = pad.onpointercancel = lepas;
}
let pintuDekat = null;
// tabrakan: pemain tidak bisa menembus mobil di jalan raya, bus, truk sampah, maupun warga yang berdiri di petak tujuan
function penghalangTamu(nx, ny, t = performance.now()) {
  for (const c of LALIN.mobil) if (Math.abs(nx + .5 - (c.x + 1)) < 1.5 && Math.abs(ny + .5 - (c.y + .65)) < 1) return 'mobil';
  for (const u of LALIN.unit) if (u.fase !== 'parkir' && Math.abs(nx + .5 - u.x) < (u.ax === 'x' ? 1.8 : .9) && Math.abs(ny + .5 - u.y) < (u.ax === 'x' ? .9 : 1.8)) return 'mobil';
  for (const b of BUSES) if (b.ok && Math.abs(nx + .5 - b.x) < (b.ax === 'x' ? 1.9 : 1.1) && Math.abs(ny + .5 - b.y) < (b.ax === 'x' ? 1.1 : 1.9)) return 'bus';
  for (const k of (typeof TRUKS !== 'undefined' ? TRUKS : [])) if (k.fase !== 'parkir' && Math.abs(nx + .5 - k.x) < (k.ax === 'x' ? 1.6 : .9) && Math.abs(ny + .5 - k.y) < (k.ax === 'x' ? .9 : 1.6)) return 'truk';
  for (const a of [...semua(), ...NPC]) if (a !== tamu && !a.dalam && a.jenis !== 'hewan' && !a.sembunyi && a.aktif !== false && Math.hypot(a.px - nx, a.py - ny) < .75) return 'orang';
  return null;
}
const PESAN_TABRAK = { mobil: 'Awas, ada mobil lewat!', bus: 'Busnya lagi lewat, tunggu dulu.', truk: 'Truk sampah lagi lewat, awas.', orang: 'Permisi...' };
function kendaliTamu() {
  if (simsHalang()) return;
  if (!tamu || tamu.dalam || !$('#ruang').hidden) { $('#aksi').hidden = true; pintuDekat = null; return; }
  // vektor gerak di layar: gabungan joystick dan papan ketik
  let vx = stik.x + (tombol.r ? 1 : 0) - (tombol.l ? 1 : 0), vy = stik.y + (tombol.d ? 1 : 0) - (tombol.u ? 1 : 0);
  const mag = Math.min(1, Math.hypot(vx, vy)), aktif = mag > .3 ? [1] : [];
  if (aktif.length && !tamu.rute.length) {
    if (tur) akhiriTur();
    tamu.kendali = true; tamu.ngobrol = null; tamu.diam = 1e9;
    const [fx, fy] = P(tamu.px + .5, tamu.py + .5), n = Math.hypot(vx, vy);
    const [w1, w2] = layarKeDunia(fx + vx / n * 16, fy + vy / n * 16), [o1, o2] = layarKeDunia(fx, fy);
    let dx = w1 - o1, dy = w2 - o2;
    const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    // delapan arah di grid, dipilih dari sudut terdekat
    const sudut = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4); dx = Math.round(Math.cos(sudut)); dy = Math.round(Math.sin(sudut));
    const cx = Math.round(tamu.px), cy = Math.round(tamu.py), nx = cx + dx, ny = cy + dy;
    const halang = (dx || dy) && bebas(nx, ny) ? penghalangTamu(nx, ny) : null;
    if (halang) { if (!ucap.has(tamu) || !ucap.get(tamu)) ucap.set(tamu, { teks: PESAN_TABRAK[halang], sampai: performance.now() + 1600 }); tamu.tabrak = halang; }
    else if ((dx || dy) && bebas(nx, ny) && (!dx || !dy || bebas(cx + dx, cy) || bebas(cx, cy + dy))) { tamu.rute = [[nx, ny]]; tamu.laju = .0030 + .0022 * mag; }
  }
  if (aktif.length || tamu.rute.length) { cam.tx = tamu.px; cam.ty = tamu.py; }
  // pintu terdekat
  pintuDekat = null; let jauh = 1.7;
  for (const [id, b] of Object.entries(GEDUNG)) { const d = pintu(b), j = Math.hypot(tamu.px - d[0], tamu.py - d[1]); if (j < jauh) { jauh = j; pintuDekat = id; } }
  const btn = $('#aksi'); btn.hidden = !pintuDekat; if (pintuDekat) btn.textContent = 'Masuk ' + RUANG[pintuDekat].judul;
}
function masukGedung() {
  const id = pintuDekat; if (!id || !tamu) return;
  const d = pintu(GEDUNG[id]); tamu.rute = []; tamu.px = d[0]; tamu.py = d[1];
  Suara.pintu(); misiTandai('gedung', id); harianCek('gedung', id); if (id === 'dpr') misiTandai('dpr'); if (id === 'perpus') misiTandai('perpus'); if (id === 'labdata') misiTandai('lab'); if (id === 'museum') misiTandai('museum'); bukaRuang(id); tamu.dalam = id; tamu.ruang = null; tombol.u = tombol.d = tombol.l = tombol.r = false; stik.x = stik.y = 0;
}
$('#aksi').onclick = masukGedung;

// ---- tanya Ayu
const TANYA = [];
// Tanya ke AI lewat Worker (dibatasi per pengunjung dan per hari). Gagal atau habis jatah: kembali ke jawaban aturan.
let aiSisa = null, aiMati = false;
async function tanyaAI(pertanyaan, agen, konteks) {
  if (aiMati || aiSisa === 0 || !config.worker) return null;
  try {
    const tk = tokenSimpan(), r = await fetch(config.worker + '/tanya', { method: 'POST', headers: { 'content-type': 'application/json', ...(tk && { authorization: 'Bearer ' + tk }) }, body: JSON.stringify({ pertanyaan, agen, ...(konteks && { konteks }), ...(agen && { riwayat: Ingatan.ambil(agen).riw.slice(-4), ingat: Ingatan.faktaUntuk(agen) }) }), signal: AbortSignal.timeout(15000) });
    const d = await r.json();
    if (r.status === 503) { aiMati = true; return null; }
    if (r.status === 429) { aiSisa = 0; return { habis: true }; }
    if (!r.ok) return null;
    aiSisa = d.sisa; return d;
  } catch { return null; }
}
async function tanyaAyu(q) {
  q = bersih(q, 200); if (!q) return;
  const ayu = warga.find(a => a.id === 'ayu'), baris = [q, '...', ''];
  TANYA.push(baris); if (TANYA.length > 30) TANYA.shift();
  const gambarChat = () => { $('#chat').replaceChildren(...TANYA.flatMap(([a, b, c]) => [el('li', a, 'tanyaku'), el('li', b + (c ? ` ${c}` : ''), 'jawabayu')])); $('#chat').lastChild.scrollIntoView({ block: 'end' }); };
  gambarChat();
  const ai = await tanyaAI(q, 'ayu', konteksAyu(q));
  if (ai?.jawab) { baris[1] = ai.jawab; baris[2] = `(dijawab AI, sisa ${ai.sisa}x hari ini)`; }
  else { baris[1] = jawabAyu(q); if (ai?.habis) baris[2] = '(jatah AI hari ini habis, ini jawaban bawaan)'; else baris[2] = ''; }
  Ingatan.catat('ayu', q, baris[1]); gambarChat();
  if (ayu) ucap.set(ayu, { teks: baris[1].slice(0, 110), sampai: performance.now() + 7000 });
}
function bukaTanya() { tutupPanel('rapat', 'skill', 'komando', 'tamu'); $('#tanya').hidden = false; if (!TANYA.length) { TANYA.push(['', `Halo${tamu ? ' ' + tamu.nama : ''}! Aku Ayu. Tanya apa saja, misalnya "Siapa Dito?", "Ada apa di klinik?", atau "Gimana cara jalan?".`]); $('#chat').replaceChildren(el('li', TANYA[0][1], 'jawabayu')); } $('#pertanyaan').focus(); }
$('#ngobrolForm').onsubmit = async e => {
  e.preventDefault(); const a = pilih, q = bersih($('#ngobrolIsi').value, 200); if (!a || ['mhs', 'tamu'].includes(a.tipe) || !q) return; $('#ngobrolIsi').value = '';
  const j = $('#jawabAgen'); j.hidden = false; j.textContent = '...';
  const ai = await tanyaAI(q, a.id);
  const teksJawab = ai?.jawab || `${Pakar.jawab(a, q, warga)}${ai?.habis ? ' (jatah AI hari ini habis, ini jawaban bawaan)' : ''}`;
  Ingatan.catat(a.id, q, teksJawab);
  j.textContent = `${a.nama}: ${teksJawab}${ai?.jawab ? ` (sisa ${ai.sisa}x)` : ''}`; ucap.set(a, { teks: teksJawab.slice(0, 110), sampai: performance.now() + 7000 });
};
$('#tanyaForm').onsubmit = e => { e.preventDefault(); const q = $('#pertanyaan').value; $('#pertanyaan').value = ''; tanyaAyu(q); };
$('#bukaTanya').onclick = () => $('#tanya').hidden ? bukaTanya() : tutupPanel('tanya');
$('#tanyaTur').onclick = bukaTanya;

fetch('data/agents.json').then(r => r.json()).then(async data => {
  const muatConfig = (async () => { try { config = { worker: '', ...(await ambil('config.json')) }; if (!/^https:\/\/[\w.-]+\.workers\.dev$/.test(config.worker)) config.worker = ''; } catch {} })();
  muatAgen(data);
  for (const a of warga) { const b = document.createElement('button'); b.textContent = a.nama; b.style.setProperty('--warna', a.baju); b.onclick = () => { tutupPanel('ruang'); buka(a); }; $('#daftar').append(b); }
  ukur(); cam.zoom = Math.max(.6, Math.min(1.3, cw / 1000));
  mulaiTaman(); mulaiOB(); simsSiapkan(); mulaiMusik(); aturMode(false); requestAnimationFrame(gambar);
  muatSkills(); muatState(); muatRepos(); muatBank(); muatLogoSkill();   // tidak ditunggu: peta tampil duluan, data menyusul
  await muatConfig; { let asal = ''; try { asal = JSON.parse(localStorage.getItem('tamu') || '{}').asal || ''; } catch {} Cuaca.otomatis(config.worker, asal); } muatKerja(); muatTamu();
  setInterval(() => { muatState(); muatSkills(); muatKerja(); muatTamu(); muatRepos(); muatBank(); muatLogoSkill(); }, 5 * 60000);
  setInterval(() => { if (tokenSimpan()) muatPerintah(); }, 45000);
});

// ---- suara dan bahasa
$('#volSuara').value = Math.round(Suara.volume() * 100); $('#volSuara').oninput = e => Suara.atur(e.target.value / 100);
Cuaca.aturKabar(k => Suara.cuaca(k)); Cuaca.muat(); setInterval(Cuaca.muat, 600000);
$('#bukaSuara').onclick = () => { const nyala = Suara.ganti(); $('#volSuara').hidden = !nyala; Suara.cuaca(Cuaca.kini()); $('#bukaSuara').setAttribute('aria-pressed', nyala); $('#bukaSuara').textContent = Bahasa.ambil() === 'en' ? (nyala ? 'Sound: on' : 'Sound') : (nyala ? 'Suara: nyala' : 'Suara'); };
$('#ubahBahasa').onclick = () => { const b = Bahasa.ganti(); $('#ubahBahasa').textContent = b === 'en' ? 'ID' : 'EN'; $('#bukaSuara').textContent = b === 'en' ? (Suara.nyala() ? 'Sound: on' : 'Sound') : (Suara.nyala() ? 'Suara: nyala' : 'Suara'); };
if (Bahasa.ambil() === 'en') { Bahasa.terapkan(); $('#ubahBahasa').textContent = 'ID'; }
for (const b of document.querySelectorAll('#menu button, #alat button')) b.addEventListener('click', () => Suara.klik());

// orang yang berdiri di sel yang sama disebar melingkar supaya tidak menumpuk jadi satu
function sebarKerumunan() {
  const grup = new Map();
  for (const a of [...warga, ...mhs]) { if (a.dalam || a.mobil || a.duduk || a.pergi) continue; const k = Math.round(a.px) + ',' + Math.round(a.py); (grup.get(k) || grup.set(k, []).get(k)).push(a); }
  for (const l of grup.values()) {
    l.sort((p, q) => (p.id > q.id) - (p.id < q.id));
    l.forEach((a, i) => {
      const n = l.length, r = n > 1 ? .4 + Math.min(.15, n * .025) : 0, ang = i / n * Math.PI * 2 + 1, tx = Math.cos(ang) * r, ty = Math.sin(ang) * r;
      a.jit = a.jit || [0, 0]; a.jit[0] += (tx - a.jit[0]) * .12; a.jit[1] += (ty - a.jit[1]) * .12;
    });
  }
}
