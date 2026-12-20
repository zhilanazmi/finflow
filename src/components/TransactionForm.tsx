import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  Calendar,
  Tag,
  FileText,
  Wallet,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  History,
  Home,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { Transaction } from '../types';
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from '../utils/dateUtils';

interface TransactionFormProps {
  onNavigate?: (tab: string) => void;
  initialType?: 'income' | 'expense';
  initialTemplate?: {
    type: 'income' | 'expense';
    amount?: number;
    category: string;
    description: string;
    accountId?: string;
  };
}

interface SavedSummary {
  id?: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  accountName: string;
  date: string;
}

const LAST_ACCOUNT_KEY = 'finflow:lastAccountId';
const QUICK_AMOUNTS = [10000, 20000, 50000, 100000, 500000];
const todayString = () => new Date().toISOString().split('T')[0];

const TransactionForm: React.FC<TransactionFormProps> = ({ onNavigate, initialType = 'expense', initialTemplate }) => {
  const { addTransaction, deleteTransaction, categories, incomeCategories, accounts } = useBudget();
  const { showToast } = useToast();

  const [formData, setFormData] = useState(() => ({
    type: initialTemplate?.type ?? initialType,
    amount: initialTemplate?.amount ? initialTemplate.amount.toString() : '',
    category: initialTemplate?.category ?? '',
    description: initialTemplate?.description ?? '',
    date: todayString(),
    accountId: initialTemplate?.accountId ?? '',
  }));
  const [displayAmount, setDisplayAmount] = useState(
    initialTemplate?.amount ? formatNumberWithDots(initialTemplate.amount.toString()) : ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<SavedSummary | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  // Preselect last-used account (or first) once accounts are available.
  useEffect(() => {
    if (accounts.length === 0) return;
    setFormData((prev) => {
      if (prev.accountId && accounts.some((acc) => acc.id === prev.accountId)) return prev;
      let lastUsed: string | null = null;
      try {
        lastUsed = localStorage.getItem(LAST_ACCOUNT_KEY);
      } catch {
        lastUsed = null;
      }
      const preferred = accounts.find((acc) => acc.id === lastUsed) ?? accounts[0];
      return { ...prev, accountId: preferred.id };
    });
  }, [accounts]);

  useEffect(() => {
    if (saved) successHeadingRef.current?.focus();
  }, [saved]);

  const availableCategories = formData.type === 'income' ? incomeCategories : categories;
  const selectedAccount = accounts.find((acc) => acc.id === formData.accountId);
  const parsedAmount = formData.amount ? parseFloat(parseFormattedNumber(formData.amount)) : NaN;
  const insufficientBalance =
    formData.type === 'expense' &&
    selectedAccount !== undefined &&
    !Number.isNaN(parsedAmount) &&
    parsedAmount > selectedAccount.balance;

  const setAmount = (value: string) => {
    const formatted = formatNumberWithDots(value);
    setDisplayAmount(formatted);
    setFormData((prev) => ({ ...prev, amount: formatted }));
    setErrors((prev) => ({ ...prev, amount: '' }));
  };

  const switchType = (type: 'income' | 'expense') => {
    // Keep the selected account; only the category list changes with type.
    setFormData((prev) => ({ ...prev, type, category: '' }));
    setErrors((prev) => ({ ...prev, category: '' }));
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!formData.amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      next.amount = 'Isi jumlah lebih dari nol.';
    }
    if (!formData.category) next.category = 'Pilih kategori dulu.';
    if (!formData.accountId) next.accountId = 'Pilih dompet/rekening dulu.';
    if (insufficientBalance && selectedAccount) {
      next.accountId = `Saldo ${selectedAccount.name} (${formatCurrency(selectedAccount.balance)}) tidak cukup untuk pengeluaran ini.`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const description = formData.description.trim() || formData.category;
      const transaction: Omit<Transaction, 'id' | 'createdAt'> = {
        type: formData.type,
        amount: parsedAmount,
        category: formData.category,
        description,
        date: formData.date,
        accountId: formData.accountId,
      };
      const created = await addTransaction(transaction);
      try {
        localStorage.setItem(LAST_ACCOUNT_KEY, formData.accountId);
      } catch {
        // localStorage may be unavailable; defaulting is best-effort.
      }
      setSaved({
        id: created?.id,
        type: formData.type,
        amount: parsedAmount,
        category: formData.category,
        description,
        accountName: selectedAccount?.name ?? 'Akun',
        date: formData.date,
      });
      showToast(`${formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} berhasil ditambahkan!`, 'success');
    } catch {
      showToast('Gagal menambahkan transaksi. Silakan coba lagi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddAnother = () => {
    setSaved(null);
    setErrors({});
    setDetailOpen(false);
    setDisplayAmount('');
    setFormData((prev) => ({
      ...prev,
      amount: '',
      category: '',
      description: '',
      date: todayString(),
    }));
    requestAnimationFrame(() => amountRef.current?.focus());
  };

  const handleUndo = async () => {
    if (!saved?.id) return;
    try {
      await deleteTransaction(saved.id);
      showToast('Transaksi dibatalkan.', 'success');
      handleAddAnother();
    } catch {
      showToast('Gagal membatalkan transaksi. Hapus manual dari Riwayat.', 'error');
    }
  };

  const inputBase =
    'soft-input w-full px-5 py-4 text-base font-bold text-ink placeholder:text-muted focus:outline-none';

  const header = (
    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-start gap-4">
        <div className="soft-card bg-mustard p-4 rounded-[22px]">
          <Plus className="w-8 h-8 text-ink" />
        </div>
        <div>
          <p className="text-xs font-bold tracking-normal text-terracotta-deep">Catat Cepat</p>
          <h2 className="text-3xl sm:text-4xl font-bold leading-none text-ink">Tambah Transaksi</h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base font-semibold text-muted">
            Mulai dari jumlah, pilih kategori, lalu simpan. Detail lain boleh menyusul.
          </p>
        </div>
      </div>
      {onNavigate && (
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="soft-button min-h-[44px] bg-teal px-5 py-3 text-white font-bold tracking-normal focus-ring flex items-center gap-2 self-start"
          title="Buka Panduan Cara Tambah Transaksi"
        >
          <HelpCircle className="w-5 h-5" />
          Panduan
        </button>
      )}
    </div>
  );

  if (accounts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="soft-panel bg-surface-soft p-6 sm:p-8 lg:p-10 slide-in">
          {header}
          <div className="soft-card bg-surface p-6 sm:p-8 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[24px] border border-line bg-mustard-soft">
              <Wallet className="w-10 h-10 text-ink" />
            </div>
            <h3 className="text-2xl font-bold text-ink">Buat dompet dulu, baru catat transaksi</h3>
            <p className="mx-auto mt-2 max-w-md font-semibold text-muted">
              Transaksi perlu dompet/rekening sebagai sumber atau tujuan uang. Buat satu dompet, isi saldo awalnya, lalu
              kembali ke sini untuk transaksi pertama.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onNavigate?.('accounts')}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-terracotta px-6 py-3 font-bold text-white"
              >
                <Wallet className="w-5 h-5" />
                Buat dompet pertama
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('dashboard')}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-surface px-6 py-3 font-bold text-ink"
              >
                <Home className="w-5 h-5" />
                Ke Beranda
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (saved) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="soft-panel bg-surface-soft p-6 sm:p-8 lg:p-10 slide-in">
          {header}
          <div className="soft-card bg-olive-soft p-6 sm:p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-olive-deep" aria-hidden="true" />
            <h3 ref={successHeadingRef} tabIndex={-1} className="text-2xl sm:text-3xl font-bold text-ink focus:outline-none">
              {saved.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} tersimpan
            </h3>
            <p className="mt-3 text-3xl font-bold tabular-nums text-ink">
              {saved.type === 'income' ? '+' : '-'}
              {formatCurrency(saved.amount)}
            </p>
            <p className="mt-2 font-semibold text-muted">
              {saved.description} · {saved.category} · {saved.accountName}
              {saved.date !== todayString() ? ` · ${saved.date}` : ' · Hari ini'}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => onNavigate?.('transactions')}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-teal px-6 py-3 font-bold text-white"
              >
                <History className="w-5 h-5" />
                Lihat Riwayat
              </button>
              <button
                type="button"
                onClick={handleAddAnother}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-mustard px-6 py-3 font-bold text-ink"
              >
                <RotateCcw className="w-5 h-5" />
                Tambah Lagi
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('dashboard')}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-surface px-6 py-3 font-bold text-ink"
              >
                <Home className="w-5 h-5" />
                Ke Beranda
              </button>
              {saved.id && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-surface px-6 py-3 font-bold text-terracotta-deep"
                >
                  <Undo2 className="w-5 h-5" />
                  Urungkan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="soft-panel bg-surface-soft p-6 sm:p-8 lg:p-10 slide-in">
        {header}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Type toggle */}
          <div className="soft-card bg-surface-soft p-5 sm:p-6 fade-in">
            <span className="block text-sm font-bold tracking-normal text-muted mb-4">Jenis Transaksi</span>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                aria-pressed={formData.type === 'expense'}
                onClick={() => switchType('expense')}
                className={`min-h-[44px] rounded-[20px] border px-4 py-4 text-left transition-all duration-200 focus-ring ${
                  formData.type === 'expense'
                    ? 'border-line bg-terracotta text-white shadow-soft-sm -translate-y-0.5'
                    : 'border-line bg-surface text-ink shadow-soft-sm hover:-translate-y-0.5'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Minus className="w-6 h-6 shrink-0" />
                  <span>
                    <span className="block text-base sm:text-lg font-bold">Pengeluaran</span>
                    <span className="block text-sm font-semibold opacity-90">Uang keluar</span>
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-pressed={formData.type === 'income'}
                onClick={() => switchType('income')}
                className={`min-h-[44px] rounded-[20px] border px-4 py-4 text-left transition-all duration-200 focus-ring ${
                  formData.type === 'income'
                    ? 'border-line bg-olive text-ink shadow-soft-sm -translate-y-0.5'
                    : 'border-line bg-surface text-ink shadow-soft-sm hover:-translate-y-0.5'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Plus className="w-6 h-6 shrink-0" />
                  <span>
                    <span className="block text-base sm:text-lg font-bold">Pemasukan</span>
                    <span className="block text-sm font-semibold opacity-90">Uang masuk</span>
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Amount first */}
          <div className="soft-card bg-surface p-5 sm:p-6 fade-in">
            <label htmlFor="amount" className="block text-sm font-bold tracking-normal text-muted mb-3">
              Jumlah
            </label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg font-bold text-muted">Rp</span>
              <input
                ref={amountRef}
                type="text"
                id="amount"
                value={displayAmount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputBase} pl-14 pr-5 text-3xl tabular-nums ${errors.amount ? 'border-terracotta' : ''}`}
                placeholder="50.000"
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'amount-error' : undefined}
              />
            </div>
            {errors.amount && (
              <p id="amount-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                {errors.amount}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Jumlah cepat">
              {QUICK_AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAmount(value.toString())}
                  aria-pressed={parsedAmount === value}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    parsedAmount === value
                      ? 'border-line bg-mustard text-ink shadow-soft-sm'
                      : 'border-line bg-surface-soft text-ink hover:-translate-y-0.5'
                  }`}
                >
                  {value >= 1000000 ? `${value / 1000000}jt` : `${value / 1000}rb`}
                </button>
              ))}
            </div>
          </div>

          {/* Category chips primary, select for full list */}
          <div className="soft-card bg-surface p-5 sm:p-6 fade-in">
            <label htmlFor="category" className="block text-sm font-bold tracking-normal text-muted mb-3">
              Kategori
            </label>
            {availableCategories.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {availableCategories.slice(0, 8).map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={formData.category === category.name}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, category: category.name }));
                      setErrors((prev) => ({ ...prev, category: '' }));
                    }}
                    className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-bold transition-all duration-200 ${
                      formData.category === category.name
                        ? 'border-line bg-mustard text-ink shadow-soft-sm'
                        : 'border-line bg-surface-soft text-ink hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full border border-line" style={{ backgroundColor: category.color }} />
                      {category.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <div className="relative">
              <Tag className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                id="category"
                value={formData.category}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, category: e.target.value }));
                  setErrors((prev) => ({ ...prev, category: '' }));
                }}
                className={`${inputBase} pl-14 pr-5 appearance-none ${errors.category ? 'border-terracotta' : ''}`}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'category-error' : undefined}
              >
                <option value="">Semua kategori…</option>
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            {errors.category && (
              <p id="category-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                {errors.category}
              </p>
            )}
          </div>

          {/* Account */}
          <div className="soft-card bg-surface p-5 sm:p-6 fade-in">
            <label htmlFor="account" className="block text-sm font-bold tracking-normal text-muted mb-3">
              Dompet / Rekening
            </label>
            <div className="relative">
              <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                id="account"
                value={formData.accountId}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, accountId: e.target.value }));
                  setErrors((prev) => ({ ...prev, accountId: '' }));
                }}
                className={`${inputBase} pl-14 pr-5 appearance-none ${errors.accountId || insufficientBalance ? 'border-terracotta' : ''}`}
                aria-invalid={Boolean(errors.accountId || insufficientBalance)}
                aria-describedby={errors.accountId || insufficientBalance ? 'account-error' : undefined}
              >
                <option value="">Pilih dompet/rekening</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
            </div>
            {selectedAccount && (
              <div className="mt-4 rounded-[18px] border border-line bg-surface-soft px-4 py-3 flex items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full border border-line" style={{ backgroundColor: selectedAccount.color }} />
                  <span className="text-sm font-bold text-ink">{selectedAccount.name}</span>
                </span>
                <span className="text-sm font-bold tabular-nums text-teal-deep">{formatCurrency(selectedAccount.balance)}</span>
              </div>
            )}
            {(errors.accountId || insufficientBalance) && (
              <p id="account-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                {errors.accountId ||
                  `Saldo ${selectedAccount?.name} (${formatCurrency(selectedAccount?.balance ?? 0)}) tidak cukup untuk pengeluaran ini.`}
              </p>
            )}
          </div>

          {/* Optional detail: date + description */}
          <div className="soft-card bg-surface p-5 sm:p-6 fade-in">
            <button
              type="button"
              aria-expanded={detailOpen}
              aria-controls="transaction-detail"
              onClick={() => setDetailOpen((open) => !open)}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left focus-ring rounded-[14px]"
            >
              <span className="font-bold text-ink">
                Detail <span className="font-semibold text-muted">(opsional)</span>
                <span className="block text-sm font-semibold text-muted">
                  Tanggal: {formData.date === todayString() ? 'Hari ini' : formData.date}
                  {formData.description.trim() ? ` · ${formData.description.trim()}` : ' · Deskripsi kosong'}
                </span>
              </span>
              <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${detailOpen ? 'rotate-180' : ''}`} />
            </button>
            {detailOpen && (
              <div id="transaction-detail" className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div>
                  <label htmlFor="date" className="block text-sm font-bold tracking-normal text-muted mb-3">
                    Tanggal
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="date"
                      id="date"
                      value={formData.date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                      className={`${inputBase} pl-14 pr-5`}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-bold tracking-normal text-muted mb-3">
                    Deskripsi (opsional)
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      className={`${inputBase} pl-14 pr-5`}
                      placeholder="Contoh: makan siang, gaji bulanan"
                    />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-muted">Kosongkan saja — nama kategori akan dipakai.</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="soft-card bg-surface-soft px-4 py-3 text-sm font-semibold text-muted">
              Jumlah, kategori, dompet — tiga itu saja yang wajib.
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`soft-button min-h-[44px] px-8 py-5 text-lg font-bold tracking-normal disabled:opacity-60 disabled:cursor-not-allowed ${
                formData.type === 'income' ? 'bg-olive text-ink' : 'bg-terracotta text-white'
              }`}
            >
              {isSubmitting ? 'Menyimpan...' : `Simpan ${formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
