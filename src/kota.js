// Kawasan timur: parkiran luas, danau taman, gazebo, padang piknik, dan plaza. Semua hanya dekorasi dan ruang terbuka.
function kotaPapan(x, y, teks, z = 20) {
  const [sx, sy] = P(x, y, z); g.font = 'bold 6px sans-serif'; const w = g.measureText(teks).width + 10;
  g.fillStyle = '#fbf3df'; g.fillRect(Math.round(sx - w / 2), sy - 7, Math.round(w), 10); g.fillStyle = '#2d6a4f'; g.textAlign = 'center'; g.fillText(teks, sx, sy + 1); g.textAlign = 'left';
}
function kotaGambar(T, t, malam) {
  // parkiran: aspal, marka, tiang papan nama, dan mobil hias
  for (const L of PARKIR_T) {
    T(L.x, L.y, .01, .01, () => {
      lantai(L.x, L.y, L.w, L.h, '#4f545c', 1); lantai(L.x + .1, L.y + .1, L.w - .2, L.h - .2, '#5d636c', 1);
      for (const by of [L.y, L.y + 5]) for (let i = 0; i <= 9; i++) lantai(L.x + i * 2, by, .07, 3, '#f4f1de', 1);
      lantai(L.x + .5, L.y + 3.9, L.w - 1, .06, '#f4d06f', 1);
    });
    T(L.x + L.w / 2 - 1, L.y + L.h, 2, .3, () => { balok(L.x + L.w / 2 - .05, L.y + L.h, .1, .1, 0, 18, '#4b5563'); kotaPapan(L.x + L.w / 2, L.y + L.h, L.nama, 22); });
  }
  for (const m of MOBIL_PARKIR) T(m.x, m.y, 1.3, 2, () => mobil(m.x, m.y, m.warna, false, m.model));
  // danau taman timur
  const D = DANAU_T;
  T(D.x, D.y, .01, .01, () => {
    lantai(D.x - .5, D.y - .5, D.w + 1, D.h + 1, '#9b8b6e', 1); lantai(D.x, D.y, D.w, D.h, '#3a86c8', 1); lantai(D.x + .5, D.y + .5, D.w - 1, D.h - 1, '#4a9be0', 1);
    for (let i = 0; i < 7; i++) { const u = ((t / 3200) + i * .17) % 1, ex = D.x + 1 + ((i * 37) % 7), ey = D.y + 1 + ((i * 53) % 4) + Math.sin(u * 6.28) * .2; const [a, b] = P(ex, ey, 1); g.strokeStyle = `rgba(255,255,255,${.5 - u * .45})`; g.beginPath(); g.ellipse(a, b, 2 + u * 6, 1 + u * 3, 0, 0, 7); g.stroke(); }
    for (const [lx, ly] of [[126, 41], [130, 43], [128, 44]]) { const [a, b] = P(lx, ly, 1); g.fillStyle = '#3f9e4a'; g.beginPath(); g.ellipse(a, b, 4, 2, 0, 0, 7); g.fill(); g.fillStyle = '#f7a8c4'; g.beginPath(); g.arc(a + 1, b - 1, 1.2, 0, 7); g.fill(); }
  });
  // gazebo di tepi danau
  const G = GAZEBO_T;
  T(G.x, G.y, G.w, G.h, () => {
    lantai(G.x, G.y, G.w, G.h, '#b79b6d', 1);
    for (const [dx, dy] of [[0, 0], [G.w - .2, 0], [0, G.h - .2], [G.w - .2, G.h - .2]]) balok(G.x + dx, G.y + dy, .2, .2, 0, 22, '#7a5234');
    balok(G.x - .2, G.y - .2, G.w + .4, G.h + .4, 22, 25, '#c0392b'); balok(G.x + .3, G.y + .3, G.w - .6, G.h - .6, 25, 29, '#a93226');
    balok(G.x + .3, G.y + G.h - .5, G.w - .6, .25, 0, 6, '#8a6540');
  });
  // plaza tenggara dengan mozaik dan pot besar
  const Q = PLAZA_T;
  T(Q.x, Q.y, .01, .01, () => {
    lantai(Q.x, Q.y, Q.w, Q.h, '#cbbf9f', 1);
    for (let i = 0; i < Q.w; i++) for (let j = 0; j < Q.h; j++) if ((i + j) % 2) lantai(Q.x + i, Q.y + j, 1, 1, '#d9cfb3', 1);
    const [a, b] = P(Q.x + Q.w / 2, Q.y + Q.h / 2, 1); g.fillStyle = '#e6dcc0'; g.beginPath(); g.ellipse(a, b, 34, 17, 0, 0, 7); g.fill(); g.fillStyle = '#b79b6d'; g.beginPath(); g.ellipse(a, b, 22, 11, 0, 0, 7); g.fill();
  });
  T(Q.x + Q.w / 2 - 1, Q.y + Q.h / 2 - 1, 2, 2, () => { balok(Q.x + Q.w / 2 - .6, Q.y + Q.h / 2 - .6, 1.2, 1.2, 0, 4, '#9aa3ad'); lonjong(...P(Q.x + Q.w / 2, Q.y + Q.h / 2, 5), 9, 4.5, '#6ec3ee'); const u = (t / 900) % 1; const [a, b] = P(Q.x + Q.w / 2, Q.y + Q.h / 2, 5 + u * 10); g.fillStyle = `rgba(210,240,255,${1 - u})`; g.beginPath(); g.arc(a, b, 1.6, 0, 7); g.fill(); });
  // tikar piknik di padang
  for (const [x, y, c] of TIKAR_T) T(x, y, 2, 1.4, () => { lantai(x, y, 2, 1.4, c, 1); lantai(x + .1, y + .1, 1.8, 1.2, '#ffffff55', 1); });
}
