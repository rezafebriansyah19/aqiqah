import fs from 'node:fs/promises';
import path from 'node:path';
import { ROLES } from '../../middlewares/auth.js';
import { badRequest, notFound } from '../../utils/errors.js';
import { paginated, pagination, plain, toInt } from '../../utils/serialize.js';

export function registerAdminPayments(admin, { config, sequelize, models, auth }) {
  admin.get('/payments', { preHandler: auth.requireRole(...ROLES.ALL) }, async (request) => {
    const pg = pagination(request.query);
    const where = {};
    if (request.query.status) where.status = request.query.status;

    const { rows, count } = await models.Payment.findAndCountAll({
      where,
      include: [
        { model: models.Order, as: 'order', attributes: ['id', 'orderNumber', 'customerName', 'customerPhone', 'total', 'status', 'paymentStatus'] },
        { model: models.PaymentMethod, as: 'paymentMethod', attributes: ['id', 'label', 'type'] },
        { model: models.AdminUser, as: 'reviewer', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: pg.limit,
      offset: pg.offset,
      distinct: true,
    });

    const data = rows.map((p) => {
      const d = plain(p);
      return {
        id: toInt(d.id),
        amount: toInt(d.amount),
        senderName: d.senderName,
        status: d.status,
        rejectionReason: d.rejectionReason,
        reviewedAt: d.reviewedAt,
        reviewerName: d.reviewer?.name || null,
        createdAt: d.createdAt,
        proofUrl: `/api/v1/admin/payments/${d.id}/proof`,
        paymentMethod: d.paymentMethod ? { id: toInt(d.paymentMethod.id), label: d.paymentMethod.label } : null,
        order: d.order ? {
          id: toInt(d.order.id),
          orderNumber: d.order.orderNumber,
          customerName: d.order.customerName,
          customerPhone: d.order.customerPhone,
          total: toInt(d.order.total),
          status: d.order.status,
          paymentStatus: d.order.paymentStatus,
        } : null,
      };
    });

    return paginated(data, count, pg);
  });

  // Endpoint aman untuk melihat gambar bukti pembayaran (hanya admin terautentikasi)
  admin.get('/payments/:id/proof', { preHandler: auth.requireRole(...ROLES.ALL) }, async (request, reply) => {
    const payment = await models.Payment.findByPk(request.params.id);
    if (!payment) throw notFound('Bukti pembayaran tidak ditemukan.');

    const resolved = path.resolve(config.privateStorageDir, payment.proofPath);
    if (!resolved.startsWith(path.resolve(config.privateStorageDir))) throw notFound();

    try {
      const buffer = await fs.readFile(resolved);
      reply.header('Content-Type', payment.proofMime || 'image/webp');
      reply.header('Cache-Control', 'private, no-store');
      reply.header('Content-Disposition', 'inline');
      return reply.send(buffer);
    } catch {
      throw notFound('File bukti pembayaran tidak ditemukan di penyimpanan.');
    }
  });

  admin.patch('/payments/:id/verify', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['action'],
        properties: {
          action: { type: 'string', enum: ['verify', 'reject'] },
          rejectionReason: { type: 'string', maxLength: 500 },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const { action, rejectionReason } = request.body;
    if (action === 'reject' && (!rejectionReason || !rejectionReason.trim())) {
      throw badRequest('Alasan penolakan wajib diisi.');
    }

    return sequelize.transaction(async (transaction) => {
      const payment = await models.Payment.findByPk(request.params.id, { transaction });
      if (!payment) throw notFound('Data pembayaran tidak ditemukan.');
      const order = await models.Order.findByPk(payment.orderId, { transaction });
      if (!order) throw notFound('Pesanan terkait tidak ditemukan.');

      const now = new Date();
      if (action === 'verify') {
        await payment.update({
          status: 'verified',
          reviewedBy: request.admin.id,
          reviewedAt: now,
          rejectionReason: null,
        }, { transaction });

        const fromStatus = order.status;
        const nextStatus = ['received', 'awaiting_payment'].includes(fromStatus) ? 'payment_verified' : fromStatus;
        await order.update({ paymentStatus: 'paid', status: nextStatus }, { transaction });

        await models.OrderStatusHistory.create({
          orderId: order.id,
          fromStatus,
          toStatus: nextStatus,
          actor: 'admin',
          note: 'Pembayaran telah diverifikasi oleh admin.',
          changedBy: request.admin.id,
        }, { transaction });
      } else {
        await payment.update({
          status: 'rejected',
          reviewedBy: request.admin.id,
          reviewedAt: now,
          rejectionReason: rejectionReason.trim(),
        }, { transaction });

        await order.update({ paymentStatus: 'rejected' }, { transaction });

        await models.OrderStatusHistory.create({
          orderId: order.id,
          fromStatus: order.status,
          toStatus: order.status,
          actor: 'admin',
          note: `Bukti pembayaran ditolak: ${rejectionReason.trim()}`,
          changedBy: request.admin.id,
        }, { transaction });
      }

      return {
        data: {
          id: toInt(payment.id),
          status: payment.status,
          orderPaymentStatus: order.paymentStatus,
          orderStatus: order.status,
        },
      };
    });
  });
}
