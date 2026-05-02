import React from 'react';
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
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'bg-[#e9b44c]' }],
    },
    {
      title: 'Kelola Akun',
      items: [{ id: 'accounts', label: 'Dompet & Rekening', icon: CreditCard, color: 'bg-[#4f7c82]' }],
    },
    {
      title: 'Transaksi',
      items: [
        { id: 'add', label: 'Tambah Transaksi', icon: Plus, color: 'bg-[#87986a]' },
        { id: 'transfer', label: 'Transfer Dana', icon: ArrowRightLeft, color: 'bg-[#d9867c]' },
        { id: 'transactions', label: 'Riwayat Transaksi', icon: Receipt, color: 'bg-[#cb6d51]' },
      ],
    },
    {
      title: 'Analisis',
      items: [
        { id: 'reports', label: 'Laporan', icon: BarChart3, color: 'bg-[#e9b44c]' },
        { id: 'analytics', label: 'Analitik Cerdas', icon: Brain, color: 'bg-[#4f7c82]' },
      ],
    },
    {
      title: 'Bantuan & Pengaturan',
      items: [
        { id: 'help', label: 'Panduan Pengguna', icon: HelpCircle, color: 'bg-[#d9867c]', badge: 'NEW' },
        { id: 'settings', label: 'Pengaturan', icon: Settings, color: 'bg-[#c8b79c]' },
      ],
    },
  ];

  const activeSectionTitle = menuSections.find((section) =>
    section.items.some((item) => item.id === activeTab)
  )?.title;

  return (
    <aside className="w-80 sm:w-72 h-full neo-panel bg-[#fff4d6] flex flex-col m-4 lg:m-0">
      <div className="p-5 sm:p-6 border-b-[3px] border-[#221f1a] flex-shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="neo-card bg-[#f9d66f] p-3 rounded-[20px]">
              <img src="/FinFlowBawah-removebg.png" alt="FinFlow" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#8e5a3c]">Personal Finance</p>
              <h1 className="text-2xl font-black uppercase leading-none text-[#221f1a]">FinFlow</h1>
              <p className="mt-1 text-xs font-semibold text-[#675d51]">Catat & Track Keuangan Anda</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="neo-button lg:hidden bg-[#fff8ea] p-2 text-[#221f1a] focus-ring"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 border-b-[3px] border-[#221f1a] bg-[#f5e8cb] flex-shrink-0">
        <div className="neo-card bg-[#fff8ea] p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-[16px] border-[3px] border-[#221f1a] bg-[#cb6d51] flex items-center justify-center shrink-0">
            <span className="text-[#fff8ea] font-black text-lg">{user?.email?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-black text-[#221f1a] truncate">{user?.email}</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7b6d60]">Pengguna Aktif</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 sm:p-5 overflow-y-auto min-h-0 space-y-5">
        {menuSections.map((section) => (
          <section key={section.title}>
            <div className="mb-3 px-1">
              <p
                className={`text-[11px] font-black uppercase tracking-[0.22em] ${
                  activeSectionTitle === section.title ? 'text-[#cb6d51]' : 'text-[#7b6d60]'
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
                    className={`w-full text-left rounded-[20px] border-[3px] px-4 py-3 transition-all duration-200 focus-ring ${
                      isActive
                        ? 'border-[#221f1a] bg-[#221f1a] text-[#fff4d6] shadow-[6px_6px_0_0_#cb6d51] -translate-y-[2px]'
                        : 'border-[#221f1a] bg-[#fff8ea] text-[#221f1a] shadow-[4px_4px_0_0_#221f1a] hover:-translate-y-[2px] hover:shadow-[6px_6px_0_0_#221f1a]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-[3px] border-[#221f1a] ${
                          isActive ? 'bg-[#fff4d6] text-[#221f1a]' : `${item.color} text-[#221f1a]`
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex-1 text-sm sm:text-[15px] font-black leading-5">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full border-[3px] border-[#221f1a] bg-[#f9d66f] px-2 py-0.5 text-[10px] font-black tracking-[0.18em] text-[#221f1a]">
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

      <div className="p-4 sm:p-5 border-t-[3px] border-[#221f1a] space-y-4 flex-shrink-0">
        <button
          onClick={signOut}
          className="neo-button w-full bg-[#e7896e] px-4 py-4 flex items-center gap-3 text-[#221f1a] font-black focus-ring"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar</span>
        </button>

        <div className="neo-card bg-[#87986a] p-4 text-center text-[#221f1a]">
          <p className="text-xs font-black uppercase tracking-[0.18em]">Aman & Privat</p>
          <p className="mt-1 text-xs font-semibold">Data Anda tersimpan aman.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
