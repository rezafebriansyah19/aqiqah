const timestamps = (Sequelize) => ({
  created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
  updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
});

const tableOptions = { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', engine: 'InnoDB' };

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('galleries', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(160), allowNull: false },
      category: { type: Sequelize.STRING(30), allowNull: false },
      image_url: { type: Sequelize.STRING(255), allowNull: false },
      thumb_url: { type: Sequelize.STRING(255), allowNull: true },
      alt_text: { type: Sequelize.STRING(255), allowNull: true },
      width: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      height: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('galleries', ['is_published', 'sort_order']);

    await queryInterface.createTable('testimonials', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      customer_name: { type: Sequelize.STRING(120), allowNull: false },
      customer_city: { type: Sequelize.STRING(120), allowNull: true },
      photo_url: { type: Sequelize.STRING(255), allowNull: true },
      rating: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false, defaultValue: 5 },
      content: { type: Sequelize.TEXT, allowNull: false },
      review_date: { type: Sequelize.DATEONLY, allowNull: false },
      has_consent: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_demo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('faqs', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      question: { type: Sequelize.STRING(255), allowNull: false },
      answer: { type: Sequelize.TEXT, allowNull: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_published: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps(Sequelize),
    }, tableOptions);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('faqs');
    await queryInterface.dropTable('testimonials');
    await queryInterface.dropTable('galleries');
  },
};
