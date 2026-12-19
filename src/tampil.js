// Penampil hasil kerja: Markdown aman, presentasi slide (grafik, ikon piksel, tautan), dan unduhan (HTML, PPTX).
// Semua dibangun lewat DOM (tidak ada innerHTML dari keluaran AI), tautan hanya https.
const Tampil = (() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, teks, kelas) => { const e = document.createElement(tag); if (teks != null) e.textContent = teks; if (kelas) e.className = kelas; return e; };
  const sv = (tag, att = {}, anak = []) => { const e = document.createElementNS(SVGNS, tag); for (const k in att) e.setAttribute(k, att[k]); for (const a of anak) e.append(a); return e; };
  const aman = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
  const tautan = (teks, url) => { const a = el('a', teks); a.href = aman(url) || '#'; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };

  // ---------- Markdown
  function inline(t, ke) {
    const re = /!\[([^\]]*)\]\((https:\/\/upload\.wikimedia\.org\/[^\s)]+)\)|\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<)]+)|\*([^*]+)\*/g;
    let i = 0, m;
    while ((m = re.exec(t))) {
      if (m.index > i) ke.append(t.slice(i, m.index));
      if (m[2] != null) { const g = document.createElement('img'); g.src = m[2]; g.alt = m[1]; g.loading = 'lazy'; g.referrerPolicy = 'no-referrer'; g.className = 'foto'; ke.append(g); }
      else if (m[3] != null) ke.append(el('b', m[3])); else if (m[4] != null) ke.append(el('code', m[4]));
      else if (m[5] != null) ke.append(tautan(m[5], m[6])); else if (m[7] != null) ke.append(tautan(m[7].replace(/[.,;]$/, ''), m[7].replace(/[.,;]$/, ''))); else ke.append(el('i', m[8]));
      i = re.lastIndex;
    }
    if (i < t.length) ke.append(t.slice(i));
    return ke;
  }
  function md(sumber) {
    const root = el('div', null, 'md'), baris = String(sumber).replace(/\r/g, '').split('\n');
    let daftar = null, tabel = null;
    const tutup = () => { daftar = null; tabel = null; };
    for (let n = 0; n < baris.length; n++) {
      const b = baris[n], h = b.match(/^(#{1,4})\s+(.*)/), li = b.match(/^\s*([-*•]|\d+[.)])\s+(.*)/);
      if (/^\s*\|.*\|\s*$/.test(b)) {
        const sel = b.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
        if (sel.every(x => /^:?-{2,}:?$/.test(x))) continue;
        if (!tabel) { tabel = el('table'); const w = el('div', null, 'tabel'); w.append(tabel); root.append(w); daftar = null; tabel.dataset.kepala = '1'; }
        const tr = el('tr'); for (const x of sel) tr.append(inline(x, el(tabel.dataset.kepala ? 'th' : 'td'))); tabel.dataset.kepala = ''; tabel.append(tr); continue;
      }
      tabel = null;
      if (h) { tutup(); root.append(inline(h[2], el('h' + Math.min(h[1].length + 1, 5)))); }
      else if (li) { const urut = /\d/.test(li[1]); if (!daftar || daftar.tagName !== (urut ? 'OL' : 'UL')) { daftar = el(urut ? 'ol' : 'ul'); root.append(daftar); } daftar.append(inline(li[2], el('li'))); }
      else if (/^\s*(---+|\*\*\*+)\s*$/.test(b)) { tutup(); root.append(el('hr')); }
      else if (b.trim()) { tutup(); root.append(inline(b.trim(), el('p'))); }
      else tutup();
    }
    return root;
  }

  // ---------- Ikon piksel 10x10
  const PAL = { y: '#f7d774', g: '#34d399', b: '#60a5fa', r: '#f87171', w: '#f1f5f9', d: '#475569', p: '#a78bfa', o: '#fb923c', k: '#92400e', s: '#fcd5b0' };
  const IKON = {
    grafik: ['..........', '.......gg.', '.......gg.', '...bb..gg.', '...bb..gg.', '.yy.bb.gg.', '.yy.bb.gg.', '.yy.bb.gg.', 'wwwwwwwwww', '..........'],
    tim: ['..ss..pp..', '.ssss.pppp', '.ssss.pppp', '..ss..pp..', '.bbbb.oooo', 'bbbbbboooo', 'bbbbbboooo', 'bb..bbo..o', '..........', '..........'],
    gedung: ['....yy....', '...dddd...', '..dddddd..', '..dwdwdw..', '..dddddd..', '..dwdwdw..', '..dddddd..', '..dddkkd..', '..dddkkd..', 'wwwwwwwwww'],
    koin: ['...yyyy...', '..yyooyy..', '.yyoyyoyy.', '.yyoyyoyy.', '.yyoooyyy.', '.yyoyyyyy.', '.yyoyyyyy.', '..yyyyyy..', '...yyyy...', '..........'],
    dokumen: ['.wwwwww...', '.wbbbbw...', '.wwwwww...', '.wddddw...', '.wwwwww...', '.wddddw...', '.wwwwww...', '.wddddw...', '.wwwwww...', '..........'],
    roket: ['....rr....', '...rwwr...', '...rwwr...', '..bwwwwb..', '..bwbbwb..', '..bwwwwb..', '.bbwwwwbb.', '.rr.oo.rr.', '....oo....', '....yy....'],
    perisai: ['.bbbbbbbb.', '.bwwwwwwb.', '.bwbbbbwb.', '.bwbwwbwb.', '.bwbwwbwb.', '..bwbbwb..', '..bwwwwb..', '...bwwb...', '....bb....', '..........'],
    lampu: ['...yyyy...', '..yyyyyy..', '.yywwyyyy.', '.yywyyyyy.', '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '...dddd...', '...dddd...', '....dd....'],
    buku: ['.bbbbbbbb.', '.bwwbwwwb.', '.bwwbwwwb.', '.bdwbdddb.', '.bwwbwwwb.', '.bdwbdddb.', '.bwwbwwwb.', '.bbbbbbbb.', '..........', '..........'],
    laptop: ['.dddddddd.', '.dbbbbbbd.', '.dbwwwwbd.', '.dbbbbbbd.', '.dbwwwbbd.', '.dddddddd.', 'dddddddddd', 'dwwwwwwwwd', 'dddddddddd', '..........'],
    hati: ['.rr....rr.', 'rrrr..rrrr', 'rrwrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....', '..........', '..........'],
    piala: ['yyyyyyyyyy', 'y.yyyyyy.y', 'y.yyyyyy.y', '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '....yy....', '....yy....', '..oooooo..', '..oooooo..']
  };
  function ikon(nama, kelas = 'dk-ikon') {
    const peta = IKON[nama]; if (!peta) return null;
    const s = sv('svg', { viewBox: '0 0 10 10', class: kelas, 'shape-rendering': 'crispEdges', 'aria-hidden': 'true' });
    peta.forEach((r, y) => [...r].forEach((c, x) => { if (PAL[c]) s.append(sv('rect', { x, y, width: 1, height: 1, fill: PAL[c] })); }));
    return s;
  }

  // ---------- Grafik SVG
  const WARNA = ['#f7d774', '#60a5fa', '#34d399', '#f87171', '#a78bfa', '#fb923c', '#2dd4bf', '#f472b6', '#a3e635', '#94a3b8'];
  const angka = n => Math.abs(n) >= 1000 ? Math.round(n).toLocaleString('id-ID') : String(Math.round(n * 100) / 100);
  function grafik(g) {
    const W = 400, H = 220, s = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dk-grafik', role: 'img', 'aria-label': g.judul || 'Grafik' });
    const t = (x, y, txt, att = {}) => { const e = sv('text', { x, y, fill: '#cfc9ee', 'font-size': 11, ...att }); e.textContent = txt; return e; };
    const n = g.nilai.length;
    if (g.jenis === 'donat') {
      const tot = g.nilai.reduce((a, b) => a + Math.abs(b), 0) || 1; let sudut = -Math.PI / 2; const cx = 110, cy = 110, R = 90, r = 52;
      g.nilai.forEach((v, i) => {
        const a = Math.abs(v) / tot * Math.PI * 2, x1 = cx + R * Math.cos(sudut), y1 = cy + R * Math.sin(sudut), x2 = cx + R * Math.cos(sudut + a), y2 = cy + R * Math.sin(sudut + a), x3 = cx + r * Math.cos(sudut + a), y3 = cy + r * Math.sin(sudut + a), x4 = cx + r * Math.cos(sudut), y4 = cy + r * Math.sin(sudut), besar = a > Math.PI ? 1 : 0;
        s.append(sv('path', { d: `M${x1},${y1} A${R},${R} 0 ${besar} 1 ${x2},${y2} L${x3},${y3} A${r},${r} 0 ${besar} 0 ${x4},${y4}Z`, fill: WARNA[i % WARNA.length] })); sudut += a;
        s.append(sv('rect', { x: 230, y: 20 + i * 20, width: 10, height: 10, fill: WARNA[i % WARNA.length] })); s.append(t(246, 29 + i * 20, `${g.label[i]} (${Math.round(Math.abs(v) / tot * 100)}%)`));
      });
      return s;
    }
    const mn = Math.min(0, ...g.nilai), mx = Math.max(...g.nilai), ra = (g.jenis === 'garis' ? Math.min(...g.nilai) : mn), rentang = (mx - ra) || 1, x0 = 46, x1 = W - 12, y0 = 22, y1 = H - 34;
    const Y = v => y1 - (v - ra) / rentang * (y1 - y0), X = i => x0 + (n === 1 ? (x1 - x0) / 2 : i * (x1 - x0) / (n - 1));
    for (let k = 0; k <= 4; k++) { const v = ra + rentang * k / 4, y = Y(v); s.append(sv('line', { x1: x0, x2: x1, y1: y, y2: y, stroke: '#ffffff22' })); s.append(t(x0 - 5, y + 4, angka(v), { 'text-anchor': 'end', 'font-size': 9 })); }
    if (g.jenis === 'garis') {
      s.append(sv('path', { d: g.nilai.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(''), fill: 'none', stroke: '#f7d774', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
      g.nilai.forEach((v, i) => { s.append(sv('circle', { cx: X(i), cy: Y(v), r: 3.5, fill: '#f7d774' })); s.append(t(X(i), y1 + 14, g.label[i], { 'text-anchor': 'middle', 'font-size': 9 })); });
    } else {
      const lebar = (x1 - x0) / n * .62;
      g.nilai.forEach((v, i) => { const cx = x0 + (i + .5) * (x1 - x0) / n, y = Y(Math.max(v, 0)); s.append(sv('rect', { x: cx - lebar / 2, y, width: lebar, height: Math.max(1, Y(0) - y), fill: WARNA[i % WARNA.length], rx: 2 })); s.append(t(cx, y - 4, angka(v), { 'text-anchor': 'middle', 'font-size': 9 })); s.append(t(cx, y1 + 14, g.label[i].slice(0, 9), { 'text-anchor': 'middle', 'font-size': 9 })); });
    }
    if (g.satuan) s.append(t(x0, 12, g.satuan, { 'font-size': 9 }));
    return s;
  }

  // ---------- Slide
  function slide(d, i, total) {
    const s = el('section', null, 'dk-s dk-t-' + d.tipe), teksBox = el('div', null, 'dk-teks'); s.dataset.i = i;
    const tandai = (e, f, k) => { e.dataset.f = f; if (k != null) e.dataset.k = k; return e; };
    if (d.tipe === 'judul') { teksBox.append(tandai(el('h2', d.judul), 'judul')); if (d.isi) teksBox.append(tandai(el('p', d.isi, 'dk-isi'), 'isi')); }
    else if (d.tipe === 'penutup') { teksBox.append(tandai(el('h2', d.judul || 'Terima kasih'), 'judul')); if (d.isi) teksBox.append(tandai(el('p', d.isi, 'dk-isi'), 'isi')); }
    else { if (d.judul) teksBox.append(tandai(el('h3', d.judul), 'judul')); if (d.isi) teksBox.append(tandai(el('p', d.isi, d.tipe === 'kutipan' ? 'dk-kutip' : 'dk-isi'), 'isi')); }
    if (d.poin?.length) { const u = el('ul'); d.poin.forEach((p, k) => { const li = tandai(inline(p, el('li')), 'poin', k); li.style.setProperty('--i', k); u.append(li); }); teksBox.append(u); }
    if (d.tautan?.length) { const w = el('div', null, 'dk-tautan'); for (const t of d.tautan) w.append(tautan(t.teks + ' ↗', t.url)); teksBox.append(w); }
    s.append(teksBox);
    const vis = el('div', null, 'dk-vis');
    if (d.grafik) { vis.append(grafik(d.grafik), el('small', d.grafik.contoh ? 'Angka contoh untuk ilustrasi, bukan data nyata.' : 'Sumber data: pihak ketiga yang tertaut di slide sumber.', 'dk-cat')); s.classList.add('dk-punyagrafik'); }
    else if (d.gambar?.url && aman(d.gambar.url)) {
      const f = el('figure', null, 'dk-foto'), g = document.createElement('img'); g.src = d.gambar.url; g.alt = d.judul || 'Foto'; g.loading = 'lazy'; g.referrerPolicy = 'no-referrer';
      const c = el('figcaption'); c.append('Foto: ', tautan(d.gambar.kredit || 'Wikimedia', d.gambar.tautan || d.gambar.url)); f.append(g, c); vis.append(f);
    }
    else { const ic = ikon(d.ikon || { judul: 'roket', penutup: 'piala', tautan: 'buku', kutipan: 'lampu' }[d.tipe] || 'dokumen'); if (ic) vis.append(ic); }
    s.append(vis);
    s.append(el('span', `${i + 1} / ${total}`, 'dk-no'));
    return s;
  }
  const CSS = `.dk{display:flex;flex-direction:column;gap:10px;color:#f1ecff;font-family:system-ui,sans-serif}
.dk-stage{position:relative;aspect-ratio:16/9;background:linear-gradient(135deg,#1b1840,#2b1f5c 60%,#3a2670);border:1px solid #f7d77455;border-radius:10px;overflow:hidden;container-type:inline-size}
.dk-s{position:absolute;inset:0;display:none;grid-template-columns:1fr auto;gap:3cqw;align-items:center;padding:4cqw 5cqw}
.dk-s.on{display:grid;animation:dkMasuk .35s both}
.dk-s h2{font-size:5.2cqw;line-height:1.1;color:#f7d774;margin:0 0 1.5cqw}.dk-s h3{font-size:3.4cqw;line-height:1.15;color:#f7d774;margin:0 0 1.2cqw}
.dk-isi{font-size:2.2cqw;color:#d9d3f5;margin:0 0 1.2cqw}.dk-kutip{font-size:3cqw;font-style:italic;color:#fff;border-left:.6cqw solid #f7d774;padding-left:2cqw;margin:0 0 1.2cqw}
.dk-s ul{list-style:none;margin:0;padding:0;display:grid;gap:1cqw}.dk-s li{font-size:2.25cqw;line-height:1.3;padding-left:2.4cqw;position:relative;animation:dkMasuk .45s both;animation-delay:calc(var(--i)*.12s + .2s)}
.dk-s li::before{content:"";position:absolute;left:0;top:.7cqw;width:1.1cqw;height:1.1cqw;background:#f7d774;box-shadow:.4cqw .4cqw 0 #0006}
.dk-s a{color:#8fd3ff}.dk-tautan{display:flex;flex-wrap:wrap;gap:1cqw;margin-top:1.4cqw}.dk-tautan a{font-size:2cqw;background:#ffffff14;border:1px solid #8fd3ff66;border-radius:6px;padding:.6cqw 1.4cqw;text-decoration:none}.dk-tautan a:hover{background:#8fd3ff33}
.dk-vis{display:flex;flex-direction:column;align-items:center;gap:.8cqw}.dk-ikon{width:17cqw;height:17cqw;filter:drop-shadow(.6cqw .6cqw 0 #0008)}
.dk-foto{margin:0;width:32cqw}.dk-foto img{width:100%;max-height:26cqw;object-fit:cover;border:.4cqw solid #f7d774;border-radius:.6cqw;display:block;background:#0003}.dk-foto figcaption{font-size:1.4cqw;color:#a9a2d4;margin-top:.5cqw}.dk-s [contenteditable=true]{outline:1px dashed #8fd3ff;outline-offset:2px;cursor:text}
.md img.foto{max-width:min(100%,420px);border-radius:8px;display:block;margin:8px 0}.dk-grafik{width:40cqw;max-width:100%}.dk-cat{font-size:1.5cqw;color:#a9a2d4}.dk-punyagrafik{grid-template-columns:1fr 1.1fr}
.dk-t-judul h2{font-size:6.4cqw}.dk-no{position:absolute;right:2cqw;bottom:1.2cqw;font-size:1.5cqw;color:#a9a2d4}
.dk-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.dk-bar button{font:inherit;background:#2b2750;color:#f1ecff;border:1px solid #f7d77466;border-radius:8px;padding:6px 12px;cursor:pointer}.dk-bar button:hover{background:#3a3470}.dk-bar .gap{flex:1}
.dk-titik{display:flex;gap:5px}.dk-titik i{width:9px;height:9px;border-radius:50%;background:#ffffff33;cursor:pointer}.dk-titik i.on{background:#f7d774}
.dk-catatan{font-size:.85rem;color:#c8c2ea;background:#ffffff0d;border-radius:8px;padding:8px 10px;margin:0}
@keyframes dkMasuk{from{opacity:0;transform:translateY(1.2cqw)}to{opacity:1;transform:none}}
@media print{.dk-s{display:grid!important;position:relative;page-break-after:always}.dk-stage{aspect-ratio:auto}}`;
  let cssSiap = false;
  const pasangCss = () => { if (cssSiap) return; cssSiap = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); };

  function deck(data, tempat) {
    pasangCss();
    const L = data.slide, wadah = el('div', null, 'dk'), pentas = el('div', null, 'dk-stage'), cat = el('p', null, 'dk-catatan');
    L.forEach((d, i) => pentas.append(slide(d, i, L.length)));
    const bar = el('div', null, 'dk-bar'), mundur = el('button', '◀ Sebelumnya'), maju = el('button', 'Berikutnya ▶'), titik = el('div', null, 'dk-titik'), gap = el('span', null, 'gap');
    L.forEach((_, i) => { const t = el('i'); t.onclick = () => pergi(i); titik.append(t); });
    let n = 0;
    function pergi(i) {
      n = Math.max(0, Math.min(L.length - 1, i));
      [...pentas.children].forEach((s, k) => s.classList.toggle('on', k === n)); [...titik.children].forEach((t, k) => t.classList.toggle('on', k === n));
      cat.textContent = L[n].catatan ? 'Catatan pembicara: ' + L[n].catatan : ''; cat.hidden = !L[n].catatan;
      mundur.disabled = n === 0; maju.disabled = n === L.length - 1;
    }
    mundur.onclick = () => pergi(n - 1); maju.onclick = () => pergi(n + 1);
    const penuh = el('button', 'Layar penuh'); penuh.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else pentas.requestFullscreen?.(); };
    const ubah = el('button', 'Ubah teks'); let mengubah = false;
    ubah.onclick = () => { mengubah = !mengubah; ubah.textContent = mengubah ? 'Selesai ubah' : 'Ubah teks'; pentas.querySelectorAll('[data-f]').forEach(e => e.setAttribute('contenteditable', mengubah)); if (mengubah) cat.textContent = 'Mode ubah: klik teks di slide lalu ketik. Perubahan hanya ada di layar ini dan ikut terunduh (PPTX/HTML), tidak disimpan ke server.', cat.hidden = false; else pergi(n); };
    pentas.addEventListener('input', e => { const t = e.target.closest('[data-f]'); if (!t) return; const d = L[+t.closest('.dk-s').dataset.i]; if (t.dataset.f === 'poin') d.poin[+t.dataset.k] = t.textContent; else d[t.dataset.f] = t.textContent; });
    pentas.addEventListener('keydown', e => e.stopPropagation());
    const pptx = el('button', 'Unduh PPTX'), html = el('button', 'Unduh HTML');
    pptx.onclick = async () => { pptx.disabled = true; pptx.textContent = 'Menyiapkan...'; try { await unduhPptx(data); } catch { pptx.textContent = 'Gagal, coba lagi'; pptx.disabled = false; return; } pptx.textContent = 'Unduh PPTX'; pptx.disabled = false; };
    html.onclick = () => unduhHtml(data);
    bar.append(mundur, maju, titik, gap, ubah, penuh, pptx, html);
    wadah.append(pentas, bar, cat);
    wadah.tabIndex = 0; wadah.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); pergi(n + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); pergi(n - 1); } };
    let x0 = null; pentas.ontouchstart = e => { x0 = e.touches[0].clientX; }; pentas.ontouchend = e => { if (x0 != null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) pergi(n + (dx < 0 ? 1 : -1)); x0 = null; } };
    pergi(0); tempat.replaceChildren(wadah); setTimeout(() => wadah.focus({ preventScroll: true }), 50);
  }

  // ---------- Unduhan
  const simpan = (nama, isi, tipe) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const namaBerkas = j => (j || 'hasil').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'hasil';
  function unduhHtml(data) {
    pasangCss(); const tmp = document.createElement('div'); data.slide.forEach((d, i) => { const s = slide(d, i, data.slide.length); s.classList.add('on'); tmp.append(s); });
    const bagian = [...tmp.children].map(s => `<div class="dk-stage" style="margin:0 0 16px">${s.outerHTML}</div>`).join('');
    const judul = (data.judul || 'Presentasi').replace(/[<>&]/g, '');
    simpan(namaBerkas(data.judul) + '.html', `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${judul}</title><style>body{margin:0;background:#12102b;padding:16px;max-width:1000px;margin:auto}${CSS.replace(/\.dk-s\{position:absolute;inset:0;display:none/, '.dk-s{position:absolute;inset:0;display:grid')}</style><body>${bagian}</body></html>`, 'text/html');
  }
  async function unduhPptx(data) {
    if (!window.PptxGenJS) await new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pptxgenjs/3.12.0/pptxgen.bundle.js'; s.onload = ok; s.onerror = gagal; document.head.append(s); });
    const P = new window.PptxGenJS(); P.layout = 'LAYOUT_16x9'; P.title = data.judul || 'Presentasi';
    for (const d of data.slide) {
      const sl = P.addSlide(); sl.background = { color: '1B1840' };
      const judulUkuran = d.tipe === 'judul' || d.tipe === 'penutup' ? 36 : 28, lebar = d.grafik ? 4.6 : 9;
      if (d.judul) sl.addText(d.judul, { x: .5, y: d.tipe === 'judul' ? 1.6 : .4, w: lebar, h: 1, fontSize: judulUkuran, bold: true, color: 'F7D774', fontFace: 'Arial', valign: 'top' });
      let y = d.tipe === 'judul' ? 2.7 : 1.4;
      if (d.isi) { sl.addText(d.isi, { x: .5, y, w: lebar, h: .9, fontSize: 16, color: 'D9D3F5', fontFace: 'Arial', valign: 'top' }); y += 1; }
      if (d.poin?.length) { sl.addText(d.poin.map(p => ({ text: p.replace(/\*\*|`/g, ''), options: { bullet: true, breakLine: true } })), { x: .5, y, w: lebar, h: 3.4 - (y - 1.4), fontSize: 16, color: 'F1ECFF', fontFace: 'Arial', valign: 'top', paraSpaceAfter: 6 }); y += d.poin.length * .5; }
      if (d.tautan?.length) sl.addText(d.tautan.map(t => ({ text: t.teks, options: { hyperlink: { url: t.url, tooltip: t.url }, color: '8FD3FF', breakLine: true, fontSize: 14 } })), { x: .5, y: Math.min(y + .2, 4), w: lebar, h: 1.4, fontFace: 'Arial', valign: 'top' });
      if (d.grafik) { const g = d.grafik, tipe = g.jenis === 'garis' ? P.ChartType.line : g.jenis === 'donat' ? P.ChartType.doughnut : P.ChartType.bar;
        sl.addChart(tipe, [{ name: g.judul || 'Data', labels: g.label, values: g.nilai }], { x: 5.3, y: 1.2, w: 4.4, h: 3.4, showLegend: g.jenis === 'donat', legendColor: 'FFFFFF', catAxisLabelColor: 'D9D3F5', valAxisLabelColor: 'D9D3F5', chartColors: ['F7D774', '60A5FA', '34D399', 'F87171', 'A78BFA', 'FB923C'], showValue: g.jenis === 'bar', dataLabelColor: 'FFFFFF' });
        if (g.contoh) sl.addText('Angka contoh untuk ilustrasi, bukan data nyata.', { x: 5.3, y: 4.7, w: 4.4, h: .4, fontSize: 10, color: 'A9A2D4' }); }
      if (d.gambar?.url && !d.grafik) { try { const r = await fetch(d.gambar.url, { referrerPolicy: 'no-referrer' }), b = await r.blob(), uri = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); sl.addImage({ data: uri, x: 5.3, y: 1.2, w: 4.2, h: 2.9, sizing: { type: 'cover', w: 4.2, h: 2.9 } }); sl.addText('Foto: ' + (d.gambar.kredit || 'Wikimedia'), { x: 5.3, y: 4.2, w: 4.2, h: .3, fontSize: 9, color: 'A9A2D4', hyperlink: { url: d.gambar.tautan || d.gambar.url } }); } catch {} }
      if (d.catatan) sl.addNotes(d.catatan);
    }
    await P.writeFile({ fileName: namaBerkas(data.judul) + '.pptx' });
  }
  return { md, deck, el, simpan, namaBerkas, tautan, aman };
})();
