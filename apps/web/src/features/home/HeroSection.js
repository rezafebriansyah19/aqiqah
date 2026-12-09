'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ShieldCheck,
  ChefHat,
  Truck,
  Handshake,
  ShoppingCart,
  ArrowRight,
  MessageCircle,
  Mouse,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { MosqueSilhouette } from '../../components/ui/IslamicOrnament';
import { buildWhatsappUrl } from '../../services/api';
import { assetPath } from '../../utils/asset';
import styles from './HeroSection.module.css';

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Halal &\nHigienis' },
  { icon: ChefHat, label: 'Masakan\nBerkualitas' },
  { icon: Truck, label: 'Pengiriman\nTepat Waktu' },
  { icon: Handshake, label: 'Pelayanan\nProfesional' },
];

const BG_SLIDES = [
  { src: '/images/hero/hero-banner.webp', alt: '' },
  { src: '/images/package-feast.webp', alt: '' },
  { src: '/images/11.jpg', alt: '' },
  { src: '/images/rumah.jpg', alt: '' },
];

const SLIDE_INTERVAL_MS = 5000;

function DecorativeLantern({ className }) {
  return (
    <svg className={className} width="42" height="118" viewBox="0 0 42 118" fill="none" aria-hidden="true">
      <line x1="21" y1="0" x2="21" y2="34" stroke="#D9AE52" strokeWidth="1.4" />
      <circle cx="21" cy="37" r="3" stroke="#F4D78A" strokeWidth="1.4" />
      <path d="M12 48C14 42 18 40 21 40C24 40 28 42 30 48H12Z" fill="#D9AE52" />
      <path d="M10 48H32L35 66L29 90H13L7 66L10 48Z" fill="rgba(244,215,138,0.18)" stroke="#F4D78A" strokeWidth="1.4" />
      <ellipse cx="21" cy="68" rx="6" ry="11" fill="#F4D78A" opacity="0.65" />
      <path d="M14 90H28L24 98H18L14 90Z" fill="#D9AE52" />
      <line x1="21" y1="98" x2="21" y2="112" stroke="#D9AE52" strokeWidth="1.2" />
      <circle cx="21" cy="114" r="2.2" fill="#F4D78A" />
    </svg>
  );
}

