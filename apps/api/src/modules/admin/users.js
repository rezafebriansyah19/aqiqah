import bcrypt from 'bcryptjs';
import { ROLES } from '../../middlewares/auth.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { plain, toInt } from '../../utils/serialize.js';

export function registerAdminUsers(admin, { models, auth }) {
  admin.get('/users', { preHandler: auth.requireRole(...ROLES.SUPER) }, async () => {
    const rows = await models.AdminUser.findAll({ order: [['id', 'ASC']] });
    return { data: rows.map((r) => ({ ...plain(r), id: toInt(r.id) })) };
  });

  admin.post('/users', {
    preHandler: auth.requireRole(...ROLES.SUPER),
    schema: {
      body: {
        type: 'object',
        required: ['name', 'email', 'password', 'role'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          email: { type: 'string', format: 'email', maxLength: 190 },
          password: { type: 'string', minLength: 8, maxLength: 128 },
          role: { type: 'string', enum: ['super_admin', 'admin', 'staff'] },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const email = request.body.email.trim().toLowerCase();
    const exists = await models.AdminUser.findOne({ where: { email } });
    if (exists) throw conflict('Email admin sudah terdaftar.');
    const passwordHash = await bcrypt.hash(request.body.password, 12);
    const created = await models.AdminUser.create({
      name: request.body.name.trim(),
      email,
      passwordHash,
      role: request.body.role,
      isActive: request.body.isActive ?? true,
    });
    const out = plain(created);
    delete out.passwordHash;
    return reply.code(201).send({ data: { ...out, id: toInt(out.id) } });
  });

  admin.patch('/users/:id', {
    preHandler: auth.requireRole(...ROLES.SUPER),
    schema: {
      body: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          role: { type: 'string', enum: ['super_admin', 'admin', 'staff'] },
          password: { type: 'string', minLength: 8, maxLength: 128 },
          isActive: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  }, async (request) => {
    const user = await models.AdminUser.findByPk(request.params.id);
    if (!user) throw notFound('Admin tidak ditemukan.');
    if (toInt(user.id) === toInt(request.admin.id) && request.body.isActive === false) {
      throw badRequest('Tidak dapat menonaktifkan akun Anda sendiri.');
    }
    const updates = {};
    if (request.body.name) updates.name = request.body.name.trim();
    if (request.body.role) updates.role = request.body.role;
    if (request.body.isActive !== undefined) updates.isActive = request.body.isActive;
    if (request.body.password) updates.passwordHash = await bcrypt.hash(request.body.password, 12);
    await user.update(updates);
    const out = plain(user);
    delete out.passwordHash;
    return { data: { ...out, id: toInt(out.id) } };
  });

  admin.delete('/users/:id', { preHandler: auth.requireRole(...ROLES.SUPER) }, async (request) => {
    const user = await models.AdminUser.findByPk(request.params.id);
    if (!user) throw notFound('Admin tidak ditemukan.');
    if (toInt(user.id) === toInt(request.admin.id)) {
      throw badRequest('Tidak dapat menghapus akun Anda sendiri.');
    }
    await user.destroy();
    return { data: { id: toInt(user.id), deleted: true } };
  });
}
