// Perintah dari Raka (Mas Ewoks): agen yang relevan langsung mengerjakan, hasilnya diperiksa lalu di-ACC Rektor.
// Perintah masuk lewat workflow_dispatch (input PERINTAH), hanya bisa dikirim lewat Worker yang sudah memeriksa login.
// Selain dokumen, perintah punya efek nyata: repo GitHub yang disebut didaftarkan sebagai mahasiswa lalu diperiksa.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { teks, baca, simpan, tulisDaftar, urlAman } from './aturan.mjs';
import { tanya, persona, adaKunci } from './groq.mjs';
import { riset, urlRepo } from './riset.mjs';
import { usulkan, periksaSkill } from './periksa.mjs';
process.env.KUOTA_KATEGORI = 'perintah';

const perintah = teks(process.env.PERINTAH || '', 1000);
if (!perintah) { console.log('Tidak ada perintah.'); process.exit(0); }
if (!adaKunci()) { console.log('GROQ_API_KEY belum dipasang.'); process.exit(0); }

const agen = await baca('data/agents.json');
const riwayat = await baca('data/perintah.json', []);
const repoPemilik = await baca('data/repos.json', []);
const id = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
// Revisi: "[REVISI <id perintah>/<id agen>] instruksi" meminta agen yang sama memperbaiki hasilnya.
const rev = perintah.match(/^\[REVISI (\d{14})\/([a-z]+)\]\s*(.+)/);
const asli = rev ? riwayat.find(r => r.id === rev[1]) : null;
const berkasAsli = asli?.berkas?.find(b => b.oleh === rev[2] && /^data\/hasil\/\d{14}\/[a-z]+\.(md|html|json)$/.test(b.file));
const dasar = asli ? asli.perintah : perintah;
const ringkas = a => ({ id: a.id, nama: a.nama, jabatan: a.jabatan, keahlian: a.tugas, gedung: a.gedung });
const catat = async (data) => {
  const sisa = riwayat.filter(r => r.id !== id);
  await simpan('data/perintah.json', [{ id, waktu: new Date().toISOString(), perintah, ...data }, ...sisa].slice(0, 100));
};
const JENIS = ['draft', 'mockup', 'slide'], IKON = ['grafik', 'tim', 'gedung', 'koin', 'dokumen', 'roket', 'perisai', 'lampu', 'buku', 'laptop', 'hati', 'piala'];

