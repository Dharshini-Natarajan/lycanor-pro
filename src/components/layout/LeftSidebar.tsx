'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  MessageSquare,
  Radar,
  Settings,
  Shield,
  Sparkles,
  Target,
  User,
  Users,
} from 'lucide-react';
import type { UserRole } from '@/lib/auth/session';

export function LeftSidebar({
  role,
  unreadNotifications,
  unreadMessages = 0,
}: {
  role: UserRole | null;
  unreadNotifications: number;
  unreadMessages?: number;
}) {
  const pathname = usePathname();

  const items = [
    { href: '/home', label: 'Home', icon: Home },
    { href: '/explore', label: 'Explore', icon: Compass },
    { href: '/posts', label: 'Community Feed', icon: Users },
    { href: '/community', label: 'Members', icon: Users },
    {
      href: '/profile',
      label: role === 'company' ? 'Company Profile' : 'My Profile',
      icon: User,
    },
    { href: '/opportunities', label: 'Opportunities', icon: Target },
    { href: '/projects', label: 'Projects', icon: FolderKanban },
    ...(role !== 'company'
      ? [
          { href: '/learning', label: 'My Roadmap', icon: BookOpen },
          { href: '/study-studio', label: 'AI Assistant', icon: Sparkles },
          { href: '/resume', label: 'Resume Tailor', icon: FileCheck2 },
          { href: '/assessments', label: 'Skill Gap & Proof', icon: Radar },
          { href: '/achievements', label: 'Achievements', icon: Award },
        ]
      : []),
    { href: '/services', label: 'Services', icon: Briefcase },
    { href: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    {
      href: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifications,
    },
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/help', label: 'Help & Support', icon: HelpCircle },
    ...(role === 'admin'
      ? [{ href: '/admin', label: 'Admin Control', icon: Shield }]
      : []),
  ];

  return (
    <aside
      aria-label="Workspace navigation"
      className="hidden lg:block w-60 shrink-0"
    >
      <div className="sticky top-20 rounded-2xl border border-border-subtle bg-surface p-3 shadow-[0_2px_10px_rgba(9,9,11,0.04)]">
        <nav aria-label="Sidebar" className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-10 items-center justify-between gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-forest text-white shadow-xs'
                    : 'text-dark hover:bg-sage/75'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-grey'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white text-[#09090B] dark:bg-[#09090B] dark:text-white'
                        : 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                    }`}
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
