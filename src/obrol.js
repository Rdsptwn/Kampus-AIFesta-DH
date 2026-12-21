// Obrolan berpasangan antar karakter: tiap percakapan punya lawan bicara, dan ada yang menawarkan kopi.
const namaPendek = a => (a.nama || '').replace(/^(Prof\.|Dr\.|dr\.|Coach)\s+/, '');
const TEMPLAT = {
  kopi: [
    [[0, 'Eh {B}, mau kopi nggak? Aku yang traktir.', 1], [1, 'Wah boleh banget, makasih {A}! Es kopi susu ya.'], [0, 'Siap. Gulanya jangan banyak-banyak.'], [1, '{cb}']],
    [[0, '{B}, udah ngopi belum hari ini?'], [1, 'Belum nih, baru duduk.'], [0, 'Nih, ambil punyaku dulu, aku pesan lagi.', 1], [1, 'Beneran? Makasih ya {A}, baik banget.']],
    [[0, '{B}, aku bikinin kopi ya? Susu atau hitam?', 1], [1, 'Susu aja, {A}. Jangan terlalu manis.'], [0, 'Oke, tunggu sebentar.'], [1, 'Sambil nunggu, {cb}']]
  ],
  santai: [
    [[0, 'Gimana kabarmu, {B}?'], [1, 'Lumayan {A}, banyak kerjaan tapi masih seru.'], [0, '{ca}'], [1, '{cb}']],
    [[0, 'Eh {B}, udah baca notulen rapat terakhir?'], [1, 'Udah, keputusan Rektor lumayan jelas.'], [0, 'Nanti kita bahas lagi sambil ngopi ya.'], [1, 'Gas!']],
    [[0, 'Jam segini enaknya ngapain ya, {B}?'], [1, 'Tidur siang sih, tapi ada tenggat.'], [0, 'Hehe, sama. Semangat ya.'], [1, 'Kamu juga, {A}.']]
  ],
  kerja: [
    [[0, '{B}, boleh minta pendapat soal tugasku?'], [1, 'Boleh {A}, ceritain singkatnya dulu.'], [0, '{ca}'], [1, 'Menurutku mulai dari yang paling berisiko.']],
    [[0, 'Tugasmu sampai mana, {B}?'], [1, 'Setengah jalan, tinggal dirapihin.'], [0, 'Kalau butuh bantuan bilang ya.'], [1, 'Siap, makasih {A}.']]
  ],
  olahraga: [
    [[0, '{B}, ayo gerak, jangan duduk terus!'], [1, 'Oke {A}, pemanasan dulu ya.'], [0, 'Hitung bareng, sepuluh kali!'], [1, '{cb}']],
    [[0, 'Habis ini main bola, ikut nggak {B}?'], [1, 'Ikut dong! Tim mana?'], [0, 'Kamu sama aku lawan sisanya.'], [1, 'Siap, jangan curang ya!']]
  ],
  makan: [
    [[0, '{B}, makan siang bareng yuk.'], [1, 'Ayo {A}, aku lagi pengin yang pedas.'], [0, 'Boleh, nanti kopinya aku yang bayar.', 1], [1, 'Wah, makasih {A}!']]
  ],
  barista: [
    [[0, 'Mau es kopi susu atau americano, {B}?'], [1, 'Es kopi susu ya, gulanya sedikit.'], [0, 'Siap, sebentar ya. Nih, silakan, hati-hati dingin.', 1], [1, 'Makasih, {A}!']]
  ]
};
const pilihAcak = l => l[Math.floor(Math.random() * l.length)];
const celetukDari = a => (a.celetuk && a.celetuk.length ? pilihAcak(a.celetuk) : 'Hehe, iya juga ya.');

