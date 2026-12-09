/**
 * Data statis resmi (4 paket, 64 kombinasi harga, galeri, testimoni, FAQ, settings)
 * yang dipakai HANYA saat mode static export (GitHub Pages tanpa server backend).
 * Di mode normal (full-stack), seluruh data selalu diambil live dari MySQL API.
 */
function buildPrices(packageId, maleRows, femaleRows) {
  let id = packageId * 100;
  const out = [];
  for (const [boxCount, betina, jantan] of maleRows) {
    out.push({ id: ++id, childGender: 'male', sheepType: 'betina', boxCount, price: betina });
    out.push({ id: ++id, childGender: 'male', sheepType: 'jantan', boxCount, price: jantan });
  }
  for (const [boxCount, betina, jantan] of femaleRows) {
    out.push({ id: ++id, childGender: 'female', sheepType: 'betina', boxCount, price: betina });
    out.push({ id: ++id, childGender: 'female', sheepType: 'jantan', boxCount, price: jantan });
  }
  return out;
}

export const STATIC_PACKAGES = [
  {
    id: 1,
    slug: 'sederhana',
    name: 'Paket Sederhana',
    tagline: 'Praktis & Ekonomis',
    description: 'Pilihan praktis dengan menu inti aqiqah yang lengkap untuk berbagi kebahagiaan bersama keluarga dan tetangga.',
    imageUrl: '/images/11.jpg',
    sortOrder: 1,
    isFeatured: false,
    startingPrice: 2300000,
    menuItems: ['Nasi', 'Acar', 'Kari', 'Tauco', 'Alat makan', 'Kartu ucapan'].map((name, i) => ({ id: i + 1, name, sortOrder: i + 1 })),
    prices: buildPrices(1,
      [[120, 4400000, 5400000], [150, 4900000, 5900000], [200, 5800000, 6800000], [250, 6900000, 7900000]],
      [[70, 2300000, 2800000], [100, 3100000, 3600000], [120, 3900000, 4400000], [150, 4400000, 4900000]],
    ),
  },
  {
    id: 2,
    slug: 'hemat',
    name: 'Paket Hemat',
    tagline: 'Lezat & Terjangkau',
    description: 'Menu lebih bervariasi dengan tambahan mie, sambal kentang, dan pisang dengan harga yang tetap bersahabat.',
    imageUrl: '/images/12.jpg',
    sortOrder: 2,
    isFeatured: false,
    startingPrice: 2500000,
    menuItems: ['Nasi', 'Mie', 'Acar', 'Sambal kentang', 'Kari', 'Pisang', 'Kartu ucapan', 'Alat makan'].map((name, i) => ({ id: i + 1, name, sortOrder: i + 1 })),
    prices: buildPrices(2,
      [[120, 4800000, 5800000], [150, 5300000, 6300000], [200, 6200000, 7200000], [250, 7300000, 8300000]],
      [[70, 2500000, 3000000], [100, 3300000, 3800000], [120, 4100000, 4600000], [150, 4700000, 5200000]],
    ),
  },
  {
    id: 3,
    slug: 'standart',
    name: 'Paket Standart',
    tagline: 'Pilihan Terbaik',
    description: 'Komposisi menu seimbang dengan tambahan tumis buncis. Pilihan favorit untuk acara aqiqah keluarga.',
    imageUrl: '/images/package-feast.webp',
    sortOrder: 3,
    isFeatured: true,
    startingPrice: 2700000,
    menuItems: ['Nasi', 'Mie', 'Acar', 'Tumis buncis', 'Sambal kentang', 'Kari', 'Pisang', 'Kartu ucapan', 'Alat makan'].map((name, i) => ({ id: i + 1, name, sortOrder: i + 1 })),
    prices: buildPrices(3,
      [[120, 5200000, 6200000], [150, 5600000, 6600000], [200, 6500000, 7500000], [250, 7600000, 8600000]],
      [[70, 2700000, 3200000], [100, 3600000, 4100000], [120, 4500000, 5000000], [150, 5000000, 5500000]],
    ),
  },
  {
    id: 4,
    slug: 'puas',
    name: 'Paket Puas',
    tagline: 'Lebih Lengkap',
    description: 'Paket paling lengkap dengan tambahan telur, untuk hidangan aqiqah yang istimewa dan mengenyangkan.',
    imageUrl: '/images/10.jpg',
    sortOrder: 4,
    isFeatured: false,
    startingPrice: 2900000,
    menuItems: ['Nasi', 'Mie', 'Acar', 'Tumis buncis', 'Sambal kentang', 'Kari', 'Telur', 'Pisang', 'Alat makan', 'Kartu ucapan'].map((name, i) => ({ id: i + 1, name, sortOrder: i + 1 })),
    prices: buildPrices(4,
      [[120, 5600000, 6600000], [150, 6000000, 7000000], [200, 7400000, 8400000], [250, 8500000, 9500000]],
      [[70, 2900000, 3400000], [100, 3800000, 4300000], [120, 4700000, 5200000], [150, 5200000, 5700000]],
    ),
  },
];

export const STATIC_GALLERIES = [
  { id: 1, title: 'Nasi Box Aqiqah — Tampilan Menu Lengkap', category: 'nasi_box', imageUrl: '/images/11.jpg', thumbUrl: '/images/11.jpg', altText: 'Nasi box aqiqah lengkap' },
  { id: 2, title: 'Penyajian Menu Box Higienis', category: 'nasi_box', imageUrl: '/images/12.jpg', thumbUrl: '/images/12.jpg', altText: 'Penyajian menu box higienis' },
  { id: 3, title: 'Isi Menu Nasi Box Siap Saji', category: 'nasi_box', imageUrl: '/images/8.jpg', thumbUrl: '/images/8.jpg', altText: 'Isi menu nasi box' },
  { id: 4, title: 'Kemasan Box & Kartu Ucapan Tasyakuran', category: 'nasi_box', imageUrl: '/images/10.jpg', thumbUrl: '/images/10.jpg', altText: 'Kemasan box dan kartu ucapan' },
  { id: 5, title: 'Paket Box, Sertifikat & Souvenir Aqiqah', category: 'packaging', imageUrl: '/images/1.jpg', thumbUrl: '/images/1.jpg', altText: 'Paket box dan sertifikat' },
  { id: 6, title: 'Sertifikat Aqiqah & Pengemasan Rapi', category: 'packaging', imageUrl: '/images/5.jpg', thumbUrl: '/images/5.jpg', altText: 'Sertifikat aqiqah dan pengemasan' },
  { id: 7, title: 'Kemasan Eksklusif & Sertifikat Aqiqah', category: 'packaging', imageUrl: '/images/IMG-20250829-WA0034.jpg', thumbUrl: '/images/IMG-20250829-WA0034.jpg', altText: 'Kemasan eksklusif' },
  { id: 8, title: 'Detail Kemasan & Kartu Ucapan', category: 'packaging', imageUrl: '/images/13.jpg', thumbUrl: '/images/13.jpg', altText: 'Detail kemasan' },
  { id: 9, title: 'Hewan Aqiqah Sehat & Berkualitas 1', category: 'hewan', imageUrl: '/images/hewan/hewan1.jpg', thumbUrl: '/images/hewan/hewan1.jpg', altText: 'Hewan aqiqah pilihan' },
  { id: 10, title: 'Hewan Aqiqah Sehat & Berkualitas 2', category: 'hewan', imageUrl: '/images/hewan/hewan4.jpg', thumbUrl: '/images/hewan/hewan4.jpg', altText: 'Domba aqiqah sehat' },
  { id: 11, title: 'Domba Aqiqah Pilihan Keluarga', category: 'hewan', imageUrl: '/images/hewan/IMG-20250829-WA0036.jpg', thumbUrl: '/images/hewan/IMG-20250829-WA0036.jpg', altText: 'Domba aqiqah pilihan' },
  { id: 12, title: 'Dokumentasi Hewan Aqiqah', category: 'hewan', imageUrl: '/images/hewan/IMG-20250829-WA0049.jpg', thumbUrl: '/images/hewan/IMG-20250829-WA0049.jpg', altText: 'Dokumentasi hewan aqiqah' },
  { id: 13, title: "Gerai Layanan Let's Klik Aqiqah.id", category: 'proses', imageUrl: '/images/rumah.jpg', thumbUrl: '/images/rumah.jpg', altText: "Gerai Let's Klik Aqiqah.id" },
  { id: 14, title: 'Proses Penyembelihan Sesuai Syariat 1', category: 'proses', imageUrl: '/images/proses1.jpg', thumbUrl: '/images/proses1.jpg', altText: 'Proses penyembelihan' },
  { id: 15, title: 'Proses Penyembelihan Sesuai Syariat 2', category: 'proses', imageUrl: '/images/proses2.jpg', thumbUrl: '/images/proses2.jpg', altText: 'Proses penyembelihan' },
  { id: 16, title: 'Proses Penyembelihan Sesuai Syariat 3', category: 'proses', imageUrl: '/images/proses3.jpg', thumbUrl: '/images/proses3.jpg', altText: 'Proses penyembelihan' },
  { id: 17, title: 'Dokumentasi Pelanggan 1', category: 'pelanggan', imageUrl: '/images/testimoni/IMG-20250829-WA0044.jpg', thumbUrl: '/images/testimoni/IMG-20250829-WA0044.jpg', altText: 'Dokumentasi pelanggan' },
  { id: 18, title: 'Dokumentasi Pelanggan 2', category: 'pelanggan', imageUrl: '/images/testimoni/IMG-20250829-WA0046.jpg', thumbUrl: '/images/testimoni/IMG-20250829-WA0046.jpg', altText: 'Dokumentasi pelanggan' },
  { id: 19, title: 'Dokumentasi Pelanggan 3', category: 'pelanggan', imageUrl: '/images/testimoni/IMG-20250829-WA0047.jpg', thumbUrl: '/images/testimoni/IMG-20250829-WA0047.jpg', altText: 'Dokumentasi pelanggan' },
  { id: 20, title: 'Dokumentasi Pelanggan 4', category: 'pelanggan', imageUrl: '/images/testimoni/hewan2.jpg', thumbUrl: '/images/testimoni/hewan2.jpg', altText: 'Dokumentasi pelanggan' },
];

