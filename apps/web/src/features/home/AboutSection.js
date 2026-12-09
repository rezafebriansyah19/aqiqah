import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Reveal } from '../../components/ui/Reveal';
import { assetPath } from '../../utils/asset';
import styles from './HomeSections.module.css';

export function AboutSection({ settings = {} }) {
  return (
    <section id="tentang" className={styles.sectionIvory}>
      <div className="container">
        <div className={styles.aboutGrid}>
          <Reveal>
            <div className={styles.collage}>
              <img
                src={assetPath('/images/rumah.jpg')}
                alt="Gerai layanan Let's Klik Aqiqah.id"
                className={styles.collageMain}
                loading="lazy"
              />
              <img
                src={assetPath('/images/11.jpg')}
                alt="Dokumentasi nasi box Let's Klik Aqiqah.id"
                className={styles.collageSub}
                loading="lazy"
              />
              <img
                src={assetPath('/images/1.jpg')}
                alt="Paket nasi box dan sertifikat aqiqah"
                className={styles.collageSub}
                loading="lazy"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className={styles.aboutText}>
              <span className={styles.eyebrow}>Tentang Kami</span>
              <h2 className={styles.title}>Mendampingi Ibadah Aqiqah dengan Sepenuh Hati</h2>
              <p className={styles.subtitle}>
                {settings.brand_description || "Let's Klik Aqiqah.id adalah platform layanan Aqiqah dan Catering profesional yang dikembangkan oleh SIDQAVEN untuk menghadirkan kemudahan, kehigienisan, dan transparansi bagi keluarga Anda."}
              </p>

              <div className={styles.vmGrid}>
                <div className={styles.vmCard}>
                  <h4>Visi Kami</h4>
                  <p>
                    {settings.about_vision || 'Menjadi layanan Aqiqah dan Catering terpercaya yang mengedepankan kualitas hidangan, kehigienisan proses, dan kemudahan pelayanan.'}
                  </p>
                </div>
                <div className={styles.vmCard}>
                  <h4>Misi Kami</h4>
                  <p>
                    {settings.about_mission || 'Menyajikan hidangan berkualitas dari bahan pilihan, menjaga ketepatan waktu pengiriman, dan menghadirkan pemesanan digital yang transparan.'}
                  </p>
                </div>
              </div>

              <p style={{ fontSize: '0.94rem', color: 'var(--color-muted)' }}>
                Nilai bisnis kami bertumpu pada <strong>Amanah</strong>, <strong>Kehigienisan</strong>,{' '}
                <strong>Kualitas Rasa</strong>, dan <strong>Kemudahan Layanan</strong> agar Anda dapat fokus menikmati momen syukur bersama keluarga.
              </p>

              <div style={{ marginTop: '0.4rem' }}>
                <Button href="#kontak" variant="emerald">
                  Kenali Kami Lebih Dekat
                  <ArrowRight size={17} />
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
