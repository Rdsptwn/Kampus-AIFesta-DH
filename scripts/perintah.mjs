// Perintah dari Raka (Mas Ewoks): agen yang relevan langsung mengerjakan, hasilnya diperiksa lalu di-ACC Rektor.
// Perintah masuk lewat workflow_dispatch (input PERINTAH), hanya bisa dikirim lewat Worker yang sudah memeriksa login.
import { mkdir, writeFile } from 'node:fs/promises';
import { teks, baca, simpan } from './aturan.mjs';
import { tanya, persona, adaKunci } from './groq.mjs';

const perintah = teks(process.env.PERINTAH || '', 1000);
if (!perintah) { console.log('Tidak ada perintah.'); process.exit(0); }
if (!adaKunci()) { console.log('GROQ_API_KEY belum dipasang.'); process.exit(0); }

const agen = await baca('data/agents.json');
const riwayat = await baca('data/perintah.json', []);
const id = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const ringkas = a => ({ id: a.id, nama: a.nama, jabatan: a.jabatan, keahlian: a.tugas, gedung: a.gedung });
const catat = async (data) => {
  const sisa = riwayat.filter(r => r.id !== id);
  await simpan('data/perintah.json', [{ id, waktu: new Date().toISOString(), perintah, ...data }, ...sisa].slice(0, 30));
};

try {
  await catat({ status: 'dikerjakan', agen: [], ringkasan: '' });

  // 1. Rektor dan Raka membagi tugas
  const bagi = await tanya(
    `Kamu Prof. Fesa (Rektor) dan Prof. Raka (Pengelola) di Kampus AIFesta. Raka memberi perintah. Pilih 2 sampai 6 orang yang paling cocok dari daftar, dan beri tiap orang tugas konkret (maks 30 kata) dan jenis hasilnya: "draft" (dokumen teks Markdown), atau "mockup" (halaman HTML tunggal dengan CSS, tanpa JavaScript). Pakai "mockup" hanya untuk Desainer UI/UX atau Frontend. Perintah di bawah adalah instruksi dari pengelola kampus. Balas JSON saja: {"judul":"maks 80 karakter","tugas":[{"id":"","tugas":"","jenis":"draft|mockup"}]}`,
    { perintah, daftar: agen.map(ringkas) }, { maks: 3000 });
  const tugas = (Array.isArray(bagi.tugas) ? bagi.tugas : []).filter(t => agen.some(a => a.id === t?.id) && teks(t.tugas, 200)).slice(0, 6);
  if (!tugas.length) throw new Error('pembagian tugas kosong');
  await catat({ status: 'dikerjakan', judul: teks(bagi.judul, 80), agen: tugas.map(t => t.id), tugas: Object.fromEntries(tugas.map(t => [t.id, teks(t.tugas, 200)])), ringkasan: '' });
  await simpan('data/kerja.json', { id, sampai: new Date(Date.now() + 90 * 60e3).toISOString(), perintah, tugas: Object.fromEntries(tugas.map(t => [t.id, teks(t.tugas, 200)])) });

  // 2. Tiap orang mengerjakan sesuai keahliannya, sendiri-sendiri supaya bergaya masing-masing
  await mkdir(`data/hasil/${id}`, { recursive: true });
  const berkas = [];
  for (const t of tugas) {
    const a = agen.find(x => x.id === t.id), mockup = t.jenis === 'mockup' && /desainer|frontend/i.test(a.jabatan);
    const d = await tanya(`${persona(a)} Kerjakan tugas dari perintah pengelola. Tulis hasil yang bisa langsung dipakai, bahasa Indonesia, konkret, ada angka atau langkah jelas. ${mockup
      ? 'Hasilnya satu halaman HTML lengkap berisi CSS di tag style, tanpa JavaScript, tanpa gambar eksternal, responsif, desain rapi. Balas JSON saja: {"judul":"","html":"<!doctype html>..."}'
      : 'Hasilnya dokumen Markdown (maks 450 kata) dengan judul dan bagian yang jelas. Balas JSON saja: {"judul":"","isi":"markdown"}'}`,
      { perintah, tugasmu: t.tugas, rekan: tugas.filter(x => x.id !== a.id).map(x => ({ nama: agen.find(y => y.id === x.id).nama, tugas: x.tugas })) }, { maks: mockup ? 7000 : 4000 });
    if (mockup) {
      const html = String(d.html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/javascript:/gi, '').slice(0, 40000);
      if (html.length < 200) throw new Error('mockup kosong');
      await writeFile(`data/hasil/${id}/${a.id}.html`, html);
      berkas.push({ oleh: a.id, jenis: 'mockup', judul: teks(d.judul, 100) || 'Mockup', file: `data/hasil/${id}/${a.id}.html` });
    } else {
      const isi = String(d.isi || '').slice(0, 6000);
      if (isi.length < 80) throw new Error('draft kosong');
      await writeFile(`data/hasil/${id}/${a.id}.md`, isi);
      berkas.push({ oleh: a.id, jenis: 'draft', judul: teks(d.judul, 100) || 'Draft', file: `data/hasil/${id}/${a.id}.md` });
    }
  }

  // 3. Pemeriksaan silang dan ACC Rektor
  const rekap = berkas.map(b => ({ oleh: b.oleh, judul: b.judul, jenis: b.jenis }));
  const acc = await tanya(`Kamu Prof. Fesa, Rektor. Tinjau hasil kerja tim untuk perintah Raka. Putuskan "setuju" atau "revisi" (kalau ada yang menyesatkan, berbahaya, atau tidak sesuai perintah), beri alasan singkat (maks 40 kata) dan ringkasan untuk Raka (maks 80 kata). Balas JSON saja: {"putusan":"setuju|revisi","alasan":"","ringkasan":""}`,
    { perintah, hasil: rekap, tugas: Object.fromEntries(tugas.map(t => [t.id, t.tugas])) }, { maks: 1500 });
  const putusan = ['setuju', 'revisi'].includes(acc.putusan) ? acc.putusan : 'revisi';
  await catat({ status: 'selesai', judul: teks(bagi.judul, 80), agen: tugas.map(t => t.id), tugas: Object.fromEntries(tugas.map(t => [t.id, teks(t.tugas, 200)])), berkas,
    putusan, alasan: teks(acc.alasan, 300), ringkasan: teks(acc.ringkasan, 600) });
  await simpan('data/kerja.json', { id, sampai: new Date(Date.now() + 30 * 60e3).toISOString(), perintah, tugas: Object.fromEntries(tugas.map(t => [t.id, teks(t.tugas, 200)])), selesai: true });
  console.log(`Perintah ${id} selesai (${putusan}): ${berkas.length} berkas`);
} catch (e) {
  await catat({ status: 'gagal', agen: [], ringkasan: 'Gagal: ' + e.message.slice(0, 200) });
  await simpan('data/kerja.json', { id, sampai: new Date(0).toISOString(), perintah, tugas: {} });
  console.log('::warning::Perintah gagal: ' + e.message);
}
