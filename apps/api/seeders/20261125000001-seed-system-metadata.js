export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('system_metadata', [{
      key: 'foundation_schema_version',
      value: 'foundation-v1',
      created_at: new Date(),
      updated_at: new Date(),
    }], { ignoreDuplicates: true });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('system_metadata', { key: 'foundation_schema_version' });
  },
};
