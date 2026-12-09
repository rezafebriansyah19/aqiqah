import path from 'node:path';
import { GALLERY_CATEGORIES } from '@lets-klik/shared';
import { ROLES } from '../../middlewares/auth.js';
import { badRequest, notFound } from '../../utils/errors.js';
import { readValidatedImage, removeFileQuietly, saveImageAsWebp } from '../../utils/images.js';
import { plain, toInt } from '../../utils/serialize.js';

const VALID_CATEGORIES = Object.keys(GALLERY_CATEGORIES);

export function registerAdminContent(admin, { config, models, auth }) {
  // === GALLERIES ===
  admin.get('/galleries', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.Gallery.findAll({ order: [['sortOrder', 'ASC'], ['id', 'DESC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id) })) };
  });

  admin.post('/galleries', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request, reply) => {
    if (!request.isMultipart()) throw badRequest('Gunakan multipart/form-data untuk mengunggah foto galeri.');
    const fields = {};
    let file = null;
    for await (const part of request.parts()) {
      if (part.type === 'file') {
        const chunks = [];
        for await (const chunk of part.file) chunks.push(chunk);
        const buf = Buffer.concat(chunks);
        file = { mimetype: part.mimetype, file: { truncated: part.file.truncated }, toBuffer: async () => buf };
      } else {
        fields[part.fieldname] = part.value;
      }
    }

    const title = String(fields.title || '').trim();
    const category = String(fields.category || 'nasi_box').trim();
    if (!title) throw badRequest('Judul foto wajib diisi.');
    if (!VALID_CATEGORIES.includes(category)) throw badRequest('Kategori galeri tidak valid.');

    const buffer = await readValidatedImage(file, config.maxUploadBytes);
    const dir = path.join(config.uploadDir, 'galleries');
    const saved = await saveImageAsWebp(buffer, dir, { maxWidth: 1600, quality: 82, thumbWidth: 640 });

    const created = await models.Gallery.create({
      title,
      category,
      imageUrl: `/uploads/galleries/${saved.fileName}`,
      thumbUrl: `/uploads/galleries/${saved.thumbName}`,
      altText: String(fields.altText || title).trim().slice(0, 255),
      width: saved.width,
      height: saved.height,
      sortOrder: Number.parseInt(fields.sortOrder, 10) || 0,
      isPublished: fields.isPublished !== 'false',
    });
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id) } });
  });

  admin.patch('/galleries/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 160 },
          category: { type: 'string', enum: VALID_CATEGORIES },
          altText: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer' },
          isPublished: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.Gallery.findByPk(request.params.id);
    if (!item) throw notFound('Item galeri tidak ditemukan.');
    await item.update(request.body);
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.delete('/galleries/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.Gallery.findByPk(request.params.id);
    if (!item) throw notFound('Item galeri tidak ditemukan.');
    if (item.imageUrl?.startsWith('/uploads/')) {
      await removeFileQuietly(path.join(config.uploadDir, item.imageUrl.replace('/uploads/', '')));
    }
    if (item.thumbUrl?.startsWith('/uploads/')) {
      await removeFileQuietly(path.join(config.uploadDir, item.thumbUrl.replace('/uploads/', '')));
    }
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });

  // === TESTIMONIALS ===
  admin.get('/testimonials', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.Testimonial.findAll({ order: [['sortOrder', 'ASC'], ['reviewDate', 'DESC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id) })) };
  });

  admin.post('/testimonials', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['customerName', 'rating', 'content', 'reviewDate'],
        properties: {
          customerName: { type: 'string', minLength: 2, maxLength: 120 },
          customerCity: { type: 'string', maxLength: 120 },
          photoUrl: { type: 'string', maxLength: 255 },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          content: { type: 'string', minLength: 5, maxLength: 2000 },
          reviewDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          hasConsent: { type: 'boolean' },
          isDemo: { type: 'boolean' },
          isPublished: { type: 'boolean' },
          sortOrder: { type: 'integer' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const body = { ...request.body };
    // Data demo atau tanpa izin tidak boleh dipublikasikan di website publik
    if (body.isDemo || !body.hasConsent) body.isPublished = false;
    const created = await models.Testimonial.create(body);
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id) } });
  });

  admin.patch('/testimonials/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          customerName: { type: 'string', minLength: 2, maxLength: 120 },
          customerCity: { type: 'string', maxLength: 120 },
          photoUrl: { type: 'string', maxLength: 255 },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          content: { type: 'string', minLength: 5, maxLength: 2000 },
          reviewDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          hasConsent: { type: 'boolean' },
          isDemo: { type: 'boolean' },
          isPublished: { type: 'boolean' },
          sortOrder: { type: 'integer' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.Testimonial.findByPk(request.params.id);
    if (!item) throw notFound('Testimoni tidak ditemukan.');
    const nextIsDemo = request.body.isDemo ?? item.isDemo;
    const nextHasConsent = request.body.hasConsent ?? item.hasConsent;
    const updates = { ...request.body };
    if (nextIsDemo || !nextHasConsent) updates.isPublished = false;
    await item.update(updates);
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.delete('/testimonials/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.Testimonial.findByPk(request.params.id);
    if (!item) throw notFound('Testimoni tidak ditemukan.');
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });

  // === FAQS ===
  admin.get('/faqs', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.Faq.findAll({ order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id) })) };
  });

  admin.post('/faqs', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['question', 'answer'],
        properties: {
          question: { type: 'string', minLength: 4, maxLength: 255 },
          answer: { type: 'string', minLength: 4, maxLength: 3000 },
          sortOrder: { type: 'integer' },
          isPublished: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const created = await models.Faq.create(request.body);
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id) } });
  });

  admin.patch('/faqs/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          question: { type: 'string', minLength: 4, maxLength: 255 },
          answer: { type: 'string', minLength: 4, maxLength: 3000 },
          sortOrder: { type: 'integer' },
          isPublished: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.Faq.findByPk(request.params.id);
    if (!item) throw notFound('FAQ tidak ditemukan.');
    await item.update(request.body);
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.delete('/faqs/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.Faq.findByPk(request.params.id);
    if (!item) throw notFound('FAQ tidak ditemukan.');
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });
}
