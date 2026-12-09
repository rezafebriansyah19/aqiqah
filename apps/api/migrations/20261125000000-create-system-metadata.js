export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('system_metadata', {
      key: {
        type: Sequelize.STRING(100),
        allowNull: false,
        primaryKey: true,
      },
      value: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('system_metadata');
  },
};
