/** Konversi instance Sequelize/obyek menjadi JSON polos dengan angka uang sebagai Number. */
export function plain(instance) {
  if (!instance) return null;
  return typeof instance.get === 'function' ? instance.get({ plain: true }) : instance;
}

export function toInt(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function pagination(query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

export function paginated(rows, count, { page, limit }) {
  return { data: rows, meta: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) } };
}

/** Samarkan nama untuk tampilan publik: "Ahmad Fauzi" -> "Ah*** F***". */
export function maskName(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part, index) => (index === 0 ? `${part.slice(0, 2)}***` : `${part[0]}***`))
    .join(' ');
}

export function maskPhone(phone) {
  const digits = String(phone || '');
  if (digits.length < 6) return '***';
  return `${digits.slice(0, 4)}****${digits.slice(-3)}`;
}
