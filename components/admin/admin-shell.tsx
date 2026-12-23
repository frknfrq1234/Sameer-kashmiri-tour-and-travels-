'use client';

import { useMemo, useState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, BookOpenCheck, Compass, MapPin, Hotel, Car, Sparkles, Star, HelpCircle,
  Newspaper, Image as ImageIcon, FileText, Palette, Phone, Mail, Users, ShieldCheck,
  Code2, Menu, X, LogOut, ExternalLink, ChevronRight
} from 'lucide-react';
import { hasPermission, ROLE_LABELS, type AdminRole } from '@/lib/permissions';
import { ToastProvider } from './ui';
import { DashboardTab } from './tabs/dashboard-tab';
import { BookingsTab } from './tabs/bookings-tab';
import { PackagesTab } from './tabs/packages-tab';
import { DestinationsTab } from './tabs/destinations-tab';
import { HotelsTab } from './tabs/hotels-tab';
import { TransportTab } from './tabs/transport-tab';
import { PageContentTab } from './tabs/page-content-tab';
import { PersonalitiesTab } from './tabs/personalities-tab';
import { TestimonialsTab } from './tabs/testimonials-tab';
import { FaqsTab } from './tabs/faqs-tab';
import { BlogTab } from './tabs/blog-tab';
import { MediaTab } from './tabs/media-tab';
import { BrandingTab } from './tabs/branding-tab';
import { ContactSettingsTab } from './tabs/contact-settings-tab';
import { EmailTab } from './tabs/email-tab';
import { UsersTab } from './tabs/users-tab';
import { SecurityTab } from './tabs/security-tab';
import { DeveloperTab } from './tabs/developer-tab';

export interface ShellUser { id: number; name: string; email: string; role: string }

interface TabItem {
  id: string;
  label: string;
  group: string;
  icon: ReactNode;
  allowed: boolean;
}

