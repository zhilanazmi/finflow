import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { popVariants } from '../lib/motion';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToast, ToastType } from '../contexts/ToastContext';

const Toast: React.FC = () => {
  const { toasts, removeToast } = useToast();

  const getToastIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      case 'error':
        return <XCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5" />;
      case 'info':
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'bg-olive-soft text-ink';
      case 'error':
        return 'bg-terracotta-soft text-ink';
      case 'warning':
        return 'bg-mustard text-ink';
      case 'info':
      default:
        return 'bg-teal-soft text-ink';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-[calc(100vw-2rem)] sm:w-full" aria-live="polite">
      <AnimatePresence>
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          layout
          variants={popVariants}
          initial="hidden"
          animate="show"
          exit="exit"
          className={`soft-card border border-line flex origin-top-right items-start gap-3 p-4 shadow-none ${getToastStyles(toast.type)}`}
        >
          <div className="flex-shrink-0 mt-0.5">{getToastIcon(toast.type)}</div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm tracking-normal leading-snug">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="soft-button flex-shrink-0 bg-surface p-1.5 text-ink focus-ring"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
