// Kereta api: rel membujur utara-selatan di tepi timur kota, memotong jalan raya utama di sebuah perlintasan berpalang.
// Kereta datang bergantian arah, berhenti sebentar di Stasiun Kereta Api, lalu lanjut. Palang turun, lampu berkedip, dan mobil menunggu.
const KRT = { x: REL.x, yStn: 71, panjang: 21, laju: .0085, henti: 9000, palang: 0, k: null, berikut: 0, arahBerikut: 1, xBarat: 211.3, xTimur: 217.7, tutup: false };
const KRT_WARNA = ['#d62828', '#f8f9fa', '#f8f9fa', '#f8f9fa', '#f8f9fa', '#2563eb'];   // lokomotif merah + gerbong putih berpita biru

function keretaUpdate(dt, t) {
  const K = KRT, n = performance.now();
  if (!K.berikut) K.berikut = n + (QS.get('kereta') ? 4000 : 20000 + Math.random() * 20000);
  if (!K.k && n >= K.berikut) { const a = K.arahBerikut; K.k = { y: a > 0 ? -K.panjang / 2 - 2 : H + K.panjang / 2 + 2, arah: a, fase: 'jalan', henti: 0, sudah: false }; }
  const k = K.k;
  if (k) {
    if (k.fase === 'henti') { k.henti -= dt; if (k.henti <= 0) { k.fase = 'jalan'; k.sudah = true; } }
    else {
      const ke = (K.yStn - k.y) * k.arah, dari = (k.y - K.yStn) * k.arah;   // jarak ke stasiun (positif = belum sampai)
      let v = K.laju;
      if (!k.sudah && ke < 14) v *= Math.max(.18, ke / 14); else if (k.sudah && dari < 10) v *= Math.max(.2, dari / 10);
      k.y += k.arah * v * dt;
      if (!k.sudah && ke <= .2) { k.y = K.yStn; k.fase = 'henti'; k.henti = K.henti; }
      if (k.y < -K.panjang - 4 || k.y > H + K.panjang + 4) { K.k = null; K.arahBerikut = -k.arah; K.berikut = n + (QS.get('kereta') ? 8000 : 60000 + Math.random() * 60000); }
    }
  }
  // palang tertutup bila kereta mendekat (±3 detik sebelumnya), sedang melintas, atau baru lewat
  let tutup = false;
  if (K.k) { const lo = K.k.y - K.panjang / 2, hi = K.k.y + K.panjang / 2, a = K.k.arah, depan = 38, belakang = 4; tutup = hi > AVENUE.y0 - (a > 0 ? depan : belakang) && lo < AVENUE.y1 + (a > 0 ? belakang : depan); }
  K.tutup = tutup;
  K.palang = Math.max(0, Math.min(1, K.palang + (tutup ? dt : -dt) / 1400));
}

// satu palang: tiang di trotoar, lengan merah-putih yang turun melintang di satu jalur
function keretaPalang(x, yTiang, arah, t) {
  const K = KRT, sudut = (1 - K.palang) * Math.PI / 2, L = 3, kedip = K.palang > .15 && Math.floor(t / 420) % 2;
  balok(x - .15, yTiang - .15, .3, .3, 0, 9, '#374151');
  for (let i = 0; i < 7; i++) { const s = L * (i + .5) / 7; balok(x - .13, yTiang + arah * s * Math.cos(sudut) - .2, .26, .4, 8 + s * Math.sin(sudut) * 4.2, 9.6 + s * Math.sin(sudut) * 4.2, i % 2 ? '#f8f9fa' : '#dc2626'); }
  for (const dx of [-.28, .28]) { const on = kedip ? dx < 0 : dx > 0; const [a, b] = P(x + dx, yTiang, 10); g.fillStyle = K.palang > .15 && on ? '#ff3b3b' : '#5b1a1a'; g.beginPath(); g.arc(a, b, 2.2, 0, 7); g.fill(); if (K.palang > .15 && on) cahaya(a, b, 14, '#ff3b3b88'); }
}

