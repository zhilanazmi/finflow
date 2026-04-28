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
      className: 'from-red-500 to-pink-600',
      onClick: onAddExpense,
    },
    {
      label: 'Tambah Pemasukan',
      icon: TrendingUp,
      className: 'from-emerald-500 to-green-600',
      onClick: onAddIncome,
    },
    {
      label: 'Transfer Dana',
      icon: ArrowRightLeft,
      className: 'from-indigo-500 to-blue-600',
      onClick: onTransfer,
    },
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="flex flex-col items-end gap-3">
        {isOpen && (
          <div className="flex flex-col items-end gap-3">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => handleActionClick(action.onClick)}
                  className="group inline-flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 px-4 py-3 text-sm font-semibold text-slate-700 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white dark:border-slate-700 dark:bg-slate-800/95 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{action.label}</span>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${action.className} shadow-lg`}>
                    <Icon className="w-5 h-5 text-white transition-transform duration-200 group-hover:scale-110" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-all duration-300 ${
            isOpen
              ? 'bg-red-500 hover:bg-red-600'
              : 'bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700'
          }`}
          aria-label="Buka aksi cepat"
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Plus className="w-6 h-6 text-white" />
          )}
        </button>
      </div>
    </div>
  );
};

export default FloatingActionMenu;
