import { setRequestLocale } from 'next-intl/server';
import { serverApiFetch } from '../../services/api';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { FloatingWhatsApp } from '../../components/layout/FloatingWhatsApp';
import { HeroSection } from '../../features/home/HeroSection';
import { PricingCatalogSection } from '../../features/pricing/PricingCatalogSection';
import { WhyChooseUsSection } from '../../features/home/WhyChooseUsSection';
import { AboutSection } from '../../features/home/AboutSection';
import { HowToOrderSection } from '../../features/home/HowToOrderSection';
import { GallerySection } from '../../features/home/GallerySection';
import { TestimonialSection } from '../../features/home/TestimonialSection';
import { FaqSection } from '../../features/home/FaqSection';
import { LocationSection } from '../../features/home/LocationSection';
import { CtaBannerSection } from '../../features/home/CtaBannerSection';

export const dynamic = 'force-dynamic';

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [pkgRes, galRes, testiRes, faqRes, setRes] = await Promise.all([
    serverApiFetch('/packages', { revalidate: 0 }),
    serverApiFetch('/galleries', { revalidate: 0 }),
    serverApiFetch('/testimonials', { revalidate: 0 }),
    serverApiFetch('/faqs', { revalidate: 0 }),
    serverApiFetch('/settings', { revalidate: 0 }),
  ]);

  const packages = pkgRes?.data || [];
  const galleries = galRes?.data || [];
  const testimonials = testiRes?.data || [];
  const faqs = faqRes?.data || [];
  const settings = setRes?.data || {};

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FoodEstablishment',
    name: settings.brand_name || "Let's Klik Aqiqah.id",
    description: settings.brand_description || 'Layanan Aqiqah & Catering profesional oleh SIDQAVEN.',
    servesCuisine: 'Indonesian, Islamic Catering, Aqiqah',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar transparentOverHero />
      <main>
        <HeroSection settings={settings} />
        <PricingCatalogSection packages={packages} />
        <WhyChooseUsSection />
        <AboutSection settings={settings} />
        <HowToOrderSection />
        <GallerySection galleries={galleries} />
        <TestimonialSection testimonials={testimonials} />
        <FaqSection faqs={faqs} />
        <LocationSection settings={settings} />
        <CtaBannerSection settings={settings} />
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </>
  );
}
