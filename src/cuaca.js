// Cuaca nyata di tempat pengunjung (data Open-Meteo, tanpa kunci). Lokasi diambil dari kolom "Dari mana?" saat masuk (dicari lewat geocoding Open-Meteo),
// kalau tidak ketemu dipakai lokasi perangkat (setelah izin), dan kalau tetap gagal dipakai Tambun, Bekasi. Hujan di sana berarti hujan di kampus.
// Untuk mencoba tampilan: tambahkan ?cuaca=hujan (cerah, berawan, mendung, kabut, gerimis, hujan, lebat, petir, panas) di alamat.
const Cuaca = (() => {
  const TAMBUN = { lat: -6.2625, lon: 107.0535, nama: 'Tambun' };
  let lokasi = TAMBUN, sumber = 'bawaan', janjiIP = null;   // sumber: bawaan, tersimpan, ip (otomatis dari jaringan), asal, perangkat, manual
  try { const t = JSON.parse(localStorage.getItem('lokasiCuaca') || 'null'); if (t && Math.abs(t.lat) <= 90 && Math.abs(t.lon) <= 180 && typeof t.nama === 'string') { lokasi = { lat: +t.lat, lon: +t.lon, nama: t.nama.slice(0, 40) }; sumber = t.sumber === 'manual' ? 'manual' : 'tersimpan'; } } catch {}
  let lapor = null, terakhir = 0, mentah = null;   // lapor: cuaca yang dipilih pengunjung sendiri (berlaku 3 jam)
  try { const t = JSON.parse(localStorage.getItem('kampus.cuacaLapor') || 'null'); if (t && Date.now() < t.sampai) lapor = t; } catch {}
  const laporAktif = () => { if (lapor && Date.now() >= lapor.sampai) lapor = null; return lapor; };
  const urlApi = () => `https://api.open-meteo.com/v1/forecast?latitude=${lokasi.lat}&longitude=${lokasi.lon}&current=temperature_2m,weather_code,cloud_cover,precipitation&timezone=auto`;
  const NAMA = { cerah: 'Cerah', panas: 'Panas terik', berawan: 'Berawan', mendung: 'Mendung', kabut: 'Berkabut', gerimis: 'Gerimis', hujan: 'Hujan', lebat: 'Hujan lebat', petir: 'Hujan petir' };
  const PAKSA = new URLSearchParams(location.search).get('cuaca');
  let kini = { jenis: 'cerah', suhu: null, awan: .1, hujan: 0, nyata: false }, kabar = () => {}, tetes = [], awan = [], kilat = 0, kilatNanti = 0;
  const dariKode = (kode, awanPersen, suhu, curah) => {
    let jenis = awanPersen > 75 ? 'mendung' : awanPersen > 35 ? 'berawan' : suhu >= 32 ? 'panas' : 'cerah';
    if (kode >= 95) jenis = 'petir'; else if (kode === 65 || kode === 82 || kode === 67 || curah >= 4) jenis = 'lebat';
    else if (kode === 63 || kode === 81 || kode === 61 || kode === 80 || kode === 66 || curah >= .7) jenis = 'hujan'; else if (kode >= 51 && kode <= 57) jenis = 'gerimis';
    else if (kode === 45 || kode === 48) jenis = 'kabut';
    if ((jenis === 'gerimis' || jenis === 'hujan' || jenis === 'lebat') && curah < .1) jenis = 'mendung';   // kode hujan tanpa curah hujan: anggap mendung saja, supaya tidak hujan palsu
    if ((jenis === 'gerimis' || jenis === 'hujan' || jenis === 'lebat') && awanPersen < 60) jenis = awanPersen > 35 ? 'berawan' : 'cerah';   // hujan butuh awan tebal; model sering melebih-lebihkan curah saat langit sebenarnya terang
    return jenis;
  };
  function isi(jenis, suhu, nyata) {
    const hujan = { gerimis: .25, hujan: .6, lebat: .95, petir: 1 }[jenis] || 0, awan = { cerah: .05, panas: .05, berawan: .45, kabut: .5, mendung: .8, gerimis: .85, hujan: .9, lebat: 1, petir: 1 }[jenis];
    const baru = { jenis, suhu, awan, hujan, nyata }; const beda = baru.jenis !== kini.jenis; kini = baru; if (beda) kabar(kini);
  }
  async function muat() {
    if (PAKSA && NAMA[PAKSA]) { isi(PAKSA, PAKSA === 'panas' ? 34 : 28, false); return; }
    const lp = laporAktif();
    try {
      const r = await fetch(urlApi(), { cache: 'no-store' }); if (!r.ok) throw 0; const c = (await r.json()).current;
      terakhir = Date.now(); mentah = { kode: c.weather_code, awan: c.cloud_cover, curah: c.precipitation || 0, waktu: c.time };
      isi(lp ? lp.jenis : dariKode(c.weather_code, c.cloud_cover, c.temperature_2m, c.precipitation || 0), Math.round(c.temperature_2m), !lp);
    } catch {
      // gagal membaca: jangan menahan cuaca lama (misalnya hujan semalam). Lewat 40 menit tanpa data, tampilan kembali cerah dan ditandai tidak terbaca.
      if (lp) isi(lp.jenis, kini.suhu, false);
      else if (Date.now() - terakhir > 40 * 60e3 && (kini.nyata || kini.hujan)) { isi('cerah', null, false); kini.basi = true; }
    }
  }
  function lapis(c, t, dt, w, h, siang) {
    const x = kini;
    // warna suasana: mendung membuat kampus lebih suram, panas terik membuat hangat dan berkilau
    if (x.jenis === 'panas' && siang) { c.fillStyle = 'rgba(255,196,80,.10)'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w * .85, 0, 10, w * .85, 0, h * .9); g.addColorStop(0, 'rgba(255,240,170,.35)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    const gelapAwan = x.awan * (x.hujan ? .30 : .18); if (gelapAwan > .02 && x.jenis !== 'panas') { c.fillStyle = `rgba(52,66,92,${gelapAwan})`; c.fillRect(0, 0, w, h); }
    if (x.jenis === 'kabut') { c.fillStyle = 'rgba(225,230,236,.34)'; c.fillRect(0, 0, w, h); }
    // awan yang bergeser
    while (awan.length < 7) awan.push({ x: Math.random() * 1.4 - .2, y: Math.random() * .5, r: .12 + Math.random() * .16, v: .004 + Math.random() * .008 });
    if (x.awan > .3) for (const a of awan) { a.x += a.v * dt / 1000; if (a.x > 1.3) a.x = -.3; const cx = a.x * w, cy = a.y * h, r = a.r * w, g = c.createRadialGradient(cx, cy, r * .1, cx, cy, r); const gl = x.hujan ? '70,82,104' : '235,240,248'; g.addColorStop(0, `rgba(${gl},${x.awan * .38})`); g.addColorStop(1, `rgba(${gl},0)`); c.fillStyle = g; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
    // hujan
    if (x.hujan > 0) {
      const target = Math.round(90 + x.hujan * 420 * Math.min(1, w * h / 900000 + .4)); while (tetes.length < target) tetes.push({ x: Math.random() * (w + 200), y: Math.random() * h, v: .9 + Math.random() * .6, l: 9 + Math.random() * 12 }); tetes.length = Math.min(tetes.length, target);
      c.strokeStyle = `rgba(205,225,250,${.5 + x.hujan * .3})`; c.lineWidth = 1.6; c.beginPath();
      for (const p of tetes) { p.y += p.v * dt * .95; p.x -= p.v * dt * .22; if (p.y > h) { p.y = -20; p.x = Math.random() * (w + 200); } if (p.x < -20) p.x += w + 200; c.moveTo(p.x, p.y); c.lineTo(p.x + p.l * .22, p.y - p.l); }
      c.stroke();
      c.fillStyle = 'rgba(200,225,250,.28)'; for (let i = 0; i < 6 + x.hujan * 14; i++) { const sx = Math.random() * w, sy = h * (.25 + Math.random() * .75); c.beginPath(); c.ellipse(sx, sy, 3 + Math.random() * 3, 1.2, 0, 0, 6.3); c.fill(); }
    }
    // kilat
    if (x.jenis === 'petir') { if (t > kilatNanti) { kilat = 1; kilatNanti = t + 5000 + Math.random() * 9000; setTimeout(() => Suara.petir(), 400 + Math.random() * 900); } }
    if (kilat > .01) { c.fillStyle = `rgba(235,240,255,${kilat * .55})`; c.fillRect(0, 0, w, h); kilat *= Math.pow(.992, dt); }
  }
  const CELETUK = {
    hujan: ['Hujannya awet banget ya.', 'Untung bawa payung.', 'Jalanan licin, hati-hati ya.', 'Hujan gini enaknya ngopi.', 'Suara hujannya bikin ngantuk.', 'Genteng bocor nggak ya?'],
    petir: ['Duh, petirnya bikin kaget!', 'Cabut charger dulu deh, petirnya kenceng.', 'Jangan dekat jendela dulu ya.'],
    mendung: ['Mendung banget, kayaknya mau hujan.', 'Jemuran udah diangkat belum ya?', 'Langitnya gelap, siap-siap payung.'],
    panas: ['Panas banget, butuh es teh.', 'Teriknya nyengat, cari tempat teduh dulu.', 'Minum yang banyak ya, jangan sampai dehidrasi.', 'Kipas anginnya kurang kenceng nih.'],
    kabut: ['Berkabut, jarak pandang pendek.'], cerah: [], berawan: []
  };
  const celetuk = () => { const k = kini.jenis === 'lebat' || kini.jenis === 'gerimis' ? 'hujan' : kini.jenis, d = CELETUK[k] || []; return d.length ? d[Math.floor(Math.random() * d.length)] : null; };
  const label = () => kini.basi ? 'Cuaca belum terbaca' + (lokasi.nama ? ` · ${lokasi.nama}` : '') : (NAMA[kini.jenis] || '') + (kini.suhu != null ? ` ${kini.suhu}°C` : '') + (lokasi.nama ? ` · ${lokasi.nama}` : '');
  function pakaiLokasi(l, s = 'asal') { lokasi = l; sumber = s; try { localStorage.setItem('lokasiCuaca', JSON.stringify({ ...l, sumber: s })); } catch {} kini.basi = false; muat(); }
  // cari kota dari teks (misalnya "Tambun Bekasi"): coba seluruh teks, lalu tiap katanya satu per satu
  async function cariAsal(asal) {
    const q = String(asal || '').trim().slice(0, 60); if (!q || /^(pengelola|staf|raka)$/i.test(q)) return null;
    for (const n of [...new Set([q, ...q.split(/[,\s]+/).filter(k => k.length > 2)])].slice(0, 4)) {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(n)}&count=1&language=id&format=json`), h = (await r.json()).results?.[0];
        if (h && isFinite(h.latitude) && isFinite(h.longitude)) return { lat: h.latitude, lon: h.longitude, nama: String(h.name || n).slice(0, 40) };
      } catch {}
    }
    return null;
  }
  // otomatis, saat halaman dibuka: kota dari isian "Dari mana?" kunjungan lalu didahulukan (itu yang diketik pengunjung sendiri),
  // kalau tidak ada dipakai perkiraan dari jaringan lewat Worker. Perkiraan jaringan diabaikan kalau zona waktunya beda dengan perangkat (biasanya VPN atau relay).
  function otomatis(worker, asal) {
    if (sumber === 'manual') return Promise.resolve(false);
    return janjiIP = (async () => {
      const l = await cariAsal(asal); if (l) { if (sumber !== 'manual') pakaiLokasi(l, 'asal'); return true; }
      if (!worker) return false;
      try {
        const r = await fetch(worker + '/lokasi', { cache: 'no-store', signal: AbortSignal.timeout(5000) }), d = await r.json(), tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (typeof d.lat !== 'number' || typeof d.lon !== 'number' || Math.abs(d.lat) > 90 || Math.abs(d.lon) > 180) return false;
        if (d.tz && tz && d.tz !== tz) return false;
        if (sumber === 'asal' || sumber === 'manual') return false;
        pakaiLokasi({ lat: +d.lat.toFixed(2), lon: +d.lon.toFixed(2), nama: String(d.kota || 'lokasimu').slice(0, 40) }, 'ip'); return true;
      } catch {}
      return false;
    })();
  }
  async function setKota(nama) {
    const q = String(nama || '').trim().slice(0, 60); if (!q) return false;
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=id&format=json`), h = (await r.json()).results?.[0]; if (h && isFinite(h.latitude) && isFinite(h.longitude)) { pakaiLokasi({ lat: h.latitude, lon: h.longitude, nama: String(h.name || q).slice(0, 40) }, 'manual'); return true; } } catch {}
    return false;
  }
  function setLapor(jenis) {
    lapor = jenis && NAMA[jenis] ? { jenis, sampai: Date.now() + 3 * 3600e3 } : null;
    try { if (lapor) localStorage.setItem('kampus.cuacaLapor', JSON.stringify(lapor)); else localStorage.removeItem('kampus.cuacaLapor'); } catch {}
    if (lapor) isi(lapor.jenis, kini.suhu, false); kini.basi = false; muat();
  }
  addEventListener('visibilitychange', () => { if (!document.hidden) muat(); }); addEventListener('online', muat);
  // dari kolom "Dari mana?": cari kotanya, kalau tidak ketemu coba lokasi perangkat
  async function dariAsal(asal) {
    if (janjiIP) await janjiIP; if (sumber === 'manual') return true;
    const l = await cariAsal(asal); if (l) { pakaiLokasi(l, 'asal'); return true; }
    if (sumber === 'ip') return true;
    return new Promise(ok => {
      if (!navigator.geolocation) return ok(false);
      navigator.geolocation.getCurrentPosition(p => { pakaiLokasi({ lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), nama: 'lokasimu' }); ok(true); }, () => ok(false), { timeout: 6000, maximumAge: 3600e3 });
    });
  }
  return { muat, lapis, label, celetuk, dariAsal, otomatis, setKota, setLapor, info: () => ({ lokasi, sumber, mentah, terakhir, lapor: laporAktif() }), nama_: NAMA, lokasi: () => lokasi, kini: () => kini, nama: j => NAMA[j], aturKabar: f => { kabar = f; } };
})();
