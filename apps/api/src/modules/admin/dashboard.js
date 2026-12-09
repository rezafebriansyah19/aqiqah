import { Op, fn, col } from 'sequelize';
import { ROLES } from '../../middlewares/auth.js';
import { addDays, todayInJakarta } from '../../utils/crypto.js';
import { plain, toInt } from '../../utils/serialize.js';

export function registerAdminDashboard(admin, { models, auth }) {
  admin.get('/dashboard', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const today = todayInJakarta();
    const todayStart = new Date(`${today}T00:00:00+07:00`);
    const chartStart = new Date(`${addDays(today, -13)}T00:00:00+07:00`);

    const [
      totalOrders,
      todayOrders,
      awaitingPayment,
      awaitingVerification,
      processingOrders,
      completedOrders,
      paidSum,
      recentOrders,
      chartOrders,
    ] = await Promise.all([
      models.Order.count(),
      models.Order.count({ where: { createdAt: { [Op.gte]: todayStart } } }),
      models.Order.count({ where: { paymentStatus: 'awaiting_payment', status: { [Op.ne]: 'cancelled' } } }),
      models.Payment.count({ where: { status: 'awaiting_verification' } }),
      models.Order.count({ where: { status: { [Op.in]: ['payment_verified', 'processing', 'preparing_delivery', 'in_delivery'] } } }),
      models.Order.count({ where: { status: 'completed' } }),
      models.Order.sum('total', { where: { paymentStatus: 'paid', status: { [Op.ne]: 'cancelled' } } }),
      models.Order.findAll({
        include: [{ model: models.OrderItem, as: 'items' }],
        order: [['createdAt', 'DESC']],
        limit: 8,
      }),
      models.Order.findAll({
        attributes: ['createdAt', 'total', 'paymentStatus', 'status'],
        where: { createdAt: { [Op.gte]: chartStart }, status: { [Op.ne]: 'cancelled' } },
        raw: true,
      }),
    ]);

    // Bangun seri 14 hari terakhir (Asia/Jakarta)
    const buckets = new Map();
    for (let i = 13; i >= 0; i -= 1) {
      const dateKey = addDays(today, -i);
      buckets.set(dateKey, { date: dateKey, orders: 0, revenue: 0 });
    }
    for (const row of chartOrders) {
      const dateKey = todayInJakarta(new Date(row.createdAt));
      const bucket = buckets.get(dateKey);
      if (bucket) {
        bucket.orders += 1;
        if (row.paymentStatus === 'paid') bucket.revenue += toInt(row.total) || 0;
      }
    }

    return {
      data: {
        summary: {
          totalOrders,
          todayOrders,
          awaitingPayment,
          awaitingVerification,
          processingOrders,
          completedOrders,
          totalRevenue: toInt(paidSum) || 0,
        },
        salesChart: [...buckets.values()],
        recentOrders: recentOrders.map((o) => {
          const d = plain(o);
          const item = d.items?.[0];
          return {
            id: toInt(d.id),
            orderNumber: d.orderNumber,
            customerName: d.customerName,
            packageSummary: item ? `${item.packageName} (${item.boxCount} Box)` : '-',
            deliveryDate: d.deliveryDate,
            total: toInt(d.total),
            status: d.status,
            paymentStatus: d.paymentStatus,
            createdAt: d.createdAt,
          };
        }),
      },
    };
  });
}
