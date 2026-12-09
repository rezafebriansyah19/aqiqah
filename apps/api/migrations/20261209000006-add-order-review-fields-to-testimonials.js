export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('testimonials', 'order_id', {
      type: Sequelize.BIGINT.UNSIGNED,
      allowNull: true,
      references: { model: 'orders', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addColumn('testimonials', 'suggestion', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await queryInterface.addIndex('testimonials', ['order_id'], {
      unique: true,
      name: 'testimonials_unique_order_id',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('testimonials', 'testimonials_unique_order_id');
    await queryInterface.removeColumn('testimonials', 'suggestion');
    await queryInterface.removeColumn('testimonials', 'order_id');
  },
};
