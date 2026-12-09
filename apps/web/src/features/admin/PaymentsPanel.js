'use client';

import { useCallback, useEffect, useState } from 'react';
import { PAYMENT_PROOF_STATUSES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function PaymentsPanel() {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('');
  const [preview, setPreview] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const load = useCallback(async () => {
    const qs = status ? `?status=${status}` : '';
    const res = await adminFetch(`/payments${qs}`);
    setRows(res.data || []);
  }, [status]);

  useEffect(() => {
    let active = true;
    const qs = status ? `?status=${status}` : '';
    adminFetch(`/payments${qs}`).then((res) => {
      if (active) setRows(res.data || []);
    });
    return () => { active = false; };
  }, [status]);

  const act = async (id, action) => {
    if (action === 'reject' && !rejectReason.trim()) {
      notify('Isi alasan penolakan terlebih dahulu.', 'error');
      return;
    }
    try {
      await adminFetch(`/payments/${id}/verify`, {
        method: 'PATCH',
        body: { action, rejectionReason: action === 'reject' ? rejectReason.trim() : undefined },
      });
      notify(action === 'verify' ? 'Pembayaran berhasil diverifikasi.' : 'Bukti pembayaran ditolak.', 'success');
      setPreview(null);
      setRejectReason('');
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <h3 className={styles.panelTitle}>Verifikasi Pembayaran</h3>
        <select className={styles.select} style={{ width: 210 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="awaiting_verification">Menunggu Verifikasi</option>
          <option value="verified">Diterima</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Pesanan</th>
              <th>Pelanggan</th>
              <th>Metode</th>
              <th>Nominal</th>
              <th>Status</th>
              <th>Waktu Unggah</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada bukti pembayaran.</td></tr>
            ) : rows.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.order?.orderNumber || '-'}</strong></td>
                <td>{p.order?.customerName || '-'}<br /><small>{p.senderName ? `Pengirim: ${p.senderName}` : ''}</small></td>
                <td>{p.paymentMethod?.label || '-'}</td>
                <td><strong>{formatRupiah(p.amount)}</strong></td>
                <td>
                  <span className={`${styles.pill} ${p.status === 'verified' ? styles.pillOk : p.status === 'rejected' ? styles.pillDanger : styles.pillWarn}`}>
                    {PAYMENT_PROOF_STATUSES[p.status] || p.status}
                  </span>
                </td>
                <td>{new Date(p.createdAt).toLocaleString('id-ID')}</td>
                <td>
                  <Button size="sm" variant="outline" onClick={() => { setPreview(p); setRejectReason(''); }}>
                    Periksa Bukti
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={`Bukti Pembayaran — ${preview?.order?.orderNumber || ''}`} wide>
        {preview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.92rem' }}>
              <span>Tagihan Pesanan: <strong>{formatRupiah(preview.order?.total)}</strong></span>
              <span>Nominal Transfer: <strong>{formatRupiah(preview.amount)}</strong></span>
              <span>Pengirim: <strong>{preview.senderName || '-'}</strong></span>
            </div>
            <img src={preview.proofUrl} alt="Bukti transfer pelanggan" style={{ maxHeight: '55vh', objectFit: 'contain', borderRadius: 10, background: '#111' }} />
            {preview.status === 'awaiting_verification' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input className={styles.input} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Alasan penolakan (wajib diisi jika menolak)" />
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Button variant="gold" onClick={() => act(preview.id, 'verify')}>Terima &amp; Verifikasi Pembayaran</Button>
                  <Button variant="danger" onClick={() => act(preview.id, 'reject')}>Tolak Bukti</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
