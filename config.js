/**
 * Konfigurasi Utama Undangan Ulang Tahun Digital
 * Tema: Dunia Balok Ceria (Ulang Tahun ke-6 Anak Perempuan)
 * Catatan Privasi: Jangan masukkan tanggal lahir lengkap atau nama sekolah.
 */
window.INVITATION_CONFIG = {
  // Profil Anak
  childNickname: "Athira Ardillah",
  childAge: 6,
  // Foto profil transparan (tanpa latar), ditampilkan dalam bingkai oval
  childPhoto: "foto/utama.png",
  childTagline: "Ayo bermain dan merayakan hari spesial bersama di Dunia Balok Ceria!",

  // Ayat Al-Qur'an (Doa untuk Anak)
  quranVerse: {
    text: "“Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati (kami), dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.”",
    source: "— QS. Al-Furqan : 74 —"
  },

  // Detail Acara
  eventTitle: "Ulang Tahun ke-6",
  eventTheme: "Dunia Balok Ceria",
  eventDateISO: "2027-02-11T15:30:00+07:00",
  eventDateDisplay: "Kamis, 11 Februari 2027",
  eventTimeDisplay: "15.30 – 18.00 WIB",
  venueName: "Balai Ceria Taman Pelangi",
  venueAddress: "Jl. Anggrek Raya No. 18, Jakarta Selatan",
  mapsUrl: "https://maps.google.com/?q=Jl.+Anggrek+Raya+No.+18+Jakarta+Selatan",
  dressCode: "Pakaian ceria warna pastel (pink, lavender, mint, atau kuning)",

  // Pesan khusus setelah waktu acara lewat
  afterEventTitle: "Terima Kasih Sudah Bermain Bersama!",
  afterEventMessage:
    "Acara ulang tahun ke-6 Athira Ardillah sudah selesai. Terima kasih banyak atas doa dan kehadirannya!",

  // Cerita Singkat / Momen Kenangan
  story: {
    eyebrow: "Cerita Kecil",
    title: "Perjalanan Menuju 6 Tahun",
    photo: "foto/1.jpg",
    photoCaption: "Tumbuh ceria bersama keluarga",
    items: [
      {
        heading: "Awal yang Bahagia",
        text: "Kehadiran Athira membawa senyum, tawa, dan warna baru di tengah keluarga kecil kami."
      },
      {
        heading: "Suka Bermain & Belajar",
        text: "Dari hari ke hari, Athira tumbuh menjadi anak yang aktif, ceria, dan penuh rasa ingin tahu."
      },
      {
        heading: "Kini Berusia 6 Tahun",
        text: "Dengan penuh rasa syukur, kami mengundang sahabat dan keluarga untuk ikut merayakan momen spesial ini."
      }
    ]
  },

  // RSVP via WhatsApp (gunakan format internasional 62..., tanpa + atau 0 di depan)
  rsvpWhatsappNumber: "6281234567890",

  // Musik Latar
  musicSources: ["ultah.mpeg"],

  // Galeri Kolase (4 foto di folder foto/)
  gallery: [
    { src: "foto/1.jpg", caption: "Momen ceria 1" },
    { src: "foto/2.jpg", caption: "Momen ceria 2" },
    { src: "foto/3.jpg", caption: "Momen ceria 3" },
    { src: "foto/4.jpg", caption: "Momen ceria 4" }
  ],

  // Gambar karakter Roblox dari folder referensi/
  animationRefs: {
    cover: "referensi/ref-1.png",
    title: "referensi/ref-2.png",
    countdown: "referensi/ref-3.png",
    gallery: "referensi/ref-4.png",
    closing: "referensi/ref-5.png"
  },

  // Template pesan WhatsApp untuk halaman Pembuat Link (buat-link.html)
  organizerShareTemplate:
    "Halo {nama}! Kami mengundang keluarga untuk hadir di acara ulang tahun ke-6 {anak} pada Kamis, 11 Februari 2027. Buka undangan digitalnya di sini ya: {link}"
};