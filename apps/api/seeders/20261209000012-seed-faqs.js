const INITIAL_FAQS = [
  {
    question: 'Apa itu layanan Aqiqah?',
    answer: 'Layanan Aqiqah adalah jasa penyediaan hewan aqiqah (domba/kambing) beserta pengolahan masakan dan pengemasan nasi box siap saji untuk membantu keluarga melaksanakan ibadah aqiqah dengan praktis dan higienis.',
  },
  {
    question: 'Bagaimana cara memilih paket?',
    answer: 'Anda dapat menggunakan Kalkulator Harga di halaman utama untuk memilih jenis aqiqah (anak laki-laki atau perempuan), kategori paket, jenis domba (betina atau jantan), serta jumlah box. Sistem akan menampilkan isi menu dan total harga secara transparan.',
  },
  {
    question: 'Apa perbedaan paket Sederhana, Hemat, Standart, dan Puas?',
    answer: 'Perbedaan utama terletak pada kelengkapan menu di dalam setiap box. Paket Sederhana berisi menu inti (Nasi, Acar, Kari, Tauco), Paket Hemat menambah Mie, Sambal kentang, dan Pisang, Paket Standart menambah Tumis buncis, dan Paket Puas dilengkapi tambahan Telur. Semua paket sudah termasuk alat makan dan kartu ucapan.',
  },
  {
    question: 'Apakah bisa memilih domba betina atau jantan?',
    answer: 'Ya. Setiap kategori paket dan pilihan jumlah box tersedia untuk domba betina maupun domba jantan dengan rincian harga yang tercantum jelas pada daftar harga.',
  },
  {
    question: 'Bagaimana proses pemesanan?',
    answer: 'Pilih paket melalui katalog atau kalkulator harga, klik tombol Pesan Paket Ini, isi formulir pemesanan dengan lengkap, konfirmasi ringkasan pesanan, lalu selesaikan pembayaran dan unggah bukti transfer.',
  },
  {
    question: 'Bagaimana cara pembayaran?',
    answer: 'Pembayaran dapat dilakukan melalui rekening bank atau QRIS yang tampil pada halaman pembayaran setelah pesanan dibuat. Setelah transfer, unggah bukti pembayaran untuk diverifikasi oleh tim admin kami.',
  },
  {
    question: 'Apakah tersedia pengiriman?',
    answer: 'Ya, kami menyediakan layanan pengiriman sesuai wilayah layanan yang telah dikonfigurasi. Biaya pengiriman ditampilkan berdasarkan wilayah yang Anda pilih atau akan dikonfirmasi oleh admin untuk lokasi di luar daftar wilayah.',
  },
  {
    question: 'Apakah bisa request tanggal pengiriman?',
    answer: 'Bisa. Anda dapat menentukan tanggal pengiriman yang diinginkan pada formulir pemesanan (disarankan minimal H-2 agar persiapan pengolahan dan pengiriman berjalan optimal).',
  },
  {
    question: 'Bagaimana cara mengetahui status pesanan?',
    answer: 'Gunakan halaman Tracking Pesanan dengan memasukkan Nomor Pesanan dan Token Tracking yang Anda terima saat pemesanan. Anda dapat memantau setiap tahapan mulai dari pesanan diterima hingga selesai dikirim.',
  },
];

export default {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query('SELECT COUNT(*) AS total FROM `faqs`');
    if (Number(existing[0]?.total || 0) > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert(
      'faqs',
      INITIAL_FAQS.map((item, idx) => ({
        question: item.question,
        answer: item.answer,
        sort_order: idx + 1,
        is_published: true,
        created_at: now,
        updated_at: now,
      })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('faqs', null, {});
  },
};
