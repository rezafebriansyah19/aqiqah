'use client';

import { useMemo, useState } from 'react';
import { Calculator, Check, Eye, ShoppingBag } from 'lucide-react';
import { CHILD_GENDERS, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import { PackageDetailModal } from './PackageDetailModal';
import { assetPath } from '../../utils/asset';
import styles from './PricingCatalogSection.module.css';

function groupPricesByBox(prices, childGender) {
  const map = new Map();
  for (const row of prices || []) {
    if (row.childGender !== childGender) continue;
    if (!map.has(row.boxCount)) map.set(row.boxCount, { boxCount: row.boxCount, betina: null, jantan: null });
    const entry = map.get(row.boxCount);
    entry[row.sheepType] = row.price;
  }
  return [...map.values()].sort((a, b) => a.boxCount - b.boxCount);
}

export function PricingCatalogSection({ packages = [] }) {
  const [catalogGender, setCatalogGender] = useState('male');
  const [detailPkg, setDetailPkg] = useState(null);

  // State Kalkulator Interaktif
  const [calcGender, setCalcGender] = useState('male');
  const [calcSlug, setCalcSlug] = useState(packages[0]?.slug || 'sederhana');
  const [calcSheep, setCalcSheep] = useState('betina');
  const [calcBox, setCalcBox] = useState(120);

  const selectedPkg = useMemo(
    () => packages.find((p) => p.slug === calcSlug) || packages[0] || null,
    [packages, calcSlug],
  );

  const availableBoxes = useMemo(() => {
    if (!selectedPkg) return [];
    const boxes = [...new Set(
      selectedPkg.prices
        .filter((p) => p.childGender === calcGender && p.sheepType === calcSheep)
        .map((p) => p.boxCount),
    )].sort((a, b) => a - b);
    return boxes;
  }, [selectedPkg, calcGender, calcSheep]);

  const effectiveBox = availableBoxes.includes(calcBox) ? calcBox : (availableBoxes[0] ?? null);

  const matchedPrice = useMemo(() => {
    if (!selectedPkg || effectiveBox === null) return null;
    return selectedPkg.prices.find(
      (p) => p.childGender === calcGender && p.sheepType === calcSheep && p.boxCount === effectiveBox,
    ) || null;
  }, [selectedPkg, calcGender, calcSheep, effectiveBox]);

  const handleGenderChange = (nextGender) => {
    setCalcGender(nextGender);
    if (!selectedPkg) return;
    const nextBoxes = [...new Set(
      selectedPkg.prices.filter((p) => p.childGender === nextGender).map((p) => p.boxCount),
    )].sort((a, b) => a - b);
    if (nextBoxes.length && !nextBoxes.includes(calcBox)) setCalcBox(nextBoxes[0]);
  };

  if (!packages.length) {
    return (
      <section id="paket" className={styles.section}>
        <div className="container">
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Daftar Harga Aqiqah</h2>
            <p className={styles.subtitle}>Katalog paket sedang dimuat atau belum tersedia.</p>
          </div>
        </div>
      </section>
    );
  }

  const orderHref = selectedPkg && effectiveBox
    ? `/order?package=${selectedPkg.slug}&gender=${calcGender}&sheep=${calcSheep}&box=${effectiveBox}`
    : '/order';

  return (
    <section id="paket" className={styles.section}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Daftar Harga Aqiqah</h2>
            <p className={styles.subtitle}>Pilih paket terbaik sesuai kebutuhan keluarga Anda.</p>
          </div>
        </Reveal>

        <div className={styles.genderSwitchWrap}>
          <div className={styles.genderSwitch} role="tablist" aria-label="Pilih kategori anak">
            {(['male', 'female']).map((gender) => (
              <button
                key={gender}
                type="button"
                role="tab"
                aria-selected={catalogGender === gender}
                className={`${styles.genderTab} ${catalogGender === gender ? styles.genderTabActive : ''}`}
                onClick={() => setCatalogGender(gender)}
              >
                {CHILD_GENDERS[gender]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.grid}>
          {packages.map((pkg, idx) => {
            const rows = groupPricesByBox(pkg.prices, catalogGender);
            const defaultBox = rows[0]?.boxCount || (catalogGender === 'male' ? 120 : 70);
            return (
              <Reveal key={pkg.id} delay={idx * 0.06}>
                <article className={`${styles.card} ${pkg.isFeatured ? styles.cardFeatured : ''}`}>
                  <div className={styles.cardTop}>
                    <h3 className={styles.cardTitle}>{pkg.name}</h3>
                    {pkg.tagline && <span className={styles.cardTag}>{pkg.tagline}</span>}
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.cardIntro}>
                      <img
                        src={assetPath(pkg.imageUrl || '/images/package-feast.webp')}
                        alt={pkg.name}
                        className={styles.cardImg}
                        loading="lazy"
                      />
                      <div>
                        <p className={styles.cardDesc}>{pkg.description}</p>
                      </div>
                    </div>

                    <div className={styles.menuChips} aria-label={`Menu ${pkg.name}`}>
                      {(pkg.menuItems || []).map((m) => (
                        <span key={m.id || m.name} className={styles.chip}>
                          <Check size={12} style={{ display: 'inline', marginRight: 3, verticalAlign: '-1px' }} />
                          {m.name}
                        </span>
                      ))}
                    </div>

                    <div className={styles.priceTableWrap}>
                      <table className={styles.priceTable}>
                        <thead>
                          <tr>
                            <th>Isi Box</th>
                            <th>Domba Betina</th>
                            <th>Domba Jantan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r) => (
                            <tr key={r.boxCount}>
                              <td className={styles.boxCell}>{r.boxCount} Box</td>
                              <td className={styles.priceCell}>{r.betina ? formatRupiah(r.betina) : '-'}</td>
                              <td className={styles.priceCell}>{r.jantan ? formatRupiah(r.jantan) : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className={styles.cardActions}>
                      <Button variant="outline" size="sm" onClick={() => setDetailPkg(pkg)}>
                        <Eye size={16} />
                        Lihat Detail
                      </Button>
                      <Button
                        href={`/order?package=${pkg.slug}&gender=${catalogGender}&sheep=betina&box=${defaultBox}`}
                        variant="gold"
                        size="sm"
                      >
                        <ShoppingBag size={16} />
                        Pilih Paket
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* INTERACTIVE PRICING CALCULATOR */}
        <Reveal>
          <div id="kalkulator" className={styles.calcBox}>
            <div className={styles.calcHead}>
              <h3 className={styles.calcTitle}>
                <Calculator size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: '-4px' }} />
                Kalkulator Harga Aqiqah
              </h3>
              <p className={styles.calcSub}>
                Hitung estimasi harga resmi secara akurat sesuai pilihan jenis aqiqah, paket, jenis domba, dan jumlah box.
              </p>
            </div>

            <div className={styles.calcGrid}>
              <div className={styles.controls}>
                <div className={styles.controlGroup}>
                  <label>1. Jenis Aqiqah</label>
                  <div className={styles.pillGroup}>
                    {(['male', 'female']).map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={`${styles.optionBtn} ${calcGender === g ? styles.optionBtnActive : ''}`}
                        onClick={() => handleGenderChange(g)}
                      >
                        {CHILD_GENDERS[g]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.controlGroup}>
                  <label>2. Pilih Kategori Paket</label>
                  <div className={styles.pillGroup}>
                    {packages.map((pkg) => (
                      <button
                        key={pkg.slug}
                        type="button"
                        className={`${styles.optionBtn} ${selectedPkg?.slug === pkg.slug ? styles.optionBtnActive : ''}`}
                        onClick={() => setCalcSlug(pkg.slug)}
                      >
                        {pkg.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.controlGroup}>
                  <label>3. Jenis Domba</label>
                  <div className={styles.pillGroup}>
                    {(['betina', 'jantan']).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`${styles.optionBtn} ${calcSheep === s ? styles.optionBtnActive : ''}`}
                        onClick={() => setCalcSheep(s)}
                      >
                        {SHEEP_TYPES[s]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.controlGroup}>
                  <label>4. Jumlah Box ({CHILD_GENDERS[calcGender]})</label>
                  <div className={styles.pillGroup}>
                    {availableBoxes.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`${styles.optionBtn} ${effectiveBox === b ? styles.optionBtnActive : ''}`}
                        onClick={() => setCalcBox(b)}
                      >
                        {b} Box
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.summaryCard}>
                <h4 className={styles.summaryTitle}>Ringkasan Pilihan Anda</h4>
                <div className={styles.summaryList}>
                  <div className={styles.summaryRow}>
                    <span>Paket</span>
                    <strong>{selectedPkg?.name || '-'}</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Jenis Aqiqah</span>
                    <strong>{CHILD_GENDERS[calcGender]}</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Jenis Domba</span>
                    <strong>{SHEEP_TYPES[calcSheep]}</strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Jumlah Box</span>
                    <strong>{effectiveBox ? `${effectiveBox} Box` : '-'}</strong>
                  </div>
                </div>

                <p className={styles.summaryMenuTitle}>Daftar Isi Box</p>
                <div className={styles.menuChips}>
                  {(selectedPkg?.menuItems || []).map((m) => (
                    <span key={m.id || m.name} className={styles.chip}>{m.name}</span>
                  ))}
                </div>

                <div className={styles.summaryTotalWrap}>
                  <span className={styles.summaryTotalLabel}>Harga Total</span>
                  <span className={styles.summaryTotalPrice}>
                    {matchedPrice ? formatRupiah(matchedPrice.price) : '-'}
                  </span>
                </div>

                <Button href={orderHref} variant="gold" size="lg" full>
                  <ShoppingBag size={18} />
                  Pesan Paket Ini
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <PackageDetailModal pkg={detailPkg} onClose={() => setDetailPkg(null)} />
    </section>
  );
}
