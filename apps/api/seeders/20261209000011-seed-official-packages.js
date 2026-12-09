import { OFFICIAL_PACKAGES } from '../src/data/official-price-list.js';

const IMAGE_BY_SLUG = {
  sederhana: '/images/11.jpg',
  hemat: '/images/12.jpg',
  standart: '/images/package-feast.webp',
  puas: '/images/10.jpg',
};

export default {
  async up(queryInterface) {
    const now = new Date();

    for (const pkg of OFFICIAL_PACKAGES) {
      let [rows] = await queryInterface.sequelize.query(
        'SELECT id FROM `packages` WHERE `slug` = ? LIMIT 1',
        { replacements: [pkg.slug] },
      );

      let packageId;
      if (rows.length === 0) {
        await queryInterface.bulkInsert('packages', [{
          slug: pkg.slug,
          name: pkg.name,
          tagline: pkg.tagline,
          description: pkg.description,
          image_url: IMAGE_BY_SLUG[pkg.slug] || null,
          sort_order: pkg.sortOrder,
          is_active: true,
          is_featured: pkg.slug === 'standart',
          created_at: now,
          updated_at: now,
        }]);
        [rows] = await queryInterface.sequelize.query(
          'SELECT id FROM `packages` WHERE `slug` = ? LIMIT 1',
          { replacements: [pkg.slug] },
        );
      }
      packageId = rows[0].id;

      const [existingMenus] = await queryInterface.sequelize.query(
        'SELECT id FROM `package_menu_items` WHERE `package_id` = ? LIMIT 1',
        { replacements: [packageId] },
      );
      if (existingMenus.length === 0) {
        await queryInterface.bulkInsert(
          'package_menu_items',
          pkg.menu.map((name, idx) => ({
            package_id: packageId,
            name,
            sort_order: idx + 1,
            created_at: now,
            updated_at: now,
          })),
        );
      }

      const priceRows = [];
      for (const childGender of ['male', 'female']) {
        for (const [boxCount, betina, jantan] of pkg.prices[childGender]) {
          priceRows.push({
            package_id: packageId,
            child_gender: childGender,
            sheep_type: 'betina',
            box_count: boxCount,
            price: betina,
            is_active: true,
            created_at: now,
            updated_at: now,
          });
          priceRows.push({
            package_id: packageId,
            child_gender: childGender,
            sheep_type: 'jantan',
            box_count: boxCount,
            price: jantan,
            is_active: true,
            created_at: now,
            updated_at: now,
          });
        }
      }

      await queryInterface.bulkInsert('package_prices', priceRows, { ignoreDuplicates: true });
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('packages', {
      slug: OFFICIAL_PACKAGES.map((p) => p.slug),
    });
  },
};
