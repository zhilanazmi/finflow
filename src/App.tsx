import { useState, useEffect } from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import Sidebar from './components/Sidebar';
import PWAInstallButton from './components/PWAInstallButton';
import Dashboard from './components/Dashboard';
import AccountManager from './components/AccountManager';
import TransactionForm from './components/TransactionForm';
import TransferForm from './components/TransferForm';
import TransactionList from './components/TransactionList';
import Reports from './components/Reports';
import Analytics from './components/Analytics';
import Help from './components/Help';
import Settings from './components/Settings';
import Toast from './components/Toast';
import Auth from './components/Auth';
import ChatBot from './components/ChatBot';
import FloatingActionMenu from './components/FloatingActionMenu';
import { useBudget } from './hooks/useBudget';
import { initFinanceDataProvider } from './lib/financeDataProvider';

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactionInitialType, setTransactionInitialType] = useState<'income' | 'expense' | undefined>(undefined);
  const { user, loading, signOut } = useAuth();
  const budgetInstance = useBudget();
  
  // Inisialisasi financeDataProvider dengan instance useBudget
  useEffect(() => {
    if (budgetInstance && !budgetInstance.loading) {
      initFinanceDataProvider(budgetInstance);
    }
  }, [budgetInstance, budgetInstance?.loading]);

  // Close sidebar when tab changes on mobile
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

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent body scroll when sidebar is open on mobile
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

  // Show loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Memuat...</p>
        </div>
      </div>
    );
  }



  // Show auth screen if not authenticated
  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex flex-col transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 dark:bg-black/80 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content Container */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <Sidebar 
            activeTab={activeTab} 
            onTabChange={handleTabChange} 
            onClose={() => setSidebarOpen(false)} 
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="lg:hidden glass-effect dark:glass-effect-dark shadow-sm border-b border-white/20 dark:border-slate-700/50 px-4 py-4 sticky top-0 z-30">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-slate-700/50 focus-ring transition-all duration-200 button-press"
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent">
                FinFlow
              </h1>
              <div className="flex items-center space-x-1">
                <PWAInstallButton variant="header" />
                <ThemeToggle />
                <button
                  onClick={signOut}
                  className="p-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 focus-ring transition-all duration-200 button-press"
                  aria-label="Sign out"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
              <div className="slide-in">
                {renderContent()}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Floating ChatBot */}
      {user && (
        <FloatingActionMenu
          onAddExpense={() => handleOpenTransactionForm('expense')}
          onAddIncome={() => handleOpenTransactionForm('income')}
          onTransfer={handleOpenTransferForm}
        />
      )}
      {user && <ChatBot position="floating" />}


      {/* Global Footer */}
      <footer className="glass-effect dark:glass-effect-dark border-t border-white/20 dark:border-slate-700/50 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 mt-auto">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium">
            Copyright 2025 Zhillan Azmi. All Rights Reserved.
          </p>
        </div>
      </footer>

      {/* Toast Container */}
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