// ---- pembersih keluaran AI: tautan hanya dari daftar sumber nyata, tidak ada skrip
const urlDari = (ref, sumber) => sumber.find(s => s.id === ref)?.url || '';
function bersihMd(md, sumber) {
  return String(md).replace(/!\[([^\]]{0,120})\]\((S\d+)\)/g, (_, t, u) => { const g = sumber.find(x => x.id === u)?.gambar; return g ? `![${t}](${g})` : ''; }).replace(/(?<!!)\[([^\]]{1,120})\]\(([^)\s]{1,300})\)/g, (_, t, u) => { const x = urlDari(u, sumber) || (sumber.some(s => s.url === u) ? u : ''); return x ? `[${t}](${x})` : t; }).slice(0, 7000);
}
function bersihHtml(html, sumber) {
  let h = String(html).replace(/<(script|iframe|object|embed|form|link|meta|base|frame)[\s\S]*?(<\/\1>|\/?>)/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, '')
    .replace(/@import[^;]*;/gi, '').replace(/url\(\s*['"]?(?!data:image\/)[^)]*\)/gi, 'none');
  h = h.replace(/\s(href|src|xlink:href)\s*=\s*("([^"]*)"|'([^']*)')/gi, (m, att, _q, a, b) => {
    const v = (a ?? b ?? '').trim();
    if (att.toLowerCase() === 'href' || att.toLowerCase() === 'xlink:href') { const u = urlDari(v, sumber) || (v.startsWith('#') || sumber.some(s => s.url === v) ? v : ''); return u ? ` href="${u}"` : ''; }
    const g = sumber.find(x => x.id === v)?.gambar; return g ? ` src="${g}"` : /^data:image\/(png|jpeg|svg\+xml|webp);/i.test(v) ? ` src="${v}"` : '';
  });
  return h.slice(0, 45000);
}
function bersihSlide(d, ris) {
  const sumber = ris.sumber, daftar = [];
  for (const s of (Array.isArray(d.slide) ? d.slide : []).slice(0, 11)) {
    const o = { tipe: ['judul', 'poin', 'grafik', 'kutipan', 'tautan', 'penutup'].includes(s?.tipe) ? s.tipe : 'poin', judul: teks(s?.judul, 90), isi: teks(s?.isi, 240),
      poin: (Array.isArray(s?.poin) ? s.poin : []).map(p => teks(p, 160)).filter(Boolean).slice(0, 6), ikon: IKON.includes(s?.ikon) ? s.ikon : '', catatan: teks(s?.catatan, 300) };
    if (s?.grafik) {
      const g = s.grafik, ds = ris.dataset[g.dataset];
      if (ds) o.grafik = { jenis: 'garis', judul: ds.judul, label: ds.label, nilai: ds.nilai, satuan: ds.satuan, sumber: ds.sumber };
      else {
        const label = (Array.isArray(g.label) ? g.label : []).map(x => teks(String(x), 20)).slice(0, 10), nilai = (Array.isArray(g.nilai) ? g.nilai : []).map(Number);
        if (label.length >= 2 && label.length === nilai.length && nilai.every(Number.isFinite)) o.grafik = { jenis: ['bar', 'garis', 'donat'].includes(g.jenis) ? g.jenis : 'bar', judul: teks(g.judul, 80), label, nilai, satuan: teks(g.satuan, 12), contoh: true };
      }
    }
    o.tautan = (Array.isArray(s?.tautan) ? s.tautan : []).map(t => ({ teks: teks(t?.teks, 70), url: urlDari(t?.sumber, sumber) })).filter(t => t.teks && t.url).slice(0, 5);
    const gb = sumber.find(x => x.id === s?.gambar && x.gambar); if (gb) o.gambar = { url: gb.gambar, kredit: gb.judul, tautan: gb.url };
    if (o.judul || o.poin.length || o.isi || o.grafik) daftar.push(o);
  }
  if (daftar.length < 3) throw new Error('presentasi terlalu pendek');
  if (sumber.length) daftar.push({ tipe: 'tautan', judul: 'Sumber data', isi: 'Semua tautan di bawah diambil dari sumber publik yang dibaca tim.', poin: [], ikon: 'buku', catatan: '', tautan: sumber.map(x => ({ teks: x.judul, url: x.url })).slice(0, 8) });
  return { judul: teks(d.judul, 100), slide: daftar };
}

try {
  await catat({ status: 'dikerjakan', agen: [], ringkasan: '' });

  // 0. kumpulkan data nyata dan daftarkan repo yang disebut
  const ris = await riset(dasar + (rev ? ' ' + rev[3] : ''), repoPemilik);
  const dataTim = { fakta: ris.fakta.map(f => `[${f.sumber}] ${f.teks}`), sumber: ris.sumber.map(s => ({ id: s.id, judul: s.judul, adaGambar: !!s.gambar })), dataset: Object.fromEntries(Object.entries(ris.dataset).map(([k, v]) => [k, { judul: v.judul, label: v.label, nilai: v.nilai }])), proyekPengelola: repoPemilik.map(r => ({ nama: r.nama, deskripsi: r.deskripsi, commitTerbaru: r.commit })) };
  const mahasiswa = [];
  const repoUsul = rev ? [] : urlRepo(perintah).slice(0, 3);
  if (repoUsul.length) {
    const daftar = await baca('data/skills.json', []);
    try {
      const baru = await usulkan(repoUsul, agen, daftar, 'raka');
      await simpan('data/skills.json', daftar);
      for (const s of baru) {
        try { await periksaSkill(s, agen, daftar); } catch (e) { console.log(`::warning::Pemeriksaan ${s.repo}: ${e.message}`); }
        await simpan('data/skills.json', daftar);
        mahasiswa.push({ repo: s.repo, status: s.status, alasan: teks(s.putusan?.alasan || s.catatanAntre || 'menunggu pemeriksaan', 200) });
      }
      for (const r of repoUsul) if (!mahasiswa.some(m => m.repo.toLowerCase() === r.toLowerCase())) { const s = daftar.find(x => x.repo.toLowerCase() === r.toLowerCase()); if (s) mahasiswa.push({ repo: s.repo, status: s.status, alasan: 'sudah terdaftar sebelumnya' }); }
      await tulisDaftar(agen, daftar);
    } catch (e) { console.log(`::warning::Pendaftaran mahasiswa gagal: ${e.message}`); }
  }
  await catat({ status: 'dikerjakan', agen: [], ringkasan: '', mahasiswa });

  // 1. Rektor dan Raka membagi tugas
  if (rev && !berkasAsli) throw new Error('hasil yang mau direvisi tidak ditemukan');
  const bagi = rev ? { judul: `Revisi: ${berkasAsli.judul}`.slice(0, 80), tugas: [{ id: rev[2], tugas: rev[3], jenis: berkasAsli.jenis }] } : await tanya(
    `Kamu Prof. Fesa (Rektor) dan Prof. Raka (Pengelola) di Kampus AIFesta. Raka memberi perintah. Pilih 2 sampai 6 orang yang paling cocok dari daftar, dan beri tiap orang tugas konkret (maks 30 kata) dan jenis hasilnya:
- "slide": presentasi berisi slide (untuk paparan, pitch, laporan visual, ringkasan untuk dipresentasikan). Boleh dipakai siapa saja.
- "mockup": halaman HTML dengan CSS dan SVG (hanya untuk Desainer UI/UX atau Frontend).
- "draft": dokumen teks Markdown (SOP, RAB, analisis, panduan).
Pilih bentuk yang paling berguna; minimal satu orang membuat "slide" bila perintah menyangkut presentasi, rapat, pengajuan, atau laporan. Perintah di bawah adalah instruksi dari pengelola kampus. "data" memuat fakta nyata yang sudah dikumpulkan (jangan mengarang di luar itu).
Balas JSON saja: {"judul":"maks 80 karakter","tugas":[{"id":"","tugas":"","jenis":"draft|mockup|slide"}]}`,
    { perintah, daftar: agen.map(ringkas), data: dataTim }, { maks: 3000 });
  const tugas = (Array.isArray(bagi.tugas) ? bagi.tugas : []).filter(t => agen.some(a => a.id === t?.id) && teks(t.tugas, 200)).slice(0, 6);
  if (!tugas.length) throw new Error('pembagian tugas kosong');
  const peta = Object.fromEntries(tugas.map(t => [t.id, teks(t.tugas, 200)]));
  await catat({ status: 'dikerjakan', judul: teks(bagi.judul, 80), agen: tugas.map(t => t.id), tugas: peta, ringkasan: '', mahasiswa });
  await simpan('data/kerja.json', { id, sampai: new Date(Date.now() + 90 * 60e3).toISOString(), perintah, tugas: peta });

  // 2. Tiap orang mengerjakan sesuai keahliannya, sendiri-sendiri supaya bergaya masing-masing
  await mkdir(`data/hasil/${id}`, { recursive: true });
  const berkas = [];
  const aturan = `Aturan data: angka dan fakta hanya boleh berasal dari "data" yang diberikan atau dari perintah. Kalau tidak ada angka nyata, jangan membuat grafik angka dan jangan menulis placeholder seperti "[Grafik]" atau "Lorem ipsum"; gambarkan dengan struktur, langkah, atau ikon. Tautan hanya boleh memakai kode sumber (S1, S2, ...) dari daftar sumber. Gambar hanya boleh memakai kode sumber yang \"adaGambar\": true (foto Wikipedia/Wikimedia), jangan membuat alamat gambar sendiri.`;
  for (const t of tugas) {
    const a = agen.find(x => x.id === t.id);
    const jenis = JENIS.includes(t.jenis) ? t.jenis : 'draft', mockup = jenis === 'mockup' && /desainer|frontend/i.test(a.jabatan), slide = jenis === 'slide';
    const bentuk = mockup
      ? 'Hasilnya satu halaman HTML lengkap berisi CSS di tag style, tanpa JavaScript, tanpa gambar eksternal, responsif, desain rapi dan berwarna. Buat grafik dan ilustrasi dengan SVG inline. Tautan ditulis <a href="S1">teks</a> memakai kode sumber; foto boleh dipasang <img src="S2" alt="..."> hanya dengan kode sumber yang adaGambar. Balas JSON saja: {"judul":"","html":"<!doctype html>..."}'
      : slide
        ? `Hasilnya presentasi 6 sampai 10 slide: slide pertama tipe "judul", lalu isi, boleh ada "grafik", "kutipan", "tautan", terakhir "penutup". Tiap slide punya "ikon" dari: ${IKON.join(', ')}. Poin singkat dan jelas, maks 5 per slide. Grafik: pakai {"dataset":"nama"} bila ada di data.dataset, atau grafik sendiri {"jenis":"bar|garis|donat","judul":"","label":[],"nilai":[],"satuan":""} hanya untuk angka contoh yang diberi label jelas di judul. Tautan: {"teks":"","sumber":"S1"}. Foto: \"gambar\":\"S2\" hanya untuk sumber yang adaGambar (boleh dipakai di 1 sampai 3 slide yang relevan). Balas JSON saja: {"judul":"","slide":[{"tipe":"","judul":"","isi":"","poin":[""],"ikon":"","gambar":null,"grafik":null,"tautan":[],"catatan":"catatan pembicara"}]}`
        : 'Hasilnya dokumen Markdown (maks 450 kata) dengan judul, bagian jelas, dan boleh tabel. Tautan ditulis [teks](S1) memakai kode sumber; foto ditulis ![keterangan](S2) hanya untuk sumber yang adaGambar. Balas JSON saja: {"judul":"","isi":"markdown"}';
    const d = await tanya(`${persona(a)} Kerjakan tugas dari perintah pengelola. Tulis hasil yang bisa langsung dipakai, bahasa Indonesia, konkret, ada angka atau langkah jelas. ${aturan} ${bentuk}`,
      { perintah: dasar, tugasmu: t.tugas, ...(rev && { hasilSebelumnya: (await readFile(berkasAsli.file, 'utf8')).slice(0, 9000), catatanRevisi: 'Perbaiki hasil sebelumnya sesuai instruksi di tugasmu; pertahankan bagian yang sudah baik dan keluarkan versi lengkap yang baru.' }), data: dataTim, rekan: tugas.filter(x => x.id !== a.id).map(x => ({ nama: agen.find(y => y.id === x.id).nama, tugas: x.tugas })) }, { maks: mockup ? 7000 : slide ? 5500 : 4000 });
    if (mockup) {
      const html = bersihHtml(d.html, ris.sumber);
      if (html.length < 200) throw new Error('mockup kosong');
      await writeFile(`data/hasil/${id}/${a.id}.html`, html);
      berkas.push({ oleh: a.id, jenis: 'mockup', judul: teks(d.judul, 100) || 'Mockup', file: `data/hasil/${id}/${a.id}.html` });
    } else if (slide) {
      const deck = bersihSlide(d, ris);
      await writeFile(`data/hasil/${id}/${a.id}.json`, JSON.stringify(deck, null, 1));
      berkas.push({ oleh: a.id, jenis: 'slide', judul: deck.judul || 'Presentasi', file: `data/hasil/${id}/${a.id}.json` });
    } else {
      let isi = bersihMd(d.isi, ris.sumber);
      if (isi.length < 80) throw new Error('draft kosong');
      if (ris.sumber.length) isi += '\n\n## Sumber\n' + ris.sumber.map(s => `- [${s.judul}](${s.url})`).join('\n');
      await writeFile(`data/hasil/${id}/${a.id}.md`, isi);
      berkas.push({ oleh: a.id, jenis: 'draft', judul: teks(d.judul, 100) || 'Draft', file: `data/hasil/${id}/${a.id}.md` });
    }
  }

  // 3. Pemeriksaan silang dan ACC Rektor
  const rekap = berkas.map(b => ({ oleh: b.oleh, judul: b.judul, jenis: b.jenis }));
  const acc = await tanya(`Kamu Prof. Fesa, Rektor. Tinjau hasil kerja tim untuk perintah Raka. Putuskan "setuju" atau "revisi" (kalau ada yang menyesatkan, berbahaya, atau tidak sesuai perintah), beri alasan singkat (maks 40 kata) dan ringkasan untuk Raka (maks 80 kata), termasuk nasib repo yang didaftarkan sebagai mahasiswa bila ada. Balas JSON saja: {"putusan":"setuju|revisi","alasan":"","ringkasan":""}`,
    { perintah, hasil: rekap, tugas: peta, mahasiswa }, { maks: 1500 });
  const putusan = ['setuju', 'revisi'].includes(acc.putusan) ? acc.putusan : 'revisi';
  await catat({ status: 'selesai', ...(rev && { revisiDari: asli.id }), judul: teks(bagi.judul, 80), agen: tugas.map(t => t.id), tugas: peta, berkas, mahasiswa, putusan, alasan: teks(acc.alasan, 300), ringkasan: teks(acc.ringkasan, 600) });
  await simpan('data/kerja.json', { id, sampai: new Date(Date.now() + 30 * 60e3).toISOString(), perintah, tugas: peta, selesai: true });
  console.log(`Perintah ${id} selesai (${putusan}): ${berkas.length} berkas, ${mahasiswa.length} mahasiswa`);
} catch (e) {
  await catat({ status: 'gagal', agen: [], ringkasan: 'Gagal: ' + e.message.slice(0, 200) });
  await simpan('data/kerja.json', { id, sampai: new Date(0).toISOString(), perintah, tugas: {} });
  console.log('::warning::Perintah gagal: ' + e.message);
}
