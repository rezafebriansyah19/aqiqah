'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ZoomIn } from 'lucide-react';
import { GALLERY_CATEGORIES } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Modal } from '../../components/ui/Modal';
import { Reveal } from '../../components/ui/Reveal';
import { assetPath } from '../../utils/asset';
import styles from './GallerySection.module.css';

const INITIAL_VISIBLE = 8;

export function GallerySection({ galleries = [] }) {
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [activeIdx, setActiveIdx] = useState(null);

  const categoryCounts = useMemo(() => {
    const counts = { all: galleries.length };
    for (const item of galleries) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [galleries]);

  const categories = useMemo(() => {
    const present = [...new Set(galleries.map((g) => g.category))];
    return ['all', ...present];
  }, [galleries]);

  const filtered = useMemo(
    () => (category === 'all' ? galleries : galleries.filter((g) => g.category === category)),
    [galleries, category],
  );

  const visible = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const remaining = Math.max(0, filtered.length - INITIAL_VISIBLE);
  const activeItem = activeIdx !== null ? filtered[activeIdx] || null : null;

  // Navigasi keyboard (panah kiri/kanan) saat Lightbox terbuka
  useEffect(() => {
    if (activeIdx === null || filtered.length <= 1) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setActiveIdx((prev) => (prev + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setActiveIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, filtered.length]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setExpanded(false);
    setActiveIdx(null);
  };

  return (
    <section id="galeri" className={styles.section}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Galeri Dokumentasi</h2>
            <p className={styles.subtitle}>
              Dokumentasi asli nasi box, pengemasan, hewan aqiqah, proses pelayanan, dan momen keluarga pelanggan Let&apos;s Klik Aqiqah.id.
            </p>
          </div>
        </Reveal>

        {categories.length > 2 && (
          <div className={styles.filterRow} role="tablist" aria-label="Filter kategori galeri">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`${styles.filterBtn} ${category === cat ? styles.filterBtnActive : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                <span>{cat === 'all' ? 'Semua' : (GALLERY_CATEGORIES[cat] || cat)}</span>
                <span className={styles.filterCount}>{categoryCounts[cat] || 0}</span>
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            Dokumentasi galeri belum ditambahkan. Admin dapat mengunggah foto asli melalui Dashboard Admin.
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {visible.map((item, idx) => (
                <motion.button
                  key={`${category}-${item.id}`}
                  type="button"
                  className={styles.card}
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Lihat foto: ${item.title}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.24) }}
                >
                  <span className={styles.catBadge}>
                    {GALLERY_CATEGORIES[item.category] || item.category}
                  </span>
                  <span className={styles.zoomHint} aria-hidden="true">
                    <ZoomIn size={16} />
                  </span>
                  <img
                    src={assetPath(item.thumbUrl || item.imageUrl)}
                    alt={item.altText || item.title}
                    className={styles.img}
                    loading="lazy"
                  />
                  <span className={styles.caption}>{item.title}</span>
                </motion.button>
              ))}
            </div>

            {filtered.length > INITIAL_VISIBLE && (
              <div className={styles.moreWrap}>
                <Button variant="outline" onClick={() => setExpanded((prev) => !prev)}>
                  {expanded ? (
                    <>
                      Tampilkan Lebih Sedikit
                      <ChevronUp size={17} />
                    </>
                  ) : (
                    <>
                      Lihat Semua Dokumentasi (+{remaining} foto)
                      <ChevronDown size={17} />
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={Boolean(activeItem)} onClose={() => setActiveIdx(null)} title={activeItem?.title || 'Galeri'} wide>
        {activeItem && (
          <div>
            <div className={styles.lightboxStage}>
              <img src={assetPath(activeItem.imageUrl)} alt={activeItem.altText || activeItem.title} className={styles.lightboxImg} />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
                    onClick={() => setActiveIdx((prev) => (prev - 1 + filtered.length) % filtered.length)}
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                    onClick={() => setActiveIdx((prev) => (prev + 1) % filtered.length)}
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>
            <div className={styles.lightboxMeta}>
              <span>
                Kategori: <strong style={{ color: 'var(--color-emerald-dark)' }}>{GALLERY_CATEGORIES[activeItem.category] || activeItem.category}</strong>
              </span>
              <span>Foto {activeIdx + 1} dari {filtered.length}</span>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
