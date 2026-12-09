import path from 'node:path';
import { safeEqualHex, sha256 } from '../../utils/crypto.js';
import { badRequest, conflict, notFound, unauthorized } from '../../utils/errors.js';
import { readValidatedImage, removeFileQuietly, saveImageAsWebp } from '../../utils/images.js';
import { toInt } from '../../utils/serialize.js';

export function createPaymentService({ config, sequelize, models }) {
  return {
    async uploadProof({ fields, file }) {
      const orderNumber = String(fields.orderNumber || '').trim();
      const token = String(fields.token || '').trim();
      if (!orderNumber || !token) throw badRequest('Nomor pesanan dan token tracking wajib diisi.');

      const order = await models.Order.scope('withToken').findOne({ where: { orderNumber } });
      if (!order) throw notFound('Pesanan tidak ditemukan.');
      if (!safeEqualHex(sha256(token), order.trackingTokenHash)) {
        throw unauthorized('Nomor pesanan atau token tracking tidak sesuai.');
      }
      if (order.status === 'cancelled') throw conflict('Pesanan yang dibatalkan tidak dapat dibayar.');
      if (order.paymentStatus === 'paid') throw conflict('Pembayaran pesanan ini sudah diverifikasi.');

      let paymentMethodId = null;
      if (fields.paymentMethodId) {
        const parsedId = Number.parseInt(fields.paymentMethodId, 10);
        if (!Number.isInteger(parsedId) || parsedId <= 0) throw badRequest('Metode pembayaran tidak valid.');
        const method = await models.PaymentMethod.findOne({ where: { id: parsedId, isActive: true } });
        if (!method) throw badRequest('Metode pembayaran tidak tersedia.');
        paymentMethodId = method.id;
      }

      const amount = fields.amount ? Number.parseInt(fields.amount, 10) : toInt(order.total);
      if (!Number.isInteger(amount) || amount <= 0) throw badRequest('Nominal pembayaran tidak valid.');

      const senderName = fields.senderName ? String(fields.senderName).trim().slice(0, 120) : null;

      const buffer = await readValidatedImage(file, config.maxUploadBytes);
      const proofsDir = path.join(config.privateStorageDir, 'proofs');
      const saved = await saveImageAsWebp(buffer, proofsDir, { maxWidth: 1600, quality: 82 });
      const relativeProofPath = path.join('proofs', saved.fileName);

      try {
        return await sequelize.transaction(async (transaction) => {
          const payment = await models.Payment.create({
            orderId: order.id,
            paymentMethodId,
            amount,
            senderName,
            proofPath: relativeProofPath,
            proofMime: 'image/webp',
            proofSize: saved.size,
            status: 'awaiting_verification',
          }, { transaction });

          await order.update({ paymentStatus: 'awaiting_verification' }, { transaction });

          await models.OrderStatusHistory.create({
            orderId: order.id,
            fromStatus: order.status,
            toStatus: order.status,
            actor: 'customer',
            note: 'Pelanggan mengunggah bukti pembayaran. Menunggu verifikasi admin.',
          }, { transaction });

          return {
            id: toInt(payment.id),
            orderNumber: order.orderNumber,
            amount: toInt(payment.amount),
            status: payment.status,
            paymentStatus: 'awaiting_verification',
            createdAt: payment.createdAt,
          };
        });
      } catch (err) {
        await removeFileQuietly(path.join(proofsDir, saved.fileName));
        throw err;
      }
    },
  };
}
