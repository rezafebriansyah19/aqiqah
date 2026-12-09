const timestamps = (Sequelize) => ({
  created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
  updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
});

const tableOptions = { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', engine: 'InnoDB' };

const orderRef = (Sequelize, onDelete = 'CASCADE') => ({
  type: Sequelize.BIGINT.UNSIGNED,
  allowNull: false,
  references: { model: 'orders', key: 'id' },
  onDelete,
  onUpdate: 'CASCADE',
});

const adminRef = (Sequelize) => ({
  type: Sequelize.BIGINT.UNSIGNED,
  allowNull: true,
  references: { model: 'admin_users', key: 'id' },
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('orders', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_number: { type: Sequelize.STRING(24), allowNull: false, unique: true },
      tracking_token_hash: { type: Sequelize.CHAR(64), allowNull: false },
      customer_name: { type: Sequelize.STRING(120), allowNull: false },
      customer_phone: { type: Sequelize.STRING(20), allowNull: false },
      customer_email: { type: Sequelize.STRING(190), allowNull: true },
      child_name: { type: Sequelize.STRING(120), allowNull: true },
      address: { type: Sequelize.TEXT, allowNull: false },
      district: { type: Sequelize.STRING(120), allowNull: false },
      city: { type: Sequelize.STRING(120), allowNull: false },
      postal_code: { type: Sequelize.STRING(10), allowNull: true },
      delivery_zone_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'delivery_zones', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      delivery_date: { type: Sequelize.DATEONLY, allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'received' },
      payment_status: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'awaiting_payment' },
      subtotal: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      delivery_fee: { type: Sequelize.BIGINT.UNSIGNED, allowNull: true },
      delivery_fee_confirmed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      total: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      confirmed_at: { type: Sequelize.DATE, allowNull: false },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      cancelled_at: { type: Sequelize.DATE, allowNull: true },
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('orders', ['status']);
    await queryInterface.addIndex('orders', ['payment_status']);
    await queryInterface.addIndex('orders', ['created_at']);
    await queryInterface.addIndex('orders', ['delivery_date']);

    await queryInterface.createTable('order_items', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_id: orderRef(Sequelize),
      package_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'packages', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      package_price_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'package_prices', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      package_name: { type: Sequelize.STRING(120), allowNull: false },
      child_gender: { type: Sequelize.STRING(10), allowNull: false },
      sheep_type: { type: Sequelize.STRING(10), allowNull: false },
      box_count: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      unit_price: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      quantity: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      line_total: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      menu_snapshot: { type: Sequelize.TEXT, allowNull: true },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('order_status_histories', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_id: orderRef(Sequelize),
      from_status: { type: Sequelize.STRING(30), allowNull: true },
      to_status: { type: Sequelize.STRING(30), allowNull: false },
      actor: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'system' },
      note: { type: Sequelize.STRING(500), allowNull: true },
      changed_by: adminRef(Sequelize),
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('order_status_histories', ['order_id', 'created_at']);

    await queryInterface.createTable('order_internal_notes', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_id: orderRef(Sequelize),
      admin_id: adminRef(Sequelize),
      note: { type: Sequelize.TEXT, allowNull: false },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('deliveries', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_id: { ...orderRef(Sequelize), unique: true },
      scheduled_date: { type: Sequelize.DATEONLY, allowNull: true },
      time_window: { type: Sequelize.STRING(60), allowNull: true },
      courier_name: { type: Sequelize.STRING(120), allowNull: true },
      courier_phone: { type: Sequelize.STRING(20), allowNull: true },
      notes: { type: Sequelize.STRING(500), allowNull: true },
      ...timestamps(Sequelize),
    }, tableOptions);

    await queryInterface.createTable('payments', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      order_id: orderRef(Sequelize),
      payment_method_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'payment_methods', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      amount: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      sender_name: { type: Sequelize.STRING(120), allowNull: true },
      proof_path: { type: Sequelize.STRING(255), allowNull: false },
      proof_mime: { type: Sequelize.STRING(50), allowNull: false },
      proof_size: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      status: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'awaiting_verification' },
      reviewed_by: adminRef(Sequelize),
      reviewed_at: { type: Sequelize.DATE, allowNull: true },
      rejection_reason: { type: Sequelize.STRING(500), allowNull: true },
      ...timestamps(Sequelize),
    }, tableOptions);
    await queryInterface.addIndex('payments', ['status']);
    await queryInterface.addIndex('payments', ['order_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('payments');
    await queryInterface.dropTable('deliveries');
    await queryInterface.dropTable('order_internal_notes');
    await queryInterface.dropTable('order_status_histories');
    await queryInterface.dropTable('order_items');
    await queryInterface.dropTable('orders');
  },
};
