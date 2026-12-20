import React from 'react';
import { motion } from 'framer-motion';
import { SPRING_SOFT } from '../lib/motion';
import {
  LayoutDashboard,
  Plus,
  Receipt,
  BarChart3,
  Settings,
  X,
  LogOut,
  ArrowRightLeft,
  CreditCard,
  Brain,
  HelpCircle,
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
      title: 'Ringkasan',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'bg-mustard-soft' }],
    },
    {
      title: 'Kelola Akun',
      items: [{ id: 'accounts', label: 'Dompet & Rekening', icon: CreditCard, color: 'bg-teal-soft' }],
    },
    {
      title: 'Transaksi',
      items: [
        { id: 'add', label: 'Tambah Transaksi', icon: Plus, color: 'bg-olive-soft' },
        { id: 'transfer', label: 'Transfer Dana', icon: ArrowRightLeft, color: 'bg-rose-soft' },
        { id: 'transactions', label: 'Riwayat Transaksi', icon: Receipt, color: 'bg-terracotta-soft' },
      ],
    },
    {
      title: 'Analisis',
      items: [
        { id: 'reports', label: 'Laporan', icon: BarChart3, color: 'bg-mustard-soft' },
        { id: 'analytics', label: 'Analitik Cerdas', icon: Brain, color: 'bg-teal-soft' },
      ],
    },
    {
      title: 'Bantuan & Pengaturan',
      items: [
        { id: 'help', label: 'Panduan Pengguna', icon: HelpCircle, color: 'bg-rose-soft', badge: 'NEW' },
        { id: 'settings', label: 'Pengaturan', icon: Settings, color: 'bg-surface-soft' },
      ],
    },
  ];

  const activeSectionTitle = menuSections.find((section) =>
    section.items.some((item) => item.id === activeTab)
  )?.title;

  return (
    <aside className="w-80 sm:w-72 h-full soft-panel bg-surface-soft flex flex-col m-4 lg:m-0">
      <div className="p-5 sm:p-6 border-b border-line flex-shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="soft-card shrink-0 bg-mustard p-3 rounded-[20px]">
              <img src="/FinFlowBawah-removebg.png" alt="FinFlow" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Personal Finance</p>
              <h1 className="text-2xl font-bold leading-none text-ink">FinFlow</h1>
              <p className="mt-1 text-xs font-semibold text-muted">Catat & Track Keuangan Anda</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              onClick={onClose}
              className="soft-button lg:hidden bg-surface p-2 text-ink focus-ring"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 border-b border-line bg-surface-soft flex-shrink-0">
        <div className="soft-card bg-surface p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-[16px] border border-line bg-terracotta flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-lg">{user?.email?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink truncate">{user?.email}</p>
            <p className="text-xs font-semibold tracking-normal text-muted">Pengguna Aktif</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 sm:p-5 overflow-y-auto min-h-0 space-y-5">
        {menuSections.map((section) => (
          <section key={section.title}>
            <div className="mb-3 px-1">
              <p
                className={`text-xs font-bold tracking-normal ${
                  activeSectionTitle === section.title ? 'text-terracotta' : 'text-muted'
                }`}
              >
                {section.title}
              </p>
            </div>
            <div className="space-y-3">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative w-full text-left rounded-[20px] border px-4 py-3 transition-colors duration-200 focus-ring ${
                      isActive
                        ? 'border-transparent text-ink'
                        : 'border-transparent bg-transparent text-ink hover:bg-surface hover:shadow-soft-sm'
                    }`}
                  >
                    {/* Shared active background glides between menu items. */}
                    {isActive && (
                      <motion.span
                        aria-hidden="true"
                        layoutId="sidebar-active-pill"
                        transition={SPRING_SOFT}
                        className="absolute inset-0 rounded-[20px] bg-mustard-soft shadow-soft-sm"
                      />
                    )}
                    <div className="relative flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-line ${
                          isActive ? 'bg-mustard text-ink' : `${item.color} text-ink`
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex-1 text-sm sm:text-[15px] font-bold leading-5">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full border border-line bg-mustard px-2 py-0.5 text-xs font-bold tracking-normal text-ink">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="p-4 sm:p-5 border-t border-line space-y-4 flex-shrink-0">
        <button
          onClick={signOut}
          className="soft-button w-full bg-terracotta px-4 py-4 flex items-center gap-3 text-ink font-bold focus-ring"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar</span>
        </button>

        <div className="soft-card bg-olive-soft p-4 text-center text-ink">
          <p className="text-xs font-bold tracking-normal">Aman & Privat</p>
          <p className="mt-1 text-xs font-semibold">Data Anda tersimpan aman.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
