const INITIAL_GALLERIES = [
  {
    title: 'Nasi Box Aqiqah — Tampilan Menu Lengkap',
    category: 'nasi_box',
    image_url: '/images/real/nasi-box-1.webp',
    thumb_url: '/images/real/nasi-box-1.webp',
    alt_text: 'Nasi box aqiqah berisi nasi, kari, mie, acar, sambal kentang, dan pisang',
    sort_order: 1,
  },
  {
    title: 'Penyajian Menu Box Higienis',
    category: 'menu',
    image_url: '/images/real/nasi-box-2.webp',
    thumb_url: '/images/real/nasi-box-2.webp',
    alt_text: 'Detail penyajian menu makanan dalam kotak higienis Let\'s Klik Aqiqah.id',
    sort_order: 2,
  },
  {
    title: 'Pengemasan Nasi Box Siap Antar',
    category: 'packaging',
    image_url: '/images/real/nasi-box-3.webp',
    thumb_url: '/images/real/nasi-box-3.webp',
    alt_text: 'Pengemasan nasi box aqiqah rapi dan tertutup higienis',
    sort_order: 3,
  },
  {
    title: "Gerai Layanan Let's Klik Aqiqah.id",
    category: 'proses',
    image_url: '/images/real/outlet-aqiqah.webp',
    thumb_url: '/images/real/outlet-aqiqah.webp',
    alt_text: "Gerai layanan aqiqah dan qurban Let's Klik Aqiqah.id",
    sort_order: 4,
  },
];

export default {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query('SELECT COUNT(*) AS total FROM `galleries`');
    if (Number(existing[0]?.total || 0) > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert(
      'galleries',
      INITIAL_GALLERIES.map((g) => ({
        ...g,
        is_published: true,
        created_at: now,
        updated_at: now,
      })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('galleries', null, {});
  },
};
