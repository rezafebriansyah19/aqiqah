import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { serverApiFetch } from '../../../services/api';
import { STATIC_PACKAGES, STATIC_SETTINGS } from '../../../data/static-fallback';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { FloatingWhatsApp } from '../../../components/layout/FloatingWhatsApp';
import { OrderForm } from '../../../features/order/OrderForm';
import styles from '../../../styles/commerce.module.css';

export const metadata = {
  title: 'Pemesanan Online',
  description: "Formulir pemesanan online layanan Aqiqah Let's Klik Aqiqah.id dengan kalkulasi harga resmi dan ringkasan pesanan.",
};

export default async function OrderPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [pkgRes, zoneRes, setRes] = await Promise.all([
    serverApiFetch('/packages', { revalidate: 0 }),
    serverApiFetch('/delivery-zones', { revalidate: 0 }),
    serverApiFetch('/settings', { revalidate: 0 }),
  ]);

  const isStatic = process.env.GITHUB_PAGES === 'true';
  const packages = pkgRes?.data || (isStatic ? STATIC_PACKAGES : []);
  const deliveryZones = zoneRes?.data || [];
  const settings = setRes?.data || (isStatic ? STATIC_SETTINGS : {});

  return (
    <>
      <Navbar />
      <main className={styles.pageMain}>
        <div className="container">
          <div className={styles.pageHeader}>
            <span className={styles.eyebrow}>Pemesanan Online</span>
            <h1 className={styles.pageTitle}>Formulir Pemesanan Aqiqah</h1>
            <p className={styles.pageSub}>
              Lengkapi data pemesanan di bawah ini. Harga dihitung otomatis dari daftar harga resmi di sistem kami.
            </p>
          </div>
          <Suspense fallback={<div className={styles.card}>Memuat formulir...</div>}>
            <OrderForm packages={packages} deliveryZones={deliveryZones} />
          </Suspense>
        </div>
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </>
  );
}
