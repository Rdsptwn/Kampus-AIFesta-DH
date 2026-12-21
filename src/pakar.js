// Ingatan obrolan per agen (disimpan di browser pengunjung) dan jawaban ahli versi offline.
// Dipakai saat AI tidak tersedia atau jatah habis, supaya agen tetap menjawab sesuai bidangnya, bukan celetukan acak.
const Ingatan = (() => {
  const KUNCI = 'kampus.ingat';
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch { return {}; } };
  const simpan = d => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch {} };
  const potongT = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  // fakta sederhana dari ucapan pengunjung: nama, asal, hal yang disukai, kegiatan
  const POLA = [
    [/\b(?:namaku|nama saya|nama gue|namaku adalah|panggil (?:aku|saya|gue))\s+([a-z][\w' -]{1,20})/i, m => `namanya ${potongT(m[1], 20).split(' ')[0]}`],
    [/\b(?:aku|saya|gue|w)\s+(?:berasal )?dari\s+([a-z][\w ,.-]{2,28})/i, m => `asalnya dari ${potongT(m[1], 28)}`],
    [/\b(?:aku|saya|gue|w)\s+(?:suka|hobi|senang|doyan|demen)\s+([^.,!?]{3,40})/i, m => `suka ${potongT(m[1], 40)}`],
    [/\b(?:aku|saya|gue|w)\s+(?:lagi\s+)?(?:kuliah|sekolah|kerja|belajar|bikin|membuat|ngerjain)\s+([^.,!?]{3,44})/i, m => `lagi ${potongT(m[0].replace(/^\S+\s+/, ''), 50)}`]
  ];
  const ambilFakta = q => POLA.flatMap(([re, f]) => { const m = q.match(re); return m ? [f(m)] : []; });
  const ambil = id => { const d = baca()[id] || {}; return { riw: d.riw || [], fakta: d.fakta || [], n: d.n || 0, t: d.t || 0 }; };
  const catat = (id, q, a) => {
    const d = baca(), e = d[id] || { riw: [], fakta: [], n: 0 };
    e.riw = [...(e.riw || []), { q: potongT(q, 200), a: potongT(a, 300) }].slice(-6);
    for (const f of ambilFakta(q)) { const jenis = f.split(' ')[0]; e.fakta = [...(e.fakta || []).filter(x => x.split(' ')[0] !== jenis || jenis === 'suka'), f].slice(-6); }
    e.n = (e.n || 0) + 1; e.t = Date.now(); d[id] = e;
    // jaga ukuran: simpan paling banyak 40 agen
    const ids = Object.keys(d); if (ids.length > 40) delete d[ids.sort((x, y) => (d[x].t || 0) - (d[y].t || 0))[0]];
    simpan(d);
  };
  const lupa = id => { const d = baca(); delete d[id]; simpan(d); };
  // fakta yang dikirim ke Worker: milik agen ini ditambah fakta umum dari agen lain (nama, asal)
  const faktaUntuk = id => {
    const d = baca(), semua = [];
    for (const [k, v] of Object.entries(d)) for (const f of v.fakta || []) if (k === id || /^(namanya|asalnya)/.test(f)) semua.push(f);
    return [...new Set(semua)].slice(-6);
  };
  const nama = () => { const d = baca(); for (const v of Object.values(d)) for (const f of v.fakta || []) { const m = f.match(/^namanya (\S+)/); if (m) return m[1]; } return ''; };
  return { ambil, catat, lupa, faktaUntuk, nama };
})();

const Pakar = (() => {
  // bank pengetahuan ringkas per bidang; dicocokkan dengan jabatan dan tugas agen
  const BIDANG = [
    [/pasar modal|saham|investasi|trading|efek/i, 'pasar modal', ['Mulai dari tujuan dan jangka waktu, baru pilih instrumen. Dana darurat dulu sebelum beli saham.', 'Diversifikasi itu dasar: jangan taruh semua dana di satu saham atau satu sektor.', 'Pelajari laporan keuangan emiten, minimal laba, utang, dan arus kas, sebelum membeli.', 'Cicil rutin tiap bulan (dollar cost averaging) bikin harga beli rata-rata lebih tenang.']],
    [/ekonomi|keuangan|fakultas ekonomi|bisnis hukum/i, 'ekonomi', ['Inflasi, suku bunga, dan nilai tukar saling terkait. Kalau satu bergerak, cek dua lainnya.', 'Bedakan kebutuhan dan keinginan dulu sebelum bicara anggaran.', 'Data makro seperti PDB dan inflasi biasanya rilis dari BPS dan Bank Indonesia.']],
    [/manajemen|strategi|rencana usaha|kanvas/i, 'manajemen', ['Susun business model canvas satu halaman: pelanggan, nilai, saluran, pendapatan, biaya.', 'Tetapkan KPI yang bisa diukur mingguan. Strategi tanpa ukuran cuma slide.', 'Prioritaskan dengan matriks dampak dan usaha: kerjakan yang dampak besar, usaha kecil dulu.']],
    [/akuntansi|pajak|laporan keuangan/i, 'akuntansi', ['Catat dulu semua transaksi, lalu rekonsiliasi tiap akhir bulan.', 'Neraca, laba rugi, dan arus kas itu tiga laporan dasar. Arus kas sering lebih jujur dari laba.', 'Pisahkan uang pribadi dan uang usaha dari hari pertama.']],
    [/perkantoran|administrasi|sekretaris|arsip/i, 'perkantoran', ['Beri nama berkas konsisten: tanggal, jenis, topik. Mencarinya jadi cepat.', 'Template surat dan notulen yang rapi menghemat banyak waktu.', 'Jadwal rapat dikirim sehari sebelumnya dengan agenda yang jelas.']],
    [/hukum|legal|regulasi|kontrak/i, 'hukum', ['Baca klausul kewajiban, sanksi, dan cara mengakhiri kontrak sebelum tanda tangan.', 'Simpan bukti tertulis untuk setiap kesepakatan penting.', 'Untuk kasus nyata, konsultasikan ke advokat atau lembaga bantuan hukum.']],
    [/keamanan siber|siber|security|keamanan|aman|akun|sandi|password|hack|phishing|peretas|virus|otp/i, 'keamanan siber', ['Pakai kata sandi unik per akun lewat pengelola sandi, dan aktifkan verifikasi dua langkah.', 'Waspadai tautan dan lampiran dari pengirim tak dikenal, itu pintu masuk phishing paling umum.', 'Perbarui perangkat lunak rutin, banyak serangan memakai celah lama.', 'Jangan pernah membagikan kode OTP ke siapa pun.']],
    [/wirausaha|inkubator|startup|usaha/i, 'kewirausahaan', ['Validasi masalah ke 10 calon pelanggan sebelum membangun produk.', 'Bikin MVP sekecil mungkin, ukur reaksi, baru kembangkan.', 'Hitung unit ekonomi: biaya dapat pelanggan versus keuntungan per pelanggan.']],
    [/hospitality|hotel|perhotelan|pariwisata|layanan/i, 'perhotelan', ['Kesan pertama tamu ditentukan sambutan dan kebersihan, dua hal itu tidak bisa ditawar.', 'Tanggapi keluhan dalam hitungan menit, tamu menilai dari kecepatan dan empati.', 'Catat preferensi tamu yang kembali, itu yang bikin mereka merasa dikenal.']],
    [/ui|ux|desain antarmuka|pengalaman pengguna/i, 'UI/UX', ['Mulai dari alur pengguna, baru tampilan. Satu layar, satu tujuan utama.', 'Uji ke lima orang saja sudah membongkar sebagian besar masalah kegunaan.', 'Kontras teks dan ukuran tombol sentuh sering jadi sumber masalah di ponsel.']],
    [/dkv|visual|grafis|komunikasi visual|kreatif/i, 'DKV', ['Batasi palet jadi tiga warna utama dan dua jenis huruf supaya konsisten.', 'Hierarki visual: yang terpenting paling besar atau paling kontras.', 'Beri ruang kosong, desain yang bernapas lebih mudah dibaca.']],
    [/frontend|front-end|antarmuka web|html|css/i, 'frontend', ['Semantik HTML dulu, baru CSS, baru JavaScript. Aksesibilitas ikut gratis.', 'Ukur kecepatan dengan Lighthouse, kompres gambar sebelum apa pun.', 'Desain mobile-first: mulai dari layar kecil lalu lebarkan.']],
    [/backend|back-end|server|api|basis data|database/i, 'backend', ['Validasi semua masukan di server, jangan percaya klien.', 'Beri indeks pada kolom yang sering dicari, tapi ukur dulu sebelum mengoptimasi.', 'Rancang API yang idempoten dan beri kode galat yang jelas.']],
    [/\bit\b|teknologi informasi|jaringan|sistem informasi|pemrograman|kode|software/i, 'teknologi informasi', ['Pecah masalah jadi bagian kecil dan uji tiap bagian.', 'Simpan kode di git dan commit sering dengan pesan yang jelas.', 'Tulis tes untuk bagian yang paling sering rusak.']],
    [/pendidikan|pelatihan|pengajar|kurikulum|guru|belajar/i, 'pendidikan', ['Mulai dari tujuan belajar yang bisa diukur, baru susun materinya.', 'Selang-seling teori dan latihan kecil, ingatan jadi lebih awet.', 'Ulangi materi dengan jeda (spaced repetition) daripada belajar semalam suntuk.']],
    [/bahasa|sastra|penerjemah|linguistik/i, 'bahasa', ['Baca dan dengar bahasa targetnya setiap hari, walau cuma 15 menit.', 'Catat frasa utuh, bukan kata lepas, supaya terbiasa dengan pola kalimatnya.', 'Berani salah, koreksi datang dari praktik.']],
    [/komunikasi|jurnalis|media|humas|konten/i, 'komunikasi', ['Kalimat pendek, satu gagasan per paragraf, mulai dari manfaat untuk pembaca.', 'Kenali audiensnya dulu: bahasa dan saluran menyesuaikan siapa yang membaca.', 'Judul yang jelas mengalahkan judul yang heboh.']],
    [/psikolog|mental|konseling|kesejahteraan/i, 'psikologi', ['Tidur cukup, gerak badan, dan bercerita ke orang tepercaya itu fondasi kesehatan mental.', 'Teknik napas 4-6 (tarik 4 hitungan, buang 6) membantu menenangkan diri.', 'Kalau perasaan berat berlangsung lama, temui psikolog atau tenaga kesehatan jiwa.']],
    [/dokter gigi|gigi/i, 'kesehatan gigi', ['Sikat gigi dua kali sehari dengan pasta berfluoride, jangan lupa lidah.', 'Kontrol ke dokter gigi tiap enam bulan, sebelum sakit.', 'Kurangi minuman manis, apalagi sebelum tidur.']],
    [/gizi|nutrisi|diet|makanan sehat/i, 'gizi', ['Isi piring dengan setengah sayur dan buah, seperempat protein, seperempat karbohidrat.', 'Minum air putih cukup, kurangi gula tambahan.', 'Untuk kondisi khusus, konsultasikan ke ahli gizi.']],
    [/dokter|kesehatan|klinik|medis/i, 'kesehatan', ['Tidur, makan teratur, dan bergerak itu tiga dasar tubuh sehat.', 'Cuci tangan dengan sabun mencegah banyak penyakit menular.', 'Ini informasi umum. Kalau ada keluhan, periksakan langsung ke tenaga kesehatan.']],
    [/olahraga|gym|bugar|kebugaran|latihan fisik|pelatih/i, 'kebugaran', ['Mulai dengan pemanasan lima menit, baru latihan inti, tutup dengan pendinginan.', 'Konsisten tiga kali seminggu lebih baik dari sekali habis-habisan.', 'Naikkan beban atau durasi sedikit-sedikit, sekitar 5 sampai 10 persen.']],
    [/data|analitik|statistik|riset data|machine learning|model/i, 'data', ['Bersihkan data dulu: nilai kosong, duplikat, dan outlier. Model hanya sebagus datanya.', 'Pecah data jadi latih dan uji supaya tidak menipu diri sendiri.', 'Visualisasikan dulu sebelum memodelkan, sering jawabannya sudah kelihatan.']],
    [/perpustakaan|pustaka|literasi|referensi/i, 'literasi', ['Catat sumber sejak awal, merapikan daftar pustaka belakangan itu menyiksa.', 'Baca abstrak dan kesimpulan dulu untuk memutuskan perlu baca penuh atau tidak.', 'Bandingkan minimal dua sumber sebelum percaya satu klaim.']],
    [/teknik|insinyur|mesin|elektro|sipil|otomasi|manufaktur|produksi/i, 'teknik', ['Rancang, bangun versi kecil, uji, lalu perbaiki. Jangan langsung skala besar.', 'Dokumentasikan asumsi dan batas toleransinya.', 'Utamakan keselamatan kerja sebelum kecepatan.']],
    [/riset|r&d|inovasi|penelitian|eksperimen/i, 'riset', ['Rumuskan satu pertanyaan yang bisa diuji, lalu desain percobaan kecil.', 'Catat semua percobaan, termasuk yang gagal. Itu juga data.', 'Ulangi percobaan sebelum menyimpulkan.']],
    [/talent|karir|karier|rekrut|magang|alumni|sdm/i, 'karier', ['CV satu halaman, tonjolkan hasil yang terukur, bukan sekadar daftar tugas.', 'Siapkan tiga cerita pengalaman dengan pola situasi, tindakan, hasil untuk wawancara.', 'Bangun portofolio kecil yang bisa ditunjukkan, itu mengalahkan klaim di CV.']],
    [/bem|organisasi|kemahasiswaan|ketua|acara|kegiatan/i, 'organisasi', ['Bagi tugas dengan penanggung jawab dan tenggat yang jelas.', 'Rapat singkat, catat keputusan, bagikan notulen di hari yang sama.', 'Libatkan anggota baru lewat tugas kecil supaya cepat merasa memiliki.']],
    [/keuangan bem|bendahara|menkeu|anggaran/i, 'anggaran', ['Catat setiap pemasukan dan pengeluaran dengan bukti.', 'Susun anggaran dulu, lalu bandingkan dengan realisasi tiap bulan.', 'Sisihkan dana cadangan untuk kebutuhan tak terduga.']]
  ];
  const cocokBidang = a => { const t = `${a.jabatan || ''} ${a.tugas || ''} ${(a.cari || []).join(' ')}`; return BIDANG.find(([re]) => re.test(t)) || null; };
  // pilih agen lain yang paling cocok dengan kata-kata dalam pertanyaan
  const KATA_BUANG = /^(yang|dan|atau|untuk|dengan|dari|apa|gimana|bagaimana|kenapa|kamu|aku|saya|gue|bisa|tidak|nggak|ini|itu|ada|dong|sih|deh|ya|nih|cara|tips)$/i;
  const rujuk = (a, q, warga) => {
    const kata = (q.toLowerCase().match(/[a-z]{4,}/g) || []).filter(k => !KATA_BUANG.test(k));
    let terbaik = null, skor = 0;
    for (const w of warga) {
      if (w === a || ['mhs', 'tamu'].includes(w.tipe)) continue;
      const t = `${w.jabatan} ${w.tugas} ${(w.cari || []).join(' ')}`.toLowerCase();
      const s = kata.filter(k => new RegExp('(^|[^a-z])' + k + (k.length >= 6 ? '' : '([^a-z]|$)')).test(t)).length; if (s > skor) { skor = s; terbaik = w; }
    }
    return terbaik;
  };
  const pilihL = l => l[Math.floor(Math.random() * l.length)];
  const hapusGelar = n => n.replace(/^(Prof\.|Dr\.|dr\.|Coach)\s+/, '');
  const sapaBalik = (a, ing) => {
    const nm = Ingatan.nama(), e = Ingatan.ambil(a.id);
    if (!e.n) return `Halo${nm ? ' ' + nm : ''}! Aku ${hapusGelar(a.nama)}, ${a.jabatan}. Bidangku ${a.tugas.toLowerCase()}. Mau tanya apa?`;
    const suka = e.fakta.find(f => f.startsWith('suka ')), terakhir = e.riw[e.riw.length - 1];
    if (suka) return `Halo lagi${nm ? ' ' + nm : ''}! Masih suka ${suka.slice(5)}? Kemarin kita sempat ngobrol, ada kabar baru?`;
    if (terakhir) return `Halo lagi${nm ? ' ' + nm : ''}! Terakhir kamu tanya "${terakhir.q.slice(0, 50)}". Mau lanjut itu atau topik baru?`;
    return `Halo lagi${nm ? ' ' + nm : ''}! Senang ketemu lagi, mau ngobrol apa hari ini?`;
  };
  // jawaban offline sesuai bidang, dengan referensi ke ingatan bila ada
  const jawab = (a, q, warga) => {
    const t = q.toLowerCase(), e = Ingatan.ambil(a.id), nm = Ingatan.nama(), bid = cocokBidang(a), nama = hapusGelar(a.nama);
    if (/^(halo|hai|hi|hei|hey|pagi|siang|sore|malam|assalamualaikum|permisi)\b/.test(t)) return sapaBalik(a);
    if (/siapa (kamu|anda|lu|elu)|kamu (siapa|kerja|ngapain)|jabatan|tugas(mu| kamu)?|kerja(an)? apa|bidang(mu| kamu)?/.test(t)) return `Aku ${nama}, ${a.jabatan}. Fokusku: ${a.tugas.toLowerCase()}.${a.platform ? ` Aku juga pegang ${a.platform.nama}.` : ''}`;
    if (/namaku siapa|nama (aku|gue|saya) siapa|kamu (ingat|tau) (aku|gue|saya)|ingat (aku|gue|saya)/.test(t)) {
      const f = [...Ingatan.faktaUntuk(a.id)];
      return f.length ? `Ingat dong${nm ? ', ' + nm : ''}. Yang aku ingat: ${f.join(', ')}.` : 'Kita belum banyak ngobrol, ceritain dong, nama dan kesukaanmu apa?';
    }
    if (/platform|situs|website|web\b|link|tautan|aplikasi/.test(t) && a.platform) return `Aku pegang ${a.platform.nama}. Bukanya lewat tombol tautan di kartu profilku.`;
    if (/makasih|terima kasih|thanks|thx/.test(t)) return pilihL(['Sama-sama! Kapan pun mau tanya lagi, aku di sini.', 'Siap, senang bisa bantu.']);
    const lain = rujuk(a, t, warga);
    const dekat = !!bid && bid[0].test(t);
    if (lain && !dekat) return `Itu lebih ke bidangnya ${hapusGelar(lain.nama)} (${lain.jabatan}). Tanya dia ya. Kalau soal ${bid ? bid[1] : a.tugas.toLowerCase()}, aku siap.`;
    if (bid) {
      const sudah = new Set(e.riw.map(x => x.a)), pilihan = bid[2].filter(x => !sudah.has(x));
      const isi = pilihL(pilihan.length ? pilihan : bid[2]);
      const kenal = e.fakta.find(f => f.startsWith('suka ')), ujung = kenal && Math.random() < .4 ? ` Kamu kan suka ${kenal.slice(5)}, kepikiran dikaitkan ke sini?` : '';
      return `Soal ${bid[1]}: ${isi}${ujung}`;
    }
    return `Bidangku ${a.tugas.toLowerCase()}. ${a.celetuk?.length ? pilihL(a.celetuk) : 'Coba tanya yang lebih spesifik ya.'}`;
  };
  return { jawab, sapaBalik, cocokBidang, rujuk, BIDANG };
})();
