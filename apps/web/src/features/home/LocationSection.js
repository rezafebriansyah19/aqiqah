import { MapPin, Clock, ExternalLink, Phone } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import { buildWhatsappUrl } from '../../services/api';
import styles from './HomeSections.module.css';

const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/ooCJ9MNoAzhd62ns5';
const DEFAULT_EMBED_URL = 'https://www.google.com/maps?q=3.340815,99.1531345&z=16&output=embed';

export function LocationSection({ settings = {} }) {
  const mapsUrl = settings.google_maps_url || DEFAULT_MAPS_URL;
  const embedUrl = settings.google_maps_embed_url || DEFAULT_EMBED_URL;
  const waUrl = buildWhatsappUrl(settings);

  return (
    <section id="lokasi" className={styles.sectionCream}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Lokasi Kami</h2>
            <p className={styles.subtitle}>
              Kunjungi gerai Let&apos;s Klik Aqiqah.id atau cek petunjuk arah langsung melalui Google Maps.
            </p>
          </div>
        </Reveal>

        <div className={styles.locationGrid}>
          <Reveal>
            <div className={styles.mapFrameWrap}>
              <iframe
                src={embedUrl}
                title="Lokasi Let's Klik Aqiqah.id di Google Maps"
                className={styles.mapIframe}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className={styles.locationCard}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--color-emerald-dark)' }}>
                  {settings.brand_name || "Let's Klik Aqiqah.id"}
                </h3>

                <div className={styles.locationItem}>
                  <MapPin size={19} className={styles.locationIcon} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--color-emerald-dark)' }}>Alamat Gerai</strong>
                    <span style={{ color: 'var(--color-muted)' }}>
                      {settings.contact_address || 'Lihat titik lokasi resmi pada peta Google Maps.'}
                    </span>
                  </div>
                </div>

                <div className={styles.locationItem}>
                  <Clock size={19} className={styles.locationIcon} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--color-emerald-dark)' }}>Jam Operasional</strong>
                    <span style={{ color: 'var(--color-muted)' }}>
                      {settings.operating_hours || 'Senin – Minggu, 08.00 – 17.00 WIB'}
                    </span>
                  </div>
                </div>

                <div className={styles.locationItem}>
                  <Phone size={19} className={styles.locationIcon} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--color-emerald-dark)' }}>Kontak WhatsApp</strong>
                    <span style={{ color: 'var(--color-muted)' }}>
                      {settings.whatsapp_display || settings.whatsapp_number || 'Hubungi kami untuk konsultasi'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Button href={mapsUrl} external variant="gold" full>
                  <ExternalLink size={17} />
                  Buka di Google Maps
                </Button>
                {waUrl && (
                  <Button href={waUrl} external variant="outline" full>
                    Tanya Rute via WhatsApp
                  </Button>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
