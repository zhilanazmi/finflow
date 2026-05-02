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
    <div className="fixed inset-0 z-[70] bg-[#221f1a]/60">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <div className="neo-panel bg-[#fff8ea] relative w-full max-w-md p-4 sm:p-6 fade-in max-h-[calc(100dvh-2rem)] sm:max-h-[min(720px,calc(100dvh-3rem))] overflow-y-auto">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="neo-card bg-[#4f7c82] p-3 rounded-[18px]">
                {isIOS ? <Share2 className="h-6 w-6 text-white" /> : <Smartphone className="h-6 w-6 text-white" />}
              </div>
              <div>
                <h3 className="text-lg font-black uppercase text-[#221f1a]">Cara Install FinFlow</h3>
                <p className="text-sm font-semibold text-[#5f5649]">Tambahkan FinFlow ke home screen</p>
              </div>
            </div>
            <button onClick={() => setShowGuideModal(false)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring" aria-label="Tutup panduan install">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {isIOS ? (
              <>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">1. Buka menu Share</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Tekan ikon <span className="font-black">Share</span> di Safari.</p></div>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">2. Pilih Add to Home Screen</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Scroll menu lalu pilih <span className="font-black">Add to Home Screen</span>.</p></div>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">3. Konfirmasi</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Tekan <span className="font-black">Add</span> agar FinFlow muncul di layar utama.</p></div>
              </>
            ) : (
              <>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">1. Buka menu browser</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Tekan ikon <span className="font-black">⋮</span> atau menu di Chrome/Edge.</p></div>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">2. Pilih Install App</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Cari opsi <span className="font-black">Install App</span> atau <span className="font-black">Add to Home Screen</span>.</p></div>
                <div className="neo-card bg-[#fff4d6] p-4"><p className="text-sm font-black uppercase text-[#221f1a]">3. Konfirmasi instalasi</p><p className="mt-1 text-sm font-semibold text-[#5f5649]">Setujui prompt instalasi agar FinFlow terpasang seperti aplikasi.</p></div>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-[#fff8ea] pt-3">
            {!canInstallPrompt && (
              <button
                onClick={() => {
                  setShowGuideModal(false);
                  showToast('Gunakan menu browser untuk install FinFlow', 'info', 4000);
                }}
                className="neo-button inline-flex flex-1 items-center justify-center bg-[#f5e8cb] px-4 py-3 text-sm font-black uppercase text-[#221f1a]"
              >
                Mengerti
              </button>
            )}
            <button onClick={() => setShowGuideModal(false)} className="neo-button inline-flex flex-1 items-center justify-center bg-[#4f7c82] px-4 py-3 text-sm font-black uppercase text-white">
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
          className="neo-button inline-flex items-center justify-center gap-2 bg-[#4f7c82] px-3 py-3 text-sm font-black uppercase text-white disabled:cursor-not-allowed disabled:opacity-70"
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
        <div className="p-3 sm:p-4 lg:p-6 border-t-[3px] border-[#221f1a] fade-in">
          <div className="neo-panel bg-[#fff4d6] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="neo-card bg-[#4f7c82] p-3 rounded-[18px]"><Smartphone className="w-5 h-5 text-white" /></div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black uppercase text-[#221f1a]">Install FinFlow</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5f5649] font-semibold">{canInstallPrompt ? 'Aplikasi siap di-install dari browser ini.' : isIOS ? 'Di iPhone/iPad, install via Share > Add to Home Screen.' : 'Kalau tombol install belum muncul, pakai menu browser.'}</p>
                </div>
              </div>
              <button onClick={() => setIsVisible(false)} className="neo-button bg-[#f2c1af] p-1.5 text-[#221f1a] focus-ring" aria-label="Tutup install aplikasi">
                <X className="w-4 h-4" />
              </button>
            </div>

            <button onClick={handleInstall} disabled={isInstalling} className="neo-button mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#cb6d51] px-4 py-3 text-sm font-black uppercase text-white disabled:cursor-not-allowed disabled:opacity-70">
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
      <div className="neo-panel bg-[#fff4d6] p-4 sm:p-5 fade-in mb-6">
        <div className="flex items-start gap-4">
          <div className="neo-card bg-[#4f7c82] p-3 rounded-[18px]"><Smartphone className="w-6 h-6 text-white" /></div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black uppercase text-[#221f1a]">Install FinFlow</h3>
                <p className="mt-1 text-sm sm:text-base text-[#5f5649] leading-relaxed font-semibold">Pasang aplikasi ini di perangkat Anda untuk akses lebih cepat seperti app native.</p>
              </div>
              <button onClick={() => setIsVisible(false)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring" aria-label="Tutup banner install aplikasi">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <button onClick={handleInstall} disabled={isInstalling} className="neo-button inline-flex items-center justify-center gap-2 bg-[#4f7c82] px-4 py-3 text-sm sm:text-base font-black uppercase text-white disabled:cursor-not-allowed disabled:opacity-70">
                <Download className="w-5 h-5" />
                {isInstalling ? 'Memproses...' : 'Install Aplikasi'}
              </button>
              <button onClick={() => setIsVisible(false)} className="neo-button inline-flex items-center justify-center bg-[#f5e8cb] px-4 py-3 text-sm sm:text-base font-black uppercase text-[#221f1a]">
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
