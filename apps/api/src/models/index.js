import { DataTypes } from 'sequelize';

const id = { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true };

/** Helper kolom TEXT yang menyimpan JSON (portabel untuk MySQL 8 dan MariaDB). */
function jsonText(field) {
  return {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const raw = this.getDataValue(field);
      if (raw === null || raw === undefined || raw === '') return null;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    },
    set(value) {
      this.setDataValue(field, value === undefined || value === null ? null : JSON.stringify(value));
    },
  };
}

export function defineModels(sequelize) {
  const options = (tableName, extra = {}) => ({ tableName, underscored: true, timestamps: true, ...extra });

  const AdminUser = sequelize.define('AdminUser', {
    id,
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'admin' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true },
  }, options('admin_users', {
    defaultScope: { attributes: { exclude: ['passwordHash'] } },
    scopes: { withPassword: { attributes: { include: ['passwordHash'] } } },
  }));

  const Package = sequelize.define('Package', {
    id,
    slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    tagline: { type: DataTypes.STRING(160), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    imageUrl: { type: DataTypes.STRING(255), allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  }, options('packages'));

  const PackageMenuItem = sequelize.define('PackageMenuItem', {
    id,
    packageId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(120), allowNull: false },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  }, options('package_menu_items'));

  const PackagePrice = sequelize.define('PackagePrice', {
    id,
    packageId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    childGender: { type: DataTypes.STRING(10), allowNull: false },
    sheepType: { type: DataTypes.STRING(10), allowNull: false },
    boxCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    price: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('package_prices'));

  const DeliveryZone = sequelize.define('DeliveryZone', {
    id,
    name: { type: DataTypes.STRING(120), allowNull: false },
    city: { type: DataTypes.STRING(120), allowNull: false },
    district: { type: DataTypes.STRING(120), allowNull: true },
    fee: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0 },
    notes: { type: DataTypes.STRING(255), allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('delivery_zones'));

  const PaymentMethod = sequelize.define('PaymentMethod', {
    id,
    type: { type: DataTypes.STRING(20), allowNull: false },
    label: { type: DataTypes.STRING(120), allowNull: false },
    bankName: { type: DataTypes.STRING(120), allowNull: true },
    accountName: { type: DataTypes.STRING(160), allowNull: true },
    accountNumber: { type: DataTypes.STRING(60), allowNull: true },
    qrisImageUrl: { type: DataTypes.STRING(255), allowNull: true },
    instructions: { type: DataTypes.TEXT, allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('payment_methods'));

  const WebsiteSetting = sequelize.define('WebsiteSetting', {
    key: { type: DataTypes.STRING(100), allowNull: false, primaryKey: true },
    value: jsonText('value'),
    groupName: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'general' },
    isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('website_settings'));

  const Order = sequelize.define('Order', {
    id,
    orderNumber: { type: DataTypes.STRING(24), allowNull: false, unique: true },
    trackingTokenHash: { type: DataTypes.CHAR(64), allowNull: false },
    customerName: { type: DataTypes.STRING(120), allowNull: false },
    customerPhone: { type: DataTypes.STRING(20), allowNull: false },
    customerEmail: { type: DataTypes.STRING(190), allowNull: true },
    childName: { type: DataTypes.STRING(120), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: false },
    district: { type: DataTypes.STRING(120), allowNull: false },
    city: { type: DataTypes.STRING(120), allowNull: false },
    postalCode: { type: DataTypes.STRING(10), allowNull: true },
    deliveryZoneId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    deliveryDate: { type: DataTypes.DATEONLY, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'received' },
    paymentStatus: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'awaiting_payment' },
    subtotal: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    deliveryFee: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    deliveryFeeConfirmed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    total: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    confirmedAt: { type: DataTypes.DATE, allowNull: false },
    completedAt: { type: DataTypes.DATE, allowNull: true },
    cancelledAt: { type: DataTypes.DATE, allowNull: true },
  }, options('orders', {
    defaultScope: { attributes: { exclude: ['trackingTokenHash'] } },
    scopes: { withToken: { attributes: { include: ['trackingTokenHash'] } } },
  }));

  const OrderItem = sequelize.define('OrderItem', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    packageId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    packagePriceId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    packageName: { type: DataTypes.STRING(120), allowNull: false },
    childGender: { type: DataTypes.STRING(10), allowNull: false },
    sheepType: { type: DataTypes.STRING(10), allowNull: false },
    boxCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    unitPrice: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    lineTotal: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    menuSnapshot: jsonText('menuSnapshot'),
  }, options('order_items'));

  const OrderStatusHistory = sequelize.define('OrderStatusHistory', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    fromStatus: { type: DataTypes.STRING(30), allowNull: true },
    toStatus: { type: DataTypes.STRING(30), allowNull: false },
    actor: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'system' },
    note: { type: DataTypes.STRING(500), allowNull: true },
    changedBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
  }, options('order_status_histories'));

  const OrderInternalNote = sequelize.define('OrderInternalNote', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    adminId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    note: { type: DataTypes.TEXT, allowNull: false },
  }, options('order_internal_notes'));

  const Delivery = sequelize.define('Delivery', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true },
    scheduledDate: { type: DataTypes.DATEONLY, allowNull: true },
    timeWindow: { type: DataTypes.STRING(60), allowNull: true },
    courierName: { type: DataTypes.STRING(120), allowNull: true },
    courierPhone: { type: DataTypes.STRING(20), allowNull: true },
    notes: { type: DataTypes.STRING(500), allowNull: true },
  }, options('deliveries'));

  const Payment = sequelize.define('Payment', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    paymentMethodId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    amount: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    senderName: { type: DataTypes.STRING(120), allowNull: true },
    proofPath: { type: DataTypes.STRING(255), allowNull: false },
    proofMime: { type: DataTypes.STRING(50), allowNull: false },
    proofSize: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'awaiting_verification' },
    reviewedBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
    rejectionReason: { type: DataTypes.STRING(500), allowNull: true },
  }, options('payments'));

  const Gallery = sequelize.define('Gallery', {
    id,
    title: { type: DataTypes.STRING(160), allowNull: false },
    category: { type: DataTypes.STRING(30), allowNull: false },
    imageUrl: { type: DataTypes.STRING(255), allowNull: false },
    thumbUrl: { type: DataTypes.STRING(255), allowNull: true },
    altText: { type: DataTypes.STRING(255), allowNull: true },
    width: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    height: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('galleries'));

  const Testimonial = sequelize.define('Testimonial', {
    id,
    orderId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, unique: true },
    customerName: { type: DataTypes.STRING(120), allowNull: false },
    customerCity: { type: DataTypes.STRING(120), allowNull: true },
    photoUrl: { type: DataTypes.STRING(255), allowNull: true },
    rating: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 5 },
    content: { type: DataTypes.TEXT, allowNull: false },
    suggestion: { type: DataTypes.TEXT, allowNull: true },
    reviewDate: { type: DataTypes.DATEONLY, allowNull: false },
    hasConsent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isDemo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  }, options('testimonials'));

  const Faq = sequelize.define('Faq', {
    id,
    question: { type: DataTypes.STRING(255), allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: false },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isPublished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, options('faqs'));

  // Relasi
  Package.hasMany(PackageMenuItem, { as: 'menuItems', foreignKey: 'packageId' });
  PackageMenuItem.belongsTo(Package, { as: 'package', foreignKey: 'packageId' });
  Package.hasMany(PackagePrice, { as: 'prices', foreignKey: 'packageId' });
  PackagePrice.belongsTo(Package, { as: 'package', foreignKey: 'packageId' });

  Order.hasMany(OrderItem, { as: 'items', foreignKey: 'orderId' });
  OrderItem.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
  OrderItem.belongsTo(Package, { as: 'package', foreignKey: 'packageId' });
  Order.belongsTo(DeliveryZone, { as: 'deliveryZone', foreignKey: 'deliveryZoneId' });
  Order.hasMany(OrderStatusHistory, { as: 'statusHistories', foreignKey: 'orderId' });
  OrderStatusHistory.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
  OrderStatusHistory.belongsTo(AdminUser, { as: 'admin', foreignKey: 'changedBy' });
  Order.hasMany(OrderInternalNote, { as: 'internalNotes', foreignKey: 'orderId' });
  OrderInternalNote.belongsTo(AdminUser, { as: 'admin', foreignKey: 'adminId' });
  Order.hasOne(Delivery, { as: 'delivery', foreignKey: 'orderId' });
  Delivery.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
  Order.hasMany(Payment, { as: 'payments', foreignKey: 'orderId' });
  Order.hasOne(Testimonial, { as: 'testimonial', foreignKey: 'orderId' });
  Testimonial.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
  Payment.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
  Payment.belongsTo(PaymentMethod, { as: 'paymentMethod', foreignKey: 'paymentMethodId' });
  Payment.belongsTo(AdminUser, { as: 'reviewer', foreignKey: 'reviewedBy' });

  return {
    AdminUser,
    Package,
    PackageMenuItem,
    PackagePrice,
    DeliveryZone,
    PaymentMethod,
    WebsiteSetting,
    Order,
    OrderItem,
    OrderStatusHistory,
    OrderInternalNote,
    Delivery,
    Payment,
    Gallery,
    Testimonial,
    Faq,
  };
}
