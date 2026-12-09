const API_INTERNAL = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';

function getErrorMessage(body, fallback) {
  return body?.error?.message || body?.message || fallback;
}

/** Fetch di sisi klien (melalui rewrite same-origin /api/v1/*). */
export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(`/api/v1${path}`, {
    credentials: 'include',
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData) && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await response.json() : null;
  if (!response.ok) {
    const err = new Error(getErrorMessage(body, 'Permintaan gagal diproses.'));
    err.status = response.status;
    err.code = body?.error?.code;
    throw err;
  }
  return body;
}

/** Fetch khusus admin (otomatis menyertakan header anti-CSRF X-Requested-With). */
export function adminFetch(path, options = {}) {
  return apiFetch(`/admin${path}`, {
    ...options,
    headers: { 'X-Requested-With': 'lka-admin', ...(options.headers || {}) },
  });
}

/** Fetch di sisi server (RSC / generateMetadata) langsung ke API internal. */
export async function serverApiFetch(path, { revalidate = 30 } = {}) {
  if (process.env.GITHUB_PAGES === 'true') return null;
  try {
    const res = await fetch(`${API_INTERNAL}/api/v1${path}`, {
      next: revalidate === 0 ? undefined : { revalidate },
      cache: revalidate === 0 ? 'no-store' : undefined,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Susun URL WhatsApp dari pengaturan admin. Mengembalikan null jika nomor belum diatur. */
export function buildWhatsappUrl(settings, customMessage) {
  const raw = String(settings?.whatsapp_number || '').replace(/\D/g, '');
  if (!raw || raw.length < 10) return null;
  const phone = raw.startsWith('62') ? raw : raw.startsWith('0') ? `62${raw.slice(1)}` : `62${raw}`;
  const text = customMessage || settings?.whatsapp_default_message || "Assalamu'alaikum, saya ingin bertanya tentang paket Aqiqah Let's Klik Aqiqah.id.";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
