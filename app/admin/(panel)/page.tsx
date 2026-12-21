import { getSessionUser } from '@/lib/auth';
import { getPublicSettings } from '@/lib/queries';
import { AdminShell } from '@/components/admin/admin-shell';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  const sp = await searchParams;
  const initialTab = typeof sp.tab === 'string' ? sp.tab : 'dashboard';
  const s = getPublicSettings();
  return <AdminShell user={user} siteName={s.siteName} tagline={s.tagline} initialTab={initialTab} />;
}
