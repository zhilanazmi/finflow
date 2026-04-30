import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

interface PWAInstallButtonProps {
  variant?: 'banner' | 'sidebar';
}

const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'banner' }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isVisible, setIsVisible] = useState(variant === 'sidebar');
  const [isInstalling, setIsInstalling] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [canInstallPrompt, setCanInstallPrompt] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIosStandalone = 'standalone' in window.navigator && (window.navigator as Navigator & { standalone?: boolean }).standalone;
      setIsInstalled(Boolean(isStandalone || isIosStandalone));
    };

    const ua = window.navigator.userAgent.toLowerCase();
    const isiOSDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(isiOSDevice);
    checkInstalled();

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setCanInstallPrompt(true);
      setIsVisible(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setCanInstallPrompt(false);
      setIsVisible(false);
      showToast('FinFlow berhasil diinstal', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [showToast]);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      if (isIOS) {
        showToast('Di iPhone/iPad: buka Share lalu pilih Add to Home Screen', 'info', 5000);
      } else {
        showToast('Gunakan menu browser lalu pilih Install App / Add to Home Screen', 'info', 5000);
      }
      return;
    }

    try {
      setIsInstalling(true);
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === 'accepted') {
        setIsVisible(false);
      } else {
        showToast('Instalasi dibatalkan', 'info');
      }

      setDeferredPrompt(null);
    } catch (error) {
      console.error('PWA install error:', error);
      showToast('Gagal memulai instalasi aplikasi', 'error');
    } finally {
      setIsInstalling(false);
    }
  };

  if (isInstalled || !isVisible) return null;

  if (variant === 'sidebar') {
    return (
      <div className="p-3 sm:p-4 lg:p-6 border-t border-white/20 dark:border-slate-700/50 fade-in">
        <div className="rounded-3xl border border-emerald-200/70 dark:border-emerald-500/30 bg-gradient-to-br from-emerald-50/90 via-white/90 to-blue-50/90 dark:from-emerald-500/10 dark:via-slate-800/90 dark:to-blue-500/10 p-4 shadow-lg backdrop-blur-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-lg">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Install FinFlow</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {canInstallPrompt
                    ? 'Aplikasi siap di-install dari browser ini.'
                    : isIOS
                      ? 'Di iPhone/iPad, install via Share > Add to Home Screen.'
                      : 'Kalau tombol install browser belum muncul, pakai menu browser.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-700 focus-ring transition-colors"
              aria-label="Tutup install aplikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleInstall}
            disabled={isInstalling}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Download className="w-4 h-4" />
            {isInstalling ? 'Memproses...' : canInstallPrompt ? 'Install Aplikasi' : 'Cara Install'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-effect dark:glass-effect-dark border border-emerald-200/70 dark:border-emerald-500/30 rounded-3xl p-4 sm:p-5 shadow-xl fade-in mb-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-lg">
          <Smartphone className="w-6 h-6 text-white" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                Install FinFlow
              </h3>
              <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Pasang aplikasi ini di perangkat Anda untuk akses lebih cepat seperti app native.
              </p>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus-ring transition-colors"
              aria-label="Tutup banner install aplikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleInstall}
              disabled={isInstalling}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Download className="w-5 h-5" />
              {isInstalling ? 'Memproses...' : 'Install Aplikasi'}
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Nanti Saja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallButton;
