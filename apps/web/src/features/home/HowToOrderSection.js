import { PackageCheck, ClipboardEdit, CreditCard, Truck } from 'lucide-react';
import { SectionDivider } from '../../components/ui/IslamicOrnament';
import { Reveal } from '../../components/ui/Reveal';
import styles from './HomeSections.module.css';

const STEPS = [
  { num: 1, icon: PackageCheck, title: 'Pilih Paket', desc: 'Tentukan jenis aqiqah, paket, jenis domba, dan jumlah box melalui katalog atau kalkulator harga.' },
  { num: 2, icon: ClipboardEdit, title: 'Isi Formulir Pemesanan', desc: 'Lengkapi data penerima, alamat pengiriman, tanggal acara, lalu konfirmasi ringkasan pesanan.' },
  { num: 3, icon: CreditCard, title: 'Lakukan Pembayaran', desc: 'Transfer ke rekening atau QRIS resmi yang tersedia, lalu unggah bukti pembayaran untuk verifikasi.' },
  { num: 4, icon: Truck, title: 'Pesanan Diproses & Dikirim', desc: 'Hidangan disiapkan secara higienis dan dikirim tepat waktu. Pantau progresnya lewat Tracking Pesanan.' },
];

export function HowToOrderSection() {
  return (
    <section id="cara-pesan" className={styles.sectionDark}>
      <div className="container">
        <Reveal>
          <div className={styles.header}>
            <SectionDivider light />
            <h2 className={`${styles.title} ${styles.titleLight}`}>Cara Pemesanan</h2>
            <p className={`${styles.subtitle} ${styles.subtitleLight}`}>
              Empat langkah sederhana untuk melaksanakan aqiqah dengan tenang dan terencana.
            </p>
          </div>
        </Reveal>

        <div className={styles.stepsGrid}>
          {STEPS.map(({ num, icon: Icon, title, desc }, idx) => (
            <Reveal key={num} delay={idx * 0.06}>
              <div className={styles.stepCard}>
                <span className={styles.stepNum}>{num}</span>
                <div><Icon size={28} className={styles.stepIcon} /></div>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepDesc}>{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
