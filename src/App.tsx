import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Menu, LogOut } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { pageVariants } from './lib/motion';
import { useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Sidebar from './components/Sidebar';
import PWAInstallButton from './components/PWAInstallButton';
import Dashboard from './components/Dashboard';
import AccountManager from './components/AccountManager';
import TransactionForm from './components/TransactionForm';
import TransferForm from './components/TransferForm';
import TransactionList from './components/TransactionList';
import Toast from './components/Toast';
import Auth from './components/Auth';
import FloatingActionMenu from './components/FloatingActionMenu';
import BottomNavigation from './components/BottomNavigation';
import ThemeToggle from './components/ThemeToggle';
import { useBudget } from './hooks/useBudget';
import { useParallaxRoot } from './hooks/useParallax';
import { initFinanceDataProvider } from './lib/financeDataProvider';

const Reports = lazy(() => import('./components/Reports'));
const Analytics = lazy(() => import('./components/Analytics'));
const Help = lazy(() => import('./components/Help'));
const Settings = lazy(() => import('./components/Settings'));
const ChatBot = lazy(() => import('./components/ChatBot'));

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactionInitialType, setTransactionInitialType] = useState<'income' | 'expense' | undefined>(undefined);
  const { user, loading, signOut } = useAuth();
  const budgetInstance = useBudget();
  const parallaxRootRef = useParallaxRoot<HTMLDivElement>();
  const mainScrollRef = useRef<HTMLElement>(null);

  // A new tab is a new screen: start at its top instead of inheriting the
  // previous screen's scroll depth.
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  useEffect(() => {
    if (budgetInstance && !budgetInstance.loading) {
      initFinanceDataProvider(budgetInstance);
    }
  }, [budgetInstance, budgetInstance?.loading]);

  const handleTabChange = (tab: string) => {
    if (tab !== 'add') {
      setTransactionInitialType(undefined);
    }
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleOpenTransactionForm = (type: 'income' | 'expense') => {
    setTransactionInitialType(type);
    setActiveTab('add');
    setSidebarOpen(false);
  };

  const handleOpenTransferForm = () => {
    setTransactionInitialType(undefined);
    setActiveTab('transfer');
    setSidebarOpen(false);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  const renderContent = () => {
    const contentMap = {
      dashboard: <Dashboard onNavigate={handleTabChange} />,
      accounts: <AccountManager />,
      add: <TransactionForm onNavigate={handleTabChange} initialType={transactionInitialType} />,
      transfer: <TransferForm />,
      transactions: <TransactionList />,
      reports: <Reports />,
      analytics: <Analytics />,
      help: <Help />,
      settings: <Settings />,
    };

    return contentMap[activeTab as keyof typeof contentMap] || <Dashboard onNavigate={handleTabChange} />;
  };

  const sectionLoader = (
    <div className="soft-panel bg-surface px-6 py-10 text-center max-w-2xl mx-auto">
      <div className="w-14 h-14 mx-auto mb-4 rounded-[18px] border border-line bg-mustard flex items-center justify-center text-2xl font-bold animate-pulse">
        ...
      </div>
      <p className="text-ink font-bold text-lg tracking-normal">Memuat Halaman</p>
      <p className="mt-2 text-sm font-semibold text-muted">Sedang ambil modul layar ini.</p>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="soft-panel bg-mustard px-8 py-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 mx-auto mb-4 rounded-[20px] border border-line bg-surface flex items-center justify-center text-3xl font-bold animate-pulse">
            $$
          </div>
          <p className="text-ink font-bold text-lg tracking-normal">Memuat</p>
          <p className="mt-2 text-sm font-semibold text-muted">Sedang siapkan dashboard.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div
      ref={parallaxRootRef}
      className="relative isolate flex min-h-screen flex-col overflow-x-clip text-ink transition-colors duration-300"
    >
      {/* Parallax background orbs (decorative, transform-only) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="parallax-slow absolute -left-24 -top-24 h-80 w-80 rounded-full bg-mustard/25 blur-3xl" />
        <div className="parallax-mid absolute -right-28 top-1/3 h-96 w-96 rounded-full bg-teal/15 blur-3xl" />
        <div className="parallax-fast absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-terracotta/15 blur-3xl" />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/45 dark:bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex flex-1 gap-4 p-4 md:p-5 lg:p-6">
        <div
          className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out lg:relative lg:inset-auto lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onClose={() => setSidebarOpen(false)}
          />
        </div>

        <div className="flex-1 flex flex-col min-w-0 gap-4">
           <header className="lg:hidden soft-panel bg-mustard-soft px-4 py-4 sticky top-4 z-30">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="soft-button bg-mustard p-3 text-ink focus-ring"
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-ink">FinFlow</h1>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <PWAInstallButton variant="header" />
                <button
                  onClick={signOut}
                  className="soft-button bg-terracotta p-3 text-ink focus-ring"
                  aria-label="Sign out"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            </div>
          </header>

          <main ref={mainScrollRef} data-app-scroll className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <Suspense fallback={sectionLoader}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTab}
                    variants={pageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {renderContent()}
                  </motion.div>
                </AnimatePresence>
              </Suspense>
            </div>
          </main>
        </div>
      </div>

      {user && (
        <FloatingActionMenu
          onAddExpense={() => handleOpenTransactionForm('expense')}
          onAddIncome={() => handleOpenTransactionForm('income')}
          onTransfer={handleOpenTransferForm}
        />
      )}
      {user && (
        <Suspense fallback={null}>
          <ChatBot position="floating" />
        </Suspense>
      )}

      <footer className="px-4 pb-4 md:px-5 lg:px-6">
        <div className="soft-panel bg-mustard-soft px-6 py-4 text-center">
          <p className="text-sm sm:text-base font-bold tracking-normal text-ink">
            Copyright 2025 Zhillan Azmi.
          </p>
          <p className="mt-1 text-xs font-semibold text-muted">Catat & Track Keuangan Anda</p>
        </div>
      </footer>

      {/* Bottom spacing so content clears the floating mobile navigation */}
      <div className="h-[8.5rem] lg:hidden" />

      {user && (
        <BottomNavigation
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onAddTransaction={() => handleOpenTransactionForm('expense')}
        />
      )}

      <Toast />
    </div>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
