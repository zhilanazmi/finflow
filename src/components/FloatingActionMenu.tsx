import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { popVariants, pressable, staggerContainer } from '../lib/motion';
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
      className: 'bg-terracotta',
      panel: 'bg-terracotta-soft',
      onClick: onAddExpense,
    },
    {
      label: 'Tambah Pemasukan',
      icon: TrendingUp,
      className: 'bg-olive',
      panel: 'bg-olive-soft',
      onClick: onAddIncome,
    },
    {
      label: 'Transfer Dana',
      icon: ArrowRightLeft,
      className: 'bg-teal',
      panel: 'bg-teal-soft',
      onClick: onTransfer,
    },
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-[8.25rem] right-4 z-50 sm:right-6 lg:bottom-6">
      <div className="flex flex-col items-end gap-3">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="fab-actions"
              className="flex flex-col items-end gap-3"
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <motion.button
                    key={action.label}
                    variants={popVariants}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleActionClick(action.onClick)}
                    className={`group inline-flex origin-bottom-right items-center gap-3 rounded-[18px] border border-line ${action.panel} px-4 py-3 text-sm font-bold text-ink shadow-soft-sm`}
                  >
                    <span>{action.label}</span>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-[14px] border border-line ${action.className}`}>
                      <Icon className="w-5 h-5 text-white" />
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setIsOpen((prev) => !prev)}
          whileTap={pressable.whileTap}
          transition={pressable.transition}
          className={`flex h-14 w-14 items-center justify-center rounded-full border border-line shadow-soft-sm transition-colors duration-200 ${isOpen ? 'bg-terracotta' : 'bg-mustard'}`}
          aria-label="Buka aksi cepat"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="w-6 h-6 text-white" /> : <Plus className="w-6 h-6 text-ink" />}
        </motion.button>
      </div>
    </div>
  );
};

export default FloatingActionMenu;
