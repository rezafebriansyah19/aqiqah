import { Op } from 'sequelize';
import { ORDER_STATUSES } from '@lets-klik/shared';
import { ROLES } from '../../middlewares/auth.js';
import { badRequest, notFound } from '../../utils/errors.js';
import { paginated, pagination, plain, toInt } from '../../utils/serialize.js';

const VALID_ORDER_STATUSES = Object.keys(ORDER_STATUSES);

function serializeAdminOrder(order) {
  const d = plain(order);
  return {
    id: toInt(d.id),
    orderNumber: d.orderNumber,
    customerName: d.customerName,
    customerPhone: d.customerPhone,
    customerEmail: d.customerEmail,
    childName: d.childName,
    address: d.address,
    district: d.district,
    city: d.city,
    postalCode: d.postalCode,
    deliveryDate: d.deliveryDate,
    notes: d.notes,
    status: d.status,
    paymentStatus: d.paymentStatus,
    subtotal: toInt(d.subtotal),
    deliveryFee: toInt(d.deliveryFee),
    deliveryFeeConfirmed: Boolean(d.deliveryFeeConfirmed),
    total: toInt(d.total),
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
    deliveryZone: d.deliveryZone ? { id: toInt(d.deliveryZone.id), name: d.deliveryZone.name, fee: toInt(d.deliveryZone.fee) } : null,
    items: (d.items || []).map((i) => ({
      id: toInt(i.id),
      packageName: i.packageName,
      childGender: i.childGender,
      sheepType: i.sheepType,
      boxCount: toInt(i.boxCount),
      unitPrice: toInt(i.unitPrice),
      quantity: toInt(i.quantity),
      lineTotal: toInt(i.lineTotal),
      menuSnapshot: i.menuSnapshot || [],
    })),
    payments: (d.payments || []).map((p) => ({
      id: toInt(p.id),
      amount: toInt(p.amount),
      senderName: p.senderName,
      status: p.status,
      rejectionReason: p.rejectionReason,
      reviewedAt: p.reviewedAt,
      createdAt: p.createdAt,
      proofUrl: `/api/v1/admin/payments/${p.id}/proof`,
      paymentMethod: p.paymentMethod ? { id: toInt(p.paymentMethod.id), label: p.paymentMethod.label } : null,
    })),
    delivery: d.delivery ? {
      scheduledDate: d.delivery.scheduledDate,
      timeWindow: d.delivery.timeWindow,
      courierName: d.delivery.courierName,
      courierPhone: d.delivery.courierPhone,
      notes: d.delivery.notes,
    } : null,
    statusHistories: (d.statusHistories || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((h) => ({
        id: toInt(h.id),
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        actor: h.actor,
        note: h.note,
        adminName: h.admin?.name || null,
        createdAt: h.createdAt,
      })),
    internalNotes: (d.internalNotes || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((n) => ({
        id: toInt(n.id),
        note: n.note,
        adminName: n.admin?.name || null,
        createdAt: n.createdAt,
      })),
  };
}

export function registerAdminOrders(admin, { sequelize, models, auth }) {
  admin.get('/orders', { preHandler: auth.requireRole(...ROLES.ALL) }, async (request) => {
    const pg = pagination(request.query);
    const where = {};
    if (request.query.status) where.status = request.query.status;
    if (request.query.paymentStatus) where.paymentStatus = request.query.paymentStatus;
    if (request.query.q) {
      const like = `%${String(request.query.q).trim()}%`;
      where[Op.or] = [
        { orderNumber: { [Op.like]: like } },
        { customerName: { [Op.like]: like } },
        { customerPhone: { [Op.like]: like } },
        { city: { [Op.like]: like } },
      ];
    }

    const { rows, count } = await models.Order.findAndCountAll({
      where,
      include: [{ model: models.OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
      limit: pg.limit,
      offset: pg.offset,
      distinct: true,
    });

    return paginated(rows.map(serializeAdminOrder), count, pg);
  });

  admin.get('/orders/:id', { preHandler: auth.requireRole(...ROLES.ALL) }, async (request) => {
    const order = await models.Order.findByPk(request.params.id, {
      include: [
        { model: models.OrderItem, as: 'items' },
        { model: models.DeliveryZone, as: 'deliveryZone' },
        { model: models.Delivery, as: 'delivery' },
        { model: models.Payment, as: 'payments', include: [{ model: models.PaymentMethod, as: 'paymentMethod' }] },
        { model: models.OrderStatusHistory, as: 'statusHistories', include: [{ model: models.AdminUser, as: 'admin', attributes: ['id', 'name'] }] },
        { model: models.OrderInternalNote, as: 'internalNotes', include: [{ model: models.AdminUser, as: 'admin', attributes: ['id', 'name'] }] },
      ],
    });
    if (!order) throw notFound('Pesanan tidak ditemukan.');
    return { data: serializeAdminOrder(order) };
  });

  admin.patch('/orders/:id/status', {
    preHandler: auth.requireRole(...ROLES.ALL),
    schema: {
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', enum: VALID_ORDER_STATUSES },
          note: { type: 'string', maxLength: 500 },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const { status, note } = request.body;
    return sequelize.transaction(async (transaction) => {
      const order = await models.Order.findByPk(request.params.id, { transaction });
      if (!order) throw notFound('Pesanan tidak ditemukan.');
      const fromStatus = order.status;
      if (fromStatus === status && !note) throw badRequest('Status pesanan tidak berubah.');

      const updates = { status };
      if (status === 'completed' && !order.completedAt) updates.completedAt = new Date();
      if (status === 'cancelled' && !order.cancelledAt) updates.cancelledAt = new Date();
      await order.update(updates, { transaction });

      await models.OrderStatusHistory.create({
        orderId: order.id,
        fromStatus,
        toStatus: status,
        actor: 'admin',
        note: note?.trim() || `Status diubah menjadi ${ORDER_STATUSES[status]}.`,
        changedBy: request.admin.id,
      }, { transaction });

      return { data: { id: toInt(order.id), status: order.status } };
    });
  });

  admin.patch('/orders/:id/delivery', {
    preHandler: auth.requireRole(...ROLES.ALL),
    schema: {
      body: {
        type: 'object',
        properties: {
          scheduledDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          timeWindow: { type: 'string', maxLength: 60 },
          courierName: { type: 'string', maxLength: 120 },
          courierPhone: { type: 'string', maxLength: 20 },
          notes: { type: 'string', maxLength: 500 },
          deliveryFee: { type: 'integer', minimum: 0 },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    return sequelize.transaction(async (transaction) => {
      const order = await models.Order.findByPk(request.params.id, { transaction });
      if (!order) throw notFound('Pesanan tidak ditemukan.');

      const { deliveryFee, ...deliveryFields } = request.body;
      const [delivery] = await models.Delivery.findOrCreate({
        where: { orderId: order.id },
        defaults: { orderId: order.id, scheduledDate: order.deliveryDate },
        transaction,
      });
      await delivery.update(deliveryFields, { transaction });

      if (deliveryFields.scheduledDate) {
        await order.update({ deliveryDate: deliveryFields.scheduledDate }, { transaction });
      }
      if (deliveryFee !== undefined) {
        await order.update({
          deliveryFee,
          deliveryFeeConfirmed: true,
          total: toInt(order.subtotal) + deliveryFee,
        }, { transaction });
      }

      return { data: { ok: true, delivery: plain(delivery), total: toInt(order.total) } };
    });
  });

  admin.post('/orders/:id/notes', {
    preHandler: auth.requireRole(...ROLES.ALL),
    schema: {
      body: {
        type: 'object',
        required: ['note'],
        properties: { note: { type: 'string', minLength: 1, maxLength: 2000 } },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const order = await models.Order.findByPk(request.params.id);
    if (!order) throw notFound('Pesanan tidak ditemukan.');

    const created = await models.OrderInternalNote.create({
      orderId: order.id,
      adminId: request.admin.id,
      note: request.body.note.trim(),
    });
    return reply.code(201).send({
      data: {
        id: toInt(created.id),
        note: created.note,
        adminName: request.admin.name,
        createdAt: created.createdAt,
      },
    });
  });
}
