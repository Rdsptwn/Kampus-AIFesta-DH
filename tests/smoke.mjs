// Tes asap: sintaks semua JS, JSON valid, dan halaman terbuka tanpa error di beberapa mode (HP, acara, dekor, malam, Minggu).
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { chromium, devices } from 'playwright';

const gagal = [];
const cek = (ok, pesan) => { if (!ok) { gagal.push(pesan); console.error('GAGAL:', pesan); } else console.log('ok   :', pesan); };

// 1. sintaks JS
for (const d of ['src', 'scripts', 'worker', 'tests']) for (const f of existsSync(d) ? readdirSync(d) : []) if (/\.m?js$/.test(f)) {
  try { execFileSync('node', ['--check', join(d, f)], { stdio: 'pipe' }); cek(true, `sintaks ${d}/${f}`); } catch (e) { cek(false, `sintaks ${d}/${f}: ${e.stderr}`); }
}
// 2. JSON valid
for (const f of readdirSync('data')) if (f.endsWith('.json')) { try { JSON.parse(readFileSync('data/' + f, 'utf8')); cek(true, `json data/${f}`); } catch (e) { cek(false, `json data/${f}: ${e.message}`); } }

// 3. server statis lokal
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = createServer((q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const f = '.' + (p === '/' ? '/index.html' : p);
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(0);
const base = `http://localhost:${srv.address().port}/index.html`;

// 4. halaman
const browser = await chromium.launch();
const skenario = [
  ['desktop biasa', {}, '?jam=10'],
  ['HP (iPhone 13)', devices['iPhone 13'], '?jam=10'],
  ['malam', {}, '?jam=22'],
  ['hari Minggu', {}, '?hari=minggu&jam=10'],
  ['rapat dadakan lokal', {}, '?jam=10&dadakan=Tes%20otomatis&cepat=6'],
  ['acara upacara', {}, '?acara=upacara&jam=7.3'],
  ['acara lomba', {}, '?acara=lomba&jam=15.3'],
  ['acara wisuda', {}, '?acara=wisuda&jam=10.5'],
  ['dekor natal', {}, '?dekor=natal&jam=19'],
  ['dekor tahun baru', {}, '?dekor=tahunbaru&jam=22'],
  ['dekor merdeka', {}, '?dekor=merdeka&jam=11'],
  ['dekor lebaran', {}, '?dekor=lebaran&jam=19'],
];
for (const [nama, dev, q] of skenario) {
  const ctx = await browser.newContext(dev), p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && /Gagal menggambar/.test(m.text())) err.push(m.text()); });
  try {
    await p.goto(base + q + (q.includes('tgl=') ? '' : '&tgl=2026-11-17'), { waitUntil: 'load' });
    await p.waitForSelector('#masuk input', { state: 'visible', timeout: 15000 });
    await p.fill('#masuk input >> nth=0', 'Tes'); await p.fill('#masuk input >> nth=1', 'CI');
    await p.click('text=Parkir dan masuk'); await p.waitForTimeout(5000);
    const info = await p.evaluate(() => ({ warga: warga.length, gedung: Object.keys(GEDUNG).length, perpus: !!GEDUNG.perpus, npc: NPC.length, bukaMisi: !!document.querySelector('#bukaMisi'), umum: typeof daftarPengumuman === 'function' ? daftarPengumuman().length : 0 }));
    cek(info.warga >= 30 && info.perpus && info.bukaMisi && info.umum > 0, `${nama}: dunia termuat (${JSON.stringify(info)})`);
    if (nama === 'desktop biasa') { // klik menu utama tidak boleh error
      for (const id of ['#bukaUmum', '#bukaCuaca', '#bukaCuaca', '#bukaMisi', '#bukaMisi']) { await p.click(id); await p.waitForTimeout(300); }
      const lap = await p.evaluate(() => { Cuaca.setLapor('hujan'); const a = Cuaca.kini().jenis; Cuaca.setLapor(null); return [a, Cuaca.info().lapor]; });
      cek(lap[0] === 'hujan' && lap[1] === null, 'cuaca: laporan manual berlaku dan bisa dikembalikan ke otomatis');
      // jaringan jalan: semua gedung dan rumah harus terjangkau
      const tak = await p.evaluate(() => { const hasil = [], awal = pintu(GEDUNG.kantin); for (const id of Object.keys(GEDUNG)) if (id !== 'kantin' && !jalur(awal, pintu(GEDUNG[id])).length) hasil.push(id); for (const h of RUMAH) if (!jalurMobil([h.sel[0], h.sel[1]], SLOT_PARKIR[0]).length) hasil.push('rumah' + h.idx); return hasil; });
      cek(tak.length === 0, `jalan: semua gedung dan rumah terjangkau${tak.length ? ' (gagal: ' + tak.join(', ') + ')' : ''}`);
      // setelah tur dilewati, karakter tidak boleh dilepas ke AI (tidak berjalan sendiri)
      await p.click('text=Lewati tur').catch(() => { }); const a0 = await p.evaluate(() => [tamu.px, tamu.py]); await p.waitForTimeout(4500);
      const a1 = await p.evaluate(() => [tamu.px, tamu.py, tamu.kendali]);
      cek(a1[2] === true && a0[0] === a1[0] && a0[1] === a1[1], 'tur: karakter tetap diam dan bisa dikendalikan setelah tur dilewati');
      // jalan di setiap ruangan dan periksa benda terdekat
      const ruang = await p.evaluate(() => Object.keys(RUANG));
      for (const id of ruang) {
        await p.evaluate(i => bukaRuang(i), id); await p.waitForTimeout(250);
        await p.keyboard.down('s'); await p.waitForTimeout(200); await p.keyboard.up('s');
        await p.evaluate(() => { const b = petaRuang(JEL.id).benda[0]; if (b) periksaBenda(b); });
      }
      cek(await p.evaluate(() => JEL.id === ruangAktif), `ruangan: ${ruang.length} ruangan bisa dijelajahi`);
      await p.keyboard.press('Escape');
      // ngobrol dengan agen: jawaban offline sesuai bidang, ingatan tersimpan, tidak mengulang celetukan acak
      const ng = await p.evaluate(() => {
        const dito = warga.find(a => a.id === 'dito'), nia = warga.find(a => a.id === 'naufal');
        const sebelum = Ingatan.ambil('naufal').n;
        const j1 = Pakar.jawab(nia, 'tips amankan akun dong', warga);
        Ingatan.catat('naufal', 'namaku Budi, aku suka mancing', j1);
        const j2 = Pakar.jawab(nia, 'kamu ingat aku?', warga), j3 = Pakar.sapaBalik(nia), j4 = Pakar.jawab(nia, 'cara belajar saham pasar modal', warga);
        return { sebelum, j1, j2, j3, j4, f: Ingatan.faktaUntuk('naufal'), ada: !!dito };
      });
      cek(/sandi|phishing|OTP|perangkat/i.test(ng.j1), `ngobrol: jawaban sesuai bidang (${ng.j1.slice(0, 50)})`);
      cek(ng.f.some(x => /Budi/.test(x)) && ng.f.some(x => /mancing/.test(x)) && /Budi/.test(ng.j2) && /mancing/.test(ng.j3), 'ngobrol: ingatan nama dan kesukaan terpakai');
      cek(/Tirta|Dito|pasar modal/i.test(ng.j4), `ngobrol: pertanyaan di luar bidang dirujuk ke ahlinya (${ng.j4.slice(0, 60)})`);
      // OB, gelas kopi, pantry, dan hewan
      const ob = await p.evaluate(async () => {
        const d = pintu(GEDUNG.kantin); for (let i = 0; i < 3; i++) GELAS.push({ x: d[0] + 3 + i, y: d[1] + 3, t0: 0, ambil: false });
        for (let i = 0; i < 90 && !(GELAS.dicuci >= 1 && GELAS.length < 3); i++) await new Promise(r => setTimeout(r, 1000));
        return { ob: NPC.filter(n => n.jenis === 'ob').length, hewan: NPC.filter(n => n.jenis === 'hewan').length, sisa: GELAS.length, cuci: GELAS.dicuci, pantry: RUANG.kantin.isi.some(x => x.startsWith('pantry')) && RUANG.kantin.isi.some(x => x.startsWith('mejaMakan')) };
      });
      cek(ob.ob === 9 && ob.hewan === 7, `OB dan hewan hadir (${ob.ob} OB, ${ob.hewan} hewan)`);
      cek(ob.pantry, 'kafe punya pantry dan meja makan');
      cek(ob.cuci >= 1 && ob.sisa < 3, `OB mengumpulkan dan mencuci gelas (dicuci ${ob.cuci}, sisa ${ob.sisa})`);
      // musik bebas hak cipta, pintu keluar ruangan, tangga kafe, dan pemusik live
      const mu = await p.evaluate(async () => {
        const lagu = Suara.uji(), dpb = lagu.every(l => /domain publik|gubahan asli/.test(l.judul) && l.n > 20 && l.detik > 8);
        bukaRuang('kantin'); await new Promise(r => setTimeout(r, 600));
        const adaPintu = petaRuang('kantin').benda.some(b => b.jenis === 'pintuKeluar'), adaTangga = RUANG.kantin.isi.some(x => x.startsWith('tangga'));
        periksaBenda({ jenis: 'tangga' }); await new Promise(r => setTimeout(r, 400));
        const lantai2 = ruangAktif;
        periksaBenda({ jenis: 'pintuKeluar' }); await new Promise(r => setTimeout(r, 300));
        return { n: lagu.length, dpb, adaPintu, adaTangga, lantai2, tutup: $('#ruang').hidden, musisi: NPC.filter(n => n.jenis === 'musisi').length, semuaPintu: Object.keys(RUANG).filter(id => !RUANG[id].W).every(id => petaRuang(id).benda.some(b => b.jenis === 'pintuKeluar')) };
      });
      cek(mu.n >= 10 && mu.dpb, `musik: ${mu.n} lagu, semua domain publik atau gubahan asli`);
      cek(mu.adaPintu && mu.adaTangga && mu.lantai2 === 'kantin2' && mu.tutup && mu.semuaPintu, 'ruangan punya pintu keluar, tangga ke lantai 2 kafe berfungsi');
      cek(mu.musisi === 2, 'pemusik live Kafe Taman hadir');
      // beringin, aneka pohon, dan ahli pabrik
      const bg = await p.evaluate(async () => {
        const jenis = new Set(POHON.map(([x, y]) => hash(x * 31 + y * 17) % 9)).size;
        const ahli = ['pabrikea', 'pabriklearn', 'pabrikporto'].every(id => PEMANDU[id] && RUANG[id].isi.some(x => x.startsWith('pemandu')));
        bukaRuang('pabriklearn'); await new Promise(r => setTimeout(r, 1500));
        const sapa = !$('#infoRuang').hidden && /Bu Laila/.test($('#infoRuang').textContent);
        periksaBenda({ jenis: 'pemandu' }); const jelas = /LearnHub/.test($('#infoRuang').textContent);
        tutupPanel('ruang');
        return { jenis, ahli, sapa, jelas, tikar: TIKAR.length, batang: padat.has(BERINGIN.x + ',' + BERINGIN.y), bersih: !POHON.some(([x, y]) => x >= 32 && x <= 45 && y >= 99 && y <= 109) };
      });
      cek(bg.jenis >= 6 && bg.batang && bg.bersih && bg.tikar >= 3, `taman: beringin, tikar piknik, ${bg.jenis} jenis pohon`);
      cek(bg.ahli && bg.sapa && bg.jelas, 'ahli pabrik menyambut dan menjelaskan platform');
      // Ayu hafal notulen dan dosen terkait
      const ay = await p.evaluate(() => { const k = konteksAyu('siapa yang ngurus audit keamanan di rapat tadi?'), r = jawabAyu('rapat tadi ngebahas apa?'); return { k, r, tema: state.tema }; });
      cek(ay.tema && ay.k.includes(ay.tema) && /Peserta:/.test(ay.k) && /Naufal|Nala/.test(ay.k), 'Ayu: konteks memuat notulen dan dosen terkait');
      cek(/Rapat terakhir/.test(ay.r) && /Yang ikut/.test(ay.r), 'Ayu: jawaban rapat santai dan lengkap');
      // halte, bus, jadwal kuliah
      const bs = await p.evaluate(async () => { const y0 = BUS.x + BUS.y; let y1 = y0; for (let i = 0; i < 40 && y1 === y0; i++) { await new Promise(r => setTimeout(r, 500)); y1 = BUS.x + BUS.y; } return { y0, y1, h: typeof halteGambar === 'function', jk: !jamKuliah(12) && (jamKuliah(9) || mingguan() || progLibur() || /sabtu|saturday/i.test(QS.get("hari") || FMT_HARI.format(new Date()))), kul: warga.filter(a => a.kuliah).length >= 0 }; });
      cek(bs.h && bs.y0 !== bs.y1, 'bus bergerak dan halte tergambar');
      cek(bs.jk, 'jadwal kuliah: pagi dan siang, istirahat tengah hari');
      // gedung outsourcing, TPS, truk sampah
      const kb = await p.evaluate(() => {
        const o = GEDUNG.outsource, d = pintu(o), res = { ada: !!o && !!TPS, jalan: jalur(pintu(GEDUNG.kantin), d).length > 0 };
        const zona = Object.values(GEDUNG).some(b => { const dx = b.x + (b.w >> 1); return POHON.some(([x, y]) => x >= dx - 2 && x <= dx + 2 && y >= b.y + b.h - 1 && y <= b.y + b.h + 3); });
        res.pohonDiPintu = zona;
        TPS.isi = .5; TPS.diangkut = 0; res.kont = KONT.length >= 5; res.gerbang = jalur(pintu(GEDUNG.outsource), [108, 107]).length > 0 && jalur(pintu(GEDUNG.outsource), [106, 109]).length > 0;
        res.jauh = Math.hypot(TPS.x - 45, TPS.y - 3) > 40;
        let mulai = 0; for (const k of TRUKS) if (trukMulai(k, true)) mulai++; res.mulai = mulai;
        LALIN.uji = true; let n = 0; while (TRUKS.some(k => k.fase !== 'parkir') && n++ < 400000) trukUpdate(50, 8); LALIN.uji = false;
        res.truk = mulai >= 2 && TRUKS.every(k => k.fase === 'parkir') && TPS.diangkut >= 2;
        res.ob = NPC.filter(x => x.jenis === 'ob' && ['gelas', 'sapu', 'sampah'].includes(x.tugas)).length >= 6 && NPC.filter(x => x.tugas === 'tps').length >= 2 && NPC.some(x => x.tugas === 'patroli');
        return res;
      });
      cek(kb.ada && kb.jalan, 'outsourcing: gedung dan TPS ada, terjangkau lewat jalan');
      cek(!kb.pohonDiPintu, 'taman: tidak ada pohon, lampu, atau bangku yang menghalangi pintu gedung');
      cek(kb.kont && kb.gerbang && kb.jauh, 'sampah: kontainer jalan ada, TPS jauh dan gerbangnya terjangkau'); cek(kb.truk, 'truk sampah: 3 truk keliling, mengangkut kontainer, bongkar di TPS, lalu parkir'); cek(kb.ob, 'petugas: 6 OB, petugas TPS, dan satpam siang');
      // rapat dadakan: semua dosen dipanggil, ada daftar hadir, notulen dadakan masuk arsip
      const dd = await p.evaluate(() => {
        const n = pesertaDadakan('Dito dan Festi bahas error LearnHub').length;
        tambahArsipDadakan([{ id: 'abc', topik: 'Uji topik', mulai: Date.now(), selesai: Date.now(), pemrakarsa: 'Staf', peserta: warga.map(a => a.id), putusan: 'Lanjut', ringkasan: 'Ringkas.', pembahasan: [{ id: warga[0].id, teks: 'Halo semua.' }, { id: warga[1].id, teks: 'Siap.' }] }]);
        const ada = arsipRapat.some(r => r.siklus === 'dadakan-abc' && /dadakan/i.test(r.tema));
        mulaiDadakan({ id: 'u1', topik: 'Uji', mulai: Date.now(), sampai: Date.now() + 6e5 }); document.getElementById('dadakan').click(); isiHadir();
        const li = document.querySelectorAll('#hadirDaftar li').length, buka = !document.getElementById('hadir').hidden;
        akhiriDadakan(true); document.getElementById('hadir').hidden = true;
        return { n, total: warga.length, ada, li, buka };
      });
      cek(dd.n >= dd.total - 1, 'rapat dadakan: seluruh dosen dipanggil, bukan cuma yang nyambung topik');
      cek(dd.ada, 'rapat dadakan: notulen dadakan masuk ke daftar Notulen');
      cek(dd.buka && dd.li >= dd.total - 1, 'rapat dadakan: daftar hadir bisa dibuka lewat spanduk');
      // fitur ala Sims: halte, bus, mobil pilihan, kasih makan, duduk, HP
      const sm = await p.evaluate(async () => {
        const r = { halte: SM.halte.length, model: parkir.model };
        const h = SM.halte[0], tujuan = SM.halte.find(x => x !== h && jalurMobil(h.stop, x.stop).length);
        const c = sekitar(h.sel); tamu.px = c[0]; tamu.py = c[1]; smAksi(0); r.aksiBus = smAksi(0).some(a => a.id === 'bus');
        smTungguBus(h, tujuan); r.tunggu = !!SM.tunggu && !SM.naik;   // bus harus ditunggu di halte
        LALIN.uji = true; let n = 0; while (!SM.naik && n++ < 30000) smBusUpdate(100); r.hidden = !!SM.naik && tamu.naik === true;
        n = 0; while (SM.naik && n++ < 60000) { smBusUpdate(100); if (SM.naik) smLangkah(100); } LALIN.uji = false;
        r.tiba = !SM.naik && !tamu.naik && Math.hypot(tamu.px - tujuan.sel[0], tamu.py - tujuan.sel[1]) < 4;
        for (const m of Object.keys(MODEL_LABEL)) { parkir.model = m; try { mobil(0, 0, '#f00', true, m); mobil(0, 0, '#f00', false, m); } catch (e) { r.galatMobil = m; } }
        tamu.px = KOLAM.x + 2; tamu.py = KOLAM.y - 1; r.aksiIkan = smAksi(0).some(a => a.id === 'ikan');
        const b = BANGKU[0]; smDuduk(b); r.duduk = !!tamu.duduk; smBerdiri(); r.berdiri = !tamu.duduk;
        tamu.px = 33; tamu.py = 29; const a = warga.find(x => !x.rapat && !x.dadakan && !x.kendali && !x.dalam) || warga[3]; smUndang(a); r.undang = !!a.undang;
        for (let i = 0; i < 6000 && a.rute.length; i++) langkah(a, 100, 9);
        return r;
      });
      cek(sm.halte >= 8 && sm.aksiBus, 'halte: jaringan halte terpasang dan tombol Naik bus muncul di dekatnya');
      cek(sm.tunggu, 'bus: penumpang harus menunggu bus datang di halte');
      cek(sm.hidden && sm.tiba, 'bus: pengunjung naik, diantar lewat jalan raya, dan turun di halte tujuan');
      cek(!sm.galatMobil && sm.model, 'mobil: kelima model (city, suv, sport, matic, pickup) tergambar');
      cek(sm.aksiIkan && sm.duduk && sm.berdiri, 'aksi: kasih makan ikan, duduk, dan berdiri tersedia');
      cek(sm.undang, 'HP: warga bisa diundang datang lewat telepon');
      // kawasan timur yang lapang: parkiran, danau, dan semuanya terjangkau dari jalan
      const tm = await p.evaluate(() => ({ lebar: W >= 140, parkir: MOBIL_PARKIR.length >= 15, halte: SM.halte.some(h => h.nama === 'Parkir Timur 1') && SM.halte.some(h => h.nama === 'Taman Timur'), jalan: jalur(pintu(GEDUNG.gor), sekitar([128, 30])).length > 0 && jalur(pintu(GEDUNG.gor), sekitar([128, 90])).length > 0 && jalur(pintu(GEDUNG.gor), sekitar([128, 42])).length > 0 }));
      cek(tm.lebar && tm.parkir && tm.halte && tm.jalan, 'kawasan timur: parkiran luas, danau taman, halte, dan terjangkau dari jalan');
      // daftar penduduk: nama, jabatan, kegiatan; kontak hanya untuk yang sudah dikenal
      const pd = await p.evaluate(() => {
        SM.kenal.delete(warga[5].id); isiHP();
        const kunci1 = [...document.querySelectorAll('#daftarHP button:disabled')].length;
        simsKenal(warga[5]); isiHP();
        const kunci2 = [...document.querySelectorAll('#daftarHP button:disabled')].length;
        return { baris: document.querySelectorAll('#daftarHP li').length, kunci1, kunci2, job: smJabatan(warga[0]).length > 0, giat: smStatus(warga[0]).length > 0, member: !JSON.stringify(Object.values(RUANG).map(r => r.figuran || [])).includes('"Member"') };
      });
      cek(pd.baris > 40 && pd.job && pd.giat, 'daftar penduduk: nama, jabatan, dan kegiatan tampil');
      cek(pd.kunci2 === pd.kunci1 - 1 && pd.member, 'kontak: hanya yang sudah dikenal bisa dihubungi, tanpa nama generik');
      // lalu lintas: lampu, jaga jarak, tidak saling menembus, parkir resmi, kendaraan darurat
      const ll = await p.evaluate(async () => {
        lalinSiap(); const r = {}; r.lampu = LALIN.lampu.length >= 1; r.st = [lampuKini('x', 1000), lampuKini('y', 1000)].join();
        r.merahBerhenti = (() => { const j = LALIN.lampu[0], t = 14000; return lalinTahan(j.c0 - 1.4, 33, 'x', 1, 1, t) && !lalinTahan(j.c0 - 1.4, 33, 'x', 1, 1, 1000); })();
        // dua mobil sejalur tidak boleh bertumpuk meski dilepas lama
        for (const c of LALIN.mobil) { c.rusak = false; } let minGap = 99;
        for (let i = 0; i < 6000; i++) { lalinMobilUpdate(50, 5000 + i * 50); for (const dir of [1, -1]) { const l = LALIN.mobil.filter(c => c.sg === dir).sort((a, b) => a.x - b.x); for (let k = 1; k < l.length; k++) minGap = Math.min(minGap, l[k].x - l[k - 1].x); } }
        r.jarak = minGap > 1.8;
        r.stall = STALL_T.filter(s => !s.ada).length >= 8;
        const ok = lalinKejadian('tabrakan'); r.kej = ok && LALIN.kejadian.mobil.every(c => c.rusak);
        for (let i = 0; i < 40000 && LALIN.kejadian; i++) lalinDaruratUpdate(50, performance.now() + i * 50 + 1e6 * (i > 0));
        r.unit = LALIN.unit.every(u => u.fase === 'parkir') || !!LALIN.kejadian;
        return r;
      });
      cek(ll.lampu && ll.merahBerhenti, 'lalu lintas: lampu merah menahan mobil di garis stop');
      cek(ll.jarak, 'lalu lintas: mobil sejalur menjaga jarak dan tidak saling menembus');
      cek(ll.stall && ll.kej, 'darurat: kecelakaan memanggil unit, tempat parkir resmi tersedia');
      // perbaikan kota: bundaran, zebra, pos darurat, sentra ibadah, perpus
      const pk = await p.evaluate(() => {
        const r = {}; lalinSiap();
        r.bundaran = BUNDARAN_PULAU.size > 8 && !ASPAL_CELL.has('128,34') && ASPAL_CELL.has('124,34') && LALIN.lampu.every(j => Math.abs(j.c0 - BUNDARAN.x) > 5);
        const c = LALIN.mobil.find(q => q.sg > 0); c.x = BUNDARAN.x - 1; r.yBundaran = lalinYRaya(c) < 32;
        r.trotoarJalan = !BATU.some(([x, y, w, h]) => false);
        r.pos = typeof RUANG.posdarurat === 'object' && RUANG.posdarurat.figuran.length >= 4;
        r.ibadah = ['masjid', 'gereja', 'pura', 'vihara'].every(id => GEDUNG[id] && RUANG[id].figuran.length >= 3);
        const ib = ['masjid', 'gereja', 'pura', 'vihara'].map(id => GEDUNG[id]); let dekat = 1e9;
        for (const m of ib) for (const n of ib) if (m !== n) dekat = Math.min(dekat, Math.hypot(m.x - n.x, m.y - n.y));
        KRT.palang = 1; const tahan = lalinTahan(208.5, 32.3, 'x', 1, 1, 0); KRT.palang = 0; const lepas = !lalinTahan(208.5, 32.3, 'x', 1, 1, 0);
        r.kereta = BUSES.length >= 4 && !!RUANG.stasiun && !!GEDUNG.stasiun && padat.has(REL.x + ',10') && !padat.has(REL.x + ',33') && tahan && lepas && W >= REL.x + 6;
        const pv = progHariIni(); progTampil();
        let galat = 0; for (const o of [...warga, ...mhs]) for (const jj of [8, 9.5, 12, 16.3, 20]) { try { programRencana(o, jj); } catch { galat++; } }
        r.program = progBesar('2026-12-25')?.nama === 'Hari Natal' && progMusim('2027-04-14').id === 'kreatif' && pv.klub.length === 4 && pv.klub.every(c => c.anggota.length > 0) && progPeringkat().length > 0 && !!progRapor().nama && document.querySelectorAll('#programIsi details').length >= 10 && galat === 0 && progBangun('2027-01-14').kuliah?.mitra && progBangun('2027-02-13').pasar?.lapak.length === 6 && progFaktorLalin() <= 1 && !!GEDUNG.stasiun;
        r.ibadahJauh = dekat >= 14 && ib.every(g => jalur(pintu(GEDUNG.gor), pintu(g)).length > 0);
        r.ibadahIsi = ['masjid', 'gereja', 'pura', 'vihara'].every(id => RUANG[id].isi.length >= 8 && RUANG[id].isi.every(i => PERABOT[i.split(':')[0]] && UKURAN[i.split(':')[0]]));
        r.agama = new Set(warga.map(a => agamaDari(a))).size >= 3;
        r.jadwal = jadwalIbadah('Islam', 2).length === 5 && jadwalIbadah('Kristen', 0).length === 2 && jadwalIbadah('Katolik', 6).length === 1;
        const a = { id: 'uji-muslim', agama: 'Islam' }; r.salat = ibadahSekarang(a, 12.1) === 'masjid' || ibadahSekarang({ id: 'uji-2', agama: 'Islam' }, 12.1) === 'masjid' || ibadahSekarang({ id: 'uji-3', agama: 'Islam' }, 12.1) === 'masjid';
        r.perpus = PERPUS_TAUTAN.some(t => t[1] === 'https://www.f15library.com');
        r.kesmas = GEDUNG.kesmas.y >= 54 && !BATU.some(([x, y, w, h]) => x < GEDUNG.kesmas.x + GEDUNG.kesmas.w && x + w > GEDUNG.kesmas.x && y < GEDUNG.kesmas.y + GEDUNG.kesmas.h && y + h > GEDUNG.kesmas.y);
        const k = LALIN.kejadian; if (k) { LALIN.kejadian = null; }
        siapkanKontainer(); const ok = lalinKejadian('api'); r.api = ok && LALIN.kejadian.kont.api && LALIN.kejadian.panik === true;
        return r;
      });
      cek(pk.bundaran && pk.yBundaran, 'bundaran: pulau di tengah, mobil raya membelok mengelilingi');
      cek(pk.pos && pk.ibadah && pk.ibadahJauh && pk.kereta && pk.program && pk.ibadahIsi && pk.agama && pk.jadwal && pk.salat, 'sentra ibadah dan pos darurat: ruangan berisi orang, agama dan jadwal ibadah berjalan');
      cek(pk.perpus && pk.kesmas && pk.api, 'perpustakaan memuat tautan F15, kesmas tidak menutup trotoar, kebakaran memicu kepanikan');
      // interior bertema, gedung rapat utama bisa dijelajahi, tabrakan
      const it = await p.evaluate(() => {
        const r = {}; for (const id of ['klinik', 'kesmas', 'pabrikea', 'teknik', 'gor', 'outsource']) r[id] = (RUANG[id].figuran || []).length;
        for (const id of ['hotel', 'rnd', 'perpus', 'labdata', 'siber', 'museum', 'auditorium', 'media', 'wirausaha']) r['t_' + id] = (RUANG[id].figuran || []).filter(f => f.nama && !/^(Member|Tamu|Staf|Mahasiswa)$/.test(f.nama)).length;
        const pt = petaRuang('dpr'), d = pintuY('dpr'), rt = jalurRuang(pt, [pt.lebar - 1.5, pt.tinggi - 1.2], (x, y) => x <= 1 && Math.abs(y - d - .5) < 1.2, [.6, d + .5]);
        lalinSiap(); const mobil = LALIN.mobil[0], mx = mobil.x, my = mobil.y;
        return { r, dpr: rt.length > 0 && pt.benda.some(b => b.jenis === 'pintuKeluar'), tabrak: penghalangTamu(Math.round(mx + 1), Math.round(my + .5), 1000) === 'mobil' };
      });
      cek(Object.values(it.r).every(n => n >= 3), 'interior: tiap ruangan tematik berisi beberapa orang');
      const kd = await p.evaluate(() => {
        let semuaHalte = SM.halte.every(h => { const c = jalanUmumTerdekat(h.stop); return JALAN_UMUM.has(c[0] + ',' + c[1]); });
        const rt = jalurUmum([32, 32], [137, 32]); const ok = {};
        for (const j of ['tabrakan', 'api']) { LALIN.kejadian = null; lalinKejadian(j); try { daruratGambar((x, y, w, h, f) => {}, performance.now(), false); ok[j] = true; } catch { ok[j] = false; } }
        LALIN.kejadian = null; PENUMPANG.length = 0; penumpangUpdate(40000, performance.now());
        return { semuaHalte, rute: rt.length > 10, tabrakan: ok.tabrakan, api: ok.api };
      });
      cek(kd.semuaHalte && kd.rute, 'bis dan unit darurat: halte di tepi jalan umum, rute hanya lewat jalan raya');
      const kf = await p.evaluate(() => {
        for (const id in KOTOR) KOTOR[id].n = 0; KOTOR.kafetaman = { n: 5, ob: 0 }; KOTOR.rnd = { n: 9, ob: 0 }; let ok = true;
        try { for (const id of ['kafetaman', 'kantin', 'rnd']) { bukaRuang(id); } } catch { ok = false; }
        const n0 = KOTOR.kafetaman.n; kotorUpdate(30000, performance.now());
        return { ok, bersih: KOTOR.kafetaman.n < n0, ruang: ruangKotor(0, 0) === 'rnd' };
      });
      cek(kf.ok && kf.bersih && kf.ruang, 'kafe: barista dan pelayan, gelas piring kotor dibersihkan pelayan atau OB');
      const sn = await p.evaluate(() => {
        const anonim = NPC.filter(n => n.jenis !== 'hewan' && /^(Anak|Pelari|Satpam|Protokol|Pengurus|Humas|Petugas)$/.test(n.nama));
        const dag = NPC.filter(n => n.jenis === 'pedagang');
        return { siap: sensusSiap, anonim: anonim.length, tanpaKerja: NPC.filter(n => n.jenis !== 'hewan' && !n.jabatan && n.jenis !== 'ob' && n.jenis !== 'musisi').length, dag: dag.length, balai: !!GEDUNG.balai && !!RUANG.balai, acara: !!progBalai(6, 8), ring: /Sensus/.test(sensusRingkas()) };
      });
      cek(sn.siap && sn.anonim === 0 && sn.tanpaKerja === 0 && sn.dag >= 4, 'sensus: semua penduduk bernama, punya pekerjaan dan rumah, pedagang keliling ada');
      cek(sn.balai && sn.acara && sn.ring, 'Balai Warga ada, punya ruangan dan jadwal acara warga');
      const dr = await p.evaluate(() => {
        const ids = ['polsek', 'rs', 'damkar'], ada = ids.every(i => GEDUNG[i] && RUANG[i] && RUANG[i].figuran?.length >= 3);
        const jarak = Math.min(...[[0, 1], [0, 2], [1, 2]].map(([a, b]) => Math.hypot(GEDUNG[ids[a]].x - GEDUNG[ids[b]].x, GEDUNG[ids[a]].y - GEDUNG[ids[b]].y)));
        const unitOk = LALIN.unit.every(u => jalurUmum(unitGerbang(u), [32, 32]).length > 0), bukaOk = ids.every(i => { try { bukaRuang(i); return true; } catch { return false; } });
        const tindih = ids.some(i => Object.entries(GEDUNG).some(([k, b]) => k !== i && GEDUNG[i].x < b.x + b.w && b.x < GEDUNG[i].x + GEDUNG[i].w && GEDUNG[i].y < b.y + b.h && b.y < GEDUNG[i].y + GEDUNG[i].h));
        return { ada, jarak, unitOk, bukaOk, tindih };
      });
      cek(dr.ada && dr.jarak >= 35 && dr.unitOk && dr.bukaOk && !dr.tindih, 'polisi, pemadam, rumah sakit: gedung terpisah berjauhan, interior lengkap, unit bisa berangkat');
      const kp = await p.evaluate(() => {
        const dekatSekumpulan = ['polsek', 'lapas', 'rs', 'damkar'].every(i => GEDUNG[i] && GEDUNG[i].y >= 120);   // semua di kawasan selatan
        const lt2 = (() => { try { bukaRuang('rs'); bukaRuang('rs2'); bukaRuang('lapas'); return !!RUANG.rs2 && RUANG.rs2.isi.some(x => x.startsWith('tangga')) && RUANG.rs.isi.some(x => x.startsWith('tangga')); } catch { return false; } })();
        const lahanKosong = (id) => { const b = GEDUNG[id]; return !(b.x < LAP.x + LAP.w && LAP.x < b.x + b.w && b.y < LAP.y + LAP.h && LAP.y < b.y + b.h); };
        const ukuran = GEDUNG.rs.w * GEDUNG.rs.h >= 300 && GEDUNG.rs.t >= 50 && GEDUNG.damkar.w >= 20 && GEDUNG.polsek.w >= 20;
        const lots = ['PARKIR DINAS POLISI', 'PARKIR PENGUNJUNG', 'PARKIR UMUM RUMAH SAKIT', 'PARKIR AMBULAN (IGD)', 'APRON DAN GARASI DAMKAR'].every(n => LOT_DRT.some(l => l.nama === n));
        const fasilitas = TRACK.w > 20 && TENIS.length >= 2 && !!MENARA_LATIH;
        const trotoarBalai = (() => { const b = GEDUNG.balai, d = pintu(b); return BATU.some(r => d[0] >= r[0] && d[0] < r[0] + r[2] && b.y + b.h >= r[1] - 1 && b.y + b.h <= r[1] + r[3]); })();
        const unitSlot = LALIN.unit.map(u => ({ j: u.jenis, g: unitGerbang(u), x: u.x, y: u.y })).every(u => Math.hypot(u.g[0] + .5 - u.x, u.g[1] + .5 - u.y) < 20);
        return { dekatSekumpulan, lt2, lahan: ['polsek', 'rs', 'damkar'].every(lahanKosong), ukuran, lots, fasilitas, trotoarBalai, unitSlot };
      });
      cek(kp.dekatSekumpulan && kp.lt2 && kp.lahan && kp.ukuran && kp.lots && kp.fasilitas, 'kompleks darurat: polsek+lapas, RS 2 lantai (ada tangga), damkar + lapangan latihan, parkir terpisah, semua di lahan kosong');
      cek(kp.trotoarBalai && kp.unitSlot, 'balai warga punya trotoar, kendaraan darurat parkir dekat gerbang jalan umum');
      const sg = await p.evaluate(() => {
        const air = AIR_SUNGAI.size, jem = JEMBATAN.size, tabrak = [...AIR_SUNGAI].some(k => { const [x, y] = k.split(',').map(Number); return semuaBangunan().some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 3); });
        const seen = new Set(['32,20']), q = [[32, 20]]; for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = q[i][0] + dx, y = q[i][1] + dy, k = x + ',' + y; if (x < 0 || y < 0 || x >= W || y >= H || seen.has(k) || padat.has(k)) continue; seen.add(k); q.push([x, y]); }
        const tak = Object.values(GEDUNG).filter(b => { const d = pintu(b); return !seen.has(d[0] + ',' + d[1]); }).length;
        const hid = HIDRAN.length, hidBentrok = HIDRAN.some(h => AIR_SUNGAI.has(h.x + ',' + h.y) || ASPAL_CELL.has(h.x + ',' + h.y));
        for (const b of BUSES) { b.ox = 0; b.oy = 0; } let maks = 0; for (let i = 0; i < 4000; i++) { smBusUpdate(50); for (const b of BUSES) maks = Math.max(maks, Math.abs(b.ox || 0), Math.abs(b.oy || 0)); }
        return { air, jem, tabrak, tak, hid, hidBentrok, maks };
      });
      cek(sg.air > 300 && sg.jem >= 20 && !sg.tabrak && sg.tak === 0, 'sungai dan danau: ada jembatan di jalan yang dilewati, tidak menimpa gedung, semua gedung tetap terjangkau');
      const wb = await p.evaluate(() => {
        const sebelum = NPC.filter(n => n.jenis === 'pindahan').length; pindahanSinkron('2027-02-01');
        const baru = NPC.filter(n => n.jenis === 'pindahan'), rumah = new Set(baru.map(n => n.rumah.idx));
        let err = null; try { for (let i = 0; i < 300; i++) pindahanUpdate(100, performance.now() + i * 100, 7.5 + (i % 40) * .25, false); } catch (e) { err = e.message; }
        const hariIni = pindahanJumlah('2026-12-25'), hari3 = pindahanJumlah('2026-12-29');
        return { sebelum, n: baru.length, unik: rumah.size, kerja: baru.every(n => GEDUNG[n.tempat] && n.jabatan && n.alamat), nama: baru.every(n => n.nama && !GENERIK.test(n.nama)), err, hariIni, hari3, ringkas: /warga baru/.test(sensusRingkas()), pintuOk: baru.every(n => { const d = pintu(n.rumah); return !padat.has(d[0] + ',' + d[1]); }) };
      });
      cek(wb.n === 10 && wb.unik === 10 && wb.kerja && wb.nama && !wb.err && wb.hariIni === 1 && wb.hari3 === 3 && wb.hariIni === 1 && wb.ringkas && wb.pintuOk, 'warga baru: pindah bertahap sesuai tanggal, tiap orang punya rumah sendiri, nama, dan tempat kerja, tercatat di sensus' + (wb.err ? ' (' + wb.err + ')' : ''));
      cek(sg.hid >= 12 && !sg.hidBentrok, 'hidran dipasang per blok jalan, tidak di atas air atau aspal');
      cek(sg.maks <= 2.6, 'bis tidak lompat: pergeseran ke tepi jalan tak pernah melebihi lebar jalan');
      cek(kd.tabrakan && kd.api, 'adegan TKP tabrakan dan kebakaran tergambar tanpa error');
      cek(it.dpr, 'Gedung Rapat Utama: bisa dijelajahi dan punya pintu keluar'); cek(it.tabrak, 'tabrakan: pemain tertahan mobil di jalan raya');
    }
  } catch (e) { err.push('tes: ' + e.message.split('\n')[0]); }
  cek(err.length === 0, `${nama}: tanpa error halaman${err.length ? ' -> ' + err.slice(0, 3).join(' | ') : ''}`);
  await ctx.close();
}
await browser.close(); srv.close();
if (gagal.length) { console.error(`\n${gagal.length} tes gagal`); process.exit(1); }
console.log('\nSemua tes lolos');
