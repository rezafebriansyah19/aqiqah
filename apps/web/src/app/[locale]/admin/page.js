import { setRequestLocale } from 'next-intl/server';
import { AdminApp } from '../../../features/admin/AdminApp';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminApp />;
}
