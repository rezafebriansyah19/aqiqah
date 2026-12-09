import crypto from 'node:crypto';

const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function randomToken(bytes = 24) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

/** Nomor pesanan: LKA-YYMMDD-XXXXX (acak, tidak berurutan). */
export function generateOrderNumber(date = new Date()) {
  const jakarta = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const ymd = jakarta.toISOString().slice(2, 10).replaceAll('-', '');
  let suffix = '';
  const random = crypto.randomBytes(5);
  for (const byte of random) suffix += ORDER_ALPHABET[byte % ORDER_ALPHABET.length];
  return `LKA-${ymd}-${suffix}`;
}

/** Tanggal hari ini (YYYY-MM-DD) dalam zona waktu Asia/Jakarta. */
export function todayInJakarta(date = new Date()) {
  return new Date(date.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
