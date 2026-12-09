import path from 'node:path';
import { normalizeWhatsapp } from '@lets-klik/shared';
import { addDays, generateOrderNumber, randomToken, safeEqualHex, sha256, todayInJakarta } from '../../utils/crypto.js';
import { badRequest, conflict, notFound, unauthorized } from '../../utils/errors.js';
import { readValidatedImage, saveImageAsWebp } from '../../utils/images.js';
import { maskName, maskPhone, plain, toInt } from '../../utils/serialize.js';

function verifyToken(order, token) {
  if (!token || typeof token !== 'string') throw unauthorized('Token tracking diperlukan.');
  const expected = order.trackingTokenHash;
  if (!safeEqualHex(sha256(token.trim()), expected)) {
    throw unauthorized('Nomor pesanan atau token tracking tidak sesuai.');
  }
}

function serializeOrderForCustomer(order, paymentMethods = []) {
  const d = plain(order);
  return {
    orderNumber: d.orderNumber,
    status: d.status,
    paymentStatus: d.paymentStatus,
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
    subtotal: toInt(d.subtotal),
    deliveryFee: toInt(d.deliveryFee),
    deliveryFeeConfirmed: Boolean(d.deliveryFeeConfirmed),
    total: toInt(d.total),
    createdAt: d.createdAt,
    deliveryZone: d.deliveryZone
      ? { id: toInt(d.deliveryZone.id), name: d.deliveryZone.name, city: d.deliveryZone.city, fee: toInt(d.deliveryZone.fee) }
      : null,
    items: (d.items || []).map((item) => ({
      id: toInt(item.id),
      packageId: toInt(item.packageId),
      packageName: item.packageName,
      childGender: item.childGender,
      sheepType: item.sheepType,
      boxCount: toInt(item.boxCount),
      unitPrice: toInt(item.unitPrice),
      quantity: toInt(item.quantity),
      lineTotal: toInt(item.lineTotal),
      menuSnapshot: Array.isArray(item.menuSnapshot) ? item.menuSnapshot : [],
    })),
    payments: (d.payments || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((p) => ({
        id: toInt(p.id),
        amount: toInt(p.amount),
        senderName: p.senderName,
        status: p.status,
        rejectionReason: p.rejectionReason,
        reviewedAt: p.reviewedAt,
        createdAt: p.createdAt,
        paymentMethod: p.paymentMethod ? { id: toInt(p.paymentMethod.id), label: p.paymentMethod.label, type: p.paymentMethod.type } : null,
      })),
    paymentMethods: paymentMethods.map((m) => {
      const pm = plain(m);
      return {
        id: toInt(pm.id),
        type: pm.type,
        label: pm.label,
        bankName: pm.bankName,
        accountName: pm.accountName,
        accountNumber: pm.accountNumber,
        qrisImageUrl: pm.qrisImageUrl,
        instructions: pm.instructions,
      };
    }),
  };
}

export function createOrderService({ config, sequelize, models }) {
  return {
    async createOrder(payload) {
      const today = todayInJakarta();
      const minDate = addDays(today, 2);
      if (payload.deliveryDate < minDate) {
        throw badRequest(`Tanggal pengiriman minimal H+2 (${minDate}).`);
      }

      const phone = normalizeWhatsapp(payload.customerPhone);
      if (phone.length < 10 || phone.length > 16) {
        throw badRequest('Nomor WhatsApp tidak valid.');
      }

      if (!payload.confirmed) {
        throw badRequest('Anda harus mengonfirmasi kebenaran data pesanan terlebih dahulu.');
      }

      return sequelize.transaction(async (transaction) => {
        const pkg = await models.Package.findOne({
          where: { id: payload.packageId, isActive: true },
          include: [{ model: models.PackageMenuItem, as: 'menuItems' }],
          transaction,
        });
        if (!pkg) throw badRequest('Paket yang dipilih tidak tersedia.');

        const priceRow = await models.PackagePrice.findOne({
          where: {
            packageId: pkg.id,
            childGender: payload.childGender,
            sheepType: payload.sheepType,
            boxCount: payload.boxCount,
            isActive: true,
          },
          transaction,
        });
        if (!priceRow) {
          throw badRequest('Kombinasi paket, jenis aqiqah, jenis domba, dan jumlah box tidak ditemukan.');
        }

        let zone = null;
        let deliveryFee = null;
        let deliveryFeeConfirmed = false;
        if (payload.deliveryZoneId) {
          zone = await models.DeliveryZone.findOne({
            where: { id: payload.deliveryZoneId, isActive: true },
            transaction,
          });
          if (!zone) throw badRequest('Wilayah pengiriman yang dipilih tidak tersedia.');
          deliveryFee = toInt(zone.fee);
          deliveryFeeConfirmed = true;
        }

        const unitPrice = toInt(priceRow.price);
        const subtotal = unitPrice;
        const total = subtotal + (deliveryFee || 0);
        const trackingToken = randomToken(18);
        const trackingTokenHash = sha256(trackingToken);

        let orderNumber = generateOrderNumber();
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const exists = await models.Order.findOne({ where: { orderNumber }, transaction });
          if (!exists) break;
          orderNumber = generateOrderNumber();
        }

        const now = new Date();
        const order = await models.Order.create({
          orderNumber,
          trackingTokenHash,
          customerName: payload.customerName.trim(),
          customerPhone: phone,
          customerEmail: payload.customerEmail ? payload.customerEmail.trim() : null,
          childName: payload.childName ? payload.childName.trim() : null,
          address: payload.address.trim(),
          district: payload.district.trim(),
          city: payload.city.trim(),
          postalCode: payload.postalCode ? payload.postalCode.trim() : null,
          deliveryZoneId: zone ? zone.id : null,
          deliveryDate: payload.deliveryDate,
          notes: payload.notes ? payload.notes.trim() : null,
          status: 'awaiting_payment',
          paymentStatus: 'awaiting_payment',
          subtotal,
          deliveryFee,
          deliveryFeeConfirmed,
          total,
          confirmedAt: now,
        }, { transaction });

        const menuSnapshot = (pkg.menuItems || [])
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((m) => m.name);

        await models.OrderItem.create({
          orderId: order.id,
          packageId: pkg.id,
          packagePriceId: priceRow.id,
          packageName: pkg.name,
          childGender: priceRow.childGender,
          sheepType: priceRow.sheepType,
          boxCount: priceRow.boxCount,
          unitPrice,
          quantity: 1,
          lineTotal: unitPrice,
          menuSnapshot,
        }, { transaction });

        await models.OrderStatusHistory.bulkCreate([
          {
            orderId: order.id,
            fromStatus: null,
            toStatus: 'received',
            actor: 'customer',
            note: 'Pesanan berhasil dibuat oleh pelanggan.',
          },
          {
            orderId: order.id,
            fromStatus: 'received',
            toStatus: 'awaiting_payment',
            actor: 'system',
            note: 'Menunggu pembayaran dan unggah bukti transfer.',
          },
        ], { transaction });

        await models.Delivery.create({
          orderId: order.id,
          scheduledDate: payload.deliveryDate,
        }, { transaction });

        return {
          orderNumber: order.orderNumber,
          trackingToken,
          status: order.status,
          paymentStatus: order.paymentStatus,
          subtotal,
          deliveryFee,
          deliveryFeeConfirmed,
          total,
          packageName: pkg.name,
          childGender: priceRow.childGender,
          sheepType: priceRow.sheepType,
          boxCount: toInt(priceRow.boxCount),
          deliveryDate: order.deliveryDate,
        };
      });
    },

    async getOrderByNumber(orderNumber, token) {
      const order = await models.Order.scope('withToken').findOne({
        where: { orderNumber },
        include: [
          { model: models.OrderItem, as: 'items' },
          { model: models.DeliveryZone, as: 'deliveryZone' },
          {
            model: models.Payment,
            as: 'payments',
            include: [{ model: models.PaymentMethod, as: 'paymentMethod' }],
          },
        ],
      });
      if (!order) throw notFound('Pesanan tidak ditemukan.');
      verifyToken(order, token);

      const paymentMethods = await models.PaymentMethod.findAll({
        where: { isActive: true },
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
      });
      return serializeOrderForCustomer(order, paymentMethods);
    },

    async getTracking(orderNumber, token) {
      const order = await models.Order.scope('withToken').findOne({
        where: { orderNumber },
        include: [
          { model: models.OrderItem, as: 'items' },
          { model: models.OrderStatusHistory, as: 'statusHistories' },
          { model: models.Delivery, as: 'delivery' },
          { model: models.Testimonial, as: 'testimonial' },
        ],
      });
      if (!order) throw notFound('Pesanan tidak ditemukan.');
      verifyToken(order, token);

      const d = plain(order);
      const histories = (d.statusHistories || [])
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((h) => ({
          status: h.toStatus,
          note: h.note,
          timestamp: h.createdAt,
        }));

      const review = d.testimonial
        ? {
            id: toInt(d.testimonial.id),
            customerName: d.testimonial.customerName,
            rating: d.testimonial.rating,
            content: d.testimonial.content,
            suggestion: d.testimonial.suggestion,
            photoUrl: d.testimonial.photoUrl,
            reviewDate: d.testimonial.reviewDate,
            isPublished: Boolean(d.testimonial.isPublished),
          }
        : null;

      return {
        orderNumber: d.orderNumber,
        status: d.status,
        paymentStatus: d.paymentStatus,
        customerNameMasked: maskName(d.customerName),
        customerPhoneMasked: maskPhone(d.customerPhone),
        city: d.city,
        deliveryDate: d.delivery?.scheduledDate || d.deliveryDate,
        deliveryTimeWindow: d.delivery?.timeWindow || null,
        total: toInt(d.total),
        deliveryFeeConfirmed: Boolean(d.deliveryFeeConfirmed),
        createdAt: d.createdAt,
        canReview: d.status === 'completed' && !review,
        review,
        items: (d.items || []).map((item) => ({
          packageName: item.packageName,
          childGender: item.childGender,
          sheepType: item.sheepType,
          boxCount: toInt(item.boxCount),
        })),
        histories,
      };
    },

    async submitReview({ orderNumber, token, fields, file }) {
      const order = await models.Order.scope('withToken').findOne({
        where: { orderNumber },
        include: [{ model: models.Testimonial, as: 'testimonial' }],
      });
      if (!order) throw notFound('Pesanan tidak ditemukan.');
      verifyToken(order, token);

      if (order.status !== 'completed') {
        throw badRequest('Testimoni hanya dapat dikirim setelah pesanan berstatus Selesai.');
      }
      if (order.testimonial) {
        throw conflict('Anda sudah mengirimkan testimoni untuk pesanan ini.');
      }

      const rating = Number.parseInt(fields.rating, 10);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw badRequest('Rating harus berupa angka 1 sampai 5.');
      }
      const content = String(fields.content || '').trim();
      if (content.length < 5 || content.length > 2000) {
        throw badRequest('Ulasan testimoni wajib diisi minimal 5 karakter.');
      }
      const suggestion = String(fields.suggestion || '').trim().slice(0, 2000) || null;
      const customerName = String(fields.customerName || order.customerName || '').trim().slice(0, 120);
      const hasConsent = fields.hasConsent === true || fields.hasConsent === 'true' || fields.hasConsent === '1';

      let photoUrl = null;
      if (file) {
        const buffer = await readValidatedImage(file, config.maxUploadBytes);
        const dir = path.join(config.uploadDir, 'testimonials');
        const saved = await saveImageAsWebp(buffer, dir, { maxWidth: 1200, quality: 82 });
        photoUrl = `/uploads/testimonials/${saved.fileName}`;
      }

      const created = await models.Testimonial.create({
        orderId: order.id,
        customerName: customerName || order.customerName,
        customerCity: order.city,
        photoUrl,
        rating,
        content,
        suggestion,
        reviewDate: todayInJakarta(),
        hasConsent,
        isDemo: false,
        isPublished: hasConsent,
        sortOrder: 0,
      });

      return {
        id: toInt(created.id),
        customerName: created.customerName,
        rating: created.rating,
        content: created.content,
        suggestion: created.suggestion,
        photoUrl: created.photoUrl,
        reviewDate: created.reviewDate,
        isPublished: Boolean(created.isPublished),
      };
    },
  };
}
