import path from 'node:path';
import { ROLES } from '../../middlewares/auth.js';
import { badRequest, notFound } from '../../utils/errors.js';
import { readValidatedImage, saveImageAsWebp } from '../../utils/images.js';
import { plain, toInt } from '../../utils/serialize.js';

export function registerAdminSettings(admin, { config, models, auth }) {
  // === WEBSITE & WHATSAPP SETTINGS ===
  admin.get('/settings', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.WebsiteSetting.findAll({ order: [['groupName', 'ASC'], ['key', 'ASC']] });
    const map = {};
    for (const row of rows) map[row.key] = row.value;
    return { data: map, items: rows.map((r) => plain(r)) };
  });

  admin.put('/settings', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['settings'],
        properties: {
          settings: { type: 'object' },
          groupName: { type: 'string', maxLength: 50 },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const { settings, groupName = 'general' } = request.body;
    for (const [key, value] of Object.entries(settings)) {
      if (!/^[a-z0-9_.-]{2,100}$/i.test(key)) throw badRequest(`Key setting tidak valid: ${key}`);
      const existing = await models.WebsiteSetting.findByPk(key);
      if (existing) {
        await existing.update({ value });
      } else {
        await models.WebsiteSetting.create({ key, value, groupName, isPublic: true });
      }
    }
    const rows = await models.WebsiteSetting.findAll();
    const map = {};
    for (const row of rows) map[row.key] = row.value;
    return { data: map };
  });

  // === PAYMENT METHODS (REKENING / QRIS) ===
  admin.get('/payment-methods', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.PaymentMethod.findAll({ order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id) })) };
  });

  admin.post('/payment-methods', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['type', 'label'],
        properties: {
          type: { type: 'string', enum: ['bank_transfer', 'qris'] },
          label: { type: 'string', minLength: 2, maxLength: 120 },
          bankName: { type: 'string', maxLength: 120 },
          accountName: { type: 'string', maxLength: 160 },
          accountNumber: { type: 'string', maxLength: 60 },
          qrisImageUrl: { type: 'string', maxLength: 255 },
          instructions: { type: 'string', maxLength: 2000 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const created = await models.PaymentMethod.create(request.body);
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id) } });
  });

  admin.patch('/payment-methods/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['bank_transfer', 'qris'] },
          label: { type: 'string', minLength: 2, maxLength: 120 },
          bankName: { type: 'string', maxLength: 120 },
          accountName: { type: 'string', maxLength: 160 },
          accountNumber: { type: 'string', maxLength: 60 },
          qrisImageUrl: { type: 'string', maxLength: 255 },
          instructions: { type: 'string', maxLength: 2000 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.PaymentMethod.findByPk(request.params.id);
    if (!item) throw notFound('Metode pembayaran tidak ditemukan.');
    await item.update(request.body);
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.post('/payment-methods/:id/qris', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.PaymentMethod.findByPk(request.params.id);
    if (!item) throw notFound('Metode pembayaran tidak ditemukan.');
    const file = await request.file();
    const buffer = await readValidatedImage(file, config.maxUploadBytes);
    const saved = await saveImageAsWebp(buffer, path.join(config.uploadDir, 'qris'), { maxWidth: 1000, quality: 90 });
    const qrisImageUrl = `/uploads/qris/${saved.fileName}`;
    await item.update({ qrisImageUrl });
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.delete('/payment-methods/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.PaymentMethod.findByPk(request.params.id);
    if (!item) throw notFound('Metode pembayaran tidak ditemukan.');
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });

  // === DELIVERY ZONES ===
  admin.get('/delivery-zones', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.DeliveryZone.findAll({ order: [['sortOrder', 'ASC'], ['city', 'ASC'], ['name', 'ASC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id), fee: toInt(r.fee) })) };
  });

  admin.post('/delivery-zones', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['name', 'city', 'fee'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          city: { type: 'string', minLength: 2, maxLength: 120 },
          district: { type: 'string', maxLength: 120 },
          fee: { type: 'integer', minimum: 0 },
          notes: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const created = await models.DeliveryZone.create(request.body);
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id), fee: toInt(created.fee) } });
  });

  admin.patch('/delivery-zones/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          city: { type: 'string', minLength: 2, maxLength: 120 },
          district: { type: 'string', maxLength: 120 },
          fee: { type: 'integer', minimum: 0 },
          notes: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.DeliveryZone.findByPk(request.params.id);
    if (!item) throw notFound('Wilayah pengiriman tidak ditemukan.');
    await item.update(request.body);
    return { data: { ...plain(item), id: toInt(item.id), fee: toInt(item.fee) } };
  });

  admin.delete('/delivery-zones/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.DeliveryZone.findByPk(request.params.id);
    if (!item) throw notFound('Wilayah pengiriman tidak ditemukan.');
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });
}
