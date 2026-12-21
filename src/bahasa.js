// Bahasa antarmuka: Indonesia (bawaan) atau Inggris. Yang diterjemahkan: menu, panel, formulir, dan tombol.
// Isi percakapan, notulen, dan hasil kerja agen tetap Bahasa Indonesia karena ditulis AI untuk kampus ini.
const Bahasa = (() => {
  const EN = {
    'Tur': 'Tour', 'Dalam ruangan': 'Indoors', 'Notulen': 'Minutes', 'Mahasiswa': 'Students', 'Tanya Ayu': 'Ask Ayu', 'Buku tamu': 'Guestbook', 'Pengumuman': 'Announcements', 'Cuaca': 'Weather', 'Misi': 'Quests', 'Ruang Komando': 'Command Room', 'Suara': 'Sound', 'Pilih rapat': 'Choose meeting', 'Volume suara': 'Sound volume',
    'Buku Tamu': 'Guestbook', 'Daftar Mahasiswa': 'Student List', 'Pos Satpam': 'Security Post', 'Pengunjung': 'Visitor', 'Staf': 'Staff', 'Nama kamu': 'Your name', 'Dari mana?': 'Where are you from?',
    'Karakter': 'Character', 'Pria': 'Male', 'Wanita': 'Female', 'Warna baju': 'Shirt colour', 'Kata sandi staf': 'Staff password', 'Parkir dan masuk': 'Park and enter',
    'Selamat datang di Kampus AIFesta': 'Welcome to Kampus AIFesta', 'Nama dan asal tampil di buku tamu publik.': 'Your name and origin appear in the public guestbook.',
    'Kirim': 'Send', 'Kirim perintah': 'Send command', 'Lewati tur': 'Skip tour', 'Rapat otomatis belum jalan': 'Automatic meeting has not run yet',
    'Ketik pertanyaanmu': 'Type your question', 'kota atau instansi': 'city or organisation', 'Tutup': 'Close', 'Perbesar': 'Zoom in', 'Perkecil': 'Zoom out', 'Putar kiri': 'Rotate left', 'Putar kanan': 'Rotate right',
    'Contoh: siapkan draft rapat pengajuan dana BEM untuk acara bulan depan, lengkap dengan RAB': 'Example: prepare a draft meeting for next month\'s student council funding proposal, with a budget',
    'Kontrol gerak, geser untuk jalan ke segala arah': 'Movement stick: drag to walk in any direction'
  };
  const simpan = new WeakMap(), semua = () => document.querySelectorAll('body *');
  let bahasa = 'id';
  try { bahasa = localStorage.getItem('bahasa') === 'en' ? 'en' : 'id'; } catch {}
  function terapkan() {
    for (const e of semua()) {
      for (const n of e.childNodes) if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (!t) continue; if (!simpan.has(n)) simpan.set(n, n.nodeValue); const asli = simpan.get(n).trim(); if (EN[asli]) n.nodeValue = bahasa === 'en' ? simpan.get(n).replace(asli, EN[asli]) : simpan.get(n); }
      for (const a of ['placeholder', 'aria-label', 'title']) if (e.hasAttribute(a)) { const k = 'data-asli-' + a; if (!e.hasAttribute(k)) e.setAttribute(k, e.getAttribute(a)); const asli = e.getAttribute(k); if (EN[asli]) e.setAttribute(a, bahasa === 'en' ? EN[asli] : asli); }
    }
    document.documentElement.lang = bahasa;
  }
  return { ambil: () => bahasa, ganti() { bahasa = bahasa === 'id' ? 'en' : 'id'; try { localStorage.setItem('bahasa', bahasa); } catch {} terapkan(); return bahasa; }, terapkan };
})();