export function AdminShell({ user, siteName, tagline, initialTab }: { user: ShellUser; siteName: string; tagline: string; initialTab: string }) {
  const router = useRouter();
  const role: AdminRole = user.role === 'SUPER_ADMIN' || user.role === 'MANAGER' ? user.role : 'EDITOR';

  const allTabs: TabItem[] = useMemo(() => {
    const r = role;
    return [
      { id: 'dashboard', label: 'Dashboard', group: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, allowed: hasPermission(r, 'dashboard:view') },
      { id: 'bookings', label: 'Bookings & Enquiries', group: 'Bookings', icon: <BookOpenCheck className="h-4 w-4" />, allowed: hasPermission(r, 'bookings:read') },
      { id: 'packages', label: 'Packages', group: 'Catalog', icon: <Compass className="h-4 w-4" />, allowed: hasPermission(r, 'catalog:read') },
      { id: 'destinations', label: 'Destinations', group: 'Catalog', icon: <MapPin className="h-4 w-4" />, allowed: hasPermission(r, 'catalog:read') },
      { id: 'hotels', label: 'Hotels', group: 'Catalog', icon: <Hotel className="h-4 w-4" />, allowed: hasPermission(r, 'catalog:read') },
      { id: 'transport', label: 'Transportation', group: 'Catalog', icon: <Car className="h-4 w-4" />, allowed: hasPermission(r, 'catalog:read') },
      { id: 'page-content', label: 'Page Content & Banners', group: 'Content', icon: <FileText className="h-4 w-4" />, allowed: hasPermission(r, 'content:write') },
      { id: 'personalities', label: 'Legends of Kashmir', group: 'Content', icon: <Sparkles className="h-4 w-4" />, allowed: hasPermission(r, 'content:write') },
      { id: 'testimonials', label: 'Testimonials', group: 'Content', icon: <Star className="h-4 w-4" />, allowed: hasPermission(r, 'content:write') },
      { id: 'faqs', label: 'FAQs', group: 'Content', icon: <HelpCircle className="h-4 w-4" />, allowed: hasPermission(r, 'content:write') },
      { id: 'blog', label: 'Blog Stories', group: 'Content', icon: <Newspaper className="h-4 w-4" />, allowed: hasPermission(r, 'content:write') },
      { id: 'media', label: 'Media Library', group: 'Media & Design', icon: <ImageIcon className="h-4 w-4" />, allowed: hasPermission(r, 'media:write') },
      { id: 'branding', label: 'Branding & Colours', group: 'Media & Design', icon: <Palette className="h-4 w-4" />, allowed: hasPermission(r, 'settings:write') },
      { id: 'contact-settings', label: 'Contact & WhatsApp', group: 'Settings', icon: <Phone className="h-4 w-4" />, allowed: hasPermission(r, 'settings:write') },
      { id: 'email', label: 'Email & SMTP', group: 'Settings', icon: <Mail className="h-4 w-4" />, allowed: hasPermission(r, 'email:manage') },
      { id: 'users', label: 'Admin Users', group: 'Administration', icon: <Users className="h-4 w-4" />, allowed: hasPermission(r, 'users:manage') },
      { id: 'security', label: 'Change My Password', group: 'Account', icon: <ShieldCheck className="h-4 w-4" />, allowed: hasPermission(r, 'security:own') },
      { id: 'developer', label: 'Developer & Backup', group: 'System', icon: <Code2 className="h-4 w-4" />, allowed: hasPermission(r, 'github:manage') }
    ];
  }, [role]);

  const allowedTabs = useMemo(() => allTabs.filter((t) => t.allowed), [allTabs]);
  const initialAllowed = allowedTabs.some((t) => t.id === initialTab) ? initialTab : 'dashboard';
  const [activeTab, setActiveTab] = useState(initialAllowed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!allowedTabs.some((t) => t.id === activeTab)) {
      setActiveTab(allowedTabs[0]?.id || 'dashboard');
    }
  }, [allowedTabs, activeTab]);

  useEffect(() => {
    const onPop = () => {
      const q = new URLSearchParams(window.location.search).get('tab') || 'dashboard';
      if (allowedTabs.some((t) => t.id === q)) setActiveTab(q);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [allowedTabs]);

  const navigateTo = (id: string) => {
    const target = allowedTabs.some((t) => t.id === id) ? id : (allowedTabs[0]?.id || 'dashboard');
    setActiveTab(target);
    window.history.pushState({}, '', target === 'dashboard' ? '/admin' : `/admin?tab=${encodeURIComponent(target)}`);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  async function logout() {
    setSigningOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  const groups = Array.from(new Set(allowedTabs.map((t) => t.group)));
  const currentLabel = allowedTabs.find((t) => t.id === activeTab)?.label || 'Dashboard';

  function renderActive() {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab role={role} onNavigate={navigateTo} />;
      case 'bookings': return <BookingsTab role={role} />;
      case 'packages': return <PackagesTab canWrite={hasPermission(role, 'catalog:write')} canDelete={hasPermission(role, 'catalog:delete')} />;
      case 'destinations': return <DestinationsTab canWrite={hasPermission(role, 'catalog:write')} canDelete={hasPermission(role, 'catalog:delete')} />;
      case 'hotels': return <HotelsTab canWrite={hasPermission(role, 'catalog:write')} canDelete={hasPermission(role, 'catalog:delete')} />;
      case 'transport': return <TransportTab canWrite={hasPermission(role, 'catalog:write')} canDelete={hasPermission(role, 'catalog:delete')} />;
      case 'page-content': return <PageContentTab />;
      case 'personalities': return <PersonalitiesTab canWrite={hasPermission(role, 'content:write')} canDelete={hasPermission(role, 'content:write')} />;
      case 'testimonials': return <TestimonialsTab canWrite={hasPermission(role, 'content:write')} canDelete={hasPermission(role, 'content:write')} />;
      case 'faqs': return <FaqsTab canWrite={hasPermission(role, 'content:write')} canDelete={hasPermission(role, 'content:write')} />;
      case 'blog': return <BlogTab canWrite={hasPermission(role, 'content:write')} canDelete={hasPermission(role, 'content:write')} />;
      case 'media': return <MediaTab canDeletePhotos={hasPermission(role, 'media:delete')} />;
      case 'branding': return <BrandingTab tagline={tagline} canWrite={hasPermission(role, 'settings:write')} />;
      case 'contact-settings': return <ContactSettingsTab />;
      case 'email': return <EmailTab />;
      case 'users': return <UsersTab currentAdminId={user.id} />;
      case 'security': return <SecurityTab />;
      case 'developer': return <DeveloperTab />;
      default: return <DashboardTab role={role} onNavigate={navigateTo} />;
    }
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-[#F3F5F4]">
        {mobileOpen && <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />}

        <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#07251B] text-white shadow-2xl transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E3B2E] font-serif text-xl font-bold text-[#C99A3B] ring-1 ring-[#C99A3B]/40">TT</span>
              <div>
                <p className="font-serif text-lg font-bold leading-tight">Talib Tours and Travels</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#E3C26B]">Admin Console</p>
              </div>
            </div>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation menu" className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
          </div>

          <div className="border-b border-white/10 px-5 py-3.5">
            <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <p className="truncate text-xs font-bold text-white">{user.name}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#E3C26B]">{ROLE_LABELS[role]}</p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4">
            {groups.map((group) => (
              <div key={group} className="mb-4">
                <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/35">{group}</p>
                <ul className="space-y-0.5">
                  {allowedTabs.filter((t) => t.group === group).map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => navigateTo(t.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${active ? 'bg-[#C99A3B] text-[#07251B] shadow' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                        >
                          <span className="flex items-center gap-3">{t.icon} {t.label}</span>
                          {active && <ChevronRight className="h-3.5 w-3.5" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="space-y-2 border-t border-white/10 p-4">
            <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold text-white/85 hover:bg-white/10">
              <span>Open Public Website</span> <ExternalLink className="h-3.5 w-3.5 text-[#C99A3B]" />
            </a>
            <button type="button" onClick={() => void logout()} disabled={signingOut} className="flex w-full items-center gap-2 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs font-bold text-red-200 ring-1 ring-red-400/20 hover:bg-red-500/20">
              <LogOut className="h-4 w-4" /> {signingOut ? 'Signing out…' : 'Sign Out'}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation menu" className="rounded-xl bg-slate-100 p-2 text-slate-700 lg:hidden"><Menu className="h-5 w-5" /></button>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 lg:hidden">{siteName}</p>
                <p className="text-xs font-bold text-slate-700 sm:text-sm">{currentLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800 sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live Sync Active
              </span>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1400px]">{renderActive()}</div>
          </main>

          <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-[11px] text-slate-400">
            {siteName} Admin · Signed in as {user.email} · {ROLE_LABELS[role]}
          </footer>
        </div>
      </div>
    </ToastProvider>
  );
}
