'use client';

import { useCallback, useEffect, useState } from 'react';
import { CHILD_GENDERS, SHEEP_TYPES, formatRupiah } from '@lets-klik/shared';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import styles from './Admin.module.css';

export function CatalogPanel({ mode }) {
  const { notify } = useToast();
  const [packages, setPackages] = useState([]);
  const [selectedPkgId, setSelectedPkgId] = useState('');

  // Form Paket Baru
  const [pkgForm, setPkgForm] = useState({ slug: '', name: '', tagline: '', description: '' });
  // Form Harga Baru
  const [priceForm, setPriceForm] = useState({ childGender: 'male', sheepType: 'betina', boxCount: 120, price: 4500000 });
  const [editingPrices, setEditingPrices] = useState({});
  // Form Menu Baru
  const [menuName, setMenuName] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch('/packages');
    const list = res.data || [];
    setPackages(list);
    setSelectedPkgId((prev) => prev || String(list[0]?.id || ''));
  }, []);

  useEffect(() => {
    let active = true;
    adminFetch('/packages').then((res) => {
      if (!active) return;
      const list = res.data || [];
      setPackages(list);
      setSelectedPkgId((prev) => prev || String(list[0]?.id || ''));
    });
    return () => { active = false; };
  }, []);

  const activePkg = packages.find((p) => String(p.id) === String(selectedPkgId)) || packages[0] || null;

  const createPackage = async (e) => {
    e.preventDefault();
    try {
      await adminFetch('/packages', { method: 'POST', body: pkgForm });
      notify('Paket berhasil ditambahkan.', 'success');
      setPkgForm({ slug: '', name: '', tagline: '', description: '' });
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const togglePackage = async (pkg) => {
    try {
      await adminFetch(`/packages/${pkg.id}`, { method: 'PATCH', body: { isActive: !pkg.isActive } });
      notify('Status paket diperbarui.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const deletePackage = async (pkg) => {
    if (!window.confirm(`Hapus atau nonaktifkan ${pkg.name}?`)) return;
    try {
      await adminFetch(`/packages/${pkg.id}`, { method: 'DELETE' });
      notify('Paket dihapus/dinonaktifkan.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const savePrice = async (priceRow) => {
    const raw = editingPrices[priceRow.id];
    const nextVal = Number(raw);
    if (!Number.isInteger(nextVal) || nextVal < 10000) {
      notify('Nominal harga tidak valid.', 'error');
      return;
    }
    try {
      await adminFetch(`/prices/${priceRow.id}`, { method: 'PATCH', body: { price: nextVal } });
      notify('Harga berhasil diperbarui ke database.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const addPrice = async (e) => {
    e.preventDefault();
    if (!activePkg) return;
    try {
      await adminFetch('/prices', {
        method: 'POST',
        body: {
          packageId: activePkg.id,
          childGender: priceForm.childGender,
          sheepType: priceForm.sheepType,
          boxCount: Number(priceForm.boxCount),
          price: Number(priceForm.price),
        },
      });
      notify('Kombinasi harga baru ditambahkan.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const deletePrice = async (priceRow) => {
    if (!window.confirm(`Hapus harga ${priceRow.boxCount} Box (${SHEEP_TYPES[priceRow.sheepType]})?`)) return;
    try {
      await adminFetch(`/prices/${priceRow.id}`, { method: 'DELETE' });
      notify('Harga dihapus.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const addMenu = async (e) => {
    e.preventDefault();
    if (!activePkg || !menuName.trim()) return;
    try {
      await adminFetch('/menus', {
        method: 'POST',
        body: { packageId: activePkg.id, name: menuName.trim(), sortOrder: (activePkg.menuItems?.length || 0) + 1 },
      });
      setMenuName('');
      notify('Menu box ditambahkan.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  const deleteMenu = async (item) => {
    if (!window.confirm(`Hapus item menu "${item.name}"?`)) return;
    try {
      await adminFetch(`/menus/${item.id}`, { method: 'DELETE' });
      notify('Menu dihapus.', 'success');
      await load();
    } catch (err) { notify(err.message, 'error'); }
  };

  if (mode === 'packages') {
    return (
      <>
        <form onSubmit={createPackage} className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Tambah Paket Baru</h3>
          <div className={styles.formRow}>
            <div className={styles.field}><label>Slug (huruf kecil)</label><input className={styles.input} required value={pkgForm.slug} onChange={(e) => setPkgForm({ ...pkgForm, slug: e.target.value })} placeholder="contoh: istimewa" /></div>
            <div className={styles.field}><label>Nama Paket</label><input className={styles.input} required value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} placeholder="Paket Istimewa" /></div>
            <div className={styles.field}><label>Tagline</label><input className={styles.input} value={pkgForm.tagline} onChange={(e) => setPkgForm({ ...pkgForm, tagline: e.target.value })} placeholder="Pilihan Keluarga" /></div>
            <div className={styles.field}><label>Deskripsi</label><input className={styles.input} value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })} /></div>
            <Button type="submit" size="sm" variant="gold">Tambah Paket</Button>
          </div>
        </form>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '0.8rem' }}>Daftar Paket</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Nama</th><th>Slug</th><th>Tagline</th><th>Jumlah Harga</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {packages.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td><code>{p.slug}</code></td>
                    <td>{p.tagline || '-'}</td>
                    <td>{p.prices?.length || 0} kombinasi</td>
                    <td><span className={`${styles.pill} ${p.isActive ? styles.pillOk : styles.pillDanger}`}>{p.isActive ? 'Aktif' : 'Nonaktif'}</span></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <Button size="sm" variant="outline" onClick={() => togglePackage(p)}>{p.isActive ? 'Nonaktifkan' : 'Aktifkan'}</Button>
                      <Button size="sm" variant="danger" onClick={() => deletePackage(p)}>Hapus</Button>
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

  if (mode === 'menus') {
    return (
      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>Manajemen Isi Menu Box</h3>
          <select className={styles.select} style={{ width: 220 }} value={selectedPkgId} onChange={(e) => setSelectedPkgId(e.target.value)}>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <form onSubmit={addMenu} style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <input className={styles.input} style={{ maxWidth: 320 }} value={menuName} onChange={(e) => setMenuName(e.target.value)} placeholder="Nama item menu (contoh: Kerupuk)" required />
          <Button type="submit" size="sm" variant="gold">Tambah Menu</Button>
        </form>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>No</th><th>Item Menu ({activePkg?.name})</th><th>Aksi</th></tr></thead>
            <tbody>
              {(activePkg?.menuItems || []).map((m, idx) => (
                <tr key={m.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{m.name}</strong></td>
                  <td><Button size="sm" variant="danger" onClick={() => deleteMenu(m)}>Hapus</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // mode === 'prices'
  return (
    <>
      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <h3 className={styles.panelTitle}>Manajemen Harga — {activePkg?.name || ''}</h3>
          <select className={styles.select} style={{ width: 220 }} value={selectedPkgId} onChange={(e) => setSelectedPkgId(e.target.value)}>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <form onSubmit={addPrice} className={styles.formRow} style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
          <div className={styles.field}>
            <label>Jenis Aqiqah</label>
            <select className={styles.select} value={priceForm.childGender} onChange={(e) => setPriceForm({ ...priceForm, childGender: e.target.value })}>
              <option value="male">{CHILD_GENDERS.male}</option>
              <option value="female">{CHILD_GENDERS.female}</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>Jenis Domba</label>
            <select className={styles.select} value={priceForm.sheepType} onChange={(e) => setPriceForm({ ...priceForm, sheepType: e.target.value })}>
              <option value="betina">{SHEEP_TYPES.betina}</option>
              <option value="jantan">{SHEEP_TYPES.jantan}</option>
            </select>
          </div>
          <div className={styles.field}><label>Jumlah Box</label><input type="number" className={styles.input} value={priceForm.boxCount} onChange={(e) => setPriceForm({ ...priceForm, boxCount: e.target.value })} required /></div>
          <div className={styles.field}><label>Harga (Rp)</label><input type="number" className={styles.input} value={priceForm.price} onChange={(e) => setPriceForm({ ...priceForm, price: e.target.value })} required /></div>
          <Button type="submit" size="sm" variant="gold">Tambah Harga</Button>
        </form>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Jenis Aqiqah</th><th>Jumlah Box</th><th>Jenis Domba</th><th>Harga Saat Ini</th><th>Ubah Harga (Rp)</th><th>Aksi</th></tr></thead>
            <tbody>
              {(activePkg?.prices || []).map((row) => (
                <tr key={row.id}>
                  <td>{CHILD_GENDERS[row.childGender]}</td>
                  <td><strong>{row.boxCount} Box</strong></td>
                  <td>{SHEEP_TYPES[row.sheepType]}</td>
                  <td><strong>{formatRupiah(row.price)}</strong></td>
                  <td>
                    <input
                      type="number"
                      className={styles.input}
                      style={{ width: 150 }}
                      value={editingPrices[row.id] ?? row.price ?? ''}
                      onChange={(e) => setEditingPrices((prev) => ({ ...prev, [row.id]: e.target.value }))}
                    />
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <Button size="sm" variant="emerald" onClick={() => savePrice(row)}>Simpan</Button>
                    <Button size="sm" variant="danger" onClick={() => deletePrice(row)}>Hapus</Button>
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
