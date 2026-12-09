import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { serverApiFetch } from '../../../services/api';
import { STATIC_SETTINGS } from '../../../data/static-fallback';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { FloatingWhatsApp } from '../../../components/layout/FloatingWhatsApp';
import { TrackingView } from '../../../features/tracking/TrackingView';
import styles from '../../../styles/commerce.module.css';

export const metadata = {
  title: 'Tracking Pesanan',
  description: "Pantau status pesanan Aqiqah Anda secara real-time di Let's Klik Aqiqah.id.",
};

export default async function TrackingPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const setRes = await serverApiFetch('/settings', { revalidate: 60 });
  const settings = setRes?.data || (process.env.GITHUB_PAGES === 'true' ? STATIC_SETTINGS : {});

  return (
    <>
      <Navbar />
      <main className={styles.pageMain}>
        <div className="container">
          <div className={styles.pageHeader}>
            <span className={styles.eyebrow}>Pelacakan Pesanan</span>
            <h1 className={styles.pageTitle}>Tracking Pesanan Aqiqah</h1>
            <p className={styles.pageSub}>
              Pantau setiap tahapan mulai dari pesanan diterima, verifikasi pembayaran, pengolahan, hingga pengiriman.
            </p>
          </div>
          <Suspense fallback={<div className={styles.card}>Memuat tracking...</div>}>
            <TrackingView />
          </Suspense>
        </div>
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </>
  );
}
