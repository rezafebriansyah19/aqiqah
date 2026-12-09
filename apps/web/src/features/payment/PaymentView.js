'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Upload, Copy, CheckCircle2, Clock, AlertTriangle, Lock } from 'lucide-react';
import { CHILD_GENDERS, PAYMENT_STATUSES, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { apiFetch } from '../../services/api';
import styles from '../../styles/commerce.module.css';

function statusBadgeClass(paymentStatus) {
  if (paymentStatus === 'paid') return styles.badgeSuccess;
  if (paymentStatus === 'awaiting_verification') return styles.badgeInfo;
  if (paymentStatus === 'rejected') return styles.badgeDanger;
  return styles.badgePending;
}

export function PaymentView({ orderNumber }) {
  const searchParams = useSearchParams();
  const { notify } = useToast();

  const [token, setToken] = useState(() => {
    const fromUrl = searchParams.get('token');
    if (fromUrl) return fromUrl;
    if (typeof window !== 'undefined') {
      try {
        return sessionStorage.getItem(`lka_token_${orderNumber}`) || '';
      } catch {
        return '';
      }
    }
    return '';
  });
  const [tokenInput, setTokenInput] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');

  // Form upload bukti bayar
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [senderName, setSenderName] = useState('');
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadOrder = useCallback(async (activeToken) => {
    if (!activeToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(activeToken)}`);
      setOrder(res.data);
      setAmount(String(res.data.total || ''));
      if (res.data.paymentMethods?.[0]) setPaymentMethodId(String(res.data.paymentMethods[0].id));
    } catch (err) {
      setError(err.message);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    apiFetch(`/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`)
      .then((res) => {
        if (!active) return;
        setOrder(res.data);
        setAmount(String(res.data.total || ''));
        if (res.data.paymentMethods?.[0]) setPaymentMethodId(String(res.data.paymentMethods[0].id));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
        setOrder(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [orderNumber, token]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      notify('Pilih file gambar bukti transfer terlebih dahulu.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('Ukuran file maksimal 5 MB.', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('orderNumber', orderNumber);
      fd.append('token', token);
      if (paymentMethodId) fd.append('paymentMethodId', paymentMethodId);
      if (senderName.trim()) fd.append('senderName', senderName.trim());
      if (amount) fd.append('amount', amount);
      fd.append('proof', file);

      await apiFetch('/payments/upload', { method: 'POST', body: fd });
      notify('Bukti pembayaran berhasil diunggah. Menunggu verifikasi admin.', 'success');
      setFile(null);
      await loadOrder(token);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const copyAccount = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('Nomor rekening disalin.', 'success');
    } catch {
      notify('Silakan salin nomor rekening secara manual.', 'info');
    }
  };

  if (!token && !loading) {
    return (
      <div className={styles.card} style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2 className={styles.cardTitle}><Lock size={18} style={{ display: 'inline', marginRight: 6 }} />Verifikasi Akses Pesanan</h2>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.92rem', marginBottom: '1rem' }}>
          Masukkan Token Tracking untuk pesanan <strong>{orderNumber}</strong> agar dapat melihat rincian pembayaran.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (tokenInput.trim()) setToken(tokenInput.trim());
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
        >
          <input className={styles.input} value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} placeholder="Masukkan Token Tracking" required />
          <Button type="submit" variant="gold">Buka Halaman Pembayaran</Button>
        </form>
      </div>
    );
  }

  if (loading) return <div className={styles.card}>Memuat detail pembayaran...</div>;
  if (error || !order) {
    return (
      <div className={styles.card} style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className={styles.errorBox}>{error || 'Data pesanan tidak ditemukan.'}</div>
        <Button href="/tracking" variant="outline">Kembali ke Tracking</Button>
      </div>
    );
  }

  const item = order.items?.[0];
  const canUpload = order.paymentStatus !== 'paid' && order.status !== 'cancelled';

  return (
    <div className={styles.twoCol}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className={styles.card}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>Nomor Pesanan</span>
              <h2 style={{ fontSize: '1.35rem', color: 'var(--color-emerald-dark)' }}>{order.orderNumber}</h2>
            </div>
            <span className={`${styles.badge} ${statusBadgeClass(order.paymentStatus)}`}>
              {order.paymentStatus === 'paid' ? <CheckCircle2 size={14} /> : order.paymentStatus === 'rejected' ? <AlertTriangle size={14} /> : <Clock size={14} />}
              {PAYMENT_STATUSES[order.paymentStatus] || order.paymentStatus}
            </span>
          </div>

          <h3 className={styles.cardTitle}>Metode Pembayaran Resmi</h3>
          {order.paymentMethods?.length === 0 ? (
            <div className={styles.infoBox}>Rekening/QRIS belum dikonfigurasi oleh admin.</div>
          ) : (
            order.paymentMethods.map((m) => (
              <div key={m.id} className={styles.methodCard}>
                <strong style={{ color: 'var(--color-emerald-dark)', display: 'block', marginBottom: '0.35rem' }}>{m.label}</strong>
                {m.type === 'bank_transfer' ? (
                  <>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>Bank: <strong>{m.bankName || '-'}</strong></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', margin: '0.35rem 0' }}>
                      <span className={styles.accountNum}>{m.accountNumber || '-'}</span>
                      {m.accountNumber && !m.accountNumber.includes('BELUM') && (
                        <button type="button" onClick={() => copyAccount(m.accountNumber)} style={{ border: '1px solid var(--border-gold)', background: '#fff', borderRadius: 6, padding: '3px 8px', cursor: 'pointer', fontSize: '0.78rem' }}>
                          <Copy size={13} style={{ display: 'inline', marginRight: 4 }} />Salin
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>Atas Nama: <strong>{m.accountName || '-'}</strong></div>
                  </>
                ) : (
                  <div>
                    {m.qrisImageUrl ? (
                      <img src={m.qrisImageUrl} alt={`QRIS ${m.label}`} style={{ maxWidth: 260, borderRadius: 10, border: '1px solid var(--border-gold)', margin: '0.5rem 0' }} />
                    ) : (
                      <p style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>Gambar QRIS belum diunggah oleh admin.</p>
                    )}
                  </div>
                )}
                {m.instructions && <p style={{ fontSize: '0.86rem', color: 'var(--color-muted)', marginTop: '0.5rem' }}>{m.instructions}</p>}
              </div>
            ))
          )}
        </div>

        {canUpload && (
          <form onSubmit={handleUpload} className={styles.card}>
            <h3 className={styles.cardTitle}>Unggah Bukti Pembayaran</h3>
            <p className={styles.infoBox} style={{ marginBottom: '1rem' }}>
              Setelah Anda mengunggah bukti transfer, status akan menjadi <strong>Menunggu Verifikasi</strong>. Pembayaran dinyatakan sah setelah diverifikasi oleh admin.
            </p>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="pmId">Metode Pembayaran</label>
                <select id="pmId" className={styles.select} value={paymentMethodId} onChange={(e) => setPaymentMethodId(e.target.value)}>
                  {order.paymentMethods?.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="senderName">Nama Pengirim / Rekening Asal</label>
                <input id="senderName" className={styles.input} value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder="Sesuai bukti transfer" />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="amount">Nominal Ditransfer (Rp)</label>
                <input id="amount" type="number" className={styles.input} value={amount} onChange={(e) => setAmount(e.target.value)} required min={1000} />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="proofFile">File Bukti Transfer (JPG/PNG/WEBP, maks 5MB)</label>
                <input id="proofFile" type="file" accept="image/jpeg,image/png,image/webp" className={styles.input} onChange={(e) => setFile(e.target.files?.[0] || null)} required />
              </div>
            </div>
            <div style={{ marginTop: '1.1rem' }}>
              <Button type="submit" variant="gold" size="lg" disabled={uploading}>
                <Upload size={17} />
                {uploading ? 'Mengunggah Bukti...' : 'Kirim Bukti Pembayaran'}
              </Button>
            </div>
          </form>
        )}

        {order.payments?.length > 0 && (
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Riwayat Pengiriman Bukti</h3>
            {order.payments.map((p) => (
              <div key={p.id} className={styles.methodCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{formatRupiah(p.amount)} {p.paymentMethod ? `(${p.paymentMethod.label})` : ''}</strong>
                  <span className={`${styles.badge} ${p.status === 'verified' ? styles.badgeSuccess : p.status === 'rejected' ? styles.badgeDanger : styles.badgeInfo}`}>
                    {p.status === 'verified' ? 'Diverifikasi' : p.status === 'rejected' ? 'Ditolak' : 'Menunggu Verifikasi'}
                  </span>
                </div>
                {p.rejectionReason && (
                  <p style={{ color: 'var(--color-danger)', fontSize: '0.88rem', marginTop: '0.4rem' }}>
                    Alasan penolakan: {p.rejectionReason} — Silakan unggah ulang bukti yang sesuai.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className={`${styles.card} ${styles.stickyCard}`}>
        <h3 className={styles.cardTitle}>Detail Pesanan</h3>
        <div className={styles.summaryRow}><span>Pemesan</span><strong>{order.customerName}</strong></div>
        <div className={styles.summaryRow}><span>WhatsApp</span><strong>{order.customerPhone}</strong></div>
        <div className={styles.summaryRow}><span>Tanggal Kirim</span><strong>{order.deliveryDate}</strong></div>
        {item && (
          <>
            <div className={styles.summaryRow}><span>Paket</span><strong>{item.packageName}</strong></div>
            <div className={styles.summaryRow}><span>Detail</span><strong>{CHILD_GENDERS[item.childGender]} &middot; {SHEEP_TYPES[item.sheepType]} &middot; {item.boxCount} Box</strong></div>
          </>
        )}
        <hr style={{ border: 0, borderTop: '1px dashed var(--border-gold)', margin: '0.75rem 0' }} />
        <div className={styles.summaryRow}><span>Subtotal</span><strong>{formatRupiah(order.subtotal)}</strong></div>
        <div className={styles.summaryRow}><span>Pengiriman</span><strong>{order.deliveryFeeConfirmed ? formatRupiah(order.deliveryFee) : 'Dikonfirmasi admin'}</strong></div>
        <div className={styles.totalBox}>
          <span>Total Tagihan</span>
          <span className={styles.totalPrice}>{formatRupiah(order.total)}</span>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Button href={`/tracking?order=${order.orderNumber}&token=${encodeURIComponent(token)}`} variant="outline" full>
            Pantau Status Pesanan
          </Button>
        </div>
      </aside>
    </div>
  );
}
