import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { DURATION, EASE_OUT, pressable } from '../lib/motion';

interface ThemeToggleProps {
  className?: string;
}

// Icon shows the mode you switch TO: Sun in dark mode, Moon in light mode,
// matching the Indonesian label so the action is unambiguous.
const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { toggleTheme, isDark } = useTheme();
  const label = isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      {...pressable}
      className={`soft-button flex h-11 w-11 shrink-0 items-center justify-center bg-surface text-ink focus-ring ${className}`}
      title={label}
      aria-label={label}
      aria-pressed={isDark}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          initial={{ opacity: 0, rotate: -30, scale: 0.8 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 30, scale: 0.8 }}
          transition={{ duration: DURATION.micro, ease: EASE_OUT }}
          className="flex items-center justify-center"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
};

export default ThemeToggle;
