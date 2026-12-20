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
  AlertCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SPRING } from '../lib/motion';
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
const yesterdayString = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
};
const formatLongDate = (value: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return '';
  const [, year, month, day] = match.map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<SavedSummary | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLInputElement>(null);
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

  const isValidDate = (value: string): boolean => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return false;
    const [, year, month, day] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    );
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
    if (!isValidDate(formData.date)) next.date = 'Tanggal wajib diisi dengan tanggal yang valid.';
    if (!formData.description.trim()) next.description = 'Deskripsi wajib diisi.';
    setErrors(next);
    if (next.date) {
      dateRef.current?.focus();
      dateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (next.description) {
      descriptionRef.current?.focus();
      descriptionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return Object.keys(next).length === 0;
  };

  const missingFields = [
    ...(!formData.amount || Number.isNaN(parsedAmount) || parsedAmount <= 0 ? ['jumlah'] : []),
    ...(!formData.category ? ['kategori'] : []),
    ...(!formData.accountId ? ['dompet'] : []),
    ...(!isValidDate(formData.date) ? ['tanggal'] : []),
    ...(!formData.description.trim() ? ['deskripsi'] : []),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const description = formData.description.trim();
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
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold leading-none text-ink sm:text-4xl">Tambah Transaksi</h2>
        <p className="mt-2 text-sm font-semibold text-muted sm:text-base">
          Isi jumlah, kategori, dompet, tanggal, dan deskripsi.
        </p>
      </div>
      {onNavigate && (
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-3 py-2 font-bold text-teal-deep transition-colors hover:bg-teal-soft focus-ring"
          title="Buka panduan cara tambah transaksi"
        >
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Panduan</span>
        </button>
      )}
    </div>
  );

  if (accounts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="soft-panel bg-surface p-5 sm:p-8">
          {header}
          <div className="border-t border-line/70 pt-8 text-center">
            <Wallet className="mx-auto mb-4 h-12 w-12 text-sand" aria-hidden="true" />
            <h3 className="text-2xl font-bold text-ink">Buat dompet dulu, baru catat transaksi</h3>
            <p className="mx-auto mt-2 max-w-md font-semibold text-muted">
              Transaksi perlu dompet/rekening sebagai sumber atau tujuan uang. Buat satu dompet, isi saldo awalnya, lalu
              kembali ke sini untuk transaksi pertama.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onNavigate?.('accounts')}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-mustard px-6 py-3 font-bold text-onbright focus-ring"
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
        <div className="soft-panel bg-surface p-5 sm:p-8">
          {header}
          <div className="border-t border-line/70 pt-8 text-center" role="status">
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
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-mustard px-6 py-3 font-bold text-onbright focus-ring"
              >
                <History className="w-5 h-5" />
                Lihat Riwayat
              </button>
              <button
                type="button"
                onClick={handleAddAnother}
                className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 bg-surface-soft px-6 py-3 font-bold text-ink focus-ring"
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
      <div className="soft-panel bg-surface p-5 sm:p-8">
        {header}

        <form onSubmit={handleSubmit} className="divide-y divide-line/70" noValidate>
          {/* Type toggle: one segmented control, pill slides to the
              chosen side so the switch reads as one decision. */}
          <div className="py-5 first:pt-0">
            <span id="transaction-type-label" className="mb-3 block text-sm font-bold text-muted">
              Jenis Transaksi
            </span>
            <div
              role="group"
              aria-labelledby="transaction-type-label"
              className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface-soft p-1"
            >
              {(
                [
                  { value: 'expense', label: 'Pengeluaran', hint: 'Uang keluar', Icon: Minus, active: 'bg-terracotta' },
                  { value: 'income', label: 'Pemasukan', hint: 'Uang masuk', Icon: Plus, active: 'bg-olive' },
                ] as const
              ).map(({ value, label, hint, Icon, active }) => {
                const selected = formData.type === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => switchType(value)}
                    className={`relative min-h-[52px] rounded-full px-3 py-2 text-left focus-ring ${
                      selected ? 'text-onbright' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="transaction-type-pill"
                        transition={SPRING}
                        className={`absolute inset-0 rounded-full ${active}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative flex items-center justify-center gap-2">
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className="leading-tight">
                        <span className="block font-bold">{label}</span>
                        <span className="hidden text-xs font-semibold opacity-80 sm:block">{hint}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount first */}
          <div className="py-5">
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
                placeholder="0"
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
          <div className="py-5">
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
                className={`${inputBase} pl-14 pr-12 appearance-none ${errors.category ? 'border-terracotta' : ''}`}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'category-error' : undefined}
              >
                <option value="">Semua kategori</option>
                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
            {errors.category && (
              <p id="category-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                {errors.category}
              </p>
            )}
          </div>

          {/* Account */}
          <div className="py-5">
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
                className={`${inputBase} pl-14 pr-12 appearance-none ${errors.accountId || insufficientBalance ? 'border-terracotta' : ''}`}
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
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
            {selectedAccount && !insufficientBalance && (
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedAccount.color }}
                  aria-hidden="true"
                />
                Saldo {selectedAccount.name}:{' '}
                <span className="font-bold tabular-nums text-ink">
                  {formatCurrency(selectedAccount.balance)}
                </span>
                {formData.type === 'expense' && !Number.isNaN(parsedAmount) && parsedAmount > 0 && (
                  <span className="tabular-nums">
                    → sisa {formatCurrency(selectedAccount.balance - parsedAmount)}
                  </span>
                )}
              </p>
            )}
            {(errors.accountId || insufficientBalance) && (
              <p id="account-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                {errors.accountId ||
                  `Saldo ${selectedAccount?.name} (${formatCurrency(selectedAccount?.balance ?? 0)}) tidak cukup untuk pengeluaran ini.`}
              </p>
            )}
          </div>

          {/* Deskripsi dan tanggal: wajib, mengalir sebagai field biasa */}
          <div className="grid grid-cols-1 gap-5 py-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div>
              <label htmlFor="description" className="mb-3 block text-sm font-bold tracking-normal text-muted">
                Deskripsi <span aria-hidden="true" className="text-terracotta-deep">*</span>
                <span className="sr-only">(wajib diisi)</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  ref={descriptionRef}
                  type="text"
                  id="description"
                  value={formData.description}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, description: e.target.value }));
                    setErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  className={`${inputBase} pl-14 pr-5 ${errors.description ? 'border-terracotta' : ''}`}
                  placeholder={
                    formData.type === 'income'
                      ? 'Contoh: gaji bulan Desember'
                      : 'Contoh: makan siang di warteg'
                  }
                  autoComplete="off"
                  enterKeyHint="done"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? 'description-error' : undefined}
                />
              </div>
              {errors.description ? (
                <p id="description-error" role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-bold text-terracotta-deep">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {errors.description}
                </p>
              ) : (
                <p className="mt-2 text-sm font-semibold text-muted">
                  Tulis singkat saja, yang penting kamu ingat ini transaksi apa.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="date" className="mb-3 block text-sm font-bold tracking-normal text-muted">
                Tanggal <span aria-hidden="true" className="text-terracotta-deep">*</span>
                <span className="sr-only">(wajib diisi)</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  ref={dateRef}
                  type="date"
                  id="date"
                  value={formData.date}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, date: e.target.value }));
                    setErrors((prev) => ({ ...prev, date: '' }));
                  }}
                  className={`${inputBase} pl-14 pr-5 ${errors.date ? 'border-terracotta' : ''}`}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'date-error' : 'date-hint'}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Pilih tanggal cepat">
                {[
                  { label: 'Hari ini', value: todayString() },
                  { label: 'Kemarin', value: yesterdayString() },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={formData.date === option.value}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, date: option.value }));
                      setErrors((prev) => ({ ...prev, date: '' }));
                    }}
                    className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-bold transition-all duration-200 ${
                      formData.date === option.value
                        ? 'border-line bg-mustard text-ink shadow-soft-sm'
                        : 'border-line bg-surface-soft text-ink hover:-translate-y-0.5'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {errors.date ? (
                <p id="date-error" role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-bold text-terracotta-deep">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {errors.date}
                </p>
              ) : (
                <p id="date-hint" className="mt-2 text-sm font-semibold text-muted">
                  {formatLongDate(formData.date)}
                </p>
              )}
            </div>
          </div>

          <div className="sticky bottom-24 z-10 -mx-1 flex items-center justify-between gap-3 rounded-[20px] border border-line/70 bg-surface/90 px-4 py-3 backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <p className="min-w-0 text-sm font-semibold text-muted" aria-live="polite">
              {parsedAmount > 0 ? (
                <>
                  <span className="block truncate font-bold tabular-nums text-ink">
                    {formData.type === 'income' ? '+' : '−'}
                    {formatCurrency(parsedAmount)}
                  </span>
                  <span className="block truncate">
                    {missingFields.length > 0
                      ? `Belum lengkap: ${missingFields.join(', ')}`
                      : `${formData.category} · ${selectedAccount?.name ?? ''} · ${formData.description.trim()}`}
                  </span>
                </>
              ) : (
                missingFields.length > 0 ? `Belum lengkap: ${missingFields.join(', ')}` : 'Siap disimpan.'
              )}
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`soft-button min-h-[52px] shrink-0 px-7 py-3 text-base font-bold disabled:cursor-not-allowed disabled:opacity-60 focus-ring ${
                formData.type === 'income' ? 'bg-olive text-onbright' : 'bg-terracotta text-onbright'
              }`}
            >
              {isSubmitting ? 'Menyimpan…' : `Simpan ${formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
