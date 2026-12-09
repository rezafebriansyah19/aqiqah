'use client';

import { useCallback, useEffect, useState } from 'react';
import { GALLERY_CATEGORIES } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function ContentPanel({ mode }) {
  const { notify } = useToast();
  const [items, setItems] = useState([]);

  // Gallery form
  const [galForm, setGalForm] = useState({ title: '', category: 'nasi_box', file: null });
  // Testimonial form
  const [testiForm, setTestiForm] = useState({ customerName: '', customerCity: '', photoUrl: '', rating: 5, content: '', reviewDate: new Date().toISOString().slice(0, 10), hasConsent: true, isDemo: false, isPublished: true });
  // FAQ form
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });

  const endpoint = mode === 'galleries' ? '/galleries' : mode === 'testimonials' ? '/testimonials' : '/faqs';

  const load = useCallback(async () => {
    const res = await adminFetch(endpoint);
    setItems(res.data || []);
  }, [endpoint]);

  useEffect(() => {
    let active = true;
    adminFetch(endpoint).then((res) => {
      if (active) setItems(res.data || []);
    });
    return () => { active = false; };
  }, [endpoint]);

  const remove = async (id, label) => {
    if (!window.confirm(`Hapus ${label}?`)) return;
    try {
      await adminFetch(`${endpoint}/${id}`, { method: 'DELETE' });
      notify('Data berhasil dihapus.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  if (mode === 'galleries') {
    const submitGal = async (e) => {
      e.preventDefault();
      if (!galForm.file) return notify('Pilih file gambar.', 'error');
      const fd = new FormData();
      fd.append('title', galForm.title);
      fd.append('category', galForm.category);
      fd.append('file', galForm.file);
      try {
        await adminFetch('/galleries', { method: 'POST', body: fd });
        setGalForm({ title: '', category: 'nasi_box', file: null });
        notify('Foto galeri diunggah.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };

    return (
      <>
        <form onSubmit={submitGal} className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Unggah Foto Galeri</h3>
          <div className={styles.formRow}>
            <div className={styles.field}><label>Judul Foto</label><input className={styles.input} required value={galForm.title} onChange={(e) => setGalForm({ ...galForm, title: e.target.value })} /></div>
            <div className={styles.field}>
              <label>Kategori</label>
              <select className={styles.select} value={galForm.category} onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}>
                {Object.entries(GALLERY_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className={styles.field}><label>File Gambar</label><input type="file" accept="image/jpeg,image/png,image/webp" className={styles.input} required onChange={(e) => setGalForm({ ...galForm, file: e.target.files?.[0] || null })} /></div>
            <Button type="submit" size="sm" variant="gold">Unggah</Button>
          </div>
        </form>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Galeri</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Preview</th><th>Judul</th><th>Kategori</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {items.map((g) => (
                  <tr key={g.id}>
                    <td><img src={g.thumbUrl || g.imageUrl} alt={g.title} style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6 }} /></td>
                    <td><strong>{g.title}</strong></td>
                    <td>{GALLERY_CATEGORIES[g.category] || g.category}</td>
                    <td><span className={`${styles.pill} ${g.isPublished ? styles.pillOk : styles.pillWarn}`}>{g.isPublished ? 'Tampil' : 'Disembunyikan'}</span></td>
                    <td><Button size="sm" variant="danger" onClick={() => remove(g.id, g.title)}>Hapus</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  if (mode === 'testimonials') {
    const submitTesti = async (e) => {
      e.preventDefault();
      try {
        await adminFetch('/testimonials', { method: 'POST', body: { ...testiForm, rating: Number(testiForm.rating) } });
        setTestiForm({ customerName: '', customerCity: '', rating: 5, content: '', reviewDate: new Date().toISOString().slice(0, 10), hasConsent: true, isDemo: false, isPublished: true });
        notify('Testimoni disimpan.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };

    const togglePublish = async (t) => {
      try {
        await adminFetch(`/testimonials/${t.id}`, {
          method: 'PATCH',
          body: { isPublished: !t.isPublished, hasConsent: true },
        });
        notify('Status publikasi testimoni diperbarui.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };

    return (
      <>
        <form onSubmit={submitTesti} className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah Testimoni Pelanggan (Asli &amp; Berizin)</h3>
          <div className={styles.formRow}>
            <div className={styles.field}><label>Nama Pelanggan</label><input className={styles.input} required value={testiForm.customerName ?? ''} onChange={(e) => setTestiForm({ ...testiForm, customerName: e.target.value })} /></div>
            <div className={styles.field}><label>Kota</label><input className={styles.input} value={testiForm.customerCity ?? ''} onChange={(e) => setTestiForm({ ...testiForm, customerCity: e.target.value })} /></div>
            <div className={styles.field}><label>Path Foto (opsional)</label><input className={styles.input} value={testiForm.photoUrl ?? ''} onChange={(e) => setTestiForm({ ...testiForm, photoUrl: e.target.value })} placeholder="/images/testimoni/nama.jpg" /></div>
            <div className={styles.field}><label>Rating (1-5)</label><input type="number" min={1} max={5} className={styles.input} value={testiForm.rating ?? 5} onChange={(e) => setTestiForm({ ...testiForm, rating: e.target.value })} /></div>
            <div className={styles.field}><label>Tanggal</label><input type="date" className={styles.input} value={testiForm.reviewDate ?? ''} onChange={(e) => setTestiForm({ ...testiForm, reviewDate: e.target.value })} /></div>
          </div>
          <div className={styles.field} style={{ marginTop: '0.75rem' }}>
            <label>Isi Ulasan</label>
            <textarea className={styles.textarea} rows={3} required value={testiForm.content} onChange={(e) => setTestiForm({ ...testiForm, content: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '1rem', margin: '0.75rem 0', flexWrap: 'wrap', fontSize: '0.86rem' }}>
            <label><input type="checkbox" checked={testiForm.hasConsent} onChange={(e) => setTestiForm({ ...testiForm, hasConsent: e.target.checked })} /> Pelanggan memberi izin publikasi</label>
            <label><input type="checkbox" checked={testiForm.isPublished} onChange={(e) => setTestiForm({ ...testiForm, isPublished: e.target.checked })} /> Tampilkan di website</label>
          </div>
          <Button type="submit" size="sm" variant="gold">Simpan Testimoni</Button>
        </form>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Testimoni &amp; Masukan Pelanggan</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Pelanggan</th><th>Rating</th><th>Ulasan &amp; Masukan</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada testimoni.</td></tr>
                ) : items.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.customerName}</strong><br /><small>{t.reviewDate}</small></td>
                    <td><strong>{t.rating} / 5</strong></td>
                    <td style={{ maxWidth: 380 }}>
                      <div>{t.content}</div>
                      {t.suggestion && (
                        <div style={{ marginTop: 4, fontSize: '0.82rem', color: 'var(--color-emerald)', background: 'var(--color-cream-soft)', padding: '4px 8px', borderRadius: 6 }}>
                          <strong>Masukan:</strong> {t.suggestion}
                        </div>
                      )}
                    </td>
                    <td><span className={`${styles.pill} ${t.isPublished ? styles.pillOk : styles.pillWarn}`}>{t.isPublished ? 'Publik' : 'Draft'}</span></td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Button size="sm" variant="outline" onClick={() => togglePublish(t)}>{t.isPublished ? 'Sembunyikan' : 'Tampilkan'}</Button>
                      <Button size="sm" variant="danger" onClick={() => remove(t.id, t.customerName)}>Hapus</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  // FAQs
  const submitFaq = async (e) => {
    e.preventDefault();
    try {
      await adminFetch('/faqs', { method: 'POST', body: { ...faqForm, sortOrder: items.length + 1 } });
      setFaqForm({ question: '', answer: '' });
      notify('FAQ ditambahkan.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <>
      <form onSubmit={submitFaq} className={styles.panel}>
        <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah FAQ Baru</h3>
        <div className={styles.field} style={{ marginBottom: '0.7rem' }}><label>Pertanyaan</label><input className={styles.input} required value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} /></div>
        <div className={styles.field} style={{ marginBottom: '0.7rem' }}><label>Jawaban</label><textarea className={styles.textarea} rows={3} required value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} /></div>
        <Button type="submit" size="sm" variant="gold">Tambah FAQ</Button>
      </form>
      <div className={styles.panel}>
        <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar FAQ ({items.length})</h3>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Pertanyaan</th><th>Jawaban</th><th>Aksi</th></tr></thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.id}>
                  <td><strong>{f.question}</strong></td>
                  <td style={{ maxWidth: 440 }}>{f.answer}</td>
                  <td><Button size="sm" variant="danger" onClick={() => remove(f.id, f.question)}>Hapus</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
