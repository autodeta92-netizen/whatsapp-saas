'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Megaphone,
  MessageSquare,
  BarChart3,
  CreditCard,
  LogOut,
  MessageCircle,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/contacts', icon: Users, label: 'Contacts' },
  { href: '/campaigns', icon: Megaphone, label: 'Campaigns' },
  { href: '/inbox', icon: MessageSquare, label: 'Inbox' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/billing', icon: CreditCard, label: 'Billing' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    onClose();
    router.push('/auth/login');
  };

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-emerald-950/35 transition-opacity md:hidden',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-emerald-950/10 bg-[linear-gradient(180deg,#16392c,#0f241c)] text-white shadow-2xl transition-transform md:static md:z-auto md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo */}
        <div className="border-b border-white/10 px-6 py-6">
          <div className="mb-4 flex items-center justify-end md:hidden">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 p-1.5 text-emerald-100"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-500/15 p-2.5">
              <MessageCircle className="h-6 w-6 text-emerald-300" />
            </div>
            <div>
              <span className="block text-lg font-semibold text-white">WhatsApp SaaS</span>
              <span className="text-xs uppercase tracking-[0.22em] text-emerald-100/55">Control Center</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 px-4 py-5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-white text-emerald-950 shadow-lg'
                    : 'text-emerald-100/65 hover:bg-white/8 hover:text-white',
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="space-y-2 border-t border-white/10 px-4 py-5">
          <div className="rounded-2xl bg-white/6 px-4 py-3 text-xs text-emerald-50/70">
            <div className="mb-1 uppercase tracking-[0.18em] text-emerald-100/45">Signed in as</div>
            <div className="truncate text-sm text-white">{user?.email || 'Unknown user'}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-emerald-100/70 transition-colors hover:bg-white/8 hover:text-white"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
