/**
 * ============================================================================
 * KONFIGURASI UNDANGAN PERNIKAHAN
 * Edit data di bawah ini untuk menyesuaikan seluruh isi undangan & halaman
 * amplop digital (Bank & DANA) tanpa perlu mengubah kode HTML.
 * ============================================================================
 */

window.WEDDING_CONFIG = {
  // Inisial monogram & judul tab browser
  // Inisial monogram & judul tab browser
  monogram: "F & D", // (opsional, ganti ke "F & F" jika klien tetap mau pakai F & F)
  pageTitle: "The Wedding of Fery & Dila",

  // Informasi Mempelai
  couple: {
    groom: {
      shortName: "Fery",
      fullName: "Farid Zaky Ahmad Siswanto",
      childOrder: "Putra dari",
      parents: "Bpk. Ahmad Siswanto & Ibu Sri Sugesti Cadika Bakti",
      instagram: "https://www.instagram.com/faridzaky_ahmad.s/",
      instagramHandle: "@faridzaky_ahmad.s"
    },
    bride: {
      shortName: "Dila",
      fullName: "Nor Fadilah",
      childOrder: "Putri dari",
      parents: "Bpk. Muat & Ibu Suleha",
      instagram: "https://www.instagram.com/noorfadilah_/",
      instagramHandle: "@noorfadilah_"
    }
  },

  // Tanggal Utama (Format ISO untuk hitung mundur otomatis)
  weddingDateISO: "2027-01-11T07:30:00+07:00",
  weddingDateDisplay: "Senin, 11 Januari 2027",
  cityDisplay: "Semarang",

  // Kutipan / Doa Pembuka
  quote: {
    text: "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.”",
    source: "QS. Ar-Rum : 21"
  },

  // Perjalanan Cinta
  loveStory: [
    {
      year: "2021",
      title: "Pertemuan Pertama",
      description: "Berawal dari pondok pesantren, perkenalan sederhana yang penuh kehangatan membawa kami mulai saling mengenal dan menemukan ketenangan dalam setiap cerita."
    },
    {
      year: "2026",
      title: "Komitmen & Lamaran",
      description: "Dengan restu kedua orang tua, kami melangkah lebih pasti untuk mengikat janji suci dan mempersiapkan masa depan bersama."
    },
    {
      year: "2027",
      title: "Menuju Hari Bahagia",
      description: "InsyaAllah pada Januari ini kami memohon doa restu untuk memulai lembaran baru sebagai keluarga yang sakinah, mawaddah, warahmah."
    }
  ],

  // Rangkaian Acara
  events: [
    {
      title: "Akad Nikah",
      date: "Senin, 11 Januari 2027",
      time: "07.30 WIB – Selesai",
      venue: "Kediaman Mempelai",
      address: "Jl. Cumi-cumi VI RT. 01 RW. 04, Kel. Bandarharjo, Kec. Semarang Utara, Kota Semarang, Jawa Tengah",
      mapsUrl: "https://maps.google.com/?q=Jl.+Cumi-cumi+VI+Bandarharjo+Semarang+Utara+Semarang"
    },
    {
      title: "Resepsi Pernikahan",
      date: "Senin, 11 Januari 2027",
      time: "10.00 WIB – Selesai",
      venue: "Kediaman Mempelai",
      address: "Jl. Cumi-cumi VI RT. 01 RW. 04, Kel. Bandarharjo, Kec. Semarang Utara, Kota Semarang, Jawa Tengah",
      mapsUrl: "https://maps.google.com/?q=Jl.+Cumi-cumi+VI+Bandarharjo+Semarang+Utara+Semarang"
    }
  ],

  // Catatan Tambahan Acara (Dress Code / Nuansa Busana)
  dressCode: {
    label: "Nuansa Busana",
    themes: ["Navy", "Champagne", "Ivory", "Batik Formal"]
  },

  // Galeri Foto Ringkas (4 foto momen)
  gallery: [
    {
      src: "assets/gambar1.jpeg",
      alt: "Momen Pertunangan",
      caption: "Momen Pertunangan"
    },
    {
      src: "assets/gambar4.jpeg",
      alt: "Kisah Kami",
      caption: "Kisah Kami"
    },
    {
      src: "assets/gambar3.jpeg",
      alt: "Janji Suci",
      caption: "Janji Suci"
    },
    {
      src: "assets/gambar2.jpeg",
      alt: "Menuju Halal",
      caption: "Menuju Halal"
    }
  ],

  // Nomor WhatsApp untuk konfirmasi RSVP / Amplop (format 628xxx tanpa +)
  whatsappNumber: "6283879942492",

  // Daftar Rekening Bank (ditampilkan di halaman hadiah.html)
  banks: [
    {
      bankName: "Bank BNI",
      bankCode: "BNI",
      accountNumber: "1919280103",
      accountHolder: "Farid Zaky"
    }
  ],

  // Informasi E-Wallet DANA (ditampilkan di halaman hadiah.html)
  dana: {
    provider: "DANA",
    phoneNumber: "083836954882",
    accountHolder: "Nor Fadilah",
    qrImage: null
  },

  // Nomor WhatsApp Utama (tetap dipakai untuk RSVP jika perlu)
  whatsappNumber: "6283879942492",

  // Daftar Kontak WhatsApp Konfirmasi Amplop Digital
  whatsappContacts: [
    {
      label: "Fery (0838-7994-2492)",
      shortName: "Fery",
      number: "6283879942492"
    },
    {
      label: "Dila (0838-3695-4882)",
      shortName: "Dila",
      number: "6283836954882"
    }
  ],

  // Alamat Pengiriman Kado Fisik
  giftAddress: {
    recipient: "Fery / Nor Fadilah",
    phone: "Fery: 0838-7994-2492 | Dila: 0838-3695-4882",
    address: "Jl. Cumi-cumi VI RT. 01 RW. 04, Kel. Bandarharjo, Kec. Semarang Utara, Kota Semarang, Jawa Tengah"
  },

  // Import Lagu Latar
  audioSrc: "assets/music/beautiful-in-white.mp3",
  youtubeUrl: "",
  audioTitle: "Beautiful in White"
};