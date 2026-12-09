import { MessageCircle, ShoppingBag } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Reveal } from '../../components/ui/Reveal';
import { buildWhatsappUrl } from '../../services/api';
import styles from './HomeSections.module.css';

export function CtaBannerSection({ settings = {} }) {
  const waUrl = buildWhatsappUrl(settings);

  return (
    <section className={styles.ctaWrap}>
      <div className="container">
        <Reveal>
          <div className={styles.ctaBanner}>
            <div>
              <h2 className={styles.ctaTitle}>Siap Melaksanakan Aqiqah?</h2>
              <p className={styles.ctaSub}>
                Yuk, pesan sekarang juga dengan mudah melalui WhatsApp atau formulir pemesanan online!
              </p>
            </div>
            <div className={styles.ctaActions}>
              {waUrl && (
                <Button href={waUrl} external variant="gold" size="lg">
                  <MessageCircle size={19} />
                  Pesan Sekarang via WhatsApp
                </Button>
              )}
              <Button href="/order" variant={waUrl ? 'outlineLight' : 'gold'} size="lg">
                <ShoppingBag size={19} />
                Pesan Online Sekarang
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
