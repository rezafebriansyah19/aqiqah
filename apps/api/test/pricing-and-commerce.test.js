import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { createSequelize } from '../src/db/sequelize.js';
import { defineModels } from '../src/models/index.js';
import { OFFICIAL_PACKAGES, flattenOfficialPrices } from '../src/data/official-price-list.js';
import { addDays, todayInJakarta } from '../src/utils/crypto.js';

const config = loadConfig();
const database = createSequelize(config);
const models = defineModels(database);
const app = buildApp({ config: { ...config, logLevel: 'silent' }, database, models, logger: false });

let createdOrderNumber = null;

beforeAll(async () => {
  await database.authenticate();
  await app.ready();
});

afterAll(async () => {
  if (createdOrderNumber) {
    await models.Order.destroy({ where: { orderNumber: createdOrderNumber } });
  }
  await app.close();
  await database.close();
});

describe('Official Pricing Catalog (64 combinations) & Commerce API', () => {
  it('returns all 4 packages with exact menus and all 64 official prices', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/packages' });
    expect(res.statusCode).toBe(200);
    const packages = res.json().data;
    expect(packages).toHaveLength(4);

    const bySlug = new Map(packages.map((p) => [p.slug, p]));
    for (const official of OFFICIAL_PACKAGES) {
      const pkg = bySlug.get(official.slug);
      expect(pkg, `Missing package ${official.slug}`).toBeTruthy();
      expect(pkg.name).toBe(official.name);
      expect(pkg.menuItems.map((m) => m.name)).toEqual(official.menu);

      // Pastikan jumlah box anak laki-laki dan perempuan berbeda & sesuai tabel
      const maleBoxes = [...new Set(pkg.prices.filter((p) => p.childGender === 'male').map((p) => p.boxCount))].sort((a, b) => a - b);
      const femaleBoxes = [...new Set(pkg.prices.filter((p) => p.childGender === 'female').map((p) => p.boxCount))].sort((a, b) => a - b);
      expect(maleBoxes).toEqual([120, 150, 200, 250]);
      expect(femaleBoxes).toEqual([70, 100, 120, 150]);
    }

    const flat = flattenOfficialPrices();
    expect(flat).toHaveLength(64);
    for (const expected of flat) {
      const pkg = bySlug.get(expected.slug);
      const match = pkg.prices.find(
        (p) => p.childGender === expected.childGender && p.sheepType === expected.sheepType && p.boxCount === expected.boxCount,
      );
      expect(match, `Missing ${expected.slug} ${expected.childGender} ${expected.sheepType} ${expected.boxCount}`).toBeTruthy();
      expect(match.price).toBe(expected.price);
    }
  });

  it('creates an order with server-computed price, enforces tracking token, and masks PII on tracking', async () => {
    const pkgRes = await app.inject({ method: 'GET', url: '/api/v1/packages/standart' });
    const standart = pkgRes.json().data;

    const deliveryDate = addDays(todayInJakarta(), 5);
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/orders',
      payload: {
        customerName: 'Budi Santoso',
        customerPhone: '081234567890',
        customerEmail: 'budi@example.test',
        address: 'Jl. Melati No. 12 RT 01 RW 02',
        district: 'Rambutan',
        city: 'Tebing Tinggi',
        deliveryDate,
        packageId: standart.id,
        childGender: 'female',
        sheepType: 'jantan',
        boxCount: 100,
        notes: 'Test order otomatis',
        confirmed: true,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json().data;
    createdOrderNumber = created.orderNumber;
    // Paket Standart, Anak Perempuan, 100 Box, Domba Jantan = 4.100.000
    expect(created.subtotal).toBe(4100000);
    expect(created.total).toBe(4100000);
    expect(created.trackingToken).toBeTruthy();

    // Tanpa token harus ditolak (401)
    const unauthTrack = await app.inject({
      method: 'GET',
      url: `/api/v1/orders/${created.orderNumber}/tracking`,
    });
    expect(unauthTrack.statusCode).toBe(401);

    // Dengan token: alamat lengkap & nama asli tidak terekspos
    const trackRes = await app.inject({
      method: 'GET',
      url: `/api/v1/orders/${created.orderNumber}/tracking?token=${encodeURIComponent(created.trackingToken)}`,
    });
    expect(trackRes.statusCode).toBe(200);
    const track = trackRes.json().data;
    expect(track.customerNameMasked).not.toContain('Budi Santoso');
    expect(track.address).toBeUndefined();
    expect(track.histories.length).toBeGreaterThanOrEqual(2);
    expect(track.canReview).toBe(false);

    // Review sebelum pesanan selesai harus ditolak (400)
    const earlyReview = await app.inject({
      method: 'POST',
      url: `/api/v1/orders/${created.orderNumber}/review`,
      payload: { token: created.trackingToken, rating: 5, content: 'Terlalu cepat review' },
    });
    expect(earlyReview.statusCode).toBe(400);

    // Tandai pesanan selesai, lalu kirim testimoni + masukan + bintang
    await models.Order.update({ status: 'completed' }, { where: { orderNumber: created.orderNumber } });
    const reviewRes = await app.inject({
      method: 'POST',
      url: `/api/v1/orders/${created.orderNumber}/review`,
      payload: {
        token: created.trackingToken,
        rating: 5,
        content: 'Masakannya lezat dan pengantaran tepat waktu.',
        suggestion: 'Pertahankan kualitas bumbu karinya.',
        hasConsent: true,
      },
    });
    expect(reviewRes.statusCode).toBe(201);
    const review = reviewRes.json().data;
    expect(review.rating).toBe(5);
    expect(review.suggestion).toBe('Pertahankan kualitas bumbu karinya.');

    // Review ganda untuk pesanan yang sama harus ditolak (409)
    const dupReview = await app.inject({
      method: 'POST',
      url: `/api/v1/orders/${created.orderNumber}/review`,
      payload: { token: created.trackingToken, rating: 4, content: 'Coba kirim dua kali' },
    });
    expect(dupReview.statusCode).toBe(409);

    // Bersihkan testimoni test agar tidak mengotori DB
    await models.Testimonial.destroy({ where: { id: review.id } });
  });

  it('rejects invalid male/female box combination (e.g. male with 70 box)', async () => {
    const pkgRes = await app.inject({ method: 'GET', url: '/api/v1/packages/sederhana' });
    const sederhana = pkgRes.json().data;

    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/orders',
      payload: {
        customerName: 'Test Invalid',
        customerPhone: '081234567890',
        address: 'Jl. Contoh No. 99',
        district: 'Contoh',
        city: 'Medan',
        deliveryDate: addDays(todayInJakarta(), 4),
        packageId: sederhana.id,
        childGender: 'male',
        sheepType: 'betina',
        boxCount: 70,
        confirmed: true,
      },
    });
    expect(res.statusCode).toBe(400);
  });
});
