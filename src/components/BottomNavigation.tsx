import React from 'react';
import { motion } from 'framer-motion';
import { pressable, SPRING_SOFT } from '../lib/motion';
import {
  LayoutDashboard,
  Receipt,
  Plus,
  BarChart3,
  Settings,
} from 'lucide-react';

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAddTransaction: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { id: 'transactions', label: 'Riwayat', icon: Receipt },
  { id: 'add', label: 'Tambah', icon: Plus },
  { id: 'reports', label: 'Laporan', icon: BarChart3 },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
  onAddTransaction,
}) => {
  const handleClick = (id: string) => {
    if (id === 'add') {
      onAddTransaction();
    } else {
      onTabChange(id);
    }
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {/* Floating pill bar: detached from screen edges, respects safe area */}
      <div className="floating-nav pointer-events-auto mx-auto max-w-md rounded-[2rem]">
        <div className="flex items-end justify-between px-2 pb-2 pt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isCenter = item.id === 'add';

            if (isCenter) {
              return (
                <motion.button
                  key={item.id}
                  onClick={() => handleClick(item.id)}
                  whileTap={pressable.whileTap}
                  transition={pressable.transition}
                  className="group -mt-8 flex min-h-[3.75rem] flex-1 flex-col items-center justify-center"
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border border-line/60 shadow-[0_16px_32px_-10px_rgb(var(--shadow-color)/0.45)] ring-4 ring-cream transition-all duration-200 active:translate-y-0 ${
                      isActive
                        ? 'bg-terracotta -translate-y-0.5'
                        : 'bg-mustard hover:-translate-y-0.5'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-ink'}`} />
                  </div>
                  <span
                    className={`mt-1 text-xs font-bold tracking-normal ${
                      isActive ? 'text-terracotta' : 'text-muted'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.button>
              );
            }

            return (
              <motion.button
                key={item.id}
                onClick={() => handleClick(item.id)}
                whileTap={{ scale: 0.97 }}
                transition={pressable.transition}
                className="group relative flex min-h-[3.75rem] min-w-[3.5rem] flex-1 flex-col items-center justify-center rounded-[1.5rem] px-1 py-2"
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                {/* One shared pill slides to the active tab, so the eye can
                    follow where the selection moved. */}
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="bottom-nav-active-pill"
                    transition={SPRING_SOFT}
                    className="absolute inset-1 rounded-[1.35rem] bg-mustard-soft shadow-soft-sm"
                  />
                )}
                <span className="relative flex h-7 w-10 items-center justify-center">
                  <Icon
                    className={`h-5 w-5 transition-colors duration-200 ${
                      isActive ? 'text-ink' : 'text-muted group-hover:text-ink'
                    }`}
                  />
                </span>
                <span
                  className={`relative mt-0.5 text-xs font-bold tracking-normal transition-colors duration-200 ${
                    isActive ? 'text-ink' : 'text-muted group-hover:text-ink'
                  }`}
                >
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNavigation;
