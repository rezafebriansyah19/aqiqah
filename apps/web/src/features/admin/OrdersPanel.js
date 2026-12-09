'use client';

import { useCallback, useEffect, useState } from 'react';
import { CHILD_GENDERS, ORDER_STATUSES, PAYMENT_STATUSES, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function OrdersPanel() {
  const { notify } = useToast();
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [deliveryForm, setDeliveryForm] = useState({ scheduledDate: '', timeWindow: '', courierName: '', deliveryFee: '' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set('q', q.trim());
      if (statusFilter) qs.set('status', statusFilter);
      const res = await adminFetch(`/orders?${qs.toString()}`);
      setOrders(res.data || []);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (statusFilter) qs.set('status', statusFilter);
    adminFetch(`/orders?${qs.toString()}`)
      .then((res) => { if (active) setOrders(res.data || []); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [q, statusFilter]);

  const openDetail = async (id) => {
    const res = await adminFetch(`/orders/${id}`);
    const d = res.data;
    setDetail(d);
    setNextStatus(d.status);
    setStatusNote('');
    setInternalNote('');
    setDeliveryForm({
      scheduledDate: d.delivery?.scheduledDate || d.deliveryDate || '',
      timeWindow: d.delivery?.timeWindow || '',
      courierName: d.delivery?.courierName || '',
      deliveryFee: d.deliveryFee ?? '',
    });
  };

  const handleStatusUpdate = async () => {
    try {
      await adminFetch(`/orders/${detail.id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus, note: statusNote || undefined },
      });
      notify('Status pesanan diperbarui.', 'success');
      await openDetail(detail.id);
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeliveryUpdate = async () => {
    try {
      const body = {
        scheduledDate: deliveryForm.scheduledDate || undefined,
        timeWindow: deliveryForm.timeWindow || undefined,
        courierName: deliveryForm.courierName || undefined,
        deliveryFee: deliveryForm.deliveryFee !== '' ? Number(deliveryForm.deliveryFee) : undefined,
      };
      await adminFetch(`/orders/${detail.id}/delivery`, { method: 'PATCH', body });
      notify('Jadwal & biaya pengiriman diperbarui.', 'success');
      await openDetail(detail.id);
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleAddNote = async () => {
    if (!internalNote.trim()) return;
    try {
      await adminFetch(`/orders/${detail.id}/notes`, { method: 'POST', body: { note: internalNote } });
      notify('Catatan internal ditambahkan.', 'success');
      setInternalNote('');
      await openDetail(detail.id);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <h3 className={styles.panelTitle}>Manajemen Pesanan</h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input className={styles.input} style={{ width: 220 }} placeholder="Cari nomor / nama / HP..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={styles.select} style={{ width: 190 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Semua Status</option>
            {Object.entries(ORDER_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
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
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8}>Memuat...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Tidak ada pesanan ditemukan.</td></tr>
            ) : orders.map((o) => {
              const item = o.items?.[0];
              return (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.customerName}<br /><small style={{ color: 'var(--color-muted)' }}>{o.customerPhone}</small></td>
                  <td>{item ? `${item.packageName} · ${item.boxCount} Box` : '-'}</td>
                  <td>{o.deliveryDate}</td>
                  <td><strong>{formatRupiah(o.total)}</strong></td>
                  <td><span className={styles.pill}>{ORDER_STATUSES[o.status] || o.status}</span></td>
                  <td><span className={`${styles.pill} ${o.paymentStatus === 'paid' ? styles.pillOk : styles.pillWarn}`}>{PAYMENT_STATUSES[o.paymentStatus] || o.paymentStatus}</span></td>
                  <td><Button size="sm" variant="outline" onClick={() => openDetail(o.id)}>Detail</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={`Pesanan ${detail?.orderNumber || ''}`} wide>
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div><strong>Pelanggan:</strong> {detail.customerName} ({detail.customerPhone})</div>
              <div><strong>Alamat:</strong> {detail.address}, {detail.district}, {detail.city}</div>
              <div><strong>Total:</strong> {formatRupiah(detail.total)} (Subtotal {formatRupiah(detail.subtotal)})</div>
              {detail.items?.[0] && (
                <div><strong>Paket:</strong> {detail.items[0].packageName} · {CHILD_GENDERS[detail.items[0].childGender]} · {SHEEP_TYPES[detail.items[0].sheepType]} · {detail.items[0].boxCount} Box</div>
              )}
            </div>

            <div className={styles.panel}>
              <h4 className={styles.panelTitle} style={{ marginBottom: '0.6rem' }}>Ubah Status Pesanan</h4>
              <div className={styles.formRow}>
                <div className={styles.field}>
                  <label>Status Baru</label>
                  <select className={styles.select} value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                    {Object.entries(ORDER_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className={styles.field}>
                  <label>Catatan Perubahan</label>
                  <input className={styles.input} value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Opsional" />
                </div>
                <Button size="sm" variant="gold" onClick={handleStatusUpdate}>Simpan Status</Button>
              </div>
            </div>

            <div className={styles.panel}>
              <h4 className={styles.panelTitle} style={{ marginBottom: '0.6rem' }}>Jadwal &amp; Ongkos Pengiriman</h4>
              <div className={styles.formRow}>
                <div className={styles.field}><label>Tanggal</label><input type="date" className={styles.input} value={deliveryForm.scheduledDate} onChange={(e) => setDeliveryForm({ ...deliveryForm, scheduledDate: e.target.value })} /></div>
                <div className={styles.field}><label>Jam / Slot</label><input className={styles.input} value={deliveryForm.timeWindow} onChange={(e) => setDeliveryForm({ ...deliveryForm, timeWindow: e.target.value })} placeholder="08.00 - 10.00 WIB" /></div>
                <div className={styles.field}><label>Kurir</label><input className={styles.input} value={deliveryForm.courierName} onChange={(e) => setDeliveryForm({ ...deliveryForm, courierName: e.target.value })} /></div>
                <div className={styles.field}><label>Ongkir (Rp)</label><input type="number" className={styles.input} value={deliveryForm.deliveryFee} onChange={(e) => setDeliveryForm({ ...deliveryForm, deliveryFee: e.target.value })} /></div>
                <Button size="sm" variant="emerald" onClick={handleDeliveryUpdate}>Simpan Pengiriman</Button>
              </div>
            </div>

            <div className={styles.panel}>
              <h4 className={styles.panelTitle} style={{ marginBottom: '0.6rem' }}>Catatan Internal Admin</h4>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <input className={styles.input} value={internalNote} onChange={(e) => setInternalNote(e.target.value)} placeholder="Tambah catatan internal..." />
                <Button size="sm" variant="outline" onClick={handleAddNote}>Tambah</Button>
              </div>
              {(detail.internalNotes || []).map((n) => (
                <div key={n.id} style={{ fontSize: '0.85rem', padding: '0.4rem 0', borderBottom: '1px solid #eee' }}>
                  <strong>{n.adminName || 'Admin'}:</strong> {n.note}
                </div>
              ))}
            </div>

            <div className={styles.panel}>
              <h4 className={styles.panelTitle} style={{ marginBottom: '0.5rem' }}>Riwayat Status</h4>
              {(detail.statusHistories || []).map((h) => (
                <div key={h.id} style={{ fontSize: '0.84rem', padding: '0.35rem 0', borderBottom: '1px solid #eee' }}>
                  <strong>{ORDER_STATUSES[h.toStatus] || h.toStatus}</strong> — {h.note} <small style={{ color: 'var(--color-muted)' }}>({new Date(h.createdAt).toLocaleString('id-ID')})</small>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
