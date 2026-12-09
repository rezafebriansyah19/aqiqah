import { forbidden, unauthorized } from '../utils/errors.js';

export const ADMIN_COOKIE = 'lka_admin';

/**
 * Membuat preHandler autentikasi admin.
 * - Token JWT dibaca dari cookie httpOnly.
 * - Status & role admin selalu diambil ulang dari database (admin nonaktif langsung tertolak).
 * - Request yang mengubah data wajib membawa header X-Requested-With (mitigasi CSRF tambahan
 *   di atas cookie SameSite=Lax).
 */
export function createAuth({ models }) {
  async function authenticate(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD' && request.headers['x-requested-with'] !== 'lka-admin') {
      throw forbidden('Permintaan tidak valid.');
    }
    let payload;
    try {
      payload = await request.jwtVerify({ onlyCookie: true });
    } catch {
      throw unauthorized('Sesi berakhir. Silakan masuk kembali.');
    }
    const admin = await models.AdminUser.findByPk(payload.sub);
    if (!admin || !admin.isActive) throw unauthorized('Akun tidak aktif.');
    request.admin = admin;
  }

  function requireRole(...roles) {
    return async function roleGuard(request) {
      await authenticate(request);
      if (roles.length > 0 && !roles.includes(request.admin.role)) throw forbidden();
    };
  }

  return { authenticate, requireRole };
}

/** Matriks peran. */
export const ROLES = Object.freeze({
  ALL: ['super_admin', 'admin', 'staff'],
  MANAGERS: ['super_admin', 'admin'],
  SUPER: ['super_admin'],
});
