'use client';

import { useEffect, useState } from 'react';
import { Menu, X, ShoppingBag, PackageSearch } from 'lucide-react';
import { Link } from '../../i18n/navigation';
import { assetPath } from '../../utils/asset';
import { Button } from '../ui/Button';
import styles from './Navbar.module.css';

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang Kami' },
  { id: 'paket', label: 'Paket Aqiqah' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'cara-pesan', label: 'Cara Pemesanan' },
  { id: 'testimoni', label: 'Testimoni' },
  { id: 'faq', label: 'FAQ' },
  { id: 'kontak', label: 'Kontak' },
];

export function Navbar({ transparentOverHero = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('beranda');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!transparentOverHero) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparentOverHero]);

  const isSolid = !transparentOverHero || scrolled;

  useEffect(() => {
    if (!transparentOverHero) return undefined;
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0.05, 0.25] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [transparentOverHero]);

  const navHref = (id) => (transparentOverHero ? `#${id}` : assetPath(`/#${id}`));

  return (
    <>
      <header className={`${styles.header} ${isSolid ? styles.solid : styles.transparent}`}>
        <div className={styles.inner}>
          <Link href="/" className={styles.brand} aria-label="Beranda Let's Klik Aqiqah.id">
            <img
              src={assetPath(isSolid ? '/images/brand/logo-color.png' : '/images/logo.png')}
              alt="Let's Klik Aqiqah.id"
              className={styles.logo}
              width={110}
              height={48}
            />
          </Link>

          <nav className={styles.nav} aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={navHref(item.id)}
                className={`${styles.navLink} ${transparentOverHero && activeId === item.id ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link href="/tracking" className={styles.trackLink}>
              Cek Pesanan
            </Link>
            <Button href="/order" variant="gold" size="sm" className={styles.orderBtnDesktop}>
              <ShoppingBag size={16} />
              Order Sekarang
            </Button>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div className={styles.drawerBackdrop} onClick={() => setDrawerOpen(false)} />
          <aside className={styles.drawer} aria-label="Menu mobile">
            <div className={styles.drawerHeader}>
              <img src={assetPath('/images/logo.png')} alt="Let's Klik Aqiqah.id" className={styles.logo} />
              <button
                type="button"
                className={styles.menuBtn}
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                style={{ display: 'inline-flex' }}
              >
                <X size={20} />
              </button>
            </div>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={navHref(item.id)}
                className={`${styles.drawerLink} ${transparentOverHero && activeId === item.id ? styles.drawerLinkActive : ''}`}
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className={styles.drawerFooter}>
              <Button href="/tracking" variant="outlineLight" full onClick={() => setDrawerOpen(false)}>
                <PackageSearch size={17} />
                Tracking Pesanan
              </Button>
              <Button href="/order" variant="gold" full onClick={() => setDrawerOpen(false)}>
                <ShoppingBag size={17} />
                Order Sekarang
              </Button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
