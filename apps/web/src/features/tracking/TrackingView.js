'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Search, Clock, Package, Star, MessageSquareHeart, Send, CheckCircle2 } from 'lucide-react';
import { CHILD_GENDERS, ORDER_STATUSES, ORDER_TIMELINE, PAYMENT_STATUSES, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { apiFetch } from '../../services/api';
import styles from '../../styles/commerce.module.css';

const RATING_LABELS = {
  1: 'Sangat Kurang',
  2: 'Kurang Memuaskan',
  3: 'Cukup Baik',
  4: 'Puas',
  5: 'Sangat Puas!',
};

export function TrackingView() {
  const params = useSearchParams();
  const { notify } = useToast();

  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [token, setToken] = useState(params.get('token') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form testimoni & masukan setelah pesanan selesai
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [content, setContent] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [photo, setPhoto] = useState(null);
  const [hasConsent, setHasConsent] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchTracking = useCallback(async (num, tok) => {
    if (!num.trim() || !tok.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/orders/${encodeURIComponent(num.trim())}/tracking?token=${encodeURIComponent(tok.trim())}`);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const qOrder = params.get('order');
    const qToken = params.get('token');
    if (!qOrder || !qToken) return undefined;
    let active = true;
    apiFetch(`/orders/${encodeURIComponent(qOrder.trim())}/tracking?token=${encodeURIComponent(qToken.trim())}`)
      .then((res) => { if (active) { setResult(res.data); setError(''); } })
      .catch((err) => { if (active) { setError(err.message); setResult(null); } });
    return () => { active = false; };
  }, [params]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    if (content.trim().length < 5) {
      setReviewError('Tuliskan ulasan/testimoni minimal 5 karakter.');
      return;
    }
    if (photo && photo.size > 5 * 1024 * 1024) {
      setReviewError('Ukuran foto maksimal 5 MB.');
      return;
    }

    setSubmittingReview(true);
    try {
      const fd = new FormData();
      fd.append('token', token.trim());
      fd.append('rating', String(rating));
      fd.append('content', content.trim());
      if (suggestion.trim()) fd.append('suggestion', suggestion.trim());
      if (customerName.trim()) fd.append('customerName', customerName.trim());
      fd.append('hasConsent', hasConsent ? 'true' : 'false');
      if (photo) fd.append('photo', photo);

      const res = await apiFetch(`/orders/${encodeURIComponent(result.orderNumber)}/review`, {
        method: 'POST',
        body: fd,
      });

      setResult((prev) => (prev ? { ...prev, canReview: false, review: res.data } : prev));
      notify('Terima kasih! Testimoni dan penilaian Anda berhasil dikirim.', 'success');
    } catch (err) {
      setReviewError(err.message);
      notify(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const currentIdx = result ? ORDER_TIMELINE.indexOf(result.status) : -1;
  const activeStars = hoverRating || rating;

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <form
        className={styles.card}
        onSubmit={(e) => {
          e.preventDefault();
          fetchTracking(orderNumber, token);
        }}
      >
        <h2 className={styles.cardTitle}>Lacak Status Pesanan Anda</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--color-muted)', marginBottom: '1rem' }}>
          Demi menjaga privasi data pelanggan, pelacakan memerlukan <strong>Nomor Pesanan</strong> beserta <strong>Token Tracking</strong> yang diberikan saat pemesanan.
        </p>
        {error && <div className={styles.errorBox}>{error}</div>}
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="trackOrder">Nomor Pesanan</label>
            <input id="trackOrder" className={styles.input} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Contoh: LKA-261209-AB12C" required />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="trackToken">Token Tracking</label>
            <input id="trackToken" className={styles.input} value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token rahasia pesanan Anda" required />
          </div>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Button type="submit" variant="gold" disabled={loading}>
            <Search size={17} />
            {loading ? 'Mencari...' : 'Cek Status Pesanan'}
          </Button>
        </div>
      </form>

      {result && (
        <div className={styles.card}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>Pesanan</span>
              <h2 style={{ fontSize: '1.45rem', color: 'var(--color-emerald-dark)' }}>{result.orderNumber}</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={`${styles.badge} ${result.status === 'completed' ? styles.badgeSuccess : styles.badgeInfo}`}>
                {ORDER_STATUSES[result.status] || result.status}
              </span>
              <span className={`${styles.badge} ${result.paymentStatus === 'paid' ? styles.badgeSuccess : styles.badgePending}`}>
                {PAYMENT_STATUSES[result.paymentStatus] || result.paymentStatus}
              </span>
            </div>
          </div>

          <div className={styles.infoBox} style={{ marginBottom: '1.5rem' }}>
            <div className={styles.summaryRow}><span>Pemesan</span><strong>{result.customerNameMasked} ({result.customerPhoneMasked})</strong></div>
            <div className={styles.summaryRow}><span>Kota Tujuan</span><strong>{result.city}</strong></div>
            <div className={styles.summaryRow}><span>Jadwal Pengiriman</span><strong>{result.deliveryDate}{result.deliveryTimeWindow ? ` (${result.deliveryTimeWindow})` : ''}</strong></div>
            {result.items?.[0] && (
              <div className={styles.summaryRow}>
                <span>Paket</span>
                <strong>{result.items[0].packageName} &middot; {CHILD_GENDERS[result.items[0].childGender]} &middot; {SHEEP_TYPES[result.items[0].sheepType]} &middot; {result.items[0].boxCount} Box</strong>
              </div>
            )}
            <div className={styles.summaryRow}><span>Total</span><strong>{formatRupiah(result.total)}</strong></div>
          </div>

          {result.paymentStatus !== 'paid' && result.status !== 'cancelled' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <Button href={`/payment/${result.orderNumber}?token=${encodeURIComponent(token)}`} variant="gold">
                Buka Halaman Pembayaran / Unggah Bukti
              </Button>
            </div>
          )}

          <h3 className={styles.cardTitle}><Package size={18} style={{ display: 'inline', marginRight: 6 }} />Progres Pesanan</h3>
          {result.status === 'cancelled' ? (
            <div className={styles.errorBox}>Pesanan ini berstatus Dibatalkan.</div>
          ) : (
            <div className={styles.timeline}>
              {ORDER_TIMELINE.map((stepKey, idx) => {
                const done = idx < currentIdx || (idx === currentIdx && stepKey === 'completed');
                const current = idx === currentIdx && stepKey !== 'completed';
                const logEntry = [...(result.histories || [])].reverse().find((h) => h.status === stepKey);
                return (
                  <div key={stepKey} className={`${styles.timelineStep} ${done ? styles.timelineStepDone : ''}`}>
                    <div className={`${styles.dot} ${done ? styles.dotDone : current ? styles.dotCurrent : ''}`}>
                      {done ? <Check size={16} /> : <Clock size={15} />}
                    </div>
                    <div>
                      <strong style={{ color: done || current ? 'var(--color-emerald-dark)' : 'var(--color-muted)' }}>
                        {ORDER_STATUSES[stepKey]}
                      </strong>
                      {logEntry && (
                        <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)', marginTop: 2 }}>
                          {logEntry.note} &middot; {new Date(logEntry.timestamp).toLocaleString('id-ID')}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ajakan & Form Testimoni Otomatis Saat Pesanan Selesai */}
          {result.status === 'completed' && result.canReview && (
            <form onSubmit={handleReviewSubmit} className={styles.reviewInviteCard}>
              <div className={styles.reviewInviteHeader}>
                <span className={styles.reviewIconBadge}>
                  <MessageSquareHeart size={22} />
                </span>
                <div>
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--color-emerald-dark)', marginBottom: 4 }}>
                    Alhamdulillah, Pesanan Anda Telah Selesai!
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: 'var(--color-muted)' }}>
                    Bagaimana pengalaman Anda bersama <strong>Let&apos;s Klik Aqiqah.id</strong>? Yuk berikan rating bintang, testimoni, serta masukan Anda agar kami terus menjadi lebih baik.
                  </p>
                </div>
              </div>

              {reviewError && <div className={styles.errorBox}>{reviewError}</div>}

              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label className={styles.label}>Penilaian Bintang Anda<span className={styles.req}>*</span></label>
                  <div className={styles.starPicker} onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={styles.starBtn}
                        onMouseEnter={() => setHoverRating(n)}
                        onClick={() => setRating(n)}
                        aria-label={`Beri ${n} bintang`}
                      >
                        <Star size={30} fill={n <= activeStars ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                    <span className={styles.ratingLabel}>
                      {activeStars}/5 &mdash; {RATING_LABELS[activeStars]}
                    </span>
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="revName">Nama yang Ditampilkan (opsional)</label>
                  <input
                    id="revName"
                    className={styles.input}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Kosongkan untuk memakai nama pemesan"
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="revPhoto">Foto Momen Aqiqah (opsional, maks 5MB)</label>
                  <input
                    id="revPhoto"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className={styles.input}
                    onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label className={styles.label} htmlFor="revContent">Testimoni / Ulasan Anda<span className={styles.req}>*</span></label>
                  <textarea
                    id="revContent"
                    className={styles.textarea}
                    rows={3}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Ceritakan pengalaman Anda mengenai rasa masakan, pengemasan, ketepatan pengiriman, dan pelayanan kami..."
                  />
                </div>

                <div className={`${styles.field} ${styles.fullSpan}`}>
                  <label className={styles.label} htmlFor="revSuggestion">Saran &amp; Masukan untuk Kami (opsional)</label>
                  <textarea
                    id="revSuggestion"
                    className={styles.textarea}
                    rows={2}
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    placeholder="Apakah ada hal yang bisa kami tingkatkan ke depannya? (Hanya dibaca oleh tim kami)"
                  />
                </div>

                <div className={styles.fullSpan}>
                  <label className={styles.checkRow}>
                    <input type="checkbox" checked={hasConsent} onChange={(e) => setHasConsent(e.target.checked)} />
                    <span>Saya mengizinkan testimoni (dan foto jika diunggah) ditampilkan di halaman website Let&apos;s Klik Aqiqah.id.</span>
                  </label>
                </div>
              </div>

              <div style={{ marginTop: '1.1rem' }}>
                <Button type="submit" variant="gold" size="lg" disabled={submittingReview}>
                  <Send size={17} />
                  {submittingReview ? 'Mengirim Testimoni...' : 'Kirim Testimoni & Penilaian'}
                </Button>
              </div>
            </form>
          )}

          {result.review && (
            <div className={styles.reviewSubmittedBox}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <CheckCircle2 size={22} color="var(--color-success)" />
                <strong style={{ fontSize: '1.05rem' }}>Terima Kasih atas Testimoni &amp; Masukan Anda!</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#b88b32', marginBottom: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={18} fill={n <= result.review.rating ? 'currentColor' : 'none'} />
                ))}
                <span style={{ marginLeft: 6, fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-emerald-dark)' }}>
                  {result.review.rating}/5
                </span>
              </div>
              <p style={{ fontSize: '0.94rem', marginBottom: result.review.suggestion ? '0.5rem' : 0 }}>
                &ldquo;{result.review.content}&rdquo;
              </p>
              {result.review.suggestion && (
                <p style={{ fontSize: '0.86rem', color: 'var(--color-muted)' }}>
                  <strong>Masukan Anda:</strong> {result.review.suggestion}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