// ---- mesin percakapan: nyambung, berpijak pada kejadian nyata (rapat, tugas, proyek, perintah), tidak mengulang pola yang sama
const terpakai = new Map(); // "pola" -> kapan terakhir dipakai, supaya variasi bergilir
const segar = (kunci, daftar) => { const sisa = daftar.filter((_, i) => (performance.now() - (terpakai.get(kunci + i) || -1e9)) > 240000); const i = daftar.indexOf(pilihAcak(sisa.length ? sisa : daftar)); terpakai.set(kunci + i, performance.now()); return daftar[i]; };
const potong = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, ''); return t.length <= n ? t : t.slice(0, n).replace(/\s\S*$/, ''); };
const huruf = t => t.charAt(0).toLowerCase() + t.slice(1);
const KOMENTAR = [
  [/saham|invest|keuangan|ekonomi|akunt|angka|menkeu|pajak|bisnis/i, ['Kalau ada angka, cek dulu asumsinya ya.', 'Hitung skenario terburuknya dulu, baru berani lanjut.', 'Pastikan hitungannya bisa dipertanggungjawabkan.']],
  [/hukum|lisensi|legal|kontrak|bahasa hukum/i, ['Pastikan lisensi dan izinnya jelas dulu.', 'Jangan lupa cek sisi privasi datanya.', 'Tulis batasannya jelas biar nggak jadi masalah belakangan.']],
  [/desain|ui|ux|visual|kreatif|arsitek/i, ['Buat alurnya sesederhana mungkin buat pengguna.', 'Orang males baca, jadi visualnya yang harus kerja.', 'Coba bikin dua versi tampilan terus bandingin.']],
  [/frontend|backend|kode|program|teknik|sistem|server|insinyur|mesin|elektro|sipil|riset|ai\b/i, ['Uji dulu dalam skala kecil sebelum dipakai semua.', 'Tulis langkahnya biar bisa diulang orang lain.', 'Jangan lupa sisi keamanannya, kunci jangan sampai bocor.']],
  [/dokter|klinik|kesehatan|gizi|psikolog|mental|gigi/i, ['Jangan lupa istirahat dan minum air, otak butuh bahan bakar.', 'Kerja boleh gas, tapi tidur jangan dikorbanin.', 'Tarik napas dulu lima menit, biasanya ide jadi lebih jernih.']],
  [/olahraga|gym|bugar|fisik|bola|basket/i, ['Sambil kerja, sempetin peregangan sepuluh menit, serius.', 'Badan yang gerak bikin kepala lebih encer.']],
  [/komunikasi|humas|konten|media|promosi|tulis|sastra|bahasa/i, ['Kalimatnya dibikin pendek-pendek biar enak dibaca.', 'Mulai dari manfaat buat pembaca, bukan dari fiturnya.']],
  [/pendidikan|ajar|belajar|soal|kurikulum|dosen/i, ['Bikin contoh konkret, orang lebih cepat paham.', 'Kasih latihan kecil di akhir biar ilmunya nempel.']],
  [/manajemen|proyek|kantor|administrasi|bem|ketua|sekretaris/i, ['Tetapkan penanggung jawab dan tenggat yang jelas.', 'Catat keputusan rapatnya biar nggak lupa.']]
];
const komentarAhli = b => { const t = `${b.tugas || ''} ${b.jabatan || ''}`; const k = KOMENTAR.find(([re]) => re.test(t)); return pilihAcak(k ? k[1] : ['Menurutku masuk akal, lanjut aja.', 'Boleh, asal jelas ukuran berhasilnya.', 'Coba mulai dari langkah paling kecil dulu.']); };

function isuDari(a, konteks) {
  const L = [];
  const rapat = typeof state !== 'undefined' ? state : {};
  const tugas = rapat.tugas?.[a.id], kj = typeof kerjaOf === 'function' ? kerjaOf(a) : '';
  if (kj) L.push({ j: 'perintah', t: `lagi ngerjain perintah dari Mas Raka: ${potong(kj, 70)}` });
  if (tugas) L.push({ j: 'tugas', t: `kebagian tugas dari rapat: ${huruf(potong(tugas, 80))}` });
  if (rapat.tema && rapat.siklus) L.push({ j: 'rapat', t: `masih kepikiran rapat tadi yang bahas "${potong(rapat.tema, 60)}", hasilnya ${rapat.putusan}` });
  const pr = (typeof repos !== 'undefined' ? repos : []).filter(r => r.pemilikAgen === a.id && r.commit?.length);
  if (pr.length) L.push({ j: 'proyek', t: `lagi ngurus proyek ${pr[0].nama}, kegiatan terakhirnya "${potong(pr[0].commit[0], 60)}"` });
  const sk = (typeof skills !== 'undefined' ? skills : []).filter(s => s.status === 'disetujui' && s.untuk === a.id);
  if (sk.length) L.push({ j: 'skill', t: `lagi nyobain mahasiswa ${sk[0].repo.split('/')[1]} buat ${huruf(potong(sk[0].kegunaan, 50))}` });
  if (a.tugas) L.push({ j: 'bidang', t: `lagi mendalami ${huruf(potong(a.tugas, 60))}` });
  if (konteks === 'olahraga') L.unshift({ j: 'olahraga', t: 'lagi nyusun jadwal latihan biar badan nggak kaku kebanyakan duduk' });
  return L.length ? L : [{ j: 'bidang', t: 'lagi beres-beres kerjaan biasa' }];
}
const jam = () => (typeof jamWIB === 'function' ? jamWIB() : 12);
const sapaWaktu = () => { const j = jam(); return j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18.5 ? 'sore' : 'malam'; };

