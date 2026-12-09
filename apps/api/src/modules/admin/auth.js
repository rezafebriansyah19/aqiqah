import bcrypt from 'bcryptjs';
import { ADMIN_COOKIE } from '../../middlewares/auth.js';
import { unauthorized } from '../../utils/errors.js';
import { toInt } from '../../utils/serialize.js';

export function registerAdminAuth(admin, { config, models, auth }) {
  admin.post('/auth/login', {
    config: { rateLimit: { max: 10, timeWindow: '15 minutes' } },
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', maxLength: 190 },
          password: { type: 'string', minLength: 6, maxLength: 128 },
        },
        additionalProperties: false,
      },
    },
  }, async (request, reply) => {
    const email = request.body.email.trim().toLowerCase();
    const user = await models.AdminUser.scope('withPassword').findOne({ where: { email } });
    if (!user || !user.isActive) throw unauthorized('Email atau password salah.');

    const ok = await bcrypt.compare(request.body.password, user.passwordHash);
    if (!ok) throw unauthorized('Email atau password salah.');

    await user.update({ lastLoginAt: new Date() });

    const token = await reply.jwtSign({ sub: toInt(user.id), role: user.role });
    reply.setCookie(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    return {
      data: {
        id: toInt(user.id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  });

  admin.post('/auth/logout', async (_request, reply) => {
    reply.clearCookie(ADMIN_COOKIE, { path: '/' });
    return { data: { ok: true } };
  });

  admin.get('/auth/session', async (request) => {
    try {
      const payload = await request.jwtVerify({ onlyCookie: true });
      const user = await models.AdminUser.findByPk(payload.sub);
      if (!user || !user.isActive) return { data: null };
      return {
        data: {
          id: toInt(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch {
      return { data: null };
    }
  });

  admin.get('/auth/me', { preHandler: auth.authenticate }, async (request) => ({
    data: {
      id: toInt(request.admin.id),
      name: request.admin.name,
      email: request.admin.email,
      role: request.admin.role,
    },
  }));
}
