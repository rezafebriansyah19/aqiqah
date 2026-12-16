import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Link } from '../../i18n/navigation';
import { buildWhatsappUrl } from '../../services/api';
import { assetPath } from '../../utils/asset';
import styles from './Footer.module.css';

export function Footer({ settings = {} }) {
  const waUrl = buildWhatsappUrl(settings);
  const socials = [
    { key: 'social_instagram', label: 'IG', title: 'Instagram' },
    { key: 'social_facebook', label: 'FB', title: 'Facebook' },
    { key: 'social_tiktok', label: 'TT', title: 'TikTok' },
    { key: 'social_youtube', label: 'YT', title: 'YouTube' },
  ].filter((s) => settings[s.key]);

  return (
    <footer id="kontak" className={styles.footer}>
      <div className={styles.top}>
        <div>
          <img src={assetPath('/images/logo.png')} alt="Let's Klik Aqiqah.id" className={styles.logo} />
          <p className={styles.tagline}>{settings.brand_tagline || 'Aqiqah Mudah, Berkah untuk Keluarga Anda.'}</p>
          <p className={styles.desc}>
            {settings.brand_description || "Platform layanan Aqiqah dan Catering profesional dari Let's Klik Aqiqah.id oleh SIDQAVEN."}
          </p>
        </div>

        <div>
          <h3 className={styles.heading}>Menu Utama</h3>
          <ul className={styles.list}>
            <li><a href={assetPath('/#beranda')}>Beranda</a></li>
            <li><a href={assetPath('/#tentang')}>Tentang Kami</a></li>
            <li><a href={assetPath('/#paket')}>Daftar Harga &amp; Paket</a></li>
            <li><a href={assetPath('/#galeri')}>Galeri Dokumentasi</a></li>
            <li><a href={assetPath('/#faq')}>Pertanyaan Umum (FAQ)</a></li>
          </ul>
        </div>

        <div>
          <h3 className={styles.heading}>Layanan Online</h3>
          <ul className={styles.list}>
            <li><Link href="/order">Pemesanan Online</Link></li>
            <li><Link href="/tracking">Tracking Pesanan</Link></li>
            <li><a href={assetPath('/#kalkulator')}>Kalkulator Harga Aqiqah</a></li>
            <li><a href={assetPath('/#cara-pesan')}>Cara Pemesanan</a></li>
            <li><Link href="/admin">Portal Admin</Link></li>
          </ul>
        </div>

        <div>
          <h3 className={styles.heading}>Kontak Kami</h3>
          <ul className={styles.list}>
            <li className={styles.contactItem}>
              <Phone size={16} className={styles.contactIcon} />
              {waUrl ? (
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  {settings.whatsapp_display || settings.whatsapp_number}
                </a>
              ) : (
                <span>{settings.whatsapp_display || 'WhatsApp belum diatur'}</span>
              )}
            </li>
            <li className={styles.contactItem}>
              <Mail size={16} className={styles.contactIcon} />
              <span>{settings.contact_email || 'Email belum diatur'}</span>
            </li>
            <li className={styles.contactItem}>
              <MapPin size={16} className={styles.contactIcon} />
              <a
                href={settings.google_maps_url || 'https://maps.app.goo.gl/ooCJ9MNoAzhd62ns5'}
                target="_blank"
                rel="noopener noreferrer"
              >
                {settings.contact_address || 'Lihat Lokasi di Google Maps'}
              </a>
            </li>
            <li className={styles.contactItem}>
              <Clock size={16} className={styles.contactIcon} />
              <span>{settings.operating_hours || 'Senin – Minggu, 08.00 – 17.00 WIB'}</span>
            </li>
          </ul>
          {socials.length > 0 && (
            <div className={styles.socials}>
              {socials.map((s) => (
                <a key={s.key} href={settings[s.key]} target="_blank" rel="noopener noreferrer" className={styles.socialBtn} aria-label={s.title}>
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <span>&copy; {new Date().getFullYear()} Let&apos;s Klik Aqiqah.id — Dikembangkan oleh SIDQAVEN. Hak cipta dilindungi.</span>
          <span>Aqiqah &middot; Catering &middot; Berkah untuk Keluarga Anda</span>
        </div>
      </div>
    </footer>
  );
}
