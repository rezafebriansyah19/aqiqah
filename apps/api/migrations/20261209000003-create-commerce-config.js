const timestamps = (Sequelize) => ({
  created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
  updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
});

const tableOptions = { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', engine: 'InnoDB' };

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('delivery_zones', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      city: { type: Sequelize.STRING(120), allowNull: false },
      district: { type: Sequelize.STRING(120), allowNull: true },
      fee: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      notes: { type: Sequelize.STRING(255), allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('payment_methods', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      type: { type: Sequelize.STRING(20), allowNull: false },
      label: { type: Sequelize.STRING(120), allowNull: false },
      bank_name: { type: Sequelize.STRING(120), allowNull: true },
      account_name: { type: Sequelize.STRING(160), allowNull: true },
      account_number: { type: Sequelize.STRING(60), allowNull: true },
      qris_image_url: { type: Sequelize.STRING(255), allowNull: true },
      instructions: { type: Sequelize.TEXT, allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('website_settings', {
      key: { type: Sequelize.STRING(100), allowNull: false, primaryKey: true },
      value: { type: Sequelize.TEXT, allowNull: true },
      group_name: { type: Sequelize.STRING(50), allowNull: false, defaultValue: 'general' },
      is_public: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('website_settings');
    await queryInterface.dropTable('payment_methods');
    await queryInterface.dropTable('delivery_zones');
  },
};
