// Suasana dalam ruangan: satu ruang isometrik per gedung.
const RUANG = {
  rektorat: { judul: 'Ruang Rektorat', dinding: '#d9cdea', ubin: ['#8d5f3c', '#97683f'], karpet: '#6b4fbb', isi: ['meja:4,2', 'rak:0,0', 'rak:2,0', 'rapat:4,5', 'tanaman:9,0', 'sofa:0,5'] },
  febh: { judul: 'Ruang Ekonomi, Bisnis & Hukum', dinding: '#efd9c8', ubin: ['#a98363', '#b28c6a'], karpet: '#b5523b', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'meja:1,5', 'meja:4,5', 'meja:7,5', 'rak:0,0', 'papan:4,0', 'tanaman:9,0'] },
  ftkh: { judul: 'Studio Teknologi, Kreatif & Humaniora', dinding: '#cfe0ee', ubin: ['#56627a', '#5d6a83'], karpet: '#2f6f9f', isi: ['meja:1,2', 'meja:4,2', 'meja:7,2', 'kanvas:0,5', 'meja:4,5', 'sofa:7,6', 'server:0,0', 'papan:4,0', 'tanaman:9,0'] },
  talent: { judul: 'Kantor Talent', dinding: '#e6d5ee', ubin: ['#9b7a5a', '#a68464'], karpet: '#8a5a9e', isi: ['meja:4,2', 'papan:2,0', 'sofa:1,5', 'sofa:6,5', 'rak:0,0', 'tanaman:9,0'] },
  rnd: { judul: 'Lab RnD', dinding: '#cfe8df', ubin: ['#c9d3d6', '#d5dee1'], karpet: '#4f7d6d', isi: ['lab:1,3', 'lab:6,3', 'lab:3,6', 'server:0,0', 'server:2,0', 'papan:5,0', 'tanaman:9,0'] }
};
const UKURAN = { meja: [2, 1], rak: [2, 1], rapat: [3, 2], tanaman: [1, 1], sofa: [2, 1], papan: [3, 1], kanvas: [1, 1], server: [1, 1], lab: [3, 1] };
const PERABOT = {
  meja(x, y) {
    balok(x + .1, y + .1, 1.8, .8, 0, 14, '#c49a6c');
    balok(x + .7, y + .25, .7, .12, 14, 27, '#2b2d42');
    kiri(x + .75, y + .25, .6, .12, 16, 25, '#7fe3ff');
    balok(x + .3, y + .55, .3, .25, 14, 17, '#f4f1de');
  },
  rak(x, y) {
    balok(x, y, 2, .7, 0, 46, '#7a5234');
    for (let z = 4; z < 40; z += 13) for (let i = 0; i < 9; i++)
      kiri(x + .1 + i * .2, y, .14, .7, z, z + 7 + i % 3, ['#e76f51', '#2a9d8f', '#e9c46a', '#577590'][(i + z) % 4]);
  },
  rapat(x, y) { balok(x + .2, y + .2, 2.6, 1.6, 0, 13, '#8c5a3c'); balok(x + 1, y + .7, .6, .4, 13, 15, '#f4f1de'); balok(x + 2, y + 1.1, .3, .25, 13, 19, '#e76f51'); },
  tanaman(x, y) {
    balok(x + .3, y + .3, .4, .4, 0, 10, '#c1666b');
    const [a, b] = P(x + .5, y + .5, 20);
    lonjong(a, b, 9, 11, '#2c6e3f'); lonjong(a - 4, b + 3, 6, 7, '#3f9152'); lonjong(a + 4, b - 2, 5, 6, '#57ad67');
  },
  sofa(x, y) { balok(x, y, 2, .3, 0, 22, '#3d5a80'); balok(x, y + .3, 2, .6, 0, 10, '#4f74a8'); balok(x, y + .3, .25, .6, 10, 15, '#3d5a80'); balok(x + 1.75, y + .3, .25, .6, 10, 15, '#3d5a80'); },
  papan(x, y) {
    kiri(x, y - .9, 3, .9, 18, 50, '#8d8f99'); kiri(x + .1, y - .9, 2.8, .9, 20, 48, '#fbfbff');
    for (let i = 0; i < 4; i++) kiri(x + .3, y - .9, 1 + i % 3 * .6, .9, 42 - i * 6, 44 - i * 6, ['#2563c9', '#e76f51', '#2a9d8f', '#333'][i]);
  },
  kanvas(x, y) { balok(x + .45, y + .45, .1, .1, 0, 30, '#8c6d46'); kiri(x + .1, y, .8, .5, 16, 40, '#fffaf0'); kiri(x + .25, y, .25, .5, 22, 32, '#ef6f6c'); kiri(x + .5, y, .25, .5, 26, 36, '#4ea8de'); },
  server(x, y) {
    balok(x + .1, y + .1, .8, .7, 0, 48, '#343a52');
    for (let z = 6; z < 44; z += 6) kiri(x + .2, y + .1, .6, .7, z, z + 2, (z + Math.floor(performance.now() / 400)) % 4 ? '#5ef0a0' : '#ffd166');
  },
  lab(x, y) {
    balok(x, y + .1, 3, .8, 0, 15, '#e8edf0');
    for (const [dx, c] of [[.4, '#5ef0a0'], [1.2, '#c77dff'], [2.2, '#4ea8de']]) {
      balok(x + dx, y + .35, .22, .22, 15, 24, c);
      const [a, b] = P(x + dx + .1, y + .45, 30 + Math.sin(performance.now() / 300 + dx * 4) * 2); lonjong(a, b, 1.5, 1.5, c);
    }
  }
};

