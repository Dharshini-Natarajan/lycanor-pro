
'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Compass,
  FileCheck2,
  FolderKanban,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Target,
  User,
  Users,
  X,
} from 'lucide-react';
import { LycanorLogo } from '@/components/brand/LycanorLogo';
import { useTheme } from '@/components/ui/ThemeProvider';
import type { UserRole } from '@/lib/auth/session';

export interface HeaderUserSummary {
  authenticated: boolean;
  emailVerified: boolean;
  role: UserRole | null;
  fullName: string | null;
  unreadNotifications: number;
  unreadMessages?: number;
}

const emptySubscribe = () => () => {};

export function SiteHeader({ user }: { user: HeaderUserSummary }) {
  const pathname = usePathname();
  const router = useRouter();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const { resolvedTheme, toggleTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const openDrawer = () => drawerRef.current?.showModal();
  const closeDrawer = () => drawerRef.current?.close();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const publicLinks = [
    { href: '/explore', label: 'Explore' },
    { href: '/posts', label: 'Community' },
    { href: '/learning', label: 'Roadmaps' },
    { href: '/services', label: 'Services' },
    { href: '/help', label: 'Help' },
  ];

  const drawerLinks = user.authenticated
    ? [
      { href: '/home', label: 'Home', icon: Home },
      { href: '/explore', label: 'Explore', icon: Compass },
      { href: '/posts', label: 'Feed & Stories', icon: Users },
      { href: '/community', label: 'Community Members', icon: Users },
      {
        href: '/profile',
        label: user.role === 'company' ? 'Company Profile' : 'My Profile',
        icon: User,
      },
      { href: '/opportunities', label: 'Opportunities', icon: Target },
      { href: '/learning', label: 'My Roadmap', icon: BookOpen },
      { href: '/study-studio', label: 'Lyca AI Studio', icon: Sparkles },
      { href: '/resume', label: 'Resume & JD Tailor', icon: FileCheck2 },
      { href: '/achievements', label: 'Achievements', icon: Award },
      { href: '/projects', label: 'LYCANOR Projects', icon: FolderKanban },
      { href: '/services', label: 'Services', icon: Briefcase },
      ...(user.role === 'admin'
        ? [{ href: '/admin', label: 'Admin Control Centre', icon: Shield }]
        : []),
    ]
    : [
      { href: '/explore', label: 'Explore', icon: Compass },
      { href: '/posts', label: 'Community', icon: Users },
      { href: '/learning', label: 'Learning Roadmaps', icon: BookOpen },
      { href: '/services', label: 'Services', icon: Briefcase },
      { href: '/help', label: 'Help & Support', icon: HelpCircle },
    ];

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-dark hover:bg-sage/60 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link href={user.authenticated ? '/home' : '/'} className="shrink-0">
            <LycanorLogo />
          </Link>
        </div>

        {!user.authenticated && (
          <nav aria-label="Public navigation" className="hidden lg:flex items-center gap-1">
            {publicLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${active ? 'bg-forest text-white' : 'text-dark hover:bg-sage/70'
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        <search className="hidden md:block flex-1 max-w-md mx-4">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <label htmlFor="global-nav-search" className="visually-hidden">
              Search LYCANOR
            </label>
            <input
              id="global-nav-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people, projects, courses, services..."
              className="h-10 w-full rounded-xl border border-border-subtle bg-surface pl-9 pr-3 text-sm text-dark placeholder:text-grey focus:border-forest"
            />
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-grey"
              aria-hidden="true"
            />
          </form>
        </search>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? `Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`
                : 'Toggle theme'
            }
            title={
              mounted
                ? `Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`
                : 'Toggle theme'
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-dark hover:bg-sage/70 cursor-pointer"
          >
            {!mounted ? (
              <span className="h-4 w-4" />
            ) : resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-dark" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-dark" aria-hidden="true" />
            )}
          </button>

          {user.authenticated ? (
            <>
              <Link
                href="/notifications"
                aria-label={`Notifications (${user.unreadNotifications} unread)`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-dark hover:bg-sage/70"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {user.unreadNotifications > 0 && (
                  <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#09090B] px-1 text-[10px] font-bold text-white dark:bg-white dark:text-[#09090B]">
                    {user.unreadNotifications > 9 ? '9+' : user.unreadNotifications}
                  </span>
                )}
              </Link>

              <Link
                href="/messages"
                aria-label={`Messages (${user.unreadMessages ?? 0} unread)`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-dark hover:bg-sage/70"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                {(user.unreadMessages ?? 0) > 0 && (
                  <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                    {(user.unreadMessages ?? 0) > 9 ? '9+' : user.unreadMessages}
                  </span>
                )}
              </Link>

              <Link
                href="/profile"
                className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl border border-border-subtle bg-sage/55 px-3 text-xs font-semibold text-dark hover:bg-sage"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-white">
                  {(user.fullName || 'L').slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">{user.fullName || 'Profile'}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                aria-label="Sign out"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface text-grey hover:bg-sage/60 hover:text-dark cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="inline-flex min-h-10 items-center rounded-xl border border-border-subtle px-3.5 text-sm font-medium text-dark hover:bg-sage/60"
              >
                Sign in
              </Link>
              <Link
                href="/auth/signup"
                className="inline-flex min-h-10 items-center rounded-xl bg-forest px-4 text-sm font-medium text-white hover:opacity-92"
              >
                Join Community
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        aria-label="Mobile navigation"
        className="m-0 h-dvh max-h-dvh w-80 max-w-[85vw] border-r border-border-subtle bg-surface p-0 text-dark shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
            <LycanorLogo />
            <button
              type="button"
              autoFocus
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-grey hover:bg-sage/60 hover:text-dark cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form
              onSubmit={(e) => {
                handleSearch(e);
                closeDrawer();
              }}
              className="mb-4"
            >
              <label htmlFor="mobile-nav-search" className="visually-hidden">
                Search LYCANOR
              </label>
              <input
                id="mobile-nav-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, people, services..."
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-dark"
              />
            </form>

            <nav aria-label="Mobile menu" className="space-y-1">
              {drawerLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium ${active ? 'bg-forest text-white' : 'text-dark hover:bg-sage/60'
                      }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}

              {user.authenticated && (
                <>
                  <hr className="my-3 border-border-subtle" />

                  <Link
                    href="/settings"
                    onClick={closeDrawer}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-dark hover:bg-sage/60"
                  >
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    Settings
                  </Link>

                  <Link
                    href="/help"
                    onClick={closeDrawer}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-dark hover:bg-sage/60"
                  >
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    Help &amp; Support
                  </Link>
                </>
              )}
            </nav>
          </div>

          {user.authenticated && (
            <div className="border-t border-border-subtle p-4">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  handleLogout();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-subtle text-sm font-medium text-dark hover:bg-sage/60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </dialog>
    </header>
  );
}
