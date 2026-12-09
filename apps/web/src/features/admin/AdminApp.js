'use client';

import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BadgeDollarSign,
  UtensilsCrossed,
  Image as ImageIcon,
  MessageSquareQuote,
  HelpCircle,
  CreditCard,
  Settings,
  MessageCircle,
  Landmark,
  MapPin,
  Shield,
  LogOut,
  Menu,
} from 'lucide-react';
import { Link } from '../../i18n/navigation';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { adminFetch } from '../../services/api';
import { DashboardPanel } from './DashboardPanel';
import { OrdersPanel } from './OrdersPanel';
import { CatalogPanel } from './CatalogPanel';
import { PaymentsPanel } from './PaymentsPanel';
import { ContentPanel } from './ContentPanel';
import { SettingsPanel } from './SettingsPanel';
import styles from './Admin.module.css';

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Manajemen Pesanan', icon: ShoppingCart },
  { id: 'packages', label: 'Manajemen Paket', icon: Package },
  { id: 'prices', label: 'Manajemen Harga', icon: BadgeDollarSign },
  { id: 'menus', label: 'Manajemen Menu', icon: UtensilsCrossed },
  { id: 'galleries', label: 'Manajemen Galeri', icon: ImageIcon },
  { id: 'testimonials', label: 'Manajemen Testimoni', icon: MessageSquareQuote },
  { id: 'faqs', label: 'Manajemen FAQ', icon: HelpCircle },
  { id: 'payments', label: 'Pembayaran', icon: CreditCard },
  { id: 'website', label: 'Pengaturan Website', icon: Settings },
  { id: 'whatsapp', label: 'Pengaturan WhatsApp', icon: MessageCircle },
  { id: 'payment-methods', label: 'Rekening / QRIS', icon: Landmark },
  { id: 'delivery-zones', label: 'Wilayah Pengiriman', icon: MapPin },
  { id: 'admins', label: 'Manajemen Admin', icon: Shield },
];

export function AdminApp() {
  const { notify } = useToast();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [sideOpen, setSideOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    adminFetch('/auth/session')
      .then((res) => setAdmin(res.data || null))
      .catch(() => setAdmin(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await adminFetch('/auth/login', { method: 'POST', body: { email, password } });
      setAdmin(res.data);
      notify(`Selamat datang, ${res.data.name}.`, 'success');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await adminFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    setAdmin(null);
    notify('Anda telah keluar dari Admin Dashboard.', 'info');
  };

  if (checking) return <div className={styles.loginWrap} style={{ color: 'var(--color-ivory)' }}>Memeriksa sesi admin...</div>;

  if (!admin) {
    return (
      <div className={styles.loginWrap}>
        <form onSubmit={handleLogin} className={styles.loginCard}>
          <img src="/images/brand/logo-color.png" alt="Let's Klik Aqiqah.id" style={{ height: 54, margin: '0 auto 1rem' }} />
          <h1 style={{ fontSize: '1.5rem', textAlign: 'center', color: 'var(--color-emerald-dark)', marginBottom: '0.35rem' }}>Admin Dashboard</h1>
          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--color-muted)', marginBottom: '1.25rem' }}>
            Masuk untuk mengelola paket, harga, pesanan, dan pembayaran.
          </p>
          {loginError && <div style={{ padding: '0.7rem', borderRadius: 8, background: 'var(--color-danger-bg)', color: 'var(--color-danger)', fontSize: '0.88rem', marginBottom: '0.9rem' }}>{loginError}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className={styles.field}>
              <label htmlFor="adminEmail">Email</label>
              <input id="adminEmail" type="email" className={styles.input} required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="adminPass">Password</label>
              <input id="adminPass" type="password" className={styles.input} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="gold" full disabled={loginLoading}>
              {loginLoading ? 'Memproses...' : 'Masuk Dashboard'}
            </Button>
            <Link href="/" style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-emerald)' }}>&larr; Kembali ke Website</Link>
          </div>
        </form>
      </div>
    );
  }

  const activeItem = MENU.find((m) => m.id === tab);

  return (
    <div className={styles.shell}>
      {sideOpen && <div className={styles.backdrop} onClick={() => setSideOpen(false)} />}
      <aside className={`${styles.sidebar} ${sideOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sideBrand}>
          <img src="/images/logo.png" alt="Let's Klik Aqiqah.id" style={{ height: 38 }} />
          <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--color-gold-soft)' }}>Admin Panel</span>
        </div>

        <nav className={styles.sideNav} aria-label="Menu Admin">
          {MENU.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`${styles.navBtn} ${tab === id ? styles.navBtnActive : ''}`}
              onClick={() => { setTab(id); setSideOpen(false); }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className={styles.sideFooter}>
          <div style={{ fontWeight: 700, color: 'var(--color-gold-soft)' }}>{admin.name}</div>
          <div style={{ marginBottom: '0.6rem', opacity: 0.8 }}>{admin.email}</div>
          <button type="button" onClick={handleLogout} className={styles.navBtn} style={{ padding: '0.45rem 0.6rem' }}>
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className={styles.mobileToggle} onClick={() => setSideOpen(true)} aria-label="Buka sidebar">
              <Menu size={20} />
            </button>
            <h1 style={{ fontSize: '1.25rem', color: 'var(--color-emerald-dark)' }}>{activeItem?.label}</h1>
          </div>
          <Link href="/" style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--color-emerald)' }}>
            Lihat Website &rarr;
          </Link>
        </header>

        <div className={styles.content}>
          {tab === 'dashboard' && <DashboardPanel onOpenOrders={() => setTab('orders')} />}
          {tab === 'orders' && <OrdersPanel />}
          {(tab === 'packages' || tab === 'prices' || tab === 'menus') && <CatalogPanel key={tab} mode={tab} />}
          {tab === 'payments' && <PaymentsPanel />}
          {(tab === 'galleries' || tab === 'testimonials' || tab === 'faqs') && <ContentPanel key={tab} mode={tab} />}
          {(['website', 'whatsapp', 'payment-methods', 'delivery-zones', 'admins'].includes(tab)) && (
            <SettingsPanel key={tab} mode={tab} currentAdmin={admin} />
          )}
        </div>
      </div>
    </div>
  );
}
