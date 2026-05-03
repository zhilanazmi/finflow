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
  { id: 'settings', label: 'Lainnya', icon: Settings },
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
      <div className="bg-[#fff4d6] border-t-[3px] border-[#221f1a]">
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
                    className={`flex h-14 w-14 items-center justify-center rounded-[18px] border-[3px] border-[#221f1a] shadow-[3px_3px_0_0_#221f1a] transition-all duration-200 active:translate-y-[2px] active:shadow-[1px_1px_0_0_#221f1a] ${
                      isActive
                        ? 'bg-[#cb6d51] -translate-y-[2px] shadow-[4px_4px_0_0_#221f1a]'
                        : 'bg-[#f9d66f] hover:-translate-y-[1px]'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-[#221f1a]'}`} />
                  </div>
                  <span
                    className={`mt-1 text-[10px] font-black uppercase tracking-[0.08em] ${
                      isActive ? 'text-[#cb6d51]' : 'text-[#8a7e70]'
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
                  className={`flex h-10 w-10 items-center justify-center rounded-[14px] border-[2.5px] transition-all duration-200 ${
                    isActive
                      ? 'border-[#221f1a] bg-[#221f1a] shadow-[2px_2px_0_0_#cb6d51] -translate-y-[1px]'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-colors duration-200 ${
                      isActive ? 'text-[#fff4d6]' : 'text-[#8a7e70] group-hover:text-[#221f1a]'
                    }`}
                  />
                </div>
                <span
                  className={`mt-0.5 text-[10px] font-black uppercase tracking-[0.08em] transition-colors duration-200 ${
                    isActive ? 'text-[#221f1a]' : 'text-[#8a7e70] group-hover:text-[#221f1a]'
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
