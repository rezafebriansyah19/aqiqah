const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Menambahkan basePath (mis. /aqiqah di GitHub Pages) pada path aset publik lokal.
 * Di mode lokal/full-stack, NEXT_PUBLIC_BASE_PATH kosong sehingga path tidak berubah.
 */
export function assetPath(src) {
  if (!src || typeof src !== 'string') return src;
  if (!src.startsWith('/')) return src;
  if (BASE_PATH && src.startsWith(`${BASE_PATH}/`)) return src;
  return `${BASE_PATH}${src}`;
}
