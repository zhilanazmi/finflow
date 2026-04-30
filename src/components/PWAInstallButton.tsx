import React, { useEffect, useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

interface PWAInstallButtonProps {
  variant?: 'banner' | 'sidebar' | 'header';
}

const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'banner' }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isVisible, setIsVisible] = useState(variant === 'sidebar' || variant === 'header');
  const [isInstalling, setIsInstalling] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [canInstallPrompt, setCanInstallPrompt] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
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
      setShowGuideModal(true);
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

  const installGuideModal = showGuideModal ? (
    <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <div className="glass-effect dark:glass-effect-dark relative w-full max-w-md rounded-3xl border border-white/20 p-4 sm:p-6 shadow-2xl fade-in max-h-[calc(100dvh-2rem)] sm:max-h-[min(720px,calc(100dvh-3rem))] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-lg">
              {isIOS ? <Share2 className="h-6 w-6 text-white" /> : <Smartphone className="h-6 w-6 text-white" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Cara install FinFlow</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">Tambahkan FinFlow ke home screen anda</p>
            </div>
          </div>
          <button
            onClick={() => setShowGuideModal(false)}
            className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 focus-ring"
            aria-label="Tutup panduan install"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {isIOS ? (
            <>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">1. Buka menu Share</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tekan ikon <span className="font-semibold">Share</span> di Safari.</p>
              </div>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">2. Pilih Add to Home Screen</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Scroll menu lalu pilih <span className="font-semibold">Add to Home Screen</span>.</p>
              </div>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">3. Konfirmasi</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tekan <span className="font-semibold">Add</span> agar FinFlow muncul di layar utama.</p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">1. Buka menu browser</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tekan ikon <span className="font-semibold">⋮</span> atau menu di Chrome/Edge.</p>
              </div>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">2. Pilih Install App</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Cari opsi <span className="font-semibold">Install App</span> atau <span className="font-semibold">Add to Home Screen</span>.</p>
              </div>
              <div className="rounded-2xl bg-slate-50/90 p-4 dark:bg-slate-800/70">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">3. Konfirmasi instalasi</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Setujui prompt instalasi agar FinFlow terpasang seperti aplikasi.</p>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-white/95 dark:bg-slate-900/95 pt-3">
          {!canInstallPrompt && (
            <button
              onClick={() => {
                setShowGuideModal(false);
                showToast('Gunakan menu browser untuk install FinFlow', 'info', 4000);
              }}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Mengerti
            </button>
          )}
          <button
            onClick={() => setShowGuideModal(false)}
            className="inline-flex flex-1 items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20"
          >
            Tutup
          </button>
        </div>
        </div>
      </div>
    </div>
  ) : null;

  if (variant === 'header') {
    return (
      <>
        <button
          onClick={handleInstall}
          disabled={isInstalling}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          aria-label={canInstallPrompt ? 'Install aplikasi FinFlow' : 'Lihat cara install aplikasi FinFlow'}
          title={canInstallPrompt ? 'Install aplikasi' : 'Cara install aplikasi'}
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">{isInstalling ? 'Memproses...' : canInstallPrompt ? 'Install App' : 'Cara Install'}</span>
        </button>
        {installGuideModal}
      </>
    );
  }

  if (variant === 'sidebar') {
    return (
      <>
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
        {installGuideModal}
      </>
    );
  }

  return (
    <>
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
      {installGuideModal}
    </>
  );
};

export default PWAInstallButton;
