import React from 'react';
import { 
  LayoutDashboard, 
  Plus, 
  Receipt, 
  BarChart3, 
  Settings,
  Wallet,
  X,
  LogOut,
  ArrowRightLeft,
  CreditCard,
  Brain,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from './ThemeToggle';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onClose: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badge?: string;
}

interface MenuSection {
  title: string;
  items: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, onClose }) => {
  const { user, signOut } = useAuth();
  
  const menuSections: MenuSection[] = [
    {
      title: "Ringkasan",
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'from-blue-500 to-indigo-600' },
      ]
    },
    {
      title: "Kelola Akun",
      items: [
        { id: 'accounts', label: 'Dompet & Rekening', icon: CreditCard, color: 'from-indigo-500 to-purple-600' },
      ]
    },
    {
      title: "Transaksi",
      items: [
        { id: 'add', label: 'Tambah Transaksi', icon: Plus, color: 'from-emerald-500 to-green-600' },
        { id: 'transfer', label: 'Transfer Dana', icon: ArrowRightLeft, color: 'from-purple-500 to-pink-600' },
        { id: 'transactions', label: 'Riwayat Transaksi', icon: Receipt, color: 'from-pink-500 to-rose-600' },
      ]
    },
    {
      title: "Analisis",
      items: [
        { id: 'reports', label: 'Laporan', icon: BarChart3, color: 'from-orange-500 to-red-600' },
        { id: 'analytics', label: 'Analitik Cerdas', icon: Brain, color: 'from-indigo-500 to-purple-600' },
      ]
    },
    {
      title: "Bantuan & Pengaturan",
      items: [
        { id: 'help', label: 'Panduan Pengguna', icon: HelpCircle, color: 'from-cyan-500 to-blue-600', badge: 'NEW' },
        { id: 'settings', label: 'Pengaturan', icon: Settings, color: 'from-slate-500 to-gray-600' },
      ]
    }
  ];

  const activeSectionTitle = menuSections.find((section) =>
    section.items.some((item) => item.id === activeTab)
  )?.title;

  return (
    <div className="w-80 sm:w-72 glass-effect dark:glass-effect-dark shadow-2xl lg:shadow-xl border-r border-white/20 dark:border-slate-700/50 flex flex-col h-full">
      {/* Header - Reduced padding on mobile */}
      <div className="p-4 sm:p-6 lg:p-8 border-b border-white/20 dark:border-slate-700/50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="p-2 sm:p-3 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl shadow-lg relative overflow-hidden">
              <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-white relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent">
                FinFlow
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">Catat keuangan dengan mudah</p>
            </div>
          </div>
          
          {/* Close button for mobile */}
          <button
            onClick={onClose}
            className="lg:hidden p-2 sm:p-3 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-700/50 focus-ring transition-all duration-200 button-press"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      </div>

      {/* User Info - Reduced padding on mobile */}
      <div className="p-3 sm:p-4 lg:p-6 border-b border-white/20 dark:border-slate-700/50 bg-gradient-to-r from-slate-50/50 to-blue-50/50 dark:from-slate-800/50 dark:to-slate-700/50 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm sm:text-lg">
              {user?.email?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
              {user?.email}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pengguna Aktif</p>
          </div>
        </div>
      </div>

      {/* Navigation - This is the main scrollable area */}
      <nav className="flex-1 p-3 sm:p-4 lg:p-6 overflow-y-auto min-h-0">
        {menuSections.map((section, sectionIndex) => (
          <div
            key={section.title}
            className={`py-3 first:pt-0 last:pb-0 ${
              sectionIndex !== menuSections.length - 1
                ? 'border-b border-slate-200/70 dark:border-slate-700/60'
                : ''
            }`}
          >
            {/* Section Header */}
            <div className="px-2 sm:px-3 pb-3">
              <h3 className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.24em] ${
                activeSectionTitle === section.title
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}>
                {section.title}
              </h3>
              <div className={`mt-2 h-px bg-gradient-to-r ${
                activeSectionTitle === section.title
                  ? 'from-emerald-300 via-blue-200 to-transparent dark:from-emerald-500/70 dark:via-blue-400/40 dark:to-transparent'
                  : 'from-slate-200 to-transparent dark:from-slate-600 dark:to-transparent'
              }`} />
            </div>
            
            {/* Section Items */}
            <div className="space-y-2">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const globalIndex = sectionIndex * 10 + itemIndex; // For animation delay
                
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl text-left transition-all duration-300 focus-ring button-press group ${
                      isActive 
                        ? 'bg-gradient-to-r from-emerald-500/12 via-blue-500/10 to-cyan-500/5 dark:from-emerald-500/20 dark:via-blue-500/16 dark:to-cyan-500/10 text-slate-800 dark:text-slate-100 shadow-lg border border-emerald-200/70 dark:border-emerald-500/30 backdrop-blur-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/40 hover:text-slate-800 dark:hover:text-slate-100 border border-transparent hover:border-white/40 dark:hover:border-slate-600/40'
                    }`}
                    style={{ animationDelay: `${globalIndex * 50}ms` }}
                  >
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                      isActive 
                        ? `bg-gradient-to-br ${item.color} shadow-lg` 
                        : 'bg-slate-100 dark:bg-slate-700 group-hover:bg-white dark:group-hover:bg-slate-600'
                    }`}>
                      <Icon className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-slate-600 dark:text-slate-300 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                      }`} />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="flex-1 text-sm font-semibold leading-5 sm:text-base">{item.label}</span>
                      {item.badge && (
                        <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] ${
                          isActive
                            ? 'bg-white/80 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-200'
                            : 'bg-gradient-to-r from-red-500 to-pink-600 text-white pulse-ring'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <div className="flex shrink-0 items-center">
                        <div className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-blue-500 shadow-[0_0_0_4px_rgba(16,185,129,0.16)]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom section - Compact on mobile */}
      <div className="flex-shrink-0">
        {/* Sign Out Button */}
        <div className="p-3 sm:p-4 lg:p-6 border-t border-white/20 dark:border-slate-700/50">
          <button
            onClick={signOut}
            className="w-full flex items-center space-x-3 sm:space-x-4 px-4 sm:px-6 py-3 sm:py-4 rounded-2xl text-left transition-all duration-300 focus-ring button-press group text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 border border-transparent hover:border-red-200 dark:hover:border-red-700"
          >
            <div className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-slate-700 group-hover:bg-red-100 dark:group-hover:bg-red-900/30 transition-all duration-300">
              <LogOut className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600 dark:text-slate-300 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-300" />
            </div>
            <span className="font-semibold text-sm sm:text-lg">Keluar</span>
          </button>
        </div>

        {/* Theme Toggle - Compact layout for mobile */}
        <div className="p-3 sm:p-4 lg:p-6 border-t border-white/20 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">Tema</span>
            <ThemeToggle />
          </div>
        </div>

        {/* Footer - Compact on mobile */}
        <div className="p-3 sm:p-4 lg:p-6 border-t border-white/20 dark:border-slate-700/50">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-1 sm:mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 pulse-ring" />
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">Aman & Privat</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Data Anda tersimpan dengan aman
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