export const STATIC_TESTIMONIALS = [
  { id: 1, customerName: 'Keluarga Ahmad Jauhari', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/IMG-20250829-WA0044.jpg', rating: 5, content: 'Alhamdulillah pelayanannya sangat ramah, rapi, dan amanah. Sertifikat dan dokumentasinya lengkap, masakannya juga lezat dan tidak bau prengus.', reviewDate: '2025-08-29' },
  { id: 2, customerName: 'Keluarga Wahyu Adi Pamungkas', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/IMG-20250829-WA0046.jpg', rating: 5, content: 'Proses pemesanan sangat mudah dan transparan dari awal hingga serah terima. Semua tamu memuji rasa kari dan lauk nasi box-nya.', reviewDate: '2025-08-29' },
  { id: 3, customerName: 'Keluarga M. Rizkynta Sembiring', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/hewan2.jpg', rating: 5, content: 'Hewan aqiqahnya sehat dan sesuai syariat, dokumentasi penyembelihan dikirim dengan jelas. Pengantaran nasi box tepat waktu dan higienis.', reviewDate: '2025-08-29' },
  { id: 4, customerName: 'Keluarga Ibu Rahma', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/IMG-20250829-WA0047.jpg', rating: 5, content: "Terima kasih Let's Klik Aqiqah.id sudah membantu kelancaran tasyakuran kami. Porsi pas, bumbu karinya mantap, dan timnya sangat responsif.", reviewDate: '2025-08-29' },
  { id: 5, customerName: 'Keluarga Bapak Hendra', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/IMG-20250829-WA0030.jpg', rating: 5, content: 'Harga jelas sesuai daftar paket tanpa biaya tersembunyi. Kartu ucapan dan sertifikatnya juga rapi banget. Sangat direkomendasikan.', reviewDate: '2025-08-29' },
  { id: 6, customerName: 'Keluarga Ibu Sari', customerCity: 'Tebing Tinggi', photoUrl: '/images/testimoni/IMG-20250829-WA0033.jpg', rating: 5, content: 'Pelayanan profesional dari konsultasi sampai pesanan tiba di rumah. Nasi box datang dalam keadaan hangat dan tertata rapi. Jazakumullahu khairan.', reviewDate: '2025-08-29' },
];

export const STATIC_FAQS = [
  { id: 1, question: 'Apa itu layanan Aqiqah?', answer: 'Layanan Aqiqah adalah jasa penyediaan hewan aqiqah (domba/kambing) beserta pengolahan masakan dan pengemasan nasi box siap saji untuk membantu keluarga melaksanakan ibadah aqiqah dengan praktis dan higienis.' },
  { id: 2, question: 'Bagaimana cara memilih paket?', answer: 'Anda dapat menggunakan Kalkulator Harga di halaman utama untuk memilih jenis aqiqah (anak laki-laki atau perempuan), kategori paket, jenis domba (betina atau jantan), serta jumlah box.' },
  { id: 3, question: 'Apa perbedaan paket Sederhana, Hemat, Standart, dan Puas?', answer: 'Perbedaan utama terletak pada kelengkapan menu di dalam setiap box. Paket Sederhana berisi menu inti, Paket Hemat menambah Mie, Sambal kentang, dan Pisang, Paket Standart menambah Tumis buncis, dan Paket Puas dilengkapi tambahan Telur.' },
  { id: 4, question: 'Apakah bisa memilih domba betina atau jantan?', answer: 'Ya. Setiap kategori paket dan pilihan jumlah box tersedia untuk domba betina maupun domba jantan dengan rincian harga transparan pada daftar harga.' },
  { id: 5, question: 'Bagaimana proses pemesanan?', answer: 'Pilih paket melalui katalog atau kalkulator harga, klik Pesan Paket Ini, isi formulir pemesanan, konfirmasi ringkasan pesanan, lalu selesaikan pembayaran.' },
  { id: 6, question: 'Bagaimana cara pembayaran?', answer: 'Pembayaran dapat dilakukan melalui transfer rekening bank atau QRIS resmi yang tersedia, lalu unggah bukti transfer untuk diverifikasi admin.' },
  { id: 7, question: 'Apakah tersedia pengiriman?', answer: 'Ya, kami menyediakan layanan pengiriman sesuai wilayah layanan yang telah dikonfigurasi.' },
  { id: 8, question: 'Apakah bisa request tanggal pengiriman?', answer: 'Bisa. Anda dapat menentukan tanggal pengiriman yang diinginkan (disarankan minimal H-2).' },
  { id: 9, question: 'Bagaimana cara mengetahui status pesanan?', answer: 'Gunakan halaman Tracking Pesanan dengan memasukkan Nomor Pesanan dan Token Tracking yang Anda terima saat pemesanan.' },
];

export const STATIC_SETTINGS = {
  brand_name: "LET'S KLIK AQIQAH.ID",
  brand_tagline: 'Aqiqah Mudah, Berkah untuk Keluarga Anda.',
  brand_description: "Let's Klik Aqiqah.id adalah platform layanan Aqiqah dan Catering profesional yang dikembangkan oleh SIDQAVEN untuk mendampingi momen istimewa keluarga Anda.",
  whatsapp_number: '',
  whatsapp_display: 'Hubungi via formulir pemesanan / Admin',
  contact_email: 'Tersedia di konfigurasi Admin Dashboard',
  contact_address: "Let's Klik Aqiqah — Lihat lokasi di Google Maps",
  google_maps_url: 'https://maps.app.goo.gl/ooCJ9MNoAzhd62ns5',
  google_maps_embed_url: 'https://www.google.com/maps?q=3.340815,99.1531345&z=16&output=embed',
  operating_hours: 'Senin – Minggu, 08.00 – 17.00 WIB',
  about_vision: 'Menjadi layanan Aqiqah dan Catering terpercaya yang mengedepankan kualitas hidangan, kehigienisan proses, dan kemudahan pelayanan bagi setiap keluarga.',
  about_mission: 'Menyajikan hidangan aqiqah berkualitas dari bahan pilihan, menjaga ketepatan waktu pengiriman, serta menghadirkan proses pemesanan digital yang transparan dan ramah.',
};
