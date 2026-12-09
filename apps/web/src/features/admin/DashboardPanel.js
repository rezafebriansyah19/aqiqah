'use client';

import { useEffect, useState } from 'react';
import { ORDER_STATUSES, PAYMENT_STATUSES, formatRupiah } from '@lets-klik/shared';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function DashboardPanel({ onOpenOrders }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.panel}>Memuat ringkasan dashboard...</div>;
  if (!data) return <div className={styles.panel}>Gagal memuat data dashboard.</div>;

  const { summary, salesChart, recentOrders } = data;
  const maxOrders = Math.max(1, ...salesChart.map((c) => c.orders));

  return (
    <>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={styles.statLabel}>Total Pesanan</div><div className={styles.statVal}>{summary.totalOrders}</div></div>
        <div className={styles.statCard}><div className={styles.statLabel}>Pesanan Hari Ini</div><div className={styles.statVal}>{summary.todayOrders}</div></div>
        <div className={styles.statCard}><div className={styles.statLabel}>Menunggu Pembayaran</div><div className={styles.statVal}>{summary.awaitingPayment}</div></div>
        <div className={styles.statCard}><div className={styles.statLabel}>Bukti Perlu Verifikasi</div><div className={styles.statVal}>{summary.awaitingVerification}</div></div>
        <div className={styles.statCard}><div className={styles.statLabel}>Pesanan Diproses</div><div className={styles.statVal}>{summary.processingOrders}</div></div>
        <div className={styles.statCard}><div className={styles.statLabel}>Pesanan Selesai</div><div className={styles.statVal}>{summary.completedOrders}</div></div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>Total Transaksi Terverifikasi</h3>
          <strong style={{ fontSize: '1.3rem', color: 'var(--color-emerald)' }}>{formatRupiah(summary.totalRevenue)}</strong>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-muted)', marginBottom: '0.5rem' }}>
          Grafik jumlah pesanan 14 hari terakhir
        </p>
        <div className={styles.chartBars}>
          {salesChart.map((d) => (
            <div key={d.date} className={styles.chartCol} title={`${d.date}: ${d.orders} pesanan (${formatRupiah(d.revenue)})`}>
              <span className={styles.barLabel}>{d.orders || ''}</span>
              <div className={styles.bar} style={{ height: `${Math.max(4, Math.round((d.orders / maxOrders) * 110))}px` }} />
              <span className={styles.barLabel}>{d.date.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>Pesanan Terbaru</h3>
          <button type="button" onClick={onOpenOrders} style={{ border: 0, background: 'none', color: 'var(--color-emerald)', fontWeight: 600, cursor: 'pointer' }}>
            Lihat Semua &rarr;
          </button>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>No. Pesanan</th>
                <th>Pelanggan</th>
                <th>Paket</th>
                <th>Tgl Kirim</th>
                <th>Total</th>
                <th>Status</th>
                <th>Pembayaran</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada pesanan.</td></tr>
              ) : recentOrders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.customerName}</td>
                  <td>{o.packageSummary}</td>
                  <td>{o.deliveryDate}</td>
                  <td><strong>{formatRupiah(o.total)}</strong></td>
                  <td><span className={styles.pill}>{ORDER_STATUSES[o.status] || o.status}</span></td>
                  <td><span className={`${styles.pill} ${o.paymentStatus === 'paid' ? styles.pillOk : styles.pillWarn}`}>{PAYMENT_STATUSES[o.paymentStatus] || o.paymentStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
