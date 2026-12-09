import bcrypt from 'bcryptjs';

export default {
  async up(queryInterface, _Sequelize, { config } = {}) {
    const email = (config?.adminSeed?.email || process.env.ADMIN_SEED_EMAIL || 'admin@letsklikaqiqah.local').trim().toLowerCase();
    const password = config?.adminSeed?.password || process.env.ADMIN_SEED_PASSWORD;
    const name = config?.adminSeed?.name || process.env.ADMIN_SEED_NAME || 'Super Admin';
    if (!password) {
      throw new Error('ADMIN_SEED_PASSWORD wajib diatur di .env sebelum menjalankan seeder admin.');
    }

    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM `admin_users` WHERE `email` = ? LIMIT 1',
      { replacements: [email] },
    );
    if (existing.length > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert('admin_users', [{
      name,
      email,
      password_hash: await bcrypt.hash(password, 12),
      role: 'super_admin',
      is_active: true,
      created_at: now,
      updated_at: now,
    }]);
  },

  async down(queryInterface) {
    const email = (process.env.ADMIN_SEED_EMAIL || 'admin@letsklikaqiqah.local').trim().toLowerCase();
    await queryInterface.bulkDelete('admin_users', { email });
  },
};
