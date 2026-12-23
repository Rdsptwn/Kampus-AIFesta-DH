// Penduduk punya agama masing-masing dan menjalankan tradisinya: salat lima waktu dan Jumat di masjid, misa/ibadah Sabtu dan Minggu di gereja,
// sembahyang tri sandhya di pura, puja bakti di vihara. Rumah ibadah ada di Sentra Ibadah di timur kota.
const AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha'], AGAMA_BOBOT = [56, 16, 10, 9, 9];
const RUMAH_IBADAH = { Islam: 'masjid', Kristen: 'gereja', Katolik: 'gereja', Hindu: 'pura', Buddha: 'vihara' };
function agamaDari(a) {
  if (a.agama) return a.agama;
  let h = hashStr(String(a.id || a.nama || 'x')) % 100, i = 0;
  while (h >= AGAMA_BOBOT[i]) { h -= AGAMA_BOBOT[i]; i++; }
  return a.agama = AGAMA[i];
}
const hariIni = () => { const q = QS.get('hari'); if (q) return q === 'minggu' ? 0 : q === 'sabtu' ? 6 : q === 'jumat' ? 5 : 2; return ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 })[FMT_HARI.format(new Date())] ?? 2; };
// jadwal: [jam mulai, jam selesai, nama sesi]
function jadwalIbadah(agama, hari) {
  if (agama === 'Islam') return [[4.6, 5.3, 'subuh'], hari === 5 ? [11.5, 12.8, 'jumat'] : [11.9, 12.5, 'zuhur'], [15.1, 15.7, 'ashar'], [17.9, 18.4, 'maghrib'], [19.0, 19.6, 'isya']];
  if (agama === 'Kristen') return hari === 0 ? [[7, 8.2, 'minggu1'], [9, 10.2, 'minggu2']] : hari === 6 ? [[18, 19, 'sabtuPemuda']] : [];
  if (agama === 'Katolik') return hari === 6 ? [[17, 18.2, 'misaSabtu']] : hari === 0 ? [[8, 9.2, 'misaMinggu']] : [];
  if (agama === 'Hindu') return [[6, 6.5, 'pagi'], [12, 12.4, 'siang'], [18, 18.4, 'sore']];
  if (agama === 'Buddha') return hari === 0 ? [[9, 10.2, 'pujaBakti']] : [[18.2, 18.7, 'sore']];
  return [];
}
// tempat ibadah yang dituju sekarang, atau null (tidak sedang ikut rapat atau dikendalikan pemain)
function ibadahSekarang(a, j) {
  if (a.tipe === 'tamu' || a.kendali || a.rapat || a.dadakan || a.komut || a === tur?.ayu) return null;
  const ag = agamaDari(a), hari = hariIni();
  for (const [m, s, k] of jadwalIbadah(ag, hari)) {
    if (j < m || j >= s) continue;
    const kunci = new Date().toDateString() + k;
    if (a.ibadahSelesai === kunci) return null;
    a.ibadahSelesai = kunci;   // diputuskan sekali per sesi: tiap orang punya peluang hadir sendiri
    return hash(hashStr(kunci + (a.id || a.nama))) % 100 < 85 ? RUMAH_IBADAH[ag] : null;
  }
  return null;
}
const IBADAH_ID = ['masjid', 'gereja', 'pura', 'vihara'];
function ibadahGambar(T, t, malam) {
  const B = GEDUNG, emas = '#f1c453', denyut = .5 + .5 * Math.sin(t / 500);
  // semua hiasan digambar dari petak depan bangunan supaya selalu tampil di atas atap
  const hias = (id, lencana, warna, isi) => {
    const b = B[id], cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    T(cx - .1, b.y + b.h + .9, .2, .2, () => {
      const [x, y] = P(cx, cy, b.t + 16);
      // cahaya penanda yang berdenyut, terlihat dari jauh
      const gl = g.createRadialGradient(x, y - 30, 4, x, y - 30, 120 + denyut * 20); gl.addColorStop(0, warna + (malam ? 'aa' : '66')); gl.addColorStop(1, warna + '00'); g.fillStyle = gl; g.beginPath(); g.arc(x, y - 30, 140, 0, 7); g.fill();
      isi(x, y, cx, cy, b);
      // lencana melayang
      const naik = Math.sin(t / 650 + b.x) * 3, [lx, ly] = P(cx, cy, b.t + 120);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(lx, ly + naik, 13, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = warna; g.stroke();
      g.font = '15px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(lencana, lx, ly + naik + 5.5); g.textAlign = 'left';
    });
  };
  hias('masjid', '☪️', '#22c55e', (x, y, cx, cy, b) => {
    g.fillStyle = '#c9a23d'; g.beginPath(); g.ellipse(x, y + 2, 31, 9, 0, 0, 7); g.fill();
    const kb = g.createLinearGradient(x - 28, y, x + 28, y); kb.addColorStop(0, '#b98a1f'); kb.addColorStop(.45, '#ffe27a'); kb.addColorStop(1, '#c9971f');
    g.fillStyle = kb; g.beginPath(); g.ellipse(x, y, 28, 30, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#fff3b0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x - 7, y - 10, 9, 15, -.4, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
    g.fillStyle = emas; g.fillRect(x - 1.5, y - 40, 3, 12); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x + 2, y - 46, 7, .6, 5.7); g.fill(); g.fillStyle = '#c9a23d'; g.beginPath(); g.arc(x + 5, y - 46, 5.4, .6, 5.7); g.fill();
    for (const [dx, dy] of [[-.4, -.4], [b.w - 1.2, -.4], [-.4, b.h - .8], [b.w - 1.2, b.h - .8]]) { const mx = b.x + dx, my = b.y + dy; balok(mx, my, .8, .8, b.t - 4, b.t + 62, '#fbf7e8'); balok(mx - .1, my - .1, 1, 1, b.t + 62, b.t + 66, '#16a34a'); balok(mx + .25, my + .25, .3, .3, b.t + 66, b.t + 82, emas); }
  });
  hias('gereja', '✝️', '#60a5fa', (x, y, cx, cy, b) => {
    balok(cx - .8, cy - .8, 1.6, 1.6, b.t + 4, b.t + 40, '#fbf8f1'); balok(cx - .6, cy - .6, 1.2, 1.2, b.t + 40, b.t + 70, '#8d99ae'); balok(cx - .4, cy - .4, .8, .8, b.t + 70, b.t + 92, '#e5e7eb');
    const [p, q] = P(cx, cy, b.t + 92); g.fillStyle = '#ffd34d'; g.fillRect(p - 2, q - 28, 4, 30); g.fillRect(p - 9, q - 20, 18, 4); g.fillStyle = '#fff3b0'; g.fillRect(p - .8, q - 27, 1.6, 28);
    for (const dx of [.4, b.w - .9]) balok(b.x + dx, b.y + 4.2, .5, .5, b.t + 2, b.t + 38, '#f6f1ea');
  });
  hias('pura', '🕉️', '#fb923c', (x, y, cx, cy, b) => {
    for (let i = 0; i < 5; i++) balok(cx - 1.7 + i * .3, cy - .9 + i * .18, 3.4 - i * .6, 1.8 - i * .36, b.t + 4 + i * 13, b.t + 14 + i * 13, i % 2 ? '#fbbf24' : '#7c2d12');
    balok(cx - .1, cy - .1, .2, .2, b.t + 70, b.t + 92, emas);
    for (const dx of [-.6, 1]) { balok(b.x + b.w / 2 + dx, b.y + b.h + .3, .6, .6, 0, 40, '#7c2d12'); const [p, q] = P(b.x + b.w / 2 + dx + .3, b.y + b.h + .6, 40); g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(p, q - 12); g.lineTo(p + 7, q); g.lineTo(p - 7, q); g.fill(); }
  });
  hias('vihara', '☸️', '#facc15', (x, y, cx, cy, b) => {
    for (let i = 0; i < 4; i++) balok(cx - 1.4 + i * .3, cy - 1 + i * .25, 2.8 - i * .6, 2 - i * .5, b.t + 4 + i * 14, b.t + 16 + i * 14, i % 2 ? '#fde047' : '#dc2626');
    balok(cx - .08, cy - .08, .16, .16, b.t + 62, b.t + 86, '#facc15');
    for (const [dx, dy] of [[.3, b.h + .3], [b.w - .6, b.h + .3], [b.w / 2, b.h + .5]]) { const [p, q] = P(b.x + dx, b.y + dy, 30 + Math.sin(t / 400 + dx) * 2); g.fillStyle = '#ef4444'; g.beginPath(); g.ellipse(p, q, 4, 6, 0, 0, 7); g.fill(); g.fillStyle = '#facc15'; g.fillRect(p - 3, q - 7, 6, 2); }
  });
  // bendera warna di jalan setapak sentra
  if (!malam) for (let i = 0; i < 10; i++) { const fx = 118.5 + i * 2, [p, q] = P(fx, 91.5, 22 + Math.sin(t / 300 + i) * 1.5); g.fillStyle = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'][i % 5]; g.fillRect(p - 3, q, 6, 5); }
}
