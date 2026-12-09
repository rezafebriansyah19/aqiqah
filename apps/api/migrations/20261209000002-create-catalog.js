const timestamps = (Sequelize) => ({
  created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
  updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
});

const tableOptions = { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', engine: 'InnoDB' };

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('packages', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      slug: { type: Sequelize.STRING(80), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      tagline: { type: Sequelize.STRING(160), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      image_url: { type: Sequelize.STRING(255), allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('package_menu_items', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      package_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'packages', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      name: { type: Sequelize.STRING(120), allowNull: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('package_menu_items', ['package_id', 'sort_order']);

    await queryInterface.createTable('package_prices', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      package_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'packages', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      child_gender: { type: Sequelize.STRING(10), allowNull: false },
      sheep_type: { type: Sequelize.STRING(10), allowNull: false },
      box_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      price: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('package_prices', ['package_id', 'child_gender', 'sheep_type', 'box_count'], {
      unique: true,
      name: 'package_prices_unique_combination',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('package_prices');
    await queryInterface.dropTable('package_menu_items');
    await queryInterface.dropTable('packages');
  },
};
