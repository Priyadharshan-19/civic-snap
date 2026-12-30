'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Map, ListFilter, Camera, Bell, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useApp();

  const navItems = [
    { href: '/', label: t('navMap'), icon: Map },
    { href: '/feed', label: t('navFeed'), icon: ListFilter },
    { href: '/report', label: t('navSnap'), icon: Camera, isCenter: true },
    { href: '/alerts', label: t('navAlerts'), icon: Bell },
    { href: '/profile', label: t('navProfile'), icon: User },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-24px)] max-w-[424px] -translate-x-1/2">
      <nav
        className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/85 px-2 py-2 shadow-[0_8px_30px_rgb(15,23,42,0.12)] backdrop-blur-md"
        aria-label="Bottom Navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

          if (item.isCenter) {
            return (
              <Link key={item.href} href={item.href} className="relative -mt-7">
                <motion.div
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.04 }}
                  className={cn(
                    'flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-[0_8px_20px_rgba(15,23,42,0.35)] ring-4 ring-[#F8FAFC] transition-colors',
                    isActive && 'bg-slate-800'
                  )}
                >
                  <Icon className="h-6 w-6 stroke-[2]" />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex min-h-[44px] min-w-[56px] flex-col items-center justify-center rounded-xl px-2 py-1 transition-colors"
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-slate-900/6"
                />
              )}
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors',
                  isActive ? 'text-[#0F172A] stroke-[2.25]' : 'text-slate-400 stroke-[1.75]'
                )}
              />
              <span
                className={cn(
                  'mt-0.5 text-[10px] font-semibold tracking-tight transition-colors',
                  isActive ? 'text-[#0F172A]' : 'text-slate-400'
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}