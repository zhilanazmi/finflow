import React from 'react';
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
        return 'bg-[#dfe8c9] text-[#221f1a]';
      case 'error':
        return 'bg-[#f2c1af] text-[#221f1a]';
      case 'warning':
        return 'bg-[#f9d66f] text-[#221f1a]';
      case 'info':
      default:
        return 'bg-[#d7e6df] text-[#221f1a]';
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-[calc(100vw-2rem)] sm:w-full">
      {toasts.map((toast, index) => (
        <div
          key={toast.id}
          className={`neo-card border-[3px] border-[#221f1a] flex items-start gap-3 p-4 shadow-none transition-all duration-300 slide-in ${getToastStyles(toast.type)}`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex-shrink-0 mt-0.5">{getToastIcon(toast.type)}</div>
          <div className="flex-1 min-w-0">
            <p className="font-black uppercase text-sm tracking-[0.06em] leading-snug">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="neo-button flex-shrink-0 bg-[#fff8ea] p-1.5 text-[#221f1a] focus-ring"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toast;
