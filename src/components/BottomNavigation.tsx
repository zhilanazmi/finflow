import React from 'react';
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
                <button
                  key={item.id}
                  onClick={() => handleClick(item.id)}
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
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleClick(item.id)}
                className="group relative flex min-h-[3.75rem] min-w-[3.5rem] flex-1 flex-col items-center justify-center rounded-[1.5rem] px-1 py-2 transition-all duration-200"
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-1 rounded-[1.35rem] transition-all duration-300 ${
                    isActive
                      ? 'scale-100 bg-mustard-soft opacity-100 shadow-soft-sm'
                      : 'scale-90 bg-transparent opacity-0'
                  }`}
                />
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
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNavigation;
