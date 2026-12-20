import React, { useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../lib/motion';
import {
  Search,
  X,
  Trash2,
  ChevronDown,
  Plus,
  Minus,
  ArrowRightLeft,
  Pencil,
  ChevronRight,
  ReceiptText,
} from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate, formatNumberWithDots, parseFormattedNumber } from '../utils/dateUtils';
import { Transaction } from '../types';
import Modal from './Modal';

const ITEMS_PER_PAGE = 20;
type FilterType = 'all' | 'income' | 'expense' | 'transfer';

const FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'transfer', label: 'Transfer' },
];

// Date group heading: relative for the two days people scan most,
// a plain date after that. Grouping only makes sense in date order.
const groupLabel = (date: string): string => {
  const day = date.split('T')[0];
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (day === today) return 'Hari ini';
  if (day === yesterday) return 'Kemarin';
  return formatDate(date);
};

const TransactionList: React.FC = () => {
  const { transactions, deleteTransaction, updateTransaction, loading, accounts, categories, incomeCategories } =
    useBudget();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editForm, setEditForm] = useState({
    amount: '',
    category: '',
    description: '',
    date: '',
    accountId: '',
  });
  const [editDisplayAmount, setEditDisplayAmount] = useState('');
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const editDateRef = useRef<HTMLInputElement>(null);
  const editDescriptionRef = useRef<HTMLInputElement>(null);

  const getAccountName = (accountId?: string) => {
    if (!accountId) return 'Akun tidak diketahui';
    return accounts.find((acc) => acc.id === accountId)?.name ?? 'Akun tidak ditemukan';
  };

  const getAccountDisplayText = (transaction: Transaction) => {
    if (transaction.type === 'transfer' && transaction.transferToAccountId) {
      return `${getAccountName(transaction.accountId)} → ${getAccountName(transaction.transferToAccountId)}`;
    }
    return getAccountName(transaction.accountId);
  };

  const categoryColor = (transaction: Transaction): string | undefined => {
    const list = transaction.type === 'income' ? incomeCategories : categories;
    return list.find((c) => c.name === transaction.category)?.color;
  };

  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return transactions
      .filter((transaction) => {
        const matchesSearch =
          !query ||
          transaction.description.toLowerCase().includes(query) ||
          transaction.category.toLowerCase().includes(query) ||
          getAccountDisplayText(transaction).toLowerCase().includes(query);
        return matchesSearch && (filterType === 'all' || transaction.type === filterType);
      })
      .sort((a, b) =>
        sortBy === 'date'
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : b.amount - a.amount,
      );
    // getAccountDisplayText reads accounts; listing it would re-sort on
    // every render, so accounts is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, searchTerm, filterType, sortBy, accounts]);

  const totals = useMemo(
    () => ({
      income: filteredTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
      expense: filteredTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
    }),
    [filteredTransactions],
  );

  const paginatedTransactions = filteredTransactions.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTransactions.length;
  const hasActiveFilter = searchTerm.trim() !== '' || filterType !== 'all';

  const resetPage = () => setVisibleCount(ITEMS_PER_PAGE);
  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    resetPage();
  };

  const handleEditOpen = (transaction: Transaction) => {
    if (transaction.type === 'transfer') {
      showToast('Transfer tidak dapat diedit. Hapus dan buat ulang jika perlu.', 'info');
      return;
    }
    setEditingTransaction(transaction);
    setEditForm({
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      date: transaction.date.split('T')[0],
      accountId: transaction.accountId || '',
    });
    setEditDisplayAmount(formatNumberWithDots(transaction.amount.toString()));
    setEditErrors({});
  };

  const handleEditClose = () => {
    setEditingTransaction(null);
    setEditForm({ amount: '', category: '', description: '', date: '', accountId: '' });
    setEditDisplayAmount('');
    setIsEditSubmitting(false);
    setEditErrors({});
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaction) return;
    const amount = parseFloat(editForm.amount);
    const nextEditErrors: Record<string, string> = {};
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(editForm.date);
    const parsedDate = dateMatch
      ? new Date(Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3])))
      : null;
    if (
      !parsedDate ||
      parsedDate.getUTCFullYear() !== Number(dateMatch?.[1]) ||
      parsedDate.getUTCMonth() !== Number(dateMatch?.[2]) - 1 ||
      parsedDate.getUTCDate() !== Number(dateMatch?.[3])
    ) {
      nextEditErrors.date = 'Tanggal wajib diisi dengan tanggal yang valid.';
    }
    if (!editForm.description.trim()) nextEditErrors.description = 'Deskripsi wajib diisi.';
    setEditErrors(nextEditErrors);
    if (nextEditErrors.date) {
      editDateRef.current?.focus();
      editDateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (nextEditErrors.description) {
      editDescriptionRef.current?.focus();
      editDescriptionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!amount || amount <= 0) {
      showToast('Jumlah harus lebih dari 0.', 'error');
      return;
    }
    if (!editForm.category || !editForm.accountId) {
      showToast('Kategori dan dompet wajib diisi.', 'error');
      return;
    }
    if (editingTransaction.type === 'expense') {
      const account = accounts.find((a) => a.id === editForm.accountId);
      if (account) {
        const oldAmount = editingTransaction.accountId === editForm.accountId ? editingTransaction.amount : 0;
        if (amount > account.balance + oldAmount) {
          showToast(`Saldo ${account.name} tidak cukup untuk jumlah ini.`, 'error');
          return;
        }
      }
    }
    setIsEditSubmitting(true);
    try {
      await updateTransaction(editingTransaction.id, {
        amount,
        type: editingTransaction.type,
        category: editForm.category,
        description: editForm.description.trim(),
        date: editForm.date,
        accountId: editForm.accountId,
      });
      showToast('Transaksi berhasil diperbarui.', 'success');
      handleEditClose();
    } catch {
      showToast('Gagal memperbarui transaksi. Coba lagi.', 'error');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTransaction) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(deletingTransaction.id);
      showToast('Transaksi berhasil dihapus.', 'success');
      setDeletingTransaction(null);
    } catch {
      showToast('Gagal menghapus transaksi. Coba lagi.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const typeIcon = (type: Transaction['type']) =>
    type === 'income' ? (
      <Plus className="h-5 w-5" aria-hidden="true" />
    ) : type === 'transfer' ? (
      <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
    ) : (
      <Minus className="h-5 w-5" aria-hidden="true" />
    );

  const typeChip = (type: Transaction['type']) =>
    type === 'income'
      ? 'bg-olive text-onbright'
      : type === 'transfer'
        ? 'bg-teal-soft text-teal-deep'
        : 'bg-terracotta text-onbright';

  const amountClass = (type: Transaction['type']) =>
    type === 'income'
      ? 'text-olive-deep'
      : type === 'transfer'
        ? 'text-teal-deep'
        : 'text-terracotta-deep';

  const amountPrefix = (type: Transaction['type']) =>
    type === 'income' ? '+' : type === 'expense' ? '−' : '';

  const editCategoryList = editingTransaction?.type === 'income' ? incomeCategories : categories;
  const editInput =
    'soft-input min-h-[44px] w-full px-4 py-3 text-base font-bold text-ink placeholder:text-muted focus:outline-none';

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Memuat riwayat transaksi">
        <div className="h-9 w-56 animate-pulse rounded-full bg-surface-soft" />
        <div className="h-14 animate-pulse rounded-[20px] bg-surface-soft" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-[76px] animate-pulse rounded-[20px] bg-surface-soft" />
        ))}
      </div>
    );
  }

  let lastGroup = '';

  return (
    <div className="mx-auto max-w-4xl text-ink">
      <header className="mb-5">
        <h2 className="text-3xl font-bold leading-none sm:text-4xl">Riwayat Transaksi</h2>
        <p className="mt-2 text-sm font-semibold text-muted sm:text-base">
          {filteredTransactions.length} transaksi
          {hasActiveFilter ? ' sesuai filter' : ''}
          {totals.income > 0 && (
            <>
              {' · '}
              <span className="tabular-nums text-olive-deep">+{formatCurrency(totals.income)}</span>
            </>
          )}
          {totals.expense > 0 && (
            <>
              {' · '}
              <span className="tabular-nums text-terracotta-deep">−{formatCurrency(totals.expense)}</span>
            </>
          )}
        </p>
      </header>

      {/* Search, type chips, sort: one row of controls, no nested panel */}
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="transaction-search" className="sr-only">
            Cari transaksi, kategori, atau dompet
          </label>
          <input
            id="transaction-search"
            type="search"
            placeholder="Cari transaksi, kategori, atau dompet"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              resetPage();
            }}
            className="soft-input min-h-[52px] w-full py-3 pl-12 pr-12 text-base font-bold text-ink placeholder:font-semibold placeholder:text-muted focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                resetPage();
              }}
              aria-label="Hapus pencarian"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-ink focus-ring"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex flex-1 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Filter jenis transaksi"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={filterType === filter.value}
                onClick={() => {
                  setFilterType(filter.value);
                  resetPage();
                }}
                className={`min-h-[44px] shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors focus-ring ${
                  filterType === filter.value
                    ? 'border-line bg-mustard text-onbright'
                    : 'border-line bg-surface text-muted hover:text-ink'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="relative shrink-0">
            <label htmlFor="transaction-sort" className="sr-only">
              Urutkan transaksi
            </label>
            <select
              id="transaction-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'date' | 'amount');
                resetPage();
              }}
              className="soft-input min-h-[44px] appearance-none py-2 pl-4 pr-10 text-sm font-bold text-ink focus:outline-none"
            >
              <option value="date">Terbaru</option>
              <option value="amount">Terbesar</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* One flat list surface; rows separated by hairlines, not cards */}
      <section className="soft-panel overflow-hidden bg-surface" aria-label="Daftar transaksi">
        {filteredTransactions.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ReceiptText className="mx-auto mb-4 h-12 w-12 text-sand" aria-hidden="true" />
            <h3 className="text-xl font-bold">
              {hasActiveFilter ? 'Tidak ada yang cocok' : 'Belum ada transaksi'}
            </h3>
            <p className="mx-auto mt-2 max-w-sm font-semibold text-muted">
              {hasActiveFilter
                ? 'Coba kata kunci lain, atau hapus filter untuk melihat semua transaksi.'
                : 'Transaksi yang kamu catat akan muncul di sini, urut dari yang terbaru.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="soft-button mt-6 min-h-[44px] bg-mustard px-6 py-3 font-bold text-onbright focus-ring"
              >
                Hapus filter
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line/70">
              {paginatedTransactions.map((transaction, index) => {
                const group = sortBy === 'date' ? groupLabel(transaction.date) : '';
                const showGroup = group !== '' && group !== lastGroup;
                if (showGroup) lastGroup = group;
                const dot = categoryColor(transaction);
                return (
                  <React.Fragment key={transaction.id}>
                    {showGroup && (
                      <li className="bg-surface-soft/60 px-4 py-2 text-xs font-bold uppercase tracking-wide text-muted sm:px-5">
                        {group}
                      </li>
                    )}
                    <motion.li
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: DURATION.ui,
                        ease: EASE_OUT,
                        delay: Math.min(index, 8) * 0.035,
                      }}
                      className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${typeChip(transaction.type)}`}
                        aria-hidden="true"
                      >
                        {typeIcon(transaction.type)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold leading-snug">{transaction.description}</p>
                        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm font-semibold text-muted">
                          {dot && (
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: dot }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">
                            {transaction.category} · {getAccountDisplayText(transaction)}
                            {sortBy !== 'date' && <> · {formatDate(transaction.date)}</>}
                          </span>
                        </p>
                      </div>
                      <p
                        className={`shrink-0 text-right text-base font-bold tabular-nums sm:text-lg ${amountClass(transaction.type)}`}
                      >
                        {amountPrefix(transaction.type)}
                        {formatCurrency(transaction.amount)}
                      </p>
                      <div className="flex shrink-0 items-center">
                        {transaction.type !== 'transfer' && (
                          <button
                            type="button"
                            onClick={() => handleEditOpen(transaction)}
                            aria-label={`Edit ${transaction.description}`}
                            title="Edit transaksi"
                            className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-teal-soft hover:text-teal-deep focus-ring"
                          >
                            <Pencil className="h-5 w-5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeletingTransaction(transaction)}
                          aria-label={`Hapus ${transaction.description}`}
                          title="Hapus transaksi"
                          className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-terracotta-soft hover:text-terracotta-deep focus-ring"
                        >
                          <Trash2 className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.li>
                  </React.Fragment>
                );
              })}
            </ul>
            {hasMore && (
              <div className="border-t border-line/70 px-4 py-4 text-center sm:px-5">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                  className="soft-button inline-flex min-h-[44px] items-center gap-2 bg-mustard px-6 py-3 font-bold text-onbright focus-ring"
                >
                  Muat {Math.min(ITEMS_PER_PAGE, filteredTransactions.length - visibleCount)} lagi
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <p className="mt-2 text-sm font-semibold tabular-nums text-muted">
                  Menampilkan {paginatedTransactions.length} dari {filteredTransactions.length}
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {/* Edit modal: same field sizes as the add form, not a cramped copy */}
      <Modal
        isOpen={!!editingTransaction}
        onClose={handleEditClose}
        title="Edit Transaksi"
        maxWidth="max-w-md"
        showCloseButton
      >
        {editingTransaction && (
          <form onSubmit={handleEditSubmit} className="space-y-4 px-5 pb-5 pt-2" noValidate>
            <div>
              <label htmlFor="edit-amount" className="mb-2 block text-sm font-bold text-muted">
                Jumlah
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted">Rp</span>
                <input
                  id="edit-amount"
                  type="text"
                  inputMode="numeric"
                  value={editDisplayAmount}
                  onChange={(e) => {
                    const formatted = formatNumberWithDots(e.target.value);
                    setEditDisplayAmount(formatted);
                    setEditForm((prev) => ({ ...prev, amount: parseFormattedNumber(formatted) }));
                  }}
                  className={`${editInput} pl-12 text-xl tabular-nums`}
                  placeholder="0"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="edit-description" className="mb-2 block text-sm font-bold text-muted">
                Deskripsi *
              </label>
              <input
                ref={editDescriptionRef}
                id="edit-description"
                type="text"
                value={editForm.description}
                onChange={(e) => {
                  setEditForm((prev) => ({ ...prev, description: e.target.value }));
                  setEditErrors((prev) => ({ ...prev, description: '' }));
                }}
                className={`${editInput} ${editErrors.description ? 'border-terracotta' : ''}`}
                required
                aria-required="true"
                aria-invalid={Boolean(editErrors.description)}
                aria-describedby={editErrors.description ? 'edit-description-error' : undefined}
              />
              {editErrors.description && (
                <p id="edit-description-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                  {editErrors.description}
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-category" className="mb-2 block text-sm font-bold text-muted">
                  Kategori
                </label>
                <div className="relative">
                  <select
                    id="edit-category"
                    value={editForm.category}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
                    className={`${editInput} appearance-none pr-10`}
                    required
                  >
                    <option value="">Pilih kategori</option>
                    {editCategoryList.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="edit-account" className="mb-2 block text-sm font-bold text-muted">
                  Dompet / Rekening
                </label>
                <div className="relative">
                  <select
                    id="edit-account"
                    value={editForm.accountId}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, accountId: e.target.value }))}
                    className={`${editInput} appearance-none pr-10`}
                    required
                  >
                    <option value="">Pilih dompet</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="edit-date" className="mb-2 block text-sm font-bold text-muted">
                Tanggal *
              </label>
              <input
                ref={editDateRef}
                id="edit-date"
                type="date"
                value={editForm.date}
                onChange={(e) => {
                  setEditForm((prev) => ({ ...prev, date: e.target.value }));
                  setEditErrors((prev) => ({ ...prev, date: '' }));
                }}
                className={`${editInput} ${editErrors.date ? 'border-terracotta' : ''}`}
                required
                aria-required="true"
                aria-invalid={Boolean(editErrors.date)}
                aria-describedby={editErrors.date ? 'edit-date-error' : undefined}
              />
              {editErrors.date && (
                <p id="edit-date-error" role="alert" className="mt-2 text-sm font-bold text-terracotta-deep">
                  {editErrors.date}
                </p>
              )}
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleEditClose}
                className="soft-button min-h-[44px] flex-1 bg-surface-soft px-5 py-3 font-bold text-ink focus-ring"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isEditSubmitting}
                className="soft-button min-h-[44px] flex-1 bg-teal px-5 py-3 font-bold text-white disabled:opacity-50 focus-ring"
              >
                {isEditSubmitting ? 'Menyimpan…' : 'Simpan perubahan'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete confirmation in-app, replacing window.confirm */}
      <Modal
        isOpen={!!deletingTransaction}
        onClose={() => setDeletingTransaction(null)}
        title="Hapus transaksi ini?"
        maxWidth="max-w-md"
        showCloseButton
      >
        {deletingTransaction && (
          <div className="space-y-5 px-5 pb-5 pt-2">
            <p className="font-semibold text-muted">
              <span className="font-bold text-ink">{deletingTransaction.description}</span>
              {' · '}
              {deletingTransaction.category}
              {' · '}
              <span className={`font-bold tabular-nums ${amountClass(deletingTransaction.type)}`}>
                {amountPrefix(deletingTransaction.type)}
                {formatCurrency(deletingTransaction.amount)}
              </span>
              <span className="mt-2 block">
                Saldo {getAccountDisplayText(deletingTransaction)} akan disesuaikan. Tindakan ini tidak
                bisa diurungkan.
              </span>
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeletingTransaction(null)}
                className="soft-button min-h-[44px] flex-1 bg-surface-soft px-5 py-3 font-bold text-ink focus-ring"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="soft-button min-h-[44px] flex-1 bg-terracotta px-5 py-3 font-bold text-onbright disabled:opacity-50 focus-ring"
              >
                {isDeleting ? 'Menghapus…' : 'Hapus transaksi'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TransactionList;
