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
  const B = GEDUNG, emas = '#f1c453';
  const kubah = (b, tinggi) => { const [x, y] = P(b.x + b.w / 2, b.y + b.h / 2, b.t + tinggi); return [x, y]; };
  T(B.masjid.x + 3, B.masjid.y + 2, 4, 3, () => {   // kubah dan menara masjid
    const [x, y] = kubah(B.masjid, 18); g.fillStyle = '#e8c15a'; g.beginPath(); g.ellipse(x, y, 17, 10, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c9a23d'; g.fillRect(x - 17, y - 1, 34, 3); g.fillStyle = emas; g.fillRect(x - 1, y - 16, 2, 8); g.beginPath(); g.arc(x + 1, y - 19, 3, .5, 5.8); g.fillStyle = emas; g.fill();
  });
  T(B.masjid.x + B.masjid.w - 1.4, B.masjid.y + .4, 1.2, 1.2, () => { balok(B.masjid.x + B.masjid.w - 1.4, B.masjid.y + .4, 1.2, 1.2, B.masjid.t - 4, B.masjid.t + 44, '#f1efe4'); balok(B.masjid.x + B.masjid.w - 1.5, B.masjid.y + .3, 1.4, 1.4, B.masjid.t + 44, B.masjid.t + 48, '#1f7a4d'); balok(B.masjid.x + B.masjid.w - 1, B.masjid.y + .8, .4, .4, B.masjid.t + 48, B.masjid.t + 60, emas); });
  T(B.gereja.x + 3, B.gereja.y + 2, 2, 2, () => { balok(B.gereja.x + 3, B.gereja.y + 2.6, 1.4, 1.4, (B.gereja.t + 14), (B.gereja.t + 14) + 26, '#f6f1ea'); balok(B.gereja.x + 3.4, B.gereja.y + 3, .6, .6, (B.gereja.t + 14) + 26, (B.gereja.t + 14) + 44, '#8d99ae'); balok(B.gereja.x + 3.5, B.gereja.y + 3.1, .4, .4, (B.gereja.t + 14) + 44, (B.gereja.t + 14) + 62, '#f8fafc'); balok(B.gereja.x + 3.1, B.gereja.y + 3.1, 1.2, .4, (B.gereja.t + 14) + 54, (B.gereja.t + 14) + 57, '#f8fafc'); });
  T(B.pura.x + 3, B.pura.y + 1.5, 3, 2, () => { for (let i = 0; i < 3; i++) balok(B.pura.x + 3 + i * .45, B.pura.y + 1.7 + i * .45, 3 - i * .9, 1.6 - i * .9, (B.pura.t + 14) + i * 9, (B.pura.t + 14) + i * 9 + 8, i % 2 ? '#3d3329' : '#6b5b4b'); });
  T(B.vihara.x + 2.5, B.vihara.y + 1, 3, 3, () => { for (let i = 0; i < 3; i++) balok(B.vihara.x + 3 + i * .3, B.vihara.y + 1.5 + i * .3, 2 - i * .6, 2 - i * .6, (B.vihara.t + 14) + i * 10, (B.vihara.t + 14) + i * 10 + 9, i % 2 ? '#f1c453' : '#c0392b'); balok(B.vihara.x + 3.9, B.vihara.y + 2.4, .2, .2, (B.vihara.t + 14) + 30, (B.vihara.t + 14) + 44, emas); });
  for (const id of IBADAH_ID) { const b = B[id]; if (malam) { const [x, y] = P(b.x + b.w / 2, b.y + b.h, 0); g.fillStyle = 'rgba(255,214,120,.18)'; g.beginPath(); g.ellipse(x, y - 4, 40, 12, 0, 0, 7); g.fill(); } }
}
