import { useState, useEffect, lazy, Suspense } from 'react';
import { Menu, LogOut } from 'lucide-react';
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
import { useBudget } from './hooks/useBudget';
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
    <div className="neo-panel bg-[#fff8ea] px-6 py-10 text-center max-w-2xl mx-auto">
      <div className="w-14 h-14 mx-auto mb-4 rounded-[18px] border-[3px] border-[#221f1a] bg-[#f9d66f] flex items-center justify-center text-2xl font-black animate-pulse">
        ...
      </div>
      <p className="text-[#221f1a] font-black text-lg uppercase tracking-[0.14em]">Memuat Halaman</p>
      <p className="mt-2 text-sm font-semibold text-[#5f5649]">Sedang ambil modul layar ini.</p>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="neo-panel bg-[#f9d66f] px-8 py-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 mx-auto mb-4 rounded-[20px] border-[3px] border-[#221f1a] bg-[#fff8ea] flex items-center justify-center text-3xl font-black animate-pulse">
            $$
          </div>
          <p className="text-[#221f1a] font-black text-lg uppercase tracking-[0.18em]">Memuat</p>
          <p className="mt-2 text-sm font-semibold text-[#5f5649]">Sedang siapkan dashboard.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen flex flex-col text-[#221f1a] transition-colors duration-300">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#221f1a]/45 lg:hidden"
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
           <header className="lg:hidden neo-panel bg-[#fff1c9] px-4 py-4 sticky top-4 z-30">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="neo-button bg-[#f7d46b] p-3 text-[#221f1a] focus-ring"
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-black uppercase text-[#221f1a]">FinFlow</h1>
              <div className="flex items-center gap-2">
                <PWAInstallButton variant="header" />
                <button
                  onClick={signOut}
                  className="neo-button bg-[#e7896e] p-3 text-[#221f1a] focus-ring"
                  aria-label="Sign out"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <Suspense fallback={sectionLoader}>
                <div className="slide-in">{renderContent()}</div>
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
        <div className="neo-panel bg-[#fff1c9] px-6 py-4 text-center">
          <p className="text-sm sm:text-base font-black uppercase tracking-[0.12em] text-[#221f1a]">
            Copyright 2025 Zhillan Azmi.
          </p>
          <p className="mt-1 text-xs font-semibold text-[#6f6659]">Catat & Track Keuangan Anda</p>
        </div>
      </footer>

      {/* Bottom spacing for mobile bottom navigation */}
      <div className="h-24 lg:hidden" />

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
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
