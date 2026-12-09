/**
 * PRICE LIST RESMI Let's Klik Aqiqah.id (sumber: price list yang diberikan pemilik bisnis).
 *
 * File ini HANYA dipakai untuk seeding awal database dan pengujian otomatis.
 * Setelah di-seed, sumber kebenaran harga adalah tabel `package_prices`
 * yang dikelola melalui admin dashboard.
 *
 * Format harga: [jumlahBox, hargaDombaBetina, hargaDombaJantan] dalam Rupiah.
 */
export const OFFICIAL_PACKAGES = Object.freeze([
  {
    slug: 'sederhana',
    name: 'Paket Sederhana',
    tagline: 'Praktis & Ekonomis',
    description: 'Pilihan praktis dengan menu inti aqiqah yang lengkap untuk berbagi kebahagiaan bersama keluarga dan tetangga.',
    sortOrder: 1,
    menu: ['Nasi', 'Acar', 'Kari', 'Tauco', 'Alat makan', 'Kartu ucapan'],
    prices: {
      male: [
        [120, 4400000, 5400000],
        [150, 4900000, 5900000],
        [200, 5800000, 6800000],
        [250, 6900000, 7900000],
      ],
      female: [
        [70, 2300000, 2800000],
        [100, 3100000, 3600000],
        [120, 3900000, 4400000],
        [150, 4400000, 4900000],
      ],
    },
  },
  {
    slug: 'hemat',
    name: 'Paket Hemat',
    tagline: 'Lezat & Terjangkau',
    description: 'Menu lebih bervariasi dengan tambahan mie, sambal kentang, dan pisang dengan harga yang tetap bersahabat.',
    sortOrder: 2,
    menu: ['Nasi', 'Mie', 'Acar', 'Sambal kentang', 'Kari', 'Pisang', 'Kartu ucapan', 'Alat makan'],
    prices: {
      male: [
        [120, 4800000, 5800000],
        [150, 5300000, 6300000],
        [200, 6200000, 7200000],
        [250, 7300000, 8300000],
      ],
      female: [
        [70, 2500000, 3000000],
        [100, 3300000, 3800000],
        [120, 4100000, 4600000],
        [150, 4700000, 5200000],
      ],
    },
  },
  {
    slug: 'standart',
    name: 'Paket Standart',
    tagline: 'Pilihan Terbaik',
    description: 'Komposisi menu seimbang dengan tambahan tumis buncis. Pilihan favorit untuk acara aqiqah keluarga.',
    sortOrder: 3,
    menu: ['Nasi', 'Mie', 'Acar', 'Tumis buncis', 'Sambal kentang', 'Kari', 'Pisang', 'Kartu ucapan', 'Alat makan'],
    prices: {
      male: [
        [120, 5200000, 6200000],
        [150, 5600000, 6600000],
        [200, 6500000, 7500000],
        [250, 7600000, 8600000],
      ],
      female: [
        [70, 2700000, 3200000],
        [100, 3600000, 4100000],
        [120, 4500000, 5000000],
        [150, 5000000, 5500000],
      ],
    },
  },
  {
    slug: 'puas',
    name: 'Paket Puas',
    tagline: 'Lebih Lengkap',
    description: 'Paket paling lengkap dengan tambahan telur, untuk hidangan aqiqah yang istimewa dan mengenyangkan.',
    sortOrder: 4,
    menu: ['Nasi', 'Mie', 'Acar', 'Tumis buncis', 'Sambal kentang', 'Kari', 'Telur', 'Pisang', 'Alat makan', 'Kartu ucapan'],
    prices: {
      male: [
        [120, 5600000, 6600000],
        [150, 6000000, 7000000],
        [200, 7400000, 8400000],
        [250, 8500000, 9500000],
      ],
      female: [
        [70, 2900000, 3400000],
        [100, 3800000, 4300000],
        [120, 4700000, 5200000],
        [150, 5200000, 5700000],
      ],
    },
  },
]);

/** Ratakan price list menjadi baris-baris (64 kombinasi). */
export function flattenOfficialPrices() {
  const rows = [];
  for (const pkg of OFFICIAL_PACKAGES) {
    for (const childGender of ['male', 'female']) {
      for (const [boxCount, betina, jantan] of pkg.prices[childGender]) {
        rows.push({ slug: pkg.slug, childGender, sheepType: 'betina', boxCount, price: betina });
        rows.push({ slug: pkg.slug, childGender, sheepType: 'jantan', boxCount, price: jantan });
      }
    }
  }
  return rows;
}
