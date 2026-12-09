'use client';

import { MessageCircle } from 'lucide-react';
import { Link } from '../../i18n/navigation';
import { buildWhatsappUrl } from '../../services/api';
import styles from './FloatingWhatsApp.module.css';

export function FloatingWhatsApp({ settings = {} }) {
  const url = buildWhatsappUrl(settings);

  if (!url) {
    return (
      <Link href="/order" className={`${styles.fab} ${styles.fabFallback}`} aria-label="Pesan Aqiqah Online">
        <MessageCircle size={20} />
        <span className={styles.label}>Pesan Online</span>
      </Link>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.fab}
      aria-label="Konsultasi via WhatsApp"
    >
      <MessageCircle size={20} />
      <span className={styles.label}>WhatsApp Kami</span>
    </a>
  );
}
