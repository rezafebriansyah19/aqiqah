const INITIAL_SETTINGS = [
  ['brand_name', "LET'S KLIK AQIQAH.ID", 'general'],
  ['brand_tagline', 'Aqiqah Mudah, Berkah untuk Keluarga Anda.', 'general'],
  ['brand_description', "Let's Klik Aqiqah.id adalah platform layanan Aqiqah dan Catering profesional yang dikembangkan oleh SIDQAVEN untuk mendampingi momen istimewa keluarga Anda.", 'general'],
  ['whatsapp_number', '', 'whatsapp'],
  ['whatsapp_display', 'BELUM DIATUR (ubah di Admin > Pengaturan WhatsApp)', 'whatsapp'],
  ['whatsapp_default_message', "Assalamu'alaikum, saya ingin berkonsultasi mengenai paket Aqiqah Let's Klik Aqiqah.id.", 'whatsapp'],
  ['contact_email', 'BELUM DIATUR (ubah di Admin > Pengaturan Website)', 'general'],
  ['contact_address', 'BELUM DIATUR (ubah di Admin > Pengaturan Website)', 'general'],
  ['google_maps_url', 'https://maps.app.goo.gl/ooCJ9MNoAzhd62ns5', 'general'],
  ['google_maps_embed_url', 'https://www.google.com/maps?q=3.340815,99.1531345&z=16&output=embed', 'general'],
  ['operating_hours', 'Senin – Minggu, 08.00 – 17.00 WIB', 'general'],
  ['social_instagram', '', 'social'],
  ['social_facebook', '', 'social'],
  ['social_tiktok', '', 'social'],
  ['social_youtube', '', 'social'],
  ['about_vision', 'Menjadi layanan Aqiqah dan Catering terpercaya yang mengedepankan kualitas hidangan, kehigienisan proses, dan kemudahan pelayanan bagi setiap keluarga.', 'general'],
  ['about_mission', 'Menyajikan hidangan aqiqah berkualitas dari bahan pilihan, menjaga ketepatan waktu pengiriman, serta menghadirkan proses pemesanan digital yang transparan dan ramah.', 'general'],
];

export default {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'website_settings',
      INITIAL_SETTINGS.map(([key, value, groupName]) => ({
        key,
        value: JSON.stringify(value),
        group_name: groupName,
        is_public: true,
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true },
    );

    const [existingMethods] = await queryInterface.sequelize.query('SELECT COUNT(*) AS total FROM `payment_methods`');
    if (Number(existingMethods[0]?.total || 0) === 0) {
      await queryInterface.bulkInsert('payment_methods', [{
        type: 'bank_transfer',
        label: 'Transfer Bank (Rekening Belum Diatur)',
        bank_name: 'BELUM DIATUR — ubah di Admin > Rekening/QRIS',
        account_name: 'BELUM DIATUR',
        account_number: 'BELUM DIATUR',
        qris_image_url: null,
        instructions: 'Silakan hubungi admin atau tunggu admin mengatur nomor rekening resmi pada Dashboard Admin.',
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      }]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('website_settings', { key: INITIAL_SETTINGS.map(([k]) => k) });
  },
};
