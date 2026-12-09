'use client';

import { useCallback, useEffect, useState } from 'react';
import { ADMIN_ROLES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function SettingsPanel({ mode, currentAdmin }) {
  const { notify } = useToast();
  const [settings, setSettings] = useState({});
  const [methods, setMethods] = useState([]);
  const [zones, setZones] = useState([]);
  const [users, setUsers] = useState([]);

  const [pmForm, setPmForm] = useState({ type: 'bank_transfer', label: '', bankName: '', accountName: '', accountNumber: '', instructions: '' });
  const [zoneForm, setZoneForm] = useState({ name: '', city: '', district: '', fee: 0, notes: '' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'admin' });

  const load = useCallback(async () => {
    if (mode === 'website' || mode === 'whatsapp') {
      const res = await adminFetch('/settings');
      setSettings(res.data || {});
    } else if (mode === 'payment-methods') {
      const res = await adminFetch('/payment-methods');
      setMethods(res.data || []);
    } else if (mode === 'delivery-zones') {
      const res = await adminFetch('/delivery-zones');
      setZones(res.data || []);
    } else if (mode === 'admins' && currentAdmin?.role === 'super_admin') {
      const res = await adminFetch('/users');
      setUsers(res.data || []);
    }
  }, [mode, currentAdmin?.role]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (mode === 'website' || mode === 'whatsapp') {
        const res = await adminFetch('/settings');
        if (active) setSettings(res.data || {});
      } else if (mode === 'payment-methods') {
        const res = await adminFetch('/payment-methods');
        if (active) setMethods(res.data || []);
      } else if (mode === 'delivery-zones') {
        const res = await adminFetch('/delivery-zones');
        if (active) setZones(res.data || []);
      } else if (mode === 'admins' && currentAdmin?.role === 'super_admin') {
        const res = await adminFetch('/users');
        if (active) setUsers(res.data || []);
      }
    };
    run();
    return () => { active = false; };
  }, [mode, currentAdmin?.role]);

  const saveSettings = async (keys, groupName) => {
    const subset = {};
    for (const k of keys) subset[k] = settings[k] ?? '';
    try {
      await adminFetch('/settings', { method: 'PUT', body: { settings: subset, groupName } });
      notify('Pengaturan berhasil disimpan.', 'success');
    } catch (err) { notify(err.message, 'error'); }
  };

  if (mode === 'website') {
    const fields = [
      ['brand_name', 'Nama Brand'],
      ['brand_tagline', 'Tagline'],
      ['brand_description', 'Deskripsi Singkat'],
      ['contact_email', 'Email Resmi'],
      ['contact_address', 'Alamat Lengkap'],
      ['google_maps_url', 'Tautan Google Maps'],
      ['google_maps_embed_url', 'URL Embed Google Maps (iframe)'],
      ['operating_hours', 'Jam Operasional'],
      ['about_vision', 'Visi'],
      ['about_mission', 'Misi'],
      ['social_instagram', 'URL Instagram'],
      ['social_facebook', 'URL Facebook'],
      ['social_tiktok', 'URL TikTok'],
      ['social_youtube', 'URL YouTube'],
    ];
    return (
      <form
        className={styles.panel}
        onSubmit={(e) => { e.preventDefault(); saveSettings(fields.map(([k]) => k), 'general'); }}
      >
        <h3 className={styles.panelTitle} style={{ marginBottom: '1rem' }}>Pengaturan Website &amp; Profil Bisnis</h3>
        <div className={styles.formRow}>
          {fields.map(([key, label]) => (
            <div key={key} className={styles.field}>
              <label>{label}</label>
              <input className={styles.input} value={settings[key] ?? ''} onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Button type="submit" variant="gold">Simpan Pengaturan Website</Button>
        </div>
      </form>
    );
  }

  if (mode === 'whatsapp') {
    const keys = ['whatsapp_number', 'whatsapp_display', 'whatsapp_default_message'];
    return (
      <form
        className={styles.panel}
        onSubmit={(e) => { e.preventDefault(); saveSettings(keys, 'whatsapp'); }}
      >
        <h3 className={styles.panelTitle} style={{ marginBottom: '1rem' }}>Pengaturan WhatsApp</h3>
        <div className={styles.formRow}>
          <div className={styles.field}>
            <label>Nomor WhatsApp (format 628xxx atau 08xxx)</label>
            <input className={styles.input} value={settings.whatsapp_number ?? ''} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} placeholder="628xxxxxxxxxx" />
          </div>
          <div className={styles.field}>
            <label>Tampilan Nomor di Website</label>
            <input className={styles.input} value={settings.whatsapp_display ?? ''} onChange={(e) => setSettings({ ...settings, whatsapp_display: e.target.value })} placeholder="08xx-xxxx-xxxx" />
          </div>
        </div>
        <div className={styles.field} style={{ marginTop: '0.8rem' }}>
          <label>Pesan Otomatis WhatsApp</label>
          <textarea className={styles.textarea} rows={3} value={settings.whatsapp_default_message ?? ''} onChange={(e) => setSettings({ ...settings, whatsapp_default_message: e.target.value })} />
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Button type="submit" variant="gold">Simpan Pengaturan WhatsApp</Button>
        </div>
      </form>
    );
  }

  if (mode === 'payment-methods') {
    const createMethod = async (e) => {
      e.preventDefault();
      try {
        await adminFetch('/payment-methods', { method: 'POST', body: pmForm });
        setPmForm({ type: 'bank_transfer', label: '', bankName: '', accountName: '', accountNumber: '', instructions: '' });
        notify('Metode pembayaran ditambahkan.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };

    const uploadQris = async (id, file) => {
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      try {
        await adminFetch(`/payment-methods/${id}/qris`, { method: 'POST', body: fd });
        notify('Gambar QRIS diunggah.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };

    const deleteMethod = async (m) => {
      if (!window.confirm(`Hapus metode "${m.label}"?`)) return;
      await adminFetch(`/payment-methods/${m.id}`, { method: 'DELETE' });
      notify('Metode pembayaran dihapus.', 'success');
      await load();
    };

    return (
      <>
        <form onSubmit={createMethod} className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah Rekening Bank / QRIS</h3>
          <div className={styles.formRow}>
            <div className={styles.field}>
              <label>Tipe</label>
              <select className={styles.select} value={pmForm.type} onChange={(e) => setPmForm({ ...pmForm, type: e.target.value })}>
                <option value="bank_transfer">Transfer Bank</option>
                <option value="qris">QRIS</option>
              </select>
            </div>
            <div className={styles.field}><label>Label</label><input className={styles.input} required value={pmForm.label} onChange={(e) => setPmForm({ ...pmForm, label: e.target.value })} placeholder="BSI / BCA / QRIS Resmi" /></div>
            <div className={styles.field}><label>Nama Bank</label><input className={styles.input} value={pmForm.bankName} onChange={(e) => setPmForm({ ...pmForm, bankName: e.target.value })} /></div>
            <div className={styles.field}><label>Atas Nama</label><input className={styles.input} value={pmForm.accountName} onChange={(e) => setPmForm({ ...pmForm, accountName: e.target.value })} /></div>
            <div className={styles.field}><label>No. Rekening</label><input className={styles.input} value={pmForm.accountNumber} onChange={(e) => setPmForm({ ...pmForm, accountNumber: e.target.value })} /></div>
            <Button type="submit" size="sm" variant="gold">Tambah</Button>
          </div>
        </form>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Rekening &amp; QRIS</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Label</th><th>Tipe</th><th>Detail Rekening / QRIS</th><th>Aksi</th></tr></thead>
              <tbody>
                {methods.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.label}</strong></td>
                    <td>{m.type === 'qris' ? 'QRIS' : 'Transfer Bank'}</td>
                    <td>
                      {m.type === 'qris' ? (
                        <div>
                          {m.qrisImageUrl && <img src={m.qrisImageUrl} alt="QRIS" style={{ width: 72, borderRadius: 6, marginBottom: 4 }} />}
                          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => uploadQris(m.id, e.target.files?.[0])} />
                        </div>
                      ) : (
                        <span>{m.bankName} — <strong>{m.accountNumber}</strong> a.n. {m.accountName}</span>
                      )}
                    </td>
                    <td><Button size="sm" variant="danger" onClick={() => deleteMethod(m)}>Hapus</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  if (mode === 'delivery-zones') {
    const createZone = async (e) => {
      e.preventDefault();
      try {
        await adminFetch('/delivery-zones', { method: 'POST', body: { ...zoneForm, fee: Number(zoneForm.fee) } });
        setZoneForm({ name: '', city: '', district: '', fee: 0, notes: '' });
        notify('Wilayah pengiriman ditambahkan.', 'success');
        await load();
      } catch (err) { notify(err.message, 'error'); }
    };
    const deleteZone = async (z) => {
      if (!window.confirm(`Hapus wilayah "${z.name}"?`)) return;
      await adminFetch(`/delivery-zones/${z.id}`, { method: 'DELETE' });
      notify('Wilayah dihapus.', 'success');
      await load();
    };
    return (
      <>
        <form onSubmit={createZone} className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah Wilayah Pengiriman</h3>
          <div className={styles.formRow}>
            <div className={styles.field}><label>Nama Wilayah</label><input className={styles.input} required value={zoneForm.name} onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })} placeholder="Dalam Kota" /></div>
            <div className={styles.field}><label>Kota / Kabupaten</label><input className={styles.input} required value={zoneForm.city} onChange={(e) => setZoneForm({ ...zoneForm, city: e.target.value })} /></div>
            <div className={styles.field}><label>Kecamatan (opsional)</label><input className={styles.input} value={zoneForm.district} onChange={(e) => setZoneForm({ ...zoneForm, district: e.target.value })} /></div>
            <div className={styles.field}><label>Ongkos Kirim (Rp)</label><input type="number" min={0} className={styles.input} required value={zoneForm.fee} onChange={(e) => setZoneForm({ ...zoneForm, fee: e.target.value })} /></div>
            <Button type="submit" size="sm" variant="gold">Tambah</Button>
          </div>
        </form>
        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Wilayah Pengiriman</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Wilayah</th><th>Kota</th><th>Ongkir</th><th>Aksi</th></tr></thead>
              <tbody>
                {zones.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-muted)' }}>Belum ada wilayah pengiriman.</td></tr>
                ) : zones.map((z) => (
                  <tr key={z.id}>
                    <td><strong>{z.name}</strong></td>
                    <td>{z.city}</td>
                    <td><strong>{formatRupiah(z.fee)}</strong></td>
                    <td><Button size="sm" variant="danger" onClick={() => deleteZone(z)}>Hapus</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  // Manajemen Admin (super_admin only)
  if (currentAdmin?.role !== 'super_admin') {
    return <div className={styles.panel}>Menu Manajemen Admin hanya dapat diakses oleh Super Admin.</div>;
  }

  const createAdmin = async (e) => {
    e.preventDefault();
    try {
      await adminFetch('/users', { method: 'POST', body: userForm });
      setUserForm({ name: '', email: '', password: '', role: 'admin' });
      notify('Admin baru ditambahkan.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const deleteAdmin = async (u) => {
    if (!window.confirm(`Hapus akun admin ${u.email}?`)) return;
    try {
      await adminFetch(`/users/${u.id}`, { method: 'DELETE' });
      notify('Akun admin dihapus.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  return (
    <>
      <form onSubmit={createAdmin} className={styles.panel}>
        <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah Admin Baru</h3>
        <div className={styles.formRow}>
          <div className={styles.field}><label>Nama</label><input className={styles.input} required value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} /></div>
          <div className={styles.field}><label>Email</label><input type="email" className={styles.input} required value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} /></div>
          <div className={styles.field}><label>Password (min 8 karakter)</label><input type="password" minLength={8} className={styles.input} required value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} /></div>
          <div className={styles.field}>
            <label>Peran</label>
            <select className={styles.select} value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
              {Object.entries(ADMIN_ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <Button type="submit" size="sm" variant="gold">Tambah Admin</Button>
        </div>
      </form>
      <div className={styles.panel}>
        <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Admin</h3>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{ADMIN_ROLES[u.role] || u.role}</td>
                  <td><span className={`${styles.pill} ${u.isActive ? styles.pillOk : styles.pillDanger}`}>{u.isActive ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td>{u.id !== currentAdmin.id && <Button size="sm" variant="danger" onClick={() => deleteAdmin(u)}>Hapus</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
