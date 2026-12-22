// Ayu (Humas) menjawab pertanyaan pengunjung dari data yang ada, tanpa server dan tanpa kunci API.
const DESKRIPSI = {
  rektorat: ['rektorat', 'rektor', 'pimpinan'], febh: ['ekonomi', 'bisnis', 'hukum', 'febh', 'akuntansi', 'manajemen', 'perkantoran'],
  ftkh: ['teknologi', 'kreatif', 'humaniora', 'ftkh', 'dkv', 'bahasa', 'pendidikan', 'komunikasi', 'desain', 'frontend', 'backend'],
  talent: ['talent', 'rekrut', 'cari skill'], rnd: ['rnd', 'riset', 'penelitian', 'lab '], kantin: ['kafe', 'kantin', 'kopi', 'ngopi', 'makan', 'teras', 'lantai 2', 'panggung', 'band', 'pantry'],
  teknik: ['teknik', 'arsitek', 'insinyur', 'sipil'], klinik: ['klinik', 'dokter', 'sehat', 'kesehatan', 'psikolog'],
  bem: ['bem', 'aspirasi'], gym: ['gym', 'olahraga', 'lapangan', 'bola', 'basket', 'futsal'],
  pelatihan: ['pelatihan', 'pendidikan dan pelatihan', 'kursus', 'kurikulum'], kesmas: ['kesehatan masyarakat', 'kesmas'], hening: ['ruang hening', 'ibadah', 'berdoa', 'renung'], gor: ['gor', 'basket', 'futsal', 'olahraga'], kafetaman: ['kafe taman', 'kafe outdoor', 'live music', 'musik'], perpus: ['perpus', 'pustaka', 'baca buku', 'buku'], labdata: ['lab data', 'dataset', 'data & ai'], siber: ['siber', 'keamanan', 'security', 'hacker'], wirausaha: ['bisnis', 'wirausaha', 'startup', 'inkubator'], auditorium: ['auditorium', 'aula'], media: ['studio', 'media', 'podcast'], koperasi: ['koperasi', 'minimarket', 'belanja', 'toko'], asrama: ['asrama', 'dorm'], karir: ['karir', 'alumni', 'kerja', 'lowongan'], museum: ['museum', 'sejarah'], hotel: ['hotel', 'hospitality', 'pariwisata', 'wisata'],
  pabrikea: ['ea pro', 'eapro', 'saham', 'investing'], pabriklearn: ['learnhub', 'learn hub', 'latihan soal'], pabrikporto: ['portofolio', 'porto']
};
const INFO = {
  rektorat: 'Rektorat, tempat Rektor Prof. Fesa memberi keputusan akhir setelah semua rencana diperiksa ahli.',
  febh: 'Fakultas Ekonomi, Bisnis dan Hukum, dekannya Prof. Dito. Prodinya Ekonomi, Manajemen Bisnis, Akuntansi, Perkantoran, dan Hukum.',
  ftkh: 'Fakultas Teknologi, Kreatif dan Humaniora, dekannya Prof. Festi. Prodinya Pendidikan, IT, DKV, Bahasa, dan Komunikasi.',
  talent: 'Kantor Talent, pusat pencarian skill dari GitHub oleh para dosen.',
  rnd: 'Lab RnD, tempat Dr. Nala menguji dan mengkritik rencana sebelum disetujui.',
  pelatihan: 'Pusat Pendidikan dan Pelatihan, dipimpin Nisa. Bekerja sama dengan LearnHub untuk kurikulum dan jalur belajar.',
  kesmas: 'Prodi Kesehatan Masyarakat, dipimpin Adit. Fokusnya pencegahan penyakit dan kebiasaan hidup sehat, bersama Klinik Kampus.',
  hening: 'Ruang Hening, tempat tenang untuk berdoa, beribadah, atau merenung bagi siapa pun, apa pun keyakinannya.',
  gor: 'GOR Kampus untuk latihan, turnamen antarfakultas, dan acara olahraga.',
  kafetaman: 'Kafe Taman yang ceria, banyak payung warna-warni dan balon. Tiap hari ada pemusik yang tampil langsung di panggung kecilnya.',
  kantin: 'Kafe Kampus dengan teras luar, pantry untuk mencuci gelas, dan lantai 2 yang punya panggung band serta pojok baca. Juno jadi barista, dan banyak ide lahir sambil ngopi.',
  teknik: 'Studio Teknik dan Arsitektur di kampus cabang timur, untuk proyek industri, struktur, prototipe, dan denah.',
  klinik: 'Klinik Kampus yang menjaga kesehatan fisik, gizi, dan mental seluruh warga.',
  bem: 'Balai Rapat BEM. Saat jam rapat, para peserta berkumpul dan membahas rencana di sini.',
  gym: 'Gym dan lapangan olahraga untuk kebugaran dan turnamen antarfakultas.',
  pabrikea: 'Pabrik EA Pro Investing, milik Prof. Dito, platform edukasi dan riset saham.',
  pabriklearn: 'Pabrik LearnHub, milik Prof. Festi, platform latihan soal dan jalur belajar.',
  pabrikporto: 'Pabrik Portofolio, milik Prof. Fesa, tempat portofolio AIFesta DigitalHub dibuat.'
};
const tanpaGelar = s => s.toLowerCase().replace(/^(prof\.|dr\.|coach)\s+/, '');
function jawabAyu(tanya) {
  const q = ' ' + tanya.toLowerCase().replace(/[?!.,]/g, ' ') + ' ', ada = (...k) => k.some(x => q.includes(x));
  const nm = a => a.nama, tempat = a => a.dalam ? `di ${RUANG[a.dalam]?.judul || a.dalam}` : (a.rute?.length ? 'lagi jalan di luar' : 'lagi di luar');
  if (ada('repo', 'github kampus', 'source code', 'kode sumber')) return 'Bagian dapur teknis itu bukan untuk umum ya. Tapi aku senang jelasin apa saja yang ada di kampus.';
  const orang = warga.find(a => q.includes(' ' + tanpaGelar(a.nama).replace(/^dr\.\s*/, '') + ' ') || q.includes(' ' + a.id + ' '));
  if (orang) {
    if (orang.id === 'ayu') return 'Aku Ayu, Humas kampus. Tugasku menyambut tamu dan menjelaskan semua sektor. Mau mulai tur lagi? Klik tombol Tur.';
    if (ada('dimana', 'di mana', 'lagi apa', 'sekarang')) return `${nm(orang)} sekarang ${tempat(orang)}.${orang.aktivitas?.kegiatan ? ' Kegiatannya: ' + orang.aktivitas.kegiatan + '.' : ''}`;
    const tg = state.tugas?.[orang.id] || orang.tugas;
    return `${nm(orang)} adalah ${orang.jabatan}. Tugasnya: ${tg}.${orang.platform ? ' Beliau punya platform ' + orang.platform.nama + '.' : ''} Kantornya di ${RUANG[orang.gedung]?.judul || 'kampus'}.`;
  }
  if (ada('halo', 'hai', 'hello', 'selamat')) return `Halo ${tamu?.nama || ''}! Silakan tanya apa saja soal kampus, orang-orangnya, rapat, atau cara jalan-jalan.`.replace('! ', '! ');
  if (ada('siapa kamu', 'siapa kau', 'kamu siapa', 'ayu')) return 'Aku Ayu, Humas Kampus AIFesta, pemandu tur kampus.';
  if (ada('jam', 'waktu')) return `Sekarang ${waktu(jamWIB()).toLowerCase()}, sekitar pukul ${String(jamWIB() | 0).padStart(2, '0')}.${String((jamWIB() % 1 * 60) | 0).padStart(2, '0')} WIB.`;
  if (ada('rapat', 'notulen', 'keputusan', 'putusan')) return state.siklus ? `Rapat terakhir ${kapanStr(state.waktu)} WIB membahas "${state.tema}". Putusan Rektor: ${state.putusan}. Detailnya ada di tombol Notulen.` : 'Rapat otomatis belum pernah jalan.';
  if (ada('proyek', 'portofolio', 'pabrik', 'karya') && repos.length) return 'Proyek nyata di pabrik kampus: ' + repos.slice(0, 5).map(r => `${r.nama}${r.deskripsi ? ' (' + r.deskripsi.slice(0, 60) + ')' : ''}`).join('; ') + '. Klik gedung pabriknya untuk lihat kegiatan terbarunya.';
  if (ada('skill', 'github', 'mahasiswa', 'kost')) { const n = st => skills.filter(s => s.status === st).length; return `Skill dicari dosen tiap pagi, diperiksa ahli bidang, keamanan, dan lisensi, lalu di-ACC Rektor. Sekarang ${n('disetujui')} disetujui dan tinggal di kost, ${n('diusulkan')} menunggu, ${n('ditolak')} ditolak.`; }
  if (ada('jalan', 'kontrol', 'keypad', 'gerak', 'pintu', 'masuk')) return 'Pakai tombol panah atau WASD (atau tombol arah di layar) buat jalan. Dekati pintu gedung, lalu tekan Enter atau tombol Masuk. Q dan E memutar peta.';
  if (ada('parkir', 'mobil')) return 'Parkiran tamu ada di tengah. Mobil tamu yang pernah mengisi buku tamu ikut terparkir di sana.';
  if (ada('tur', 'keliling')) return 'Klik tombol Tur di atas kalau mau diulang dari awal.';
  const kena = Object.entries(DESKRIPSI).find(([, k]) => k.some(x => q.includes(x)));
  if (kena) { const [id] = kena, isi = warga.filter(a => a.gedung === id || a.pabrik === id).map(nm); return `${INFO[id]}${isi.length ? ' Penghuni: ' + isi.join(', ') + '.' : ''}`; }
  if (ada('berapa', 'jumlah', 'siapa saja', 'dosen', 'agen')) return `Ada ${warga.length} dosen dan staf, ${mhs.length} mahasiswa dari skill yang lolos ACC.`;
  return 'Aku belum nangkep. Coba tanya soal salah satu orang (misalnya "Siapa Dito?"), gedung (misalnya "Ada apa di klinik?"), rapat, skill, atau cara jalan-jalan.';
}
