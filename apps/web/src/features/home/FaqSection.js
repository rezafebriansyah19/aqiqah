'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import styles from './HomeSections.module.css';

export function FaqSection({ faqs = [] }) {
  const [openId, setOpenId] = useState(faqs[0]?.id ?? null);

  return (
    <section id="faq" className={styles.sectionIvory}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Pertanyaan yang Sering Diajukan</h2>
            <p className={styles.subtitle}>
              Informasi penting seputar paket, pemesanan, pembayaran, dan pengiriman aqiqah.
            </p>
          </div>
        </Reveal>

        <div className={styles.faqList}>
          {faqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className={styles.faqItem}>
                <button
                  type="button"
                  className={styles.faqBtn}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronDown size={20} className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`} />
                </button>
                {isOpen && <div className={styles.faqBody}>{item.answer}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
