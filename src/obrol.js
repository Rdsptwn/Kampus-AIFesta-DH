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
function buatDialog(a, b, konteks) {
  const t = pilihAcak(TEMPLAT[konteks] || TEMPLAT.santai), o = [a, b];
  const isi = s => s.replaceAll('{A}', namaPendek(a)).replaceAll('{B}', namaPendek(b)).replaceAll('{ca}', celetukDari(a)).replaceAll('{cb}', celetukDari(b));
  return t.map(([who, teks, tawar]) => ({ dari: o[who], ke: o[1 - who], teks: isi(teks), tawar: !!tawar }));
}
