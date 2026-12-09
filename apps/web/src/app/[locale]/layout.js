import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '../../i18n/routing';
import { ToastProvider } from '../../components/ui/Toast';
import '../globals.css';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#063D2E',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const siteUrl = process.env.SITE_URL || 'http://localhost:3000';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Let's Klik Aqiqah.id — Aqiqah Mudah, Berkah untuk Keluarga Anda",
      template: "%s | Let's Klik Aqiqah.id",
    },
    description: "Layanan Aqiqah dan Catering premium terpercaya dari Let's Klik Aqiqah.id oleh SIDQAVEN. Pilihan paket lengkap, higienis, harga transparan, dan pemesanan online mudah.",
    openGraph: {
      type: 'website',
      locale: locale === 'id' ? 'id_ID' : 'en_US',
      siteName: "Let's Klik Aqiqah.id",
      title: "Let's Klik Aqiqah.id — Aqiqah Mudah, Berkah untuk Keluarga Anda",
      description: 'Layanan Aqiqah & Catering profesional dengan katalog harga interaktif, pemesanan online, dan tracking pesanan.',
      images: [{ url: '/images/hero-aqiqah.webp', width: 1400, height: 1050, alt: "Let's Klik Aqiqah.id" }],
    },
    alternates: {
      canonical: '/',
    },
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <NextIntlClientProvider>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
