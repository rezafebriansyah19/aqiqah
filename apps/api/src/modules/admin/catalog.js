import { ROLES } from '../../middlewares/auth.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { plain, toInt } from '../../utils/serialize.js';

function formatAdminPackage(pkg) {
  const d = plain(pkg);
  return {
    id: toInt(d.id),
    slug: d.slug,
    name: d.name,
    tagline: d.tagline,
    description: d.description,
    imageUrl: d.imageUrl,
    sortOrder: d.sortOrder,
    isActive: Boolean(d.isActive),
    isFeatured: Boolean(d.isFeatured),
    menuItems: (d.menuItems || []).sort((a, b) => a.sortOrder - b.sortOrder).map((m) => ({
      id: toInt(m.id),
      packageId: toInt(m.packageId),
      name: m.name,
      sortOrder: m.sortOrder,
    })),
    prices: (d.prices || [])
      .sort((a, b) => a.childGender.localeCompare(b.childGender) || a.boxCount - b.boxCount || a.sheepType.localeCompare(b.sheepType))
      .map((p) => ({
        id: toInt(p.id),
        packageId: toInt(p.packageId),
        childGender: p.childGender,
        sheepType: p.sheepType,
        boxCount: toInt(p.boxCount),
        price: toInt(p.price),
        isActive: Boolean(p.isActive),
      })),
  };
}

export function registerAdminCatalog(admin, { models, auth }) {
  // === PACKAGES ===
  admin.get('/packages', { preHandler: auth.requireRole(...ROLES.ALL) }, async () => {
    const rows = await models.Package.findAll({
      include: [
        { model: models.PackageMenuItem, as: 'menuItems' },
        { model: models.PackagePrice, as: 'prices' },
      ],
      order: [['sortOrder', 'ASC'], ['id', 'ASC']],
    });
    return { data: rows.map(formatAdminPackage) };
  });

  admin.post('/packages', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['slug', 'name'],
        properties: {
          slug: { type: 'string', pattern: '^[a-z0-9-]+$', minLength: 2, maxLength: 80 },
          name: { type: 'string', minLength: 2, maxLength: 120 },
          tagline: { type: 'string', maxLength: 160 },
          description: { type: 'string', maxLength: 2000 },
          imageUrl: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
          isFeatured: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const exists = await models.Package.findOne({ where: { slug: request.body.slug } });
    if (exists) throw conflict('Slug paket sudah digunakan.');
    const created = await models.Package.create(request.body);
    return reply.code(201).send({ data: formatAdminPackage(created) });
  });

  admin.patch('/packages/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          slug: { type: 'string', pattern: '^[a-z0-9-]+$', minLength: 2, maxLength: 80 },
          name: { type: 'string', minLength: 2, maxLength: 120 },
          tagline: { type: 'string', maxLength: 160 },
          description: { type: 'string', maxLength: 2000 },
          imageUrl: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer' },
          isActive: { type: 'boolean' },
          isFeatured: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const pkg = await models.Package.findByPk(request.params.id);
    if (!pkg) throw notFound('Paket tidak ditemukan.');
    if (request.body.slug && request.body.slug !== pkg.slug) {
      const exists = await models.Package.findOne({ where: { slug: request.body.slug } });
      if (exists) throw conflict('Slug paket sudah digunakan.');
    }
    await pkg.update(request.body);
    return { data: formatAdminPackage(pkg) };
  });

  admin.delete('/packages/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const pkg = await models.Package.findByPk(request.params.id);
    if (!pkg) throw notFound('Paket tidak ditemukan.');
    const usedCount = await models.OrderItem.count({ where: { packageId: pkg.id } });
    if (usedCount > 0) {
      // Nonaktifkan agar riwayat pesanan tetap utuh
      await pkg.update({ isActive: false });
      return { data: { id: toInt(pkg.id), deactivated: true, message: 'Paket dinonaktifkan karena sudah digunakan dalam pesanan.' } };
    }
    await pkg.destroy();
    return { data: { id: toInt(pkg.id), deleted: true } };
  });

  // === PACKAGE PRICES ===
  admin.post('/prices', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['packageId', 'childGender', 'sheepType', 'boxCount', 'price'],
        properties: {
          packageId: { type: 'integer', minimum: 1 },
          childGender: { type: 'string', enum: ['male', 'female'] },
          sheepType: { type: 'string', enum: ['betina', 'jantan'] },
          boxCount: { type: 'integer', minimum: 1, maximum: 5000 },
          price: { type: 'integer', minimum: 10000 },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const pkg = await models.Package.findByPk(request.body.packageId);
    if (!pkg) throw badRequest('Paket tidak ditemukan.');
    const exists = await models.PackagePrice.findOne({
      where: {
        packageId: request.body.packageId,
        childGender: request.body.childGender,
        sheepType: request.body.sheepType,
        boxCount: request.body.boxCount,
      },
    });
    if (exists) throw conflict('Kombinasi harga tersebut sudah ada. Silakan ubah harga yang sudah tersedia.');
    const created = await models.PackagePrice.create(request.body);
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id), price: toInt(created.price) } });
  });

  admin.patch('/prices/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          price: { type: 'integer', minimum: 10000 },
          boxCount: { type: 'integer', minimum: 1, maximum: 5000 },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const row = await models.PackagePrice.findByPk(request.params.id);
    if (!row) throw notFound('Data harga tidak ditemukan.');
    await row.update(request.body);
    return { data: { ...plain(row), id: toInt(row.id), price: toInt(row.price) } };
  });

  admin.delete('/prices/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const row = await models.PackagePrice.findByPk(request.params.id);
    if (!row) throw notFound('Data harga tidak ditemukan.');
    await row.destroy();
    return { data: { id: toInt(row.id), deleted: true } };
  });

  // === PACKAGE MENU ITEMS ===
  admin.post('/menus', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        required: ['packageId', 'name'],
        properties: {
          packageId: { type: 'integer', minimum: 1 },
          name: { type: 'string', minLength: 1, maxLength: 120 },
          sortOrder: { type: 'integer' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const pkg = await models.Package.findByPk(request.body.packageId);
    if (!pkg) throw badRequest('Paket tidak ditemukan.');
    const created = await models.PackageMenuItem.create({
      packageId: pkg.id,
      name: request.body.name.trim(),
      sortOrder: request.body.sortOrder ?? 0,
    });
    return reply.code(201).send({ data: { ...plain(created), id: toInt(created.id) } });
  });

  admin.patch('/menus/:id', {
    preHandler: auth.requireRole(...ROLES.MANAGERS),
    schema: {
      body: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 120 },
          sortOrder: { type: 'integer' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const item = await models.PackageMenuItem.findByPk(request.params.id);
    if (!item) throw notFound('Menu tidak ditemukan.');
    await item.update(request.body);
    return { data: { ...plain(item), id: toInt(item.id) } };
  });

  admin.delete('/menus/:id', { preHandler: auth.requireRole(...ROLES.MANAGERS) }, async (request) => {
    const item = await models.PackageMenuItem.findByPk(request.params.id);
    if (!item) throw notFound('Menu tidak ditemukan.');
    await item.destroy();
    return { data: { id: toInt(item.id), deleted: true } };
  });
}
