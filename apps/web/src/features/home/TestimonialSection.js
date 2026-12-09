'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MessageSquareHeart, Star } from 'lucide-react';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import { assetPath } from '../../utils/asset';
import styles from './HomeSections.module.css';

const AUTO_SLIDE_MS = 5000;

export function TestimonialSection({ testimonials = [] }) {
  const reduced = useReducedMotion();
  const [perPage, setPerPage] = useState(3);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  // Responsif: 3 kartu (desktop), 2 kartu (tablet), 1 kartu (mobile)
  useEffect(() => {
    const updatePerPage = () => {
      const w = window.innerWidth;
      setPerPage(w <= 600 ? 1 : w <= 1024 ? 2 : 3);
    };
    updatePerPage();
    window.addEventListener('resize', updatePerPage);
    return () => window.removeEventListener('resize', updatePerPage);
  }, []);

  const totalPages = Math.max(1, Math.ceil(testimonials.length / perPage));
  const safePage = page % totalPages;

  // Auto-slide setiap 5 detik (berhenti sementara saat hover/focus)
  useEffect(() => {
    if (totalPages <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setDirection(1);
      setPage((prev) => (prev + 1) % totalPages);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, [totalPages, paused]);

  const visibleItems = useMemo(() => {
    if (!testimonials.length) return [];
    const start = safePage * perPage;
    const slice = testimonials.slice(start, start + perPage);
    // Jika slide terakhir kurang dari perPage, lengkapi dari awal agar grid selalu rapi
    if (slice.length < perPage && testimonials.length >= perPage) {
      return [...slice, ...testimonials.slice(0, perPage - slice.length)];
    }
    return slice;
  }, [testimonials, safePage, perPage]);

  const goPrev = () => {
    setDirection(-1);
    setPage((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const goNext = () => {
    setDirection(1);
    setPage((prev) => (prev + 1) % totalPages);
  };

  const goTo = (idx) => {
    setDirection(idx >= safePage ? 1 : -1);
    setPage(idx);
  };

  return (
    <section id="testimoni" className={styles.sectionCream}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Testimoni Pelanggan</h2>
            <p className={styles.subtitle}>
              Cerita dan kepuasan keluarga yang telah mempercayakan momen aqiqah kepada Let&apos;s Klik Aqiqah.id.
            </p>
          </div>
        </Reveal>

        {testimonials.length === 0 ? (
          <div className={styles.emptyState}>
            <MessageSquareHeart size={32} style={{ color: 'var(--color-gold-deep)', margin: '0 auto 0.65rem' }} />
            <p style={{ fontWeight: 600, color: 'var(--color-emerald-dark)', marginBottom: '0.35rem' }}>
              Belum ada testimoni terpublikasi saat ini
            </p>
            <p style={{ fontSize: '0.92rem' }}>
              Ulasan pelanggan akan tampil di sini setelah ditambahkan melalui Dashboard Admin.
            </p>
          </div>
        ) : (
          <div
            className={styles.testiCarouselWrap}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            <div className={styles.testiViewport}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${safePage}-${perPage}`}
                  className={styles.testiGrid}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 48 : -48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -48 : 48 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  {visibleItems.map((t) => (
                    <article key={t.id} className={styles.testiCard}>
                      {t.photoUrl && (
                        <div className={styles.testiPhotoWrap}>
                          <img
                            src={assetPath(t.photoUrl)}
                            alt={`Testimoni ${t.customerName}`}
                            className={styles.testiPhoto}
                            loading="lazy"
                          />
                          <div className={styles.testiRatingBadge} aria-label={`Rating ${t.rating} dari 5 bintang`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} size={13} fill={i < t.rating ? 'currentColor' : 'none'} />
                            ))}
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, marginLeft: 4 }}>
                              {Number(t.rating).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className={styles.testiBody}>
                        <div className={styles.stars} aria-label={`Rating ${t.rating} dari 5`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={16} fill={i < t.rating ? 'currentColor' : 'none'} />
                          ))}
                        </div>
                        <p className={styles.quote}>&ldquo;{t.content}&rdquo;</p>
                        <div className={styles.testiAuthor}>
                          <div>
                            <strong style={{ color: 'var(--color-emerald-dark)' }}>{t.customerName}</strong>
                            {t.customerCity && (
                              <span style={{ display: 'block', color: 'var(--color-muted)', fontSize: '0.8rem' }}>
                                {t.customerCity}
                              </span>
                            )}
                          </div>
                          <span style={{ color: 'var(--color-muted)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                            {t.reviewDate}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {totalPages > 1 && (
              <div className={styles.testiControls}>
                <button
                  type="button"
                  className={styles.testiNavBtn}
                  onClick={goPrev}
                  aria-label="Testimoni sebelumnya"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className={styles.testiDots} role="tablist" aria-label="Halaman testimoni">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={safePage === idx}
                      aria-label={`Slide testimoni ${idx + 1}`}
                      className={`${styles.testiDot} ${safePage === idx ? styles.testiDotActive : ''}`}
                      onClick={() => goTo(idx)}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className={styles.testiNavBtn}
                  onClick={goNext}
                  aria-label="Testimoni berikutnya"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
