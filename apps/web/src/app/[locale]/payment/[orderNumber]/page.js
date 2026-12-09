import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { serverApiFetch } from '../../../../services/api';
import { STATIC_SETTINGS } from '../../../../data/static-fallback';
import { Navbar } from '../../../../components/layout/Navbar';
import { Footer } from '../../../../components/layout/Footer';
import { FloatingWhatsApp } from '../../../../components/layout/FloatingWhatsApp';
import { PaymentView } from '../../../../features/payment/PaymentView';
import styles from '../../../../styles/commerce.module.css';

export function generateStaticParams() {
  return [{ orderNumber: 'sample' }];
}

export async function generateMetadata({ params }) {
  const { orderNumber } = await params;
  return {
    title: `Pembayaran ${orderNumber}`,
    robots: { index: false, follow: false },
  };
}

export default async function PaymentPage({ params }) {
  const { locale, orderNumber } = await params;
  setRequestLocale(locale);
  const setRes = await serverApiFetch('/settings', { revalidate: 60 });
  const settings = setRes?.data || (process.env.GITHUB_PAGES === 'true' ? STATIC_SETTINGS : {});

  return (
    <>
      <Navbar />
      <main className={styles.pageMain}>
        <div className="container">
          <div className={styles.pageHeader}>
            <span className={styles.eyebrow}>Pembayaran Pesanan</span>
            <h1 className={styles.pageTitle}>Selesaikan Pembayaran</h1>
            <p className={styles.pageSub}>
              Lakukan transfer ke rekening atau QRIS resmi di bawah ini, lalu unggah bukti transfer Anda untuk diverifikasi admin.
            </p>
          </div>
          <Suspense fallback={<div className={styles.card}>Memuat pembayaran...</div>}>
            <PaymentView orderNumber={orderNumber} />
          </Suspense>
        </div>
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </>
  );
}