function bangunMesin(a, b, konteks) {
  const A = namaPendek(a), B = namaPendek(b), w = sapaWaktu(), baris = [];
  const kunci = [a.id, b.id].sort().join('|');
  const ia = pilihAcak(isuDari(a, konteks)), ib = pilihAcak(isuDari(b, konteks));
  const tambah = (dari, teks, tawar) => baris.push({ dari, ke: dari === a ? b : a, teks, tawar: !!tawar });
  // 1. pembuka dan 2. balasan B yang cocok dengan pembukanya, lalu B tanya balik
  const tanyaBalik = [`Kamu sendiri lagi sibuk apa, ${A}?`, `Eh, kamu lagi ngerjain apa hari ini?`, `Cerita dong, ${A}, lagi pegang apa?`];
  const PASANG = {
    kopi: [[`${B}, udah ngopi belum? Aku bikinin satu ya.`, `Wah mau banget, makasih ${A}! Lagi butuh yang seger.`], [`Sini ${B}, duduk dulu. Mau kopi? Aku yang traktir.`, `Baik banget kamu, ${A}. Susu aja, gulanya dikit.`], [`${B}, kopi susu atau hitam? Hari ini aku yang bayar.`, `Hitam aja ${A}, biar melek. Makasih ya!`]],
    santai: {
      pagi: [[`Pagi, ${B}! Udah sarapan?`, `Udah ${A}, tadi bubur ayam. Kamu?`], [`${B}, pagi-pagi udah segar aja.`, `Hehe, kopinya baru jalan ${A}.`], [`Halo ${B}, tidurnya cukup nggak semalam?`, `Lumayan ${A}, walau agak kepikiran kerjaan.`]],
      siang: [[`${B}, udah makan siang belum?`, `Belum ${A}, nanti habis ini. Kamu?`], [`Siang ${B}, panas banget ya hari ini.`, `Iya ${A}, untung ada kipas dan es.`], [`Eh ${B}, lewat sini juga ternyata.`, `Iya ${A}, lagi cari angin sebentar.`]],
      sore: [[`Sore ${B}, capek nggak hari ini?`, `Lumayan ${A}, tapi masih kuat.`], [`${B}, hari ini cepet banget ya jalannya.`, `Bener ${A}, tau-tau udah sore.`], [`Halo ${B}, mau pulang jam berapa?`, `Belum tau ${A}, tergantung kerjaan.`]],
      malam: [[`${B}, belum pulang juga?`, `Belum ${A}, tanggung nih.`], [`Malam ${B}, masih semangat aja nih.`, `Namanya juga ngejar tenggat, ${A}.`], [`${B}, jangan kemaleman ya.`, `Siap ${A}, sebentar lagi beres.`]]
    },
    kerja: [[`${B}, ada waktu sebentar? Mau minta pendapat.`, `Ada ${A}, sini aja.`], [`${B}, kamu lagi senggang? Aku butuh sudut pandang lain.`, `Boleh ${A}, aku dengerin.`], [`Hai ${B}, boleh ganggu lima menit?`, `Boleh banget ${A}, ada apa?`]],
    olahraga: [[`${B}, ayo gerak dulu, jangan duduk terus!`, `Oke ${A}, pemanasan dulu ya.`], [`${B}, pemanasan bareng yuk, biar nggak kaku.`, `Gas ${A}, punggungku emang udah kaku.`], [`Mau latihan bareng, ${B}?`, `Mau dong ${A}, aku ikut!`]]
  };
  let daftarPasang = konteks === 'santai' ? PASANG.santai[w] : PASANG[konteks] || PASANG.santai[w];
  // cuaca Tambun ikut jadi bahan obrolan, dan obrolan "panas" tidak muncul saat sedang hujan
  if (typeof Cuaca !== 'undefined') {
    const jc = Cuaca.kini().jenis, CUACA = {
      hujan: [[`${B}, hujannya deras banget ya. Bawa payung nggak?`, `Nggak ${A}, nunggu reda dulu aja sambil ngobrol.`], [`Wah ${B}, hujan lagi. Enaknya ngopi anget nih.`, `Setuju ${A}, sekalian neduh.`], [`${B}, dengerin deh suara hujannya.`, `Adem ya ${A}, jadi pengen rebahan.`]],
      petir: [[`${B}, tadi petirnya kenceng banget, kaget aku!`, `Sama ${A}! Jangan di dekat jendela dulu deh.`]],
      mendung: [[`${B}, langitnya gelap, kayaknya mau hujan.`, `Iya ${A}, mending cepetan selesaiin kerjaan sebelum turun.`]],
      panas: [[`${B}, panasnya nyengat banget hari ini.`, `Iya ${A}, minum yang banyak ya, jangan lupa es teh.`], [`Siang ${B}, panas terik gini enaknya di dalam ruangan.`, `Betul ${A}, untung ada kipas dan es.`]],
      kabut: [[`${B}, pagi ini berkabut, jarak pandang pendek.`, `Iya ${A}, hati-hati kalau nyetir.`]]
    };
    const kj = jc === 'lebat' || jc === 'gerimis' ? 'hujan' : jc;
    if (konteks === 'olahraga' && ['hujan', 'petir'].includes(kj)) CUACA[kj] = [[`${B}, hujan gini latihannya pindah ke dalam aja ya?`, `Setuju ${A}, jangan sampai kepleset di lapangan.`], [`Wah ${B}, lapangan basah. Kita peregangan di teras aja?`, `Boleh ${A}, sambil nunggu hujan reda.`]];
    if (konteks === 'olahraga' && kj === 'panas') CUACA.panas = [[`${B}, panas terik gini olahraganya jangan lama-lama ya.`, `Iya ${A}, bawa air minum yang banyak.`]];
    if (konteks === 'kopi' && ['hujan', 'petir'].includes(kj)) CUACA[kj] = [[`${B}, hujan gini paling enak ngopi anget. Aku bikinin ya?`, `Wah pas banget ${A}, makasih! Sambil dengerin hujan.`]];
    if (konteks === 'kopi' && kj === 'panas') CUACA.panas = [[`${B}, panas gini kopinya es aja ya? Aku yang traktir.`, `Mau banget ${A}, yang dingin-dingin.`]];
    daftarPasang = daftarPasang.filter(([x]) => !/panas banget/.test(x) || jc === 'panas');
    if (CUACA[kj] && Math.random() < .65) daftarPasang = CUACA[kj];
  }
  const [bukaA, balasB] = segar('pasang' + konteks + w, daftarPasang);
  tambah(a, bukaA, konteks === 'kopi');
  tambah(b, `${balasB} ${segar('tb', tanyaBalik)}`);
  // 3. A cerita isunya
  const cerita = [`Jadi gini, aku ${ia.t}.`, `Sebenernya aku ${ia.t}.`, `Hari ini aku ${ia.t}, lumayan menyita waktu.`];
  tambah(a, segar('cerita', cerita));
  // 4. B menanggapi sesuai bidangnya
  const sisiB = potong(huruf(b.tugas || b.jabatan || 'bidangku'), 40);
  const tangga = [`Kalau dari sisi ${sisiB}, ${huruf(komentarAhli(b))}`, `Oh gitu. ${komentarAhli(b)}`, `Menarik juga. ${komentarAhli(b)} Udah kebayang langkah pertamanya?`, `Hmm, ${huruf(komentarAhli(b))} Kalau butuh bantuan sebut aja ya.`];
  tambah(b, segar('tangga', tangga));
  // 5. A merespons lalu B bercerita isunya (timbal balik)
  const trims = [`Siap, makasih masukannya ${B}. Kamu sendiri gimana?`, `Nah itu dia yang aku butuhin. Eh, kamu sendiri lagi pegang apa?`, `Masuk akal sih. Terus kamu lagi pegang apa, ${B}?`];
  tambah(a, segar('trims', trims));
  const ceritaB = [`Aku ${ib.t}.`, `Kalau aku sih ${ib.t}.`, `Seru juga ya. Kalau aku, aku ${ib.t}.`];
  tambah(b, segar('ceritaB', ceritaB));
  // 6. penutup: rencana bersama, kadang celetukan khas
  const tutup = konteks === 'kopi' ? [`Semangat ya ${B}. Kopinya jangan lupa diminum sebelum dingin.`, `Oke, nanti kabarin hasilnya ya. Kopinya dihabisin dulu!`]
    : konteks === 'olahraga' ? [`Gas, sepuluh menit lagi ya. Habis itu kita cerita-cerita lagi.`, `Mantap, habis ini minum yang banyak ya.`]
    : [`Nanti kabarin kalau ada kemajuan ya, ${B}. Aku traktir kopi kalau beres.`, `Oke, kita sambung lagi pas rapat berikutnya. Semangat, ${B}!`, `Siap, jangan lupa istirahat. ${celetukDari(a)}`, `Sip, aku lanjut dulu ya. ${celetukDari(a)}`];
  tambah(a, segar('tutup' + konteks, tutup));
  if (Math.random() < .5) tambah(b, segar('balasTutup', [`Siap, makasih ${A}!`, celetukDari(b), `Oke ${A}, sampai nanti!`]));
  return baris;
}

