export const API_PREFIX = '/api/v1';
export const SUPPORTED_LOCALES = Object.freeze(['id', 'en']);
export const DEFAULT_LOCALE = 'id';

/** Jenis aqiqah (jenis kelamin anak). */
export const CHILD_GENDERS = Object.freeze({
  male: 'Anak Laki-laki',
  female: 'Anak Perempuan',
});

/** Jenis domba. */
export const SHEEP_TYPES = Object.freeze({
  betina: 'Domba Betina',
  jantan: 'Domba Jantan',
});

/** Status pesanan, urut sesuai timeline tracking. */
export const ORDER_STATUSES = Object.freeze({
  received: 'Pesanan Diterima',
  awaiting_payment: 'Menunggu Pembayaran',
  payment_verified: 'Pembayaran Diverifikasi',
  processing: 'Pesanan Diproses',
  preparing_delivery: 'Persiapan Pengiriman',
  in_delivery: 'Dalam Pengiriman',
  completed: 'Pesanan Selesai',
  cancelled: 'Dibatalkan',
});

export const ORDER_TIMELINE = Object.freeze([
  'received',
  'awaiting_payment',
  'payment_verified',
  'processing',
  'preparing_delivery',
  'in_delivery',
  'completed',
]);

/** Status pembayaran pada level pesanan. */
export const PAYMENT_STATUSES = Object.freeze({
  awaiting_payment: 'Menunggu Pembayaran',
  awaiting_verification: 'Menunggu Verifikasi',
  paid: 'Pembayaran Diterima',
  rejected: 'Pembayaran Ditolak',
});

/** Status satu bukti pembayaran. */
export const PAYMENT_PROOF_STATUSES = Object.freeze({
  awaiting_verification: 'Menunggu Verifikasi',
  verified: 'Diterima',
  rejected: 'Ditolak',
});

export const ADMIN_ROLES = Object.freeze({
  super_admin: 'Super Admin',
  admin: 'Admin',
  staff: 'Staf Operasional',
});

export const GALLERY_CATEGORIES = Object.freeze({
  nasi_box: 'Nasi Box',
  menu: 'Menu Makanan',
  packaging: 'Pengemasan',
  hewan: 'Hewan Aqiqah',
  proses: 'Proses Pelayanan',
  pelanggan: 'Dokumentasi Pelanggan',
});

export const PAYMENT_METHOD_TYPES = Object.freeze({
  bank_transfer: 'Transfer Bank',
  qris: 'QRIS',
});

export function formatRupiah(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '-';
  return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(number)}`;
}

/** Normalisasi nomor WhatsApp Indonesia ke format internasional tanpa '+'. */
export function normalizeWhatsapp(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export default {
  API_PREFIX,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
};