function gambarRuang(ctx, id, penghuni, t, malam) {
  pakai(ctx);
  const R = RUANG[id], W = 10, H = 8, tinggi = 74;
  O.x = 150; O.y = tinggi + 14;
  g.clearRect(0, 0, 320, 250);
  // dinding belakang dan jendela
  poli(gelapkan(R.dinding, .92), P(0, 0), P(W, 0), P(W, 0, tinggi), P(0, 0, tinggi));
  poli(gelapkan(R.dinding, .78), P(0, 0), P(0, H), P(0, H, tinggi), P(0, 0, tinggi));
  const langit = malam ? '#1b2250' : '#9fd8ff';
  for (const x of [1.2, 7.8]) { kiri(x - .1, -1, 1.4, 1, 24, 60, '#fffaf0'); kiri(x, -1, 1.2, 1, 27, 57, langit); kiri(x + .57, -1, .06, 1, 27, 57, '#fffaf0'); }
  for (const y of [2, 5]) { kanan(-1, y - .1, 1, 1.4, 24, 60, '#fffaf0'); kanan(-1, y, 1, 1.2, 27, 57, langit); }
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) lantai(x, y, 1.02, 1.02, R.ubin[(x + y) % 2]);
  lantai(2.5, 3.5, 5, 3.5, R.karpet + 'aa');
  balok(-.15, -.15, W + .15, .15, 0, 4, '#5a3921');
  const benda = R.isi.map(s => {
    const [jenis, pos] = s.split(':'), [x, y] = pos.split(',').map(Number), [w, h] = UKURAN[jenis];
    return { x, y, w, h, gambar: () => PERABOT[jenis](x, y) };
  });
  const tempat = [[2, 3.4], [5, 3.4], [8, 3.4], [2.5, 6.6], [6.5, 6.8], [8.5, 5.2], [3.5, 4.6], [1.5, 7.2]];
  penghuni.forEach((a, i) => {
    const [bx, by] = tempat[i % tempat.length], jalan = i % 3 === 2;
    const x = bx + (jalan ? Math.sin(t / 2200 + i) * 1.2 : 0), y = by;
    benda.push({ x: x - .25, y: y - .25, w: .5, h: .5, gambar: () => {
      const [sx, sy] = P(x, y), naik = jalan ? 0 : Math.floor(t / 700 + i) % 2 * .5;
      lonjong(sx, sy, 8, 3.5, '#0004');
      g.drawImage(sprite(a, false, jalan ? 1 + Math.floor(t / 220) % 2 : 0), sx - 12, sy - 37 - naik, 24, 38);
      plakat(a.nama, sx, sy - 42, 6, '#fff', '#151327cc');
    } });
  });
  urutkan(benda).forEach(b => b.gambar());
  if (malam) { g.fillStyle = '#10163a33'; g.fillRect(0, 0, 320, 250); for (const x of [3, 7]) cahaya(...P(x, 4, 40), 70, '#ffd98030'); }
  pakai(cv.getContext('2d'));
}