// bank percakapan buatan AI (data/obrolan.json), diambil kalau pasangannya cocok
const bankPakai = new Map();
function dariBank(a, b) {
  const bk = typeof bankObrolan !== 'undefined' ? bankObrolan : null; if (!bk) return null;
  const sekarang = performance.now(), segarB = d => sekarang - (bankPakai.get(d) || -1e9) > 600000;
  const cocok = bk.pasangan.filter(d => segarB(d) && ((d.a === a.id && d.b === b.id) || (d.a === b.id && d.b === a.id)));
  const umum = bk.umum.filter(segarB);
  const d = cocok.length ? pilihAcak(cocok) : (umum.length && Math.random() < .35 ? pilihAcak(umum) : null);
  if (!d) return null;
  bankPakai.set(d, sekarang);
  const balik = d.a === b.id, peta = { a: balik ? b : a, b: balik ? a : b };
  const isi = t => t.replaceAll('{A}', namaPendek(a)).replaceAll('{B}', namaPendek(b));
  return d.baris.map(l => ({ dari: peta[l.w], ke: peta[l.w === 'a' ? 'b' : 'a'], teks: isi(l.t), tawar: !!l.tawar }));
}

function buatDialog(a, b, konteks) {
  if (TEMPLAT[konteks] && (konteks === 'barista' || konteks === 'makan')) {
    const t = pilihAcak(TEMPLAT[konteks]), o = [a, b];
    const isi = s => s.replaceAll('{A}', namaPendek(a)).replaceAll('{B}', namaPendek(b)).replaceAll('{ca}', celetukDari(a)).replaceAll('{cb}', celetukDari(b));
    return t.map(([who, teks, tawar]) => ({ dari: o[who], ke: o[1 - who], teks: isi(teks), tawar: !!tawar }));
  }
  if (konteks !== 'olahraga' || Math.random() < .5) { const bk = dariBank(a, b); if (bk) return bk; }
  try { return bangunMesin(a, b, ['kopi', 'olahraga', 'kerja'].includes(konteks) ? konteks : 'santai'); }
  catch { const t = pilihAcak(TEMPLAT.santai), o = [a, b]; return t.map(([who, teks]) => ({ dari: o[who], ke: o[1 - who], teks: teks.replaceAll('{A}', namaPendek(a)).replaceAll('{B}', namaPendek(b)).replaceAll('{ca}', celetukDari(a)).replaceAll('{cb}', celetukDari(b)), tawar: false })); }
}
