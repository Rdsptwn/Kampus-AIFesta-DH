// Satu siklus: kelas diskusi dan perencanaan, lalu pemeriksaan ahli, lalu ACC Rektor.
import { mkdir, writeFile } from 'node:fs/promises';
import { cekState, teks, baca, simpan, tidur, TEMPAT, PUTUSAN } from './aturan.mjs';
import { tanya, persona, adaKunci } from './groq.mjs';
process.env.KUOTA_KATEGORI = 'rapat';

// Hari Minggu kampus libur: rapat terjadwal dilewati (rapat dadakan dipanggil staf lewat Worker, bukan lewat sini).
const hariWIB = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', weekday: 'short' }).format(new Date());
if (hariWIB === 'Sun' && (process.env.GITHUB_EVENT_NAME === 'schedule' || process.env.TUGAS === 'rapat')) { console.log('Hari Minggu, kampus libur. Rapat terjadwal dilewati.'); process.exit(0); }
if (!adaKunci()) { console.log('GROQ_API_KEY belum dipasang, siklus dilewati.'); process.exit(0); }
const { GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;

const agen = await baca('data/agents.json');
const lama = await baca('data/state.json', { siklus: 0, tema: '', ringkasan: '', obrolan: [] });
// Jadwal GitHub sering telat atau terlewat, jadi Worker ikut memanggil sebagai cadangan. Kalau rapat baru saja jalan, yang datang belakangan dilewati.
if ((process.env.GITHUB_EVENT_NAME === 'schedule' || process.env.TUGAS === 'rapat') && lama.waktu && Date.now() - new Date(lama.waktu).getTime() < 50 * 60 * 1000) { console.log('Rapat baru saja berlangsung, siklus ini dilewati.'); process.exit(0); }
const ingatan = await baca('data/memory.json', {});
const skills = await baca('data/skills.json', []);
const aktif = skills.filter(s => s.status === 'disetujui');
const repos = await baca('data/repos.json', []);
const perintahLama = (await baca('data/perintah.json', [])).filter(r => r.status === 'selesai').slice(0, 3).map(r => ({ perintahRaka: r.perintah, judul: r.judul, ringkasan: r.ringkasan, mahasiswaBaru: (r.mahasiswa || []).map(m => `${m.repo}: ${m.status}`) }));
const proyek = repos.slice(0, 8).map(r => ({ nama: r.nama, deskripsi: r.deskripsi, kegiatanTerbaru: r.commit, pemilik: r.pemilikAgen }));
const pilihAcak = (arr, n) => [...arr].sort(() => Math.random() - .5).slice(0, n);

const kaprodi = agen.filter(a => a.jabatan.startsWith('Kaprodi'));
const giliran = [0, 1, 2, 3].map(i => kaprodi[(lama.siklus * 4 + i) % kaprodi.length]);
const dekan = { febh: 'dito', ftkh: 'festi' }; // staf teknik, klinik, olahraga ikut lewat giliran staf
const tetap = new Set(['fesa', 'raka', 'dito', 'festi', 'nala', 'nadia', 'ayu', 'juno', 'bella']);
const staf = agen.filter(a => !a.jabatan.startsWith('Kaprodi') && !tetap.has(a.id));
const giliranStaf = [0, 1, 2].map(i => staf[(lama.siklus * 3 + i) % staf.length]);
const ids = new Set(['fesa', 'nala', 'bella', ...giliran.map(a => a.id), ...giliran.map(a => dekan[a.gedung]).filter(Boolean), ...giliranStaf.map(a => a.id), ...(lama.siklus % 2 ? ['raka'] : [])]);
const mhs = pilihAcak(aktif, 2).map(s => ({ id: 'mhs:' + s.repo.split('/')[1].slice(0, 14), nama: s.repo.split('/')[1].slice(0, 14), skill: s }));
const peserta = agen.filter(a => ids.has(a.id));
const skillDari = id => aktif.filter(s => s.untuk === id).slice(0, 2).map(s => `${s.repo}: ${s.kegunaan}`);

const profil = a => ({
  id: a.id, nama: a.nama, jabatan: a.jabatan, persona: a.persona, gaya: a.gaya, keahlian: a.tugas,
  ...(a.platform && { platform: `${a.platform.nama}: ${a.platform.ket}` }),
  skillAktif: skillDari(a.id), ingatan: (ingatan[a.id] || []).slice(-3)
});

async function laporGagal(alasan) {
  const n = (await baca('data/gagal.json', { beruntun: 0 })).beruntun + 1;
  await simpan('data/gagal.json', { beruntun: n, alasan });
  console.log(`::warning::Siklus gagal (${n}x): ${alasan}`);
  if (n === 3 && GITHUB_TOKEN) {
    const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/issues`, {
      method: 'POST', headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
      body: JSON.stringify({ title: 'Kampus gagal berpikir 3 kali beruntun', body: `Alasan terakhir: ${alasan}\nCek tab Actions, kunci Groq, dan nama model.` })
    });
    if (!r.ok) console.log('Issue tidak terbuat:', r.status);
  }
}

try {
  // ---- tahap 1: kelas diskusi dan perencanaan
  const sistem1 = `Ini rapat di Balai Rapat BEM, kelas diskusi dan perencanaan Kampus AIFesta (jasa web, desain, edukasi, riset saham, teknik, kesehatan, olahraga). Semua peserta punya kepribadian, gaya bicara, dan keahlian sendiri (lihat data peserta).
Aturan:
- 14 sampai 18 ucapan, tiap ucapan maksimal 35 kata, bahasa Indonesia santai ala anak muda tapi sopan dan mudah dipahami. Jangan kaku seperti laporan.
- Tiap ucapan MENYAMBUNG ucapan sebelumnya (menjawab, menanggapi, bertanya balik, atau menambah), jangan berupa pernyataan terpisah. Alur bebas dan alami seperti rapat betulan: boleh melenceng sebentar lalu kembali, setuju, ragu, atau beda pendapat. Candaan ringan dan ajakan ngopi boleh.
- Rapat berpijak pada kenyataan: "perintahTerakhirRaka" (tindak lanjuti kalau ada), "proyekPengelola" (proyek nyata milik Raka dan Fesa, pakai kegiatan terbaru bila relevan), dan mahasiswa baru. Jangan mengarang kemajuan di luar data.
- Rektor membuka tema (lanjutkan pekerjaan sebelumnya, atau tema baru bila sudah lulus/ditolak). Dekan dan Kaprodi memberi ide dan rencana. Dr. Nala mengkritik. Mahasiswa (kalau ada) boleh bertanya atau menjelaskan skill-nya.
- Kalau ada peserta yang punya "skillAktif", minimal satu dari mereka menyebut penerapan konkret ilmu skill itu pada topik rapat.
- Skill GitHub hanya boleh disebut kalau ada di "skillAktif" orangnya. Kamu hanya menerapkan ilmu skill itu, tidak bisa menjalankan kode. Jangan mengarang fakta, angka, atau klaim sudah mengerjakan sesuatu.
- Politik netral. Hukum dan keuangan bukan nasihat profesional.
- "aktivitas": untuk tiap peserta, tempat setelah diskusi, salah satu: ${TEMPAT.join(', ')}, plus kegiatan singkat (maks 6 kata).
Balas JSON saja: {"tema":"","obrolan":[{"id":"","teks":""}],"rencana":[{"id":"","tugas":"maks 20 kata"}],"aktivitas":{"id":{"tempat":"","kegiatan":""}}}`;
  const sah = new Set([...ids, ...mhs.map(m => m.id)]);
  // model kadang menulis nama, bukan id: petakan balik supaya ucapan tidak terbuang
  const peta = new Map([...agen.filter(a => ids.has(a.id)).flatMap(a => [[a.id, a.id], [a.nama.toLowerCase(), a.id], [a.nama.toLowerCase().replace(/^(prof\.|dr\.|coach)\s+/, ''), a.id]]), ...mhs.flatMap(m => [[m.id, m.id], [m.nama.toLowerCase(), m.id]])]);
  const kenalId = v => peta.get(String(v ?? '').trim().toLowerCase());
  let d1, obrolan = [], laporan = '';
  for (let coba = 0; coba < 2 && (obrolan.length < 5 || !teks(d1?.tema, 200)); coba++) {
    d1 = await tanya(sistem1 + (coba ? '\nPERHATIAN: percobaan sebelumnya tidak lengkap. Wajib isi "tema" dan 14 sampai 18 ucapan, pakai persis id dari daftar peserta.' : ''), {
      perintahTerakhirRaka: perintahLama, proyekPengelola: proyek, temaSebelumnya: lama.tema, putusanSebelumnya: lama.putusan, ringkasan: lama.ringkasan,
      peserta: peserta.map(profil), mahasiswa: mhs.map(m => ({ id: m.id, nama: m.nama, skill: `${m.skill.repo}: ${m.skill.kegunaan}` }))
    }, { maks: 7000 });
    const mentah = Array.isArray(d1.obrolan) ? d1.obrolan : [];
    obrolan = mentah.map(o => ({ id: kenalId(o?.id), teks: teks(o?.teks, 320) })).filter(o => o.id && o.teks).slice(0, 18);
    laporan = `ucapan mentah ${mentah.length}, valid ${obrolan.length}, tema ${teks(d1.tema, 200) ? 'ada' : 'kosong'}, kunci ${Object.keys(d1 || {}).join('/')}`.slice(0, 160);
  }
  if (obrolan.length < 5 || !teks(d1.tema, 200)) throw new Error('diskusi tidak lengkap (' + laporan + ')');

  // ---- tahap 2: pemeriksaan ahli lalu ACC Rektor
  const bicara = {}; obrolan.forEach(o => bicara[o.id] = (bicara[o.id] || 0) + 1);
  const ahliId = Object.keys(bicara).filter(id => !['fesa', 'nala'].includes(id) && agen.some(a => a.id === id)).sort((a, b) => bicara[b] - bicara[a])[0] || giliran[0].id;
  const pemeriksa = ['nala', ahliId].map(id => agen.find(a => a.id === id));
  const sistem2 = `Kamu menjalankan pemeriksaan sebelum ACC di Kampus AIFesta. Dua pemeriksa (ahli bidang dan RnD) menilai rencana diskusi, lalu Rektor memutuskan.
- Tiap pemeriksa bicara sesuai kepribadiannya (maks 30 kata): apakah rencana bermanfaat dan aman (tidak melanggar lisensi, privasi, atau memakai skill/AI yang belum berstatus disetujui, tidak berbahaya), dan apa catatannya.
- Rektor memutuskan lulus, revisi, atau tolak. Rektor tidak boleh lulus kalau ada pemeriksa yang bilang tidak aman atau tidak bermanfaat.
- Skill yang boleh dipakai hanya: ${aktif.map(s => s.repo).join(', ') || '(belum ada)'}.
Balas JSON saja: {"pemeriksaan":[{"id":"","teks":"","aman":true,"bermanfaat":true}],"rektor":{"teks":"maks 30 kata","putusan":"lulus|revisi|tolak"},"ringkasan":"maks 80 kata","catatan":{"id":"hal yang perlu diingat"}}`;
  const d2 = await tanya(sistem2, { tema: d1.tema, diskusi: obrolan, rencana: d1.rencana, pemeriksa: pemeriksa.map(profil), rektor: profil(agen.find(a => a.id === 'fesa')) }, { maks: 3500 });
  const periksa = (Array.isArray(d2.pemeriksaan) ? d2.pemeriksaan : []).filter(p => pemeriksa.some(x => x.id === p?.id) && teks(p.teks, 300))
    .map(p => ({ id: p.id, teks: teks(p.teks, 300), aman: p.aman === true, bermanfaat: p.bermanfaat === true }));
  let putusan = String(d2.rektor?.putusan).toLowerCase();
  if (periksa.length < 1 || !PUTUSAN.includes(putusan) || !teks(d2.rektor?.teks, 300)) throw new Error('pemeriksaan tidak lengkap');
  // pagar kode: Rektor tidak boleh lulus kalau ada pemeriksa yang menolak
  if (putusan === 'lulus' && periksa.some(p => !p.aman || !p.bermanfaat)) putusan = 'revisi';

  const tugas = {};
  for (const r of Array.isArray(d1.rencana) ? d1.rencana : []) if (ids.has(r?.id) && teks(r.tugas, 160)) tugas[r.id] = teks(r.tugas, 160);
  const aktivitas = {};
  for (const [id, v] of Object.entries(d1.aktivitas || {})) if (ids.has(id) && TEMPAT.includes(v?.tempat)) aktivitas[id] = { tempat: v.tempat, kegiatan: teks(v.kegiatan, 60) };
  const semua = [...obrolan, ...periksa.map(p => ({ id: p.id, teks: p.teks })), { id: 'fesa', teks: teks(d2.rektor.teks, 300) }];
  const baru = {
    siklus: lama.siklus + 1, waktu: new Date().toISOString(), tema: teks(d1.tema, 200), putusan, ringkasan: teks(d2.ringkasan, 600),
    obrolan: semua, tugas, aktivitas, pemeriksaan: periksa, peserta: [...ids, ...mhs.map(m => m.id)]
  };
  const salah = cekState(baru);
  if (salah.length) throw new Error('data tidak sah: ' + salah.join(', '));

  for (const id of ids) { const v = teks(d2.catatan?.[id], 200); if (v) ingatan[id] = [...(ingatan[id] || []), v].slice(-20); }
  await simpan('data/state.json', baru);
  // arsip notulen: disimpan 31 hari supaya bisa dibuka lagi dari situs
  try {
    const batas = Date.now() - 31 * 864e5, arsip = (await baca('data/rapat.json', [])).filter(r => r?.siklus !== baru.siklus && Date.parse(r.waktu) > batas);
    arsip.unshift({ siklus: baru.siklus, waktu: baru.waktu, tema: baru.tema, putusan: baru.putusan, ringkasan: baru.ringkasan, obrolan: baru.obrolan, pemeriksaan: baru.pemeriksaan });
    await simpan('data/rapat.json', arsip);
  } catch (e) { console.log(`::warning::Arsip notulen dilewati: ${e.message}`); }
  await simpan('data/memory.json', ingatan);
  await simpan('data/gagal.json', { beruntun: 0 });

  const wib = new Date(Date.now() + 7 * 3600e3).toISOString();
  await mkdir('data/journal', { recursive: true });
  const nama = id => agen.find(a => a.id === id)?.nama || mhs.find(m => m.id === id)?.nama || id;
  await writeFile(`data/journal/${wib.slice(0, 10)}.md`,
    `\n## ${wib.slice(11, 16)} WIB: ${baru.tema} (${putusan})\n\n` + semua.map(o => `- **${nama(o.id)}:** ${o.teks}`).join('\n') + '\n', { flag: 'a' });
  console.log(`Siklus ${baru.siklus} selesai: ${baru.tema} (${putusan})`);

  // ---- tahap 3 (tidak menggagalkan siklus): bank percakapan santai yang berpijak pada kejadian hari ini.
  // Dipecah jadi panggilan kecil (satu percakapan per panggilan) karena model gratis menjawab pendek kalau diminta banyak sekaligus,
  // dan hasilnya MENUMPUK di data/obrolan.json (bukan menimpa) supaya bank makin kaya dari hari ke hari.
  try {
    const kenal = Object.keys(tugas).filter(id => agen.some(a => a.id === id));
    const pasang = pilihAcak(kenal, 3).map(id => {
      const a = agen.find(x => x.id === id), sekutu = agen.filter(x => x.id !== id && (x.gedung === a.gedung || x.jabatan.startsWith('Kaprodi') === a.jabatan.startsWith('Kaprodi')));
      return [id, pilihAcak(sekutu.length ? sekutu : agen.filter(x => x.id !== id), 1)[0].id];
    });
    const lihat = id => { const a = agen.find(x => x.id === id); return { id, nama: a.nama, jabatan: a.jabatan, gaya: a.gaya, keahlian: a.tugas, tugasHariIni: tugas[id] || '', celetukan: a.celetuk }; };
    const konteks = { tema: baru.tema, ringkasan: baru.ringkasan, jamWIB: wib.slice(11, 16), perintahTerakhirRaka: perintahLama, proyekPengelola: proyek, mahasiswaAktif: aktif.slice(0, 6).map(s => `${s.repo}: ${s.kegunaan}`) };
    const aturanDialog = `Tulis SATU percakapan santai ala anak muda yang natural dan NYAMBUNG: tiap ucapan menanggapi ucapan sebelumnya (menjawab, bertanya balik, menimpali), bukan kalimat terpisah. Bahas hal nyata dari data (tema rapat, tugas hari ini, proyek pengelola, perintah Raka, mahasiswa baru), boleh juga kopi, makan, olahraga, curhat tenggat, candaan. Variasikan pembuka (jangan selalu "Eh"). WAJIB 5 sampai 7 ucapan bergantian a dan b, maks 22 kata per ucapan. Kolom "w" hanya huruf a atau b (a = orang pertama, b = orang kedua), BUKAN nama. "tawar":true pada ucapan saat seseorang menyodorkan kopi atau minuman. Jangan mengarang fakta di luar data.`;
    const sahBaris = (l, da, db) => (Array.isArray(l) ? l : []).map(x => { const v = String(x?.w ?? x?.dari ?? x?.pembicara ?? '').trim().toLowerCase(); return { w: da && v === da ? 'a' : db && v === db ? 'b' : v.slice(0, 1), t: teks(x?.t ?? x?.teks ?? x?.ucapan, 260), tawar: x?.tawar === true }; }).filter(x => ['a', 'b'].includes(x.w) && x.t).slice(0, 8).map(x => ({ w: x.w, t: x.t, ...(x.tawar && { tawar: true }) }));
    const baruPas = [], baruUmum = [];
    for (const [x, y] of pasang) {
      try {
        const b = await tanya(`${aturanDialog}\nBalas JSON saja: {"topik":"","baris":[{"w":"a","t":"","tawar":false},{"w":"b","t":""}]}`, { ...konteks, orangA: lihat(x), orangB: lihat(y) }, { maks: 1200, kategori: 'obrolan' });
        const baris = sahBaris(b.baris ?? b.percakapan, x, y);
        if (baris.length >= 4) baruPas.push({ a: x, b: y, topik: teks(b.topik, 80), baris });
      } catch (e) { console.log(`::warning::Percakapan ${x}-${y} dilewati: ${e.message}`); }
      await tidur(1500);
    }
    try {
      const b = await tanya(`${aturanDialog}\nKali ini dua orang umum tanpa nama khusus: sebut mereka {A} dan {B} di dalam ucapan. Buat 2 percakapan berbeda topik. Balas JSON saja: {"umum":[{"topik":"","baris":[{"w":"a","t":""},{"w":"b","t":""}]}]}`, konteks, { maks: 2200, kategori: 'obrolan' });
      for (const d of (Array.isArray(b.umum) ? b.umum : [])) { const baris = sahBaris(d?.baris); if (baris.length >= 4) baruUmum.push({ topik: teks(d.topik, 80), baris }); }
    } catch (e) { console.log(`::warning::Percakapan umum dilewati: ${e.message}`); }
    const lama = await baca('data/obrolan.json', { pasangan: [], umum: [] });
    const kunci = d => (d.a ? d.a + d.b : '') + d.baris[0].t.slice(0, 30);
    const gabung = (n, l, maks) => { const lihatKunci = new Set(); return [...n, ...(Array.isArray(l) ? l : [])].filter(d => { const k = kunci(d); if (lihatKunci.has(k)) return false; lihatKunci.add(k); return true; }).slice(0, maks); };
    const pasangan = gabung(baruPas, lama.pasangan, 40), umum = gabung(baruUmum, lama.umum, 24);
    if (baruPas.length + baruUmum.length) await simpan('data/obrolan.json', { waktu: new Date().toISOString(), siklus: baru.siklus, pasangan, umum });
    console.log(`Bank obrolan: +${baruPas.length} pasangan, +${baruUmum.length} umum (total ${pasangan.length}/${umum.length}).`);
  } catch (e) { console.log(`::warning::Bank obrolan dilewati: ${e.message}`); }
} catch (e) {
  await laporGagal(e.message);
}
