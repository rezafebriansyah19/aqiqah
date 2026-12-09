'use client';

import { useState } from 'react';
import { CHILD_GENDERS, formatRupiah } from '@lets-klik/shared';
import { Link } from '../../i18n/navigation';
import { Modal } from '../../components/ui/Modal';
import { assetPath } from '../../utils/asset';
import styles from './PackageDetailModal.module.css';

export function PackageDetailModal({ pkg, onClose }) {
  const [gender, setGender] = useState('male');
  if (!pkg) return null;

  const grouped = new Map();
  for (const p of pkg.prices || []) {
    if (p.childGender !== gender) continue;
    if (!grouped.has(p.boxCount)) grouped.set(p.boxCount, { boxCount: p.boxCount, betina: null, jantan: null });
    grouped.get(p.boxCount)[p.sheepType] = p.price;
  }
  const rows = [...grouped.values()].sort((a, b) => a.boxCount - b.boxCount);

  return (
    <Modal open={Boolean(pkg)} onClose={onClose} title={`${pkg.name}${pkg.tagline ? ` — ${pkg.tagline}` : ''}`} wide>
      <div className={styles.top}>
        <img src={assetPath(pkg.imageUrl || '/images/package-feast.webp')} alt={pkg.name} className={styles.img} />
        <div>
          <p className={styles.desc}>{pkg.description}</p>
          <p className={styles.menuTitle}>Isi Menu Dalam Box</p>
          <div className={styles.menuList}>
            {(pkg.menuItems || []).map((m) => (
              <span key={m.id || m.name} className={styles.chip}>{m.name}</span>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        {(['male', 'female']).map((g) => (
          <button
            key={g}
            type="button"
            role="tab"
            aria-selected={gender === g}
            className={`${styles.tab} ${gender === g ? styles.tabActive : ''}`}
            onClick={() => setGender(g)}
          >
            {CHILD_GENDERS[g]}
          </button>
        ))}
      </div>

      <div className={styles.priceGrid}>
        {rows.map((r) => (
          <div key={r.boxCount} className={styles.priceCard}>
            <div className={styles.boxTitle}>{r.boxCount} Box</div>
            <div className={styles.priceRow}>
              <span>Domba Betina: <strong>{formatRupiah(r.betina)}</strong></span>
              <Link href={`/order?package=${pkg.slug}&gender=${gender}&sheep=betina&box=${r.boxCount}`} onClick={onClose}>
                Pesan
              </Link>
            </div>
            <div className={styles.priceRow}>
              <span>Domba Jantan: <strong>{formatRupiah(r.jantan)}</strong></span>
              <Link href={`/order?package=${pkg.slug}&gender=${gender}&sheep=jantan&box=${r.boxCount}`} onClick={onClose}>
                Pesan
              </Link>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
