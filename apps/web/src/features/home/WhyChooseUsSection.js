import {
  Award,
  Layers,
  Leaf,
  Sparkles,
  ReceiptText,
  Clock,
  Smartphone,
  HeartHandshake,
} from 'lucide-react';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import styles from './HomeSections.module.css';

const REASONS = [
  { icon: Award, title: 'Pelayanan Profesional', desc: 'Tim berpengalaman yang mendampingi dari konsultasi paket hingga pesanan tiba di lokasi Anda.' },
  { icon: Layers, title: 'Pilihan Paket Beragam', desc: 'Tersedia paket Sederhana, Hemat, Standart, hingga Puas untuk anak laki-laki maupun perempuan.' },
  { icon: Leaf, title: 'Bahan Makanan Berkualitas', desc: 'Menggunakan bahan segar dan bumbu pilihan untuk menjaga cita rasa hidangan aqiqah.' },
  { icon: Sparkles, title: 'Pengolahan Higienis', desc: 'Proses memasak dan pengemasan nasi box dijaga kebersihannya demi kenyamanan keluarga dan tamu.' },
  { icon: ReceiptText, title: 'Harga Transparan', desc: 'Daftar harga resmi tercantum jelas untuk setiap jumlah box dan jenis domba tanpa biaya tersembunyi.' },
  { icon: Clock, title: 'Pengiriman Sesuai Jadwal', desc: 'Penjadwalan pengiriman terkoordinasi agar hidangan tiba tepat waktu untuk acara tasyakuran.' },
  { icon: Smartphone, title: 'Proses Pemesanan Mudah', desc: 'Hitung estimasi dengan kalkulator harga, pesan online, dan pantau status melalui fitur tracking.' },
  { icon: HeartHandshake, title: 'Pelayanan Responsif', desc: 'Tim layanan pelanggan siap membantu menjawab pertanyaan dan kebutuhan acara keluarga Anda.' },
];

export function WhyChooseUsSection() {
  return (
    <section className={styles.sectionCream}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider />
            <h2 className={styles.title}>Mengapa Memilih Let&apos;s Klik Aqiqah?</h2>
            <p className={styles.subtitle}>
              Komitmen kami menghadirkan layanan aqiqah yang amanah, higienis, dan memudahkan setiap keluarga.
            </p>
          </div>
        </Reveal>

        <div className={styles.whyGrid}>
          {REASONS.map(({ icon: Icon, title, desc }, idx) => (
            <Reveal key={title} delay={idx * 0.04}>
              <article className={styles.whyCard}>
                <div className={styles.whyIcon}><Icon size={22} /></div>
                <h3 className={styles.whyTitle}>{title}</h3>
                <p className={styles.whyDesc}>{desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
