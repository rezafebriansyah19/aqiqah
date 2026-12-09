'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Copy, ArrowRight, ShoppingBag } from 'lucide-react';
import { CHILD_GENDERS, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { apiFetch } from '../../services/api';
import styles from '../../styles/commerce.module.css';

function minDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function OrderForm({ packages = [], deliveryZones = [] }) {
  const params = useSearchParams();
  const { notify } = useToast();

  const initialPkg = packages.find((p) => p.slug === params.get('package')) || packages[0] || null;
  const initialGender = ['male', 'female'].includes(params.get('gender')) ? params.get('gender') : 'male';
  const initialSheep = ['betina', 'jantan'].includes(params.get('sheep')) ? params.get('sheep') : 'betina';
  const initialBoxParam = Number.parseInt(params.get('box') || '', 10);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    childName: '',
    address: '',
    district: '',
    city: '',
    postalCode: '',
    deliveryZoneId: '',
    deliveryDate: minDeliveryDate(),
    packageId: initialPkg?.id || '',
    childGender: initialGender,
    sheepType: initialSheep,
    boxCount: Number.isInteger(initialBoxParam) ? initialBoxParam : (initialGender === 'male' ? 120 : 70),
    notes: '',
    confirmed: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const selectedPkg = useMemo(
    () => packages.find((p) => String(p.id) === String(form.packageId)) || packages[0] || null,
    [packages, form.packageId],
  );

  const availableBoxes = useMemo(() => {
    if (!selectedPkg) return [];
    return [...new Set(
      selectedPkg.prices
        .filter((p) => p.childGender === form.childGender && p.sheepType === form.sheepType)
        .map((p) => p.boxCount),
    )].sort((a, b) => a - b);
  }, [selectedPkg, form.childGender, form.sheepType]);

  const effectiveBox = availableBoxes.includes(Number(form.boxCount))
    ? Number(form.boxCount)
    : (availableBoxes[0] ?? null);

  const matchedPrice = useMemo(() => {
    if (!selectedPkg || effectiveBox === null) return null;
    return selectedPkg.prices.find(
      (p) => p.childGender === form.childGender && p.sheepType === form.sheepType && p.boxCount === effectiveBox,
    ) || null;
  }, [selectedPkg, form.childGender, form.sheepType, effectiveBox]);

  const selectedZone = useMemo(
    () => deliveryZones.find((z) => String(z.id) === String(form.deliveryZoneId)) || null,
    [deliveryZones, form.deliveryZoneId],
  );

  const subtotal = matchedPrice?.price || 0;
  const deliveryFee = selectedZone ? selectedZone.fee : null;
  const total = subtotal + (deliveryFee || 0);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedPkg || !matchedPrice) {
      setError('Silakan pilih kombinasi paket, jenis aqiqah, jenis domba, dan jumlah box yang valid.');
      return;
    }
    if (!form.confirmed) {
      setError('Centang konfirmasi data pesanan terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim() || undefined,
        childName: form.childName.trim() || undefined,
        address: form.address.trim(),
        district: form.district.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim() || undefined,
        deliveryZoneId: selectedZone ? selectedZone.id : null,
        deliveryDate: form.deliveryDate,
        packageId: selectedPkg.id,
        childGender: form.childGender,
        sheepType: form.sheepType,
        boxCount: effectiveBox,
        notes: form.notes.trim() || undefined,
        confirmed: true,
      };
      const res = await apiFetch('/orders', { method: 'POST', body: payload });
      const data = res.data;
      try {
        sessionStorage.setItem(`lka_token_${data.orderNumber}`, data.trackingToken);
      } catch {
        // ignore storage restrictions
      }
      setCreatedOrder(data);
      notify('Pesanan berhasil dibuat! Simpan nomor pesanan & token tracking Anda.', 'success');
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} berhasil disalin.`, 'success');
    } catch {
      notify('Gagal menyalin otomatis. Silakan salin manual.', 'info');
    }
  };

  if (createdOrder) {
    const paymentUrl = `/payment/${createdOrder.orderNumber}?token=${encodeURIComponent(createdOrder.trackingToken)}`;
    const trackingUrl = `/tracking?order=${createdOrder.orderNumber}&token=${encodeURIComponent(createdOrder.trackingToken)}`;
    return (
      <div className={styles.card} style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <CheckCircle2 size={32} color="var(--color-success)" />
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--color-emerald-dark)' }}>Pesanan Berhasil Dibuat!</h2>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.92rem' }}>
              Simpan Nomor Pesanan dan Token Tracking di bawah ini untuk pembayaran dan pelacakan status.
            </p>
          </div>
        </div>

        <div className={styles.infoBox} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.summaryRow}>
            <span>Nomor Pesanan</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <strong className={styles.accountNum}>{createdOrder.orderNumber}</strong>
              <button type="button" onClick={() => copyText(createdOrder.orderNumber, 'Nomor pesanan')} aria-label="Salin nomor pesanan" style={{ border: 0, background: 'none', cursor: 'pointer', color: 'var(--color-emerald)' }}>
                <Copy size={15} />
              </button>
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>Token Tracking (Rahasia)</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>{createdOrder.trackingToken}</strong>
              <button type="button" onClick={() => copyText(createdOrder.trackingToken, 'Token tracking')} aria-label="Salin token tracking" style={{ border: 0, background: 'none', cursor: 'pointer', color: 'var(--color-emerald)' }}>
                <Copy size={15} />
              </button>
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>Paket</span>
            <strong>{createdOrder.packageName} &middot; {createdOrder.boxCount} Box ({SHEEP_TYPES[createdOrder.sheepType]})</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Total Tagihan</span>
            <strong>{formatRupiah(createdOrder.total)}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Button href={paymentUrl} variant="gold" size="lg">
            Lanjut ke Pembayaran
            <ArrowRight size={18} />
          </Button>
          <Button href={trackingUrl} variant="outline" size="lg">
            Lihat Status Tracking
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.twoCol} noValidate>
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>1. Pilihan Paket Aqiqah</h2>
        {error && <div className={styles.errorBox} role="alert">{error}</div>}

        <div className={styles.formGrid} style={{ marginBottom: '1.75rem' }}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="childGender">Jenis Aqiqah<span className={styles.req}>*</span></label>
            <select id="childGender" className={styles.select} value={form.childGender} onChange={(e) => update('childGender', e.target.value)}>
              <option value="male">{CHILD_GENDERS.male}</option>
              <option value="female">{CHILD_GENDERS.female}</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="packageId">Paket Pilihan<span className={styles.req}>*</span></label>
            <select id="packageId" className={styles.select} value={form.packageId} onChange={(e) => update('packageId', e.target.value)}>
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>{pkg.name}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="sheepType">Jenis Domba<span className={styles.req}>*</span></label>
            <select id="sheepType" className={styles.select} value={form.sheepType} onChange={(e) => update('sheepType', e.target.value)}>
              <option value="betina">{SHEEP_TYPES.betina}</option>
              <option value="jantan">{SHEEP_TYPES.jantan}</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="boxCount">Jumlah Box<span className={styles.req}>*</span></label>
            <select id="boxCount" className={styles.select} value={effectiveBox ?? ''} onChange={(e) => update('boxCount', Number(e.target.value))}>
              {availableBoxes.map((b) => (
                <option key={b} value={b}>{b} Box</option>
              ))}
            </select>
          </div>
        </div>

        <h2 className={styles.cardTitle}>2. Data Pemesan &amp; Pengiriman</h2>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="customerName">Nama Lengkap<span className={styles.req}>*</span></label>
            <input id="customerName" className={styles.input} required value={form.customerName} onChange={(e) => update('customerName', e.target.value)} placeholder="Nama pemesan" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="customerPhone">Nomor WhatsApp<span className={styles.req}>*</span></label>
            <input id="customerPhone" type="tel" className={styles.input} required value={form.customerPhone} onChange={(e) => update('customerPhone', e.target.value)} placeholder="08xxxxxxxxxx" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="customerEmail">Email (opsional)</label>
            <input id="customerEmail" type="email" className={styles.input} value={form.customerEmail} onChange={(e) => update('customerEmail', e.target.value)} placeholder="nama@email.com" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="childName">Nama Anak (untuk kartu ucapan, opsional)</label>
            <input id="childName" className={styles.input} value={form.childName} onChange={(e) => update('childName', e.target.value)} placeholder="Nama lengkap anak" />
          </div>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label className={styles.label} htmlFor="address">Alamat Lengkap<span className={styles.req}>*</span></label>
            <textarea id="address" className={styles.textarea} required value={form.address} onChange={(e) => update('address', e.target.value)} placeholder="Nama jalan, nomor rumah, RT/RW, patokan" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="district">Kecamatan<span className={styles.req}>*</span></label>
            <input id="district" className={styles.input} required value={form.district} onChange={(e) => update('district', e.target.value)} />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="city">Kota / Kabupaten<span className={styles.req}>*</span></label>
            <input id="city" className={styles.input} required value={form.city} onChange={(e) => update('city', e.target.value)} />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="postalCode">Kode Pos (opsional)</label>
            <input id="postalCode" className={styles.input} value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} maxLength={10} />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="deliveryDate">Tanggal Pengiriman<span className={styles.req}>*</span></label>
            <input id="deliveryDate" type="date" min={minDeliveryDate()} className={styles.input} required value={form.deliveryDate} onChange={(e) => update('deliveryDate', e.target.value)} />
            <span className={styles.helpText}>Minimal H+2 dari hari ini.</span>
          </div>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label className={styles.label} htmlFor="deliveryZoneId">Wilayah Pengiriman</label>
            <select id="deliveryZoneId" className={styles.select} value={form.deliveryZoneId} onChange={(e) => update('deliveryZoneId', e.target.value)}>
              <option value="">Lokasi lainnya (biaya pengiriman dikonfirmasi admin)</option>
              {deliveryZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} — {z.city} ({z.fee === 0 ? 'Gratis ongkir wilayah ini' : formatRupiah(z.fee)})
                </option>
              ))}
            </select>
            <span className={styles.helpText}>
              Ongkos kirim mengikuti aturan wilayah yang ditetapkan admin (tidak diasumsikan gratis untuk semua lokasi).
            </span>
          </div>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label className={styles.label} htmlFor="notes">Catatan Tambahan (opsional)</label>
            <textarea id="notes" className={styles.textarea} value={form.notes} onChange={(e) => update('notes', e.target.value)} placeholder="Contoh: waktu tiba yang diinginkan, permintaan khusus kartu ucapan, dll." />
          </div>

          <div className={styles.fullSpan}>
            <label className={styles.checkRow}>
              <input type="checkbox" checked={form.confirmed} onChange={(e) => update('confirmed', e.target.checked)} />
              <span>Saya telah memeriksa kembali pilihan paket, jumlah box, tanggal, dan alamat pengiriman dengan benar.</span>
            </label>
          </div>
        </div>
      </div>

      <aside className={`${styles.card} ${styles.stickyCard}`}>
        <h2 className={styles.cardTitle}>Ringkasan Pesanan</h2>
        <div className={styles.summaryRow}><span>Paket</span><strong>{selectedPkg?.name || '-'}</strong></div>
        <div className={styles.summaryRow}><span>Jenis Aqiqah</span><strong>{CHILD_GENDERS[form.childGender]}</strong></div>
        <div className={styles.summaryRow}><span>Jenis Domba</span><strong>{SHEEP_TYPES[form.sheepType]}</strong></div>
        <div className={styles.summaryRow}><span>Jumlah Box</span><strong>{effectiveBox ? `${effectiveBox} Box` : '-'}</strong></div>
        <div className={styles.summaryRow}><span>Tanggal Kirim</span><strong>{form.deliveryDate || '-'}</strong></div>
        <hr style={{ border: 0, borderTop: '1px dashed var(--border-gold)', margin: '0.75rem 0' }} />
        <div className={styles.summaryRow}><span>Harga Paket</span><strong>{formatRupiah(subtotal)}</strong></div>
        <div className={styles.summaryRow}>
          <span>Biaya Pengiriman</span>
          <strong>{selectedZone ? (deliveryFee === 0 ? 'Rp 0' : formatRupiah(deliveryFee)) : 'Dikonfirmasi admin'}</strong>
        </div>

        <div className={styles.totalBox}>
          <span>Total Pembayaran</span>
          <span className={styles.totalPrice}>{formatRupiah(total)}</span>
        </div>

        {selectedPkg?.menuItems?.length > 0 && (
          <div style={{ marginTop: '1rem', fontSize: '0.84rem', color: 'var(--color-muted)' }}>
            <strong style={{ color: 'var(--color-emerald)' }}>Isi Box:</strong>{' '}
            {selectedPkg.menuItems.map((m) => m.name).join(', ')}
          </div>
        )}

        <div style={{ marginTop: '1.25rem' }}>
          <Button type="submit" variant="gold" size="lg" full disabled={submitting}>
            <ShoppingBag size={18} />
            {submitting ? 'Memproses Pesanan...' : 'Konfirmasi & Buat Pesanan'}
          </Button>
        </div>
      </aside>
    </form>
  );
}
