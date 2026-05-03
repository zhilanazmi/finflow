import React, { useState } from 'react';
import { Plus, X, TrendingDown, TrendingUp, ArrowRightLeft } from 'lucide-react';

interface FloatingActionMenuProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
  onTransfer: () => void;
}

export const FloatingActionMenu: React.FC<FloatingActionMenuProps> = ({
  onAddExpense,
  onAddIncome,
  onTransfer,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      label: 'Tambah Pengeluaran',
      icon: TrendingDown,
      className: 'bg-[#cb6d51]',
      panel: 'bg-[#f2c1af]',
      onClick: onAddExpense,
    },
    {
      label: 'Tambah Pemasukan',
      icon: TrendingUp,
      className: 'bg-[#87986a]',
      panel: 'bg-[#dfe8c9]',
      onClick: onAddIncome,
    },
    {
      label: 'Transfer Dana',
      icon: ArrowRightLeft,
      className: 'bg-[#4f7c82]',
      panel: 'bg-[#d7e6df]',
      onClick: onTransfer,
    },
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-28 lg:bottom-6 right-6 z-50">
      <div className="flex flex-col items-end gap-3">
        {isOpen && (
          <div className="flex flex-col items-end gap-3">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => handleActionClick(action.onClick)}
                  className={`group inline-flex items-center gap-3 rounded-[18px] border-[3px] border-[#221f1a] ${action.panel} px-4 py-3 text-sm font-black uppercase text-[#221f1a] shadow-[4px_4px_0_0_#221f1a] transition-all duration-200 hover:-translate-y-[1px]`}
                >
                  <span>{action.label}</span>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-[14px] border-[3px] border-[#221f1a] ${action.className}`}>
                    <Icon className="w-5 h-5 text-white transition-transform duration-200 group-hover:scale-110" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#221f1a] shadow-[4px_4px_0_0_#221f1a] transition-all duration-300 ${isOpen ? 'bg-[#cb6d51]' : 'bg-[#f9d66f]'}`}
          aria-label="Buka aksi cepat"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="w-6 h-6 text-white" /> : <Plus className="w-6 h-6 text-[#221f1a]" />}
        </button>
      </div>
    </div>
  );
};

export default FloatingActionMenu;