function keretaGambar(T, t, malam) {
  const K = KRT, x0 = REL.x;
  // rel: kerikil, bantalan, dua batang besi
  for (let y = 0; y < H; y += 4) T(x0 - 1, y, REL.w + 2, 4, () => {
    lantai(x0 - .4, y, REL.w + .8, 4, '#7a7367', .4);
    for (let i = 0; i < 4; i++) balok(x0 - .25, y + i + .35, REL.w + .5, .35, .4, 1.2, '#5b4636');
    balok(x0 + .12, y, .2, 4, .4, 1.8, '#b9bfc9'); balok(x0 + REL.w - .32, y, .2, 4, .4, 1.8, '#b9bfc9');
  });
  // peron dan atap peron
  T(PERON.x, PERON.y, PERON.w, PERON.h, () => {
    balok(PERON.x, PERON.y, PERON.w, PERON.h, 0, 3, '#bdb7a6'); lantai(PERON.x + PERON.w - .45, PERON.y, .25, PERON.h, '#facc15', 3.1);
    for (let y = PERON.y + 2; y < PERON.y + PERON.h; y += 6) { balok(PERON.x + .4, y, .3, .3, 3, 20, '#4b5563'); balok(PERON.x + PERON.w - 1, y, .3, .3, 3, 20, '#4b5563'); }
    balok(PERON.x - .2, PERON.y + 1, PERON.w + .2, PERON.h - 2, 20, 22, '#1d4e89');
  });
  const S = GEDUNG.stasiun; T(S.x + S.w / 2, S.y + S.h + .3, .3, .3, () => kotaPapan(S.x + S.w / 2, S.y + S.h, 'STASIUN', 34));
  // perlintasan: papan lintas di aspal + dua palang
  T(x0 - 1.5, AVENUE.y0, 5, AVENUE.y1 - AVENUE.y0, () => { lantai(x0 - .9, AVENUE.y0, REL.w + 1.8, AVENUE.y1 - AVENUE.y0, '#4a4a4f', .5); for (const dx of [-1.6, REL.w + .8]) for (let i = 0; i < 4; i++) lantai(x0 + dx, AVENUE.y0 + i + .2, .5, .5, '#f8f9fa', .5); });
  T(K.xBarat, AVENUE.y0 - .3, .4, .4, () => keretaPalang(K.xBarat, AVENUE.y0 - .3, 1, t));
  T(K.xTimur, AVENUE.y1 + .3, .4, .4, () => keretaPalang(K.xTimur, AVENUE.y1 + .3, -1, t));
  // kereta
  const k = K.k; if (!k) return;
  const n = 6, p = K.panjang / n;
  for (let i = 0; i < n; i++) {
    const yc = k.y + k.arah * (K.panjang / 2 - p * (i + .5)), y1 = yc - p / 2 + .15;   // i=0 lokomotif di depan
    T(x0 + REL.w + .62, y1, .3, p, () => {   // jejak kecil di sisi timur rel agar gerbong selalu digambar setelah rel
      balok(x0 - .1, y1 + .4, REL.w + .2, p - 1, .4, 2, '#1f2937'); balok(x0 - .2, y1 + .1, REL.w + .4, .25, 1, 14, '#9aa3b2'); if (i) balok(x0 + .5, y1 + 1, 1, p - 2, 16.5, 18, '#e5e7eb');
      balok(x0 - .15, y1, REL.w + .3, p - .3, 1.5, 15, KRT_WARNA[i]); balok(x0 - .15, y1, REL.w + .3, p - .3, 15, 16.5, i ? '#cbd5e1' : '#7f1d1d');
      if (i) { balok(x0 - .16, y1 + .3, REL.w + .32, p - .9, 8, 10, '#2563eb'); for (let j = 0; j < 4; j++) { const wy = y1 + .5 + j * (p - 1.1) / 4; balok(x0 - .17, wy, REL.w + .34, .6, 10.5, 13.5, malam ? '#fde68a' : '#bfdbfe'); } }
      else { balok(x0 - .16, y1 + (k.arah > 0 ? p - 1.5 : .3), REL.w + .32, 1, 8, 13, '#bfdbfe'); const fy = y1 + (k.arah > 0 ? p - .3 : 0); const [a, b] = P(x0 + REL.w / 2, fy + k.arah * .5, 9); g.fillStyle = '#fff7b0'; g.beginPath(); g.arc(a, b, 2, 0, 7); g.fill(); if (malam) cahaya(a, b, 28, '#fff3a088'); }
    });
  }
}