export function HeroSection({ settings = {} }) {
  const waUrl = buildWhatsappUrl(settings);
  const reduced = useReducedMotion();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % BG_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const fadeUp = (delay = 0) => (
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
        }
  );

  return (
    <section id="beranda" className={styles.hero}>
      {/* Subtle Background Slideshow with permanent Deep Emerald left transparency */}
      <div className={styles.bgSlides} aria-hidden="true">
        <AnimatePresence mode="sync">
          <motion.img
            key={BG_SLIDES[slideIdx].src}
            src={assetPath(BG_SLIDES[slideIdx].src)}
            alt=""
            className={styles.bgSlideImg}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          />
        </AnimatePresence>
      </div>

      <div className={styles.bgOverlay} aria-hidden="true" />
      <div className={styles.geoPattern} aria-hidden="true" />

      {/* Ornamental gold curves */}
      <svg className={styles.ornamentCurve} viewBox="0 0 600 700" fill="none" aria-hidden="true">
        <path d="M600 40C410 120 310 310 360 540C385 645 470 700 600 700" stroke="#D9AE52" strokeWidth="1.2" />
        <path d="M600 95C445 170 360 330 405 535C428 630 500 680 600 685" stroke="#F4D78A" strokeWidth="0.8" strokeDasharray="5 7" />
      </svg>

      {/* Decorative hanging Moroccan lanterns */}
      <DecorativeLantern className={styles.lanternLeft} />
      <DecorativeLantern className={styles.lanternRight} />

      {/* Mosque silhouette along bottom */}
      <MosqueSilhouette className={styles.mosque} />

      <div className={styles.inner}>
        {/* LEFT COLUMN */}
        <div className={styles.leftCol}>
          <motion.div {...fadeUp(0)}>
            <span className={styles.badge}>
              <ShieldCheck size={15} />
              Layanan Aqiqah Terpercaya
            </span>
          </motion.div>

          <motion.h1 className={styles.headline} {...fadeUp(0.08)}>
            Celebrating Blessings,
            <span className={styles.headlineGold}>Serving with Sincerity.</span>
          </motion.h1>

          <motion.div className={styles.goldRuleWrap} aria-hidden="true" {...fadeUp(0.14)}>
            <span className={styles.goldDiamond} />
            <span className={styles.goldRuleLine} />
          </motion.div>

          <motion.p className={styles.desc} {...fadeUp(0.18)}>
            Layanan Aqiqah terpercaya untuk menemani momen istimewa keluarga Anda.
          </motion.p>

          <div className={styles.highlights}>
            {HIGHLIGHTS.map(({ icon: Icon, label }, idx) => (
              <motion.div
                key={label}
                className={styles.highlightItem}
                {...fadeUp(0.24 + idx * 0.06)}
              >
                <span className={styles.highlightIconWrap}>
                  <Icon size={20} />
                </span>
                <span className={styles.highlightLabel}>
                  {label.split('\n').map((line) => (
                    <span key={line} style={{ display: 'block' }}>{line}</span>
                  ))}
                </span>
              </motion.div>
            ))}
          </div>

          <motion.div className={styles.ctas} {...fadeUp(0.45)}>
            <Button href="#paket" variant="gold" size="lg" className={styles.ctaPrimary}>
              <ShoppingCart size={18} />
              Lihat Paket &amp; Harga
              <ArrowRight size={17} className={styles.ctaArrow} />
            </Button>
            {waUrl ? (
              <Button href={waUrl} external variant="outlineLight" size="lg" className={styles.ctaSecondary}>
                <MessageCircle size={18} />
                Order via WhatsApp
              </Button>
            ) : (
              <Button href="/order" variant="outlineLight" size="lg" className={styles.ctaSecondary}>
                <MessageCircle size={18} />
                Order via WhatsApp
              </Button>
            )}
          </motion.div>
        </div>

        {/* RIGHT COLUMN — Main visual in Islamic pointed arch frame */}
        <motion.div
          className={styles.rightCol}
          initial={reduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.ambientGlow} aria-hidden="true" />

          <motion.div
            className={styles.archOuter}
            animate={reduced ? undefined : { y: [0, -7, 0] }}
            transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className={styles.archInner}>
              <Image
                src={assetPath('/images/hero-aqiqah.webp')}
                alt="Hidangan Aqiqah, bayi Muslim, dan domba putih Let's Klik Aqiqah.id"
                width={700}
                height={525}
                priority
                className={styles.heroImg}
              />
              <div className={styles.archVignette} aria-hidden="true" />
            </div>

            <div className={styles.archCaptionBadge}>
              <Sparkles size={14} />
              Amanah &middot; Higienis &middot; Harga Transparan
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Background slide dots */}
      <div className={styles.slideDots} role="tablist" aria-label="Slide latar belakang hero">
        {BG_SLIDES.map((s, idx) => (
          <button
            key={s.src}
            type="button"
            role="tab"
            aria-selected={slideIdx === idx}
            aria-label={`Latar ${idx + 1}`}
            className={`${styles.slideDot} ${slideIdx === idx ? styles.slideDotActive : ''}`}
            onClick={() => setSlideIdx(idx)}
          />
        ))}
      </div>

      {/* Bottom curved wave transition */}
      <div className={styles.bottomWaveWrap} aria-hidden="true">
        <svg className={styles.bottomWaveSvg} viewBox="0 0 1440 70" preserveAspectRatio="none">
          <path
            d="M0,26 C240,66 480,6 720,34 C960,62 1200,6 1440,30 L1440,70 L0,70 Z"
            fill="#FFF8EB"
          />
          <path
            d="M0,26 C240,66 480,6 720,34 C960,62 1200,6 1440,30"
            fill="none"
            stroke="#D9AE52"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <a href="#paket" className={styles.scrollDownBtn} aria-label="Gulir ke daftar harga">
        <Mouse size={19} />
      </a>
    </section>
  );
}
