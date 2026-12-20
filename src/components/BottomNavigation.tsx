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
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      {/* Safe area spacer for notched devices */}
      <div className="mx-3 mb-3 rounded-[1.75rem] border border-line/70 bg-surface/95 shadow-soft backdrop-blur">
        <div className="flex items-end justify-around px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isCenter = item.id === 'add';

            if (isCenter) {
              return (
                <button
                  key={item.id}
                  onClick={() => handleClick(item.id)}
                  className="flex flex-col items-center justify-center -mt-5 group"
                  aria-label={item.label}
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border border-line/60 shadow-soft transition-all duration-200 active:translate-y-0 active:shadow-soft-sm ${
                      isActive
                        ? 'bg-terracotta -translate-y-0.5 shadow-soft-sm'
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
                className="flex flex-col items-center justify-center py-2 px-1 min-w-[4rem] group transition-all duration-200"
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[14px] border transition-all duration-200 ${
                    isActive
                      ? 'border-transparent bg-mustard-soft shadow-soft-sm'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-colors duration-200 ${
                      isActive ? 'text-ink' : 'text-muted group-hover:text-ink'
                    }`}
                  />
                </div>
                <span
                  className={`mt-0.5 text-xs font-bold tracking-normal transition-colors duration-200 ${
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
