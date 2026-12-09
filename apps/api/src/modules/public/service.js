import { plain, toInt } from '../../utils/serialize.js';
import { notFound } from '../../utils/errors.js';

function formatPackage(pkg) {
  const data = plain(pkg);
  const menuItems = (data.menuItems || [])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => ({ id: toInt(m.id), name: m.name, sortOrder: m.sortOrder }));

  const prices = (data.prices || [])
    .filter((p) => p.isActive !== false)
    .sort((a, b) => a.boxCount - b.boxCount || a.sheepType.localeCompare(b.sheepType))
    .map((p) => ({
      id: toInt(p.id),
      childGender: p.childGender,
      sheepType: p.sheepType,
      boxCount: toInt(p.boxCount),
      price: toInt(p.price),
    }));

  const priceValues = prices.map((p) => p.price);
  return {
    id: toInt(data.id),
    slug: data.slug,
    name: data.name,
    tagline: data.tagline,
    description: data.description,
    imageUrl: data.imageUrl,
    sortOrder: data.sortOrder,
    isFeatured: Boolean(data.isFeatured),
    startingPrice: priceValues.length ? Math.min(...priceValues) : null,
    menuItems,
    prices,
  };
}

export function createPublicService({ models }) {
  return {
    async listPackages() {
      const rows = await models.Package.findAll({
        where: { isActive: true },
        include: [
          { model: models.PackageMenuItem, as: 'menuItems' },
          { model: models.PackagePrice, as: 'prices', where: { isActive: true }, required: false },
        ],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
      });
      return rows.map(formatPackage);
    },

    async getPackage(idOrSlug) {
      const isNumeric = /^\d+$/.test(String(idOrSlug));
      const where = isNumeric ? { id: Number(idOrSlug), isActive: true } : { slug: String(idOrSlug), isActive: true };
      const pkg = await models.Package.findOne({
        where,
        include: [
          { model: models.PackageMenuItem, as: 'menuItems' },
          { model: models.PackagePrice, as: 'prices', where: { isActive: true }, required: false },
        ],
      });
      if (!pkg) throw notFound('Paket tidak ditemukan.');
      return formatPackage(pkg);
    },

    async getPackagePrices(idOrSlug, filters = {}) {
      const pkg = await this.getPackage(idOrSlug);
      let { prices } = pkg;
      if (filters.childGender) prices = prices.filter((p) => p.childGender === filters.childGender);
      if (filters.sheepType) prices = prices.filter((p) => p.sheepType === filters.sheepType);
      return { packageId: pkg.id, packageName: pkg.name, slug: pkg.slug, prices };
    },

    async listGalleries(category) {
      const where = { isPublished: true };
      if (category) where.category = category;
      const rows = await models.Gallery.findAll({
        where,
        order: [['sortOrder', 'ASC'], ['id', 'DESC']],
      });
      return rows.map((g) => {
        const d = plain(g);
        return {
          id: toInt(d.id),
          title: d.title,
          category: d.category,
          imageUrl: d.imageUrl,
          thumbUrl: d.thumbUrl || d.imageUrl,
          altText: d.altText || d.title,
          width: d.width,
          height: d.height,
        };
      });
    },

    async listTestimonials() {
      // Hanya testimoni yang dipublikasikan, memiliki izin, dan BUKAN data demo.
      const rows = await models.Testimonial.findAll({
        where: { isPublished: true, isDemo: false, hasConsent: true },
        order: [['sortOrder', 'ASC'], ['reviewDate', 'DESC']],
      });
      return rows.map((t) => {
        const d = plain(t);
        return {
          id: toInt(d.id),
          customerName: d.customerName,
          customerCity: d.customerCity,
          photoUrl: d.photoUrl,
          rating: d.rating,
          content: d.content,
          reviewDate: d.reviewDate,
        };
      });
    },

    async listFaqs() {
      const rows = await models.Faq.findAll({
        where: { isPublished: true },
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
      });
      return rows.map((f) => {
        const d = plain(f);
        return { id: toInt(d.id), question: d.question, answer: d.answer, sortOrder: d.sortOrder };
      });
    },

    async listDeliveryZones() {
      const rows = await models.DeliveryZone.findAll({
        where: { isActive: true },
        order: [['sortOrder', 'ASC'], ['city', 'ASC'], ['name', 'ASC']],
      });
      return rows.map((z) => {
        const d = plain(z);
        return {
          id: toInt(d.id),
          name: d.name,
          city: d.city,
          district: d.district,
          fee: toInt(d.fee),
          notes: d.notes,
        };
      });
    },

    async listPaymentMethods() {
      const rows = await models.PaymentMethod.findAll({
        where: { isActive: true },
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
      });
      return rows.map((m) => {
        const d = plain(m);
        return {
          id: toInt(d.id),
          type: d.type,
          label: d.label,
          bankName: d.bankName,
          accountName: d.accountName,
          accountNumber: d.accountNumber,
          qrisImageUrl: d.qrisImageUrl,
          instructions: d.instructions,
        };
      });
    },

    async getPublicSettings() {
      const rows = await models.WebsiteSetting.findAll({ where: { isPublic: true } });
      const settings = {};
      for (const row of rows) settings[row.key] = row.value;
      return settings;
    },
  };
}
