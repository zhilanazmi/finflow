import React, { useState, useMemo } from 'react';
import { Search, Calendar, Filter, Trash2, ChevronDown, Eye, Plus, Minus, ArrowRightLeft, Wallet, Pencil, Tag, FileText, DollarSign, CreditCard, ChevronRight } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate, formatNumberWithDots, parseFormattedNumber } from '../utils/dateUtils';
import { Transaction } from '../types';
import Modal from './Modal';

const ITEMS_PER_PAGE = 20;

const TransactionList: React.FC = () => {
  const { transactions, deleteTransaction, updateTransaction, loading, accounts, categories, incomeCategories } = useBudget();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  // Edit modal state
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editForm, setEditForm] = useState({
    amount: '',
    category: '',
    description: '',
    date: '',
    accountId: '',
  });
  const [editDisplayAmount, setEditDisplayAmount] = useState('');
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  const getAccountName = (accountId?: string) => {
    if (!accountId) return 'Akun tidak diketahui';
    const account = accounts.find((acc) => acc.id === accountId);
    return account ? account.name : 'Akun tidak ditemukan';
  };

  const getAccountDisplayText = (transaction: Transaction) => {
    if (transaction.type === 'transfer' && transaction.transferToAccountId) {
      return `${getAccountName(transaction.accountId)} → ${getAccountName(transaction.transferToAccountId)}`;
    }
    return getAccountName(transaction.accountId);
  };

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((transaction) => {
        const accountText = getAccountDisplayText(transaction).toLowerCase();
        const matchesSearch =
          transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          transaction.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          accountText.includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || transaction.type === filterType;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
        return b.amount - a.amount;
      });
  }, [transactions, searchTerm, filterType, sortBy, accounts]);

  const paginatedTransactions = useMemo(() => {
    return filteredTransactions.slice(0, visibleCount);
  }, [filteredTransactions, visibleCount]);

  const hasMore = visibleCount < filteredTransactions.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleFilterChange = (value: 'all' | 'income' | 'expense' | 'transfer') => {
    setFilterType(value);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleSortChange = (value: 'date' | 'amount') => {
    setSortBy(value);
    setVisibleCount(ITEMS_PER_PAGE);
  };

  // Edit handlers
  const handleEditOpen = (transaction: Transaction) => {
    if (transaction.type === 'transfer') {
      showToast('Transfer tidak dapat diedit. Hapus dan buat ulang jika perlu.', 'info');
      return;
    }
    setEditingTransaction(transaction);
    const amountStr = transaction.amount.toString();
    setEditForm({
      amount: amountStr,
      category: transaction.category,
      description: transaction.description,
      date: transaction.date.split('T')[0],
      accountId: transaction.accountId || '',
    });
    setEditDisplayAmount(formatNumberWithDots(amountStr));
  };

  const handleEditClose = () => {
    setEditingTransaction(null);
    setEditForm({ amount: '', category: '', description: '', date: '', accountId: '' });
    setEditDisplayAmount('');
    setIsEditSubmitting(false);
  };

  const handleEditAmountChange = (value: string) => {
    const formatted = formatNumberWithDots(value);
    setEditDisplayAmount(formatted);
    setEditForm((prev) => ({ ...prev, amount: parseFormattedNumber(formatted) }));
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaction) return;

    const amount = parseFloat(editForm.amount);
    if (!amount || amount <= 0) {
      showToast('Jumlah harus lebih dari 0', 'error');
      return;
    }
    if (!editForm.category || !editForm.description || !editForm.accountId) {
      showToast('Semua field harus diisi', 'error');
      return;
    }

    if (editingTransaction.type === 'expense') {
      const account = accounts.find((a) => a.id === editForm.accountId);
      if (account) {
        const oldAmount = editingTransaction.accountId === editForm.accountId ? editingTransaction.amount : 0;
        const availableBalance = account.balance + oldAmount;
        if (amount > availableBalance) {
          showToast('Saldo akun tidak mencukupi', 'error');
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
        description: editForm.description,
        date: editForm.date,
        accountId: editForm.accountId,
      });
      showToast('Transaksi berhasil diperbarui', 'success');
      handleEditClose();
    } catch {
      showToast('Gagal memperbarui transaksi', 'error');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleDelete = async (id: string, description: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus "${description}"?`)) {
      try {
        await deleteTransaction(id);
        showToast('Transaksi berhasil dihapus', 'success');
      } catch {
        showToast('Gagal menghapus transaksi', 'error');
      }
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'income': return <Plus className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'expense': return <Minus className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'transfer': return <ArrowRightLeft className="w-5 h-5 sm:w-6 sm:h-6" />;
      default: return <Minus className="w-5 h-5 sm:w-6 sm:h-6" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'income': return 'bg-[#87986a]';
      case 'expense': return 'bg-[#cb6d51]';
      case 'transfer': return 'bg-[#4f7c82]';
      default: return 'bg-[#c8b79c]';
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'income': return 'text-[#4a6337]';
      case 'expense': return 'text-[#9b4a33]';
      case 'transfer': return 'text-[#2b5c61]';
      default: return 'text-[#5f5649]';
    }
  };

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'income': return '+';
      case 'expense': return '-';
      default: return '';
    }
  };

  const editCategoryList = editingTransaction?.type === 'income' ? incomeCategories : categories;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-[#eadfc7] rounded w-1/3 mb-4"></div>
          <div className="h-20 bg-[#eadfc7] rounded-[24px] mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-[#eadfc7] rounded-[20px]"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 text-[#221f1a]">
      {/* Header */}
      <div className="fade-in">
        <div className="flex items-center space-x-3 sm:space-x-4 mb-4">
          <div className="neo-card bg-[#cb6d51] p-3 sm:p-4 rounded-[20px]">
            <Eye className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Scan Board</p>
            <h2 className="text-2xl sm:text-4xl lg:text-3xl font-black uppercase tracking-tight">Riwayat Transaksi</h2>
            <p className="text-base sm:text-lg lg:text-base font-semibold text-[#5f5649]">Info penting dibuat gampang discan: nominal, jenis, akun, tanggal.</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="neo-panel bg-[#fff4d6] p-4 sm:p-6 lg:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_auto] lg:items-end">
          <div>
            <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Cari Cepat</label>
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#5f5649] w-5 h-5" />
              <input
                type="text"
                placeholder="Cari transaksi, kategori, atau akun..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="neo-input w-full pl-14 pr-5 py-4 text-base sm:text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
              />
            </div>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="neo-button sm:hidden w-full flex items-center justify-between py-3 px-4 bg-[#fff8ea] text-[#221f1a] font-black mb-1"
          >
            <div className="flex items-center space-x-3">
              <Filter className="w-4 h-4" />
              <span>Filter & Urutkan</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>
        <div className={`${showFilters ? 'block' : 'hidden'} sm:block mt-4`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-2">Filter Jenis</label>
              <select value={filterType} onChange={(e) => handleFilterChange(e.target.value as any)} className="neo-input w-full px-4 py-4 text-base font-bold text-[#221f1a] appearance-none focus:outline-none">
                <option value="all">Semua Jenis</option>
                <option value="income">Pemasukan Saja</option>
                <option value="expense">Pengeluaran Saja</option>
                <option value="transfer">Transfer Saja</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-2">Urutkan</label>
              <select value={sortBy} onChange={(e) => handleSortChange(e.target.value as any)} className="neo-input w-full px-4 py-4 text-base font-bold text-[#221f1a] appearance-none focus:outline-none">
                <option value="date">Tanggal Terbaru</option>
                <option value="amount">Jumlah Terbesar</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="neo-panel bg-[#fff8ea] overflow-hidden fade-in" style={{ animationDelay: '200ms' }}>
        <div className="p-4 sm:p-6 lg:p-8 border-b-[3px] border-[#221f1a] bg-[#f7ebd3] flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c]">Hasil Filter</p>
            <h3 className="text-lg sm:text-2xl font-black uppercase text-[#221f1a]">{filteredTransactions.length} Transaksi</h3>
          </div>
          <div className="neo-card bg-[#f9d66f] px-4 py-3 text-sm font-black text-[#221f1a] self-start md:self-auto">
            Prioritas baca: nominal → deskripsi → akun → tanggal
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 sm:py-16 px-4 sm:px-6">
            <div className="w-16 h-16 sm:w-24 sm:h-24 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <Calendar className="w-8 h-8 sm:w-12 sm:h-12 text-[#7b6d60]" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black uppercase text-[#221f1a] mb-2 sm:mb-3">Tidak ada transaksi ditemukan</h3>
            <p className="text-base sm:text-lg font-semibold text-[#6f6659] max-w-md mx-auto">
              {searchTerm || filterType !== 'all' ? 'Coba ubah pencarian atau filter.' : 'Mulai dengan menambahkan transaksi pertama Anda.'}
            </p>
          </div>
        ) : (
          <div className="p-4 sm:p-5 lg:p-6 space-y-4">
            {paginatedTransactions.map((transaction, index) => (
              <div
                key={transaction.id}
                className="neo-card bg-[#fff8ea] p-4 sm:p-5 group"
                style={{ animationDelay: `${Math.min(300 + index * 50, 800)}ms` }}
              >
                {/* Mobile layout */}
                <div className="sm:hidden">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-start space-x-3 min-w-0 flex-1">
                      <div className={`w-12 h-12 rounded-[16px] border-[3px] border-[#221f1a] flex items-center justify-center text-white shrink-0 ${getTransactionColor(transaction.type)}`}>
                        {getTransactionIcon(transaction.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-black text-[#221f1a] text-base truncate mb-1 uppercase">{transaction.description}</h4>
                        <div className="space-y-1 text-sm">
                          <div className="font-semibold text-[#5f5649]">{transaction.category}</div>
                          <div className="flex items-center gap-2 text-[#7b6d60]"><Wallet className="w-3 h-3 shrink-0" /><span className="font-semibold truncate">{getAccountDisplayText(transaction)}</span></div>
                          <div className="flex items-center gap-2 text-[#7b6d60]"><Calendar className="w-3 h-3 shrink-0" /><span className="font-semibold">{formatDate(transaction.date)}</span></div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {transaction.type !== 'transfer' && (
                        <button
                          onClick={() => handleEditOpen(transaction)}
                          className="neo-button bg-[#d7e6df] p-2 text-[#221f1a] focus-ring"
                          title="Edit transaksi"
                          aria-label={`Edit ${transaction.description}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(transaction.id, transaction.description)}
                        className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring"
                        title="Hapus transaksi"
                        aria-label={`Hapus ${transaction.description}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xl font-black ${getAmountColor(transaction.type)}`}>
                      {getAmountPrefix(transaction.type)}{formatCurrency(transaction.amount)}
                    </span>
                  </div>
                </div>

                {/* Desktop layout */}
                <div className="hidden sm:flex items-center justify-between gap-5">
                  <div className="flex items-center space-x-4 lg:space-x-6 min-w-0 flex-1">
                    <div className={`w-12 h-12 lg:w-16 lg:h-16 rounded-[18px] border-[3px] border-[#221f1a] flex items-center justify-center text-white shrink-0 ${getTransactionColor(transaction.type)}`}>
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-black text-[#221f1a] text-lg lg:text-xl truncate mb-2 uppercase">{transaction.description}</h4>
                      <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-4 text-[#7b6d60]">
                        <div className="font-semibold mb-1 lg:mb-0">{transaction.category}</div>
                        <div className="flex items-center space-x-2 mb-1 lg:mb-0">
                          <Wallet className="w-4 h-4" />
                          <span className="font-semibold">{getAccountDisplayText(transaction)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span className="font-semibold">{formatDate(transaction.date)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 lg:space-x-4 shrink-0">
                    <div className="text-right">
                      <span className={`text-xl lg:text-2xl font-black ${getAmountColor(transaction.type)}`}>
                        {getAmountPrefix(transaction.type)}{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                    {transaction.type !== 'transfer' && (
                      <button
                        onClick={() => handleEditOpen(transaction)}
                        className="neo-button bg-[#d7e6df] p-2 lg:p-3 text-[#221f1a] focus-ring opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                        title="Edit transaksi"
                        aria-label={`Edit ${transaction.description}`}
                      >
                        <Pencil className="w-5 h-5 lg:w-6 lg:h-6" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(transaction.id, transaction.description)}
                      className="neo-button bg-[#f2c1af] p-2 lg:p-3 text-[#221f1a] focus-ring opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      title="Hapus transaksi"
                      aria-label={`Hapus ${transaction.description}`}
                    >
                      <Trash2 className="w-5 h-5 lg:w-6 lg:h-6" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Load More */}
            {hasMore && (
              <div className="pt-4 text-center">
                <button
                  onClick={handleLoadMore}
                  className="neo-button bg-[#f9d66f] px-8 py-4 text-[#221f1a] font-black uppercase tracking-[0.08em] inline-flex items-center gap-3"
                >
                  <span>Muat {Math.min(ITEMS_PER_PAGE, filteredTransactions.length - visibleCount)} Lagi</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
                <p className="mt-3 text-sm font-semibold text-[#7b6d60]">
                  Menampilkan {paginatedTransactions.length} dari {filteredTransactions.length} transaksi
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== Edit Transaction Modal ===== */}
      <Modal
        isOpen={!!editingTransaction}
        onClose={handleEditClose}
        title="Edit Transaksi"
        maxWidth="max-w-[340px]"
        showCloseButton={true}
        titleIcon={
          editingTransaction && (
            <div className={`w-8 h-8 rounded-[10px] border-[2px] border-[#221f1a] flex items-center justify-center text-white shrink-0 ${getTransactionColor(editingTransaction.type)}`}>
              <Pencil className="w-3.5 h-3.5" />
            </div>
          )
        }
      >
        {editingTransaction && (
          <form onSubmit={handleEditSubmit} className="px-4 pt-3 pb-4 space-y-2.5">
            {/* Amount - prominent */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#7b6d60] mb-1 block">Jumlah</label>
              <input
                type="text"
                inputMode="numeric"
                value={editDisplayAmount}
                onChange={(e) => handleEditAmountChange(e.target.value)}
                className="neo-input w-full px-3 py-2 text-base font-black text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
                placeholder="0"
                required
              />
            </div>

            {/* Akun & Kategori */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#7b6d60] mb-1 block">Akun</label>
                <select
                  value={editForm.accountId}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, accountId: e.target.value }))}
                  className="neo-input w-full px-2.5 py-2 text-xs font-bold text-[#221f1a] appearance-none focus:outline-none"
                  required
                >
                  <option value="">Pilih</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#7b6d60] mb-1 block">Kategori</label>
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="neo-input w-full px-2.5 py-2 text-xs font-bold text-[#221f1a] appearance-none focus:outline-none"
                  required
                >
                  <option value="">Pilih</option>
                  {editCategoryList.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#7b6d60] mb-1 block">Deskripsi</label>
              <input
                type="text"
                value={editForm.description}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                className="neo-input w-full px-3 py-2 text-xs font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
                placeholder="Deskripsi"
                required
              />
            </div>

            {/* Tanggal */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#7b6d60] mb-1 block">Tanggal</label>
              <input
                type="date"
                value={editForm.date}
                onChange={(e) => setEditForm((prev) => ({ ...prev, date: e.target.value }))}
                className="neo-input w-full px-3 py-2 text-xs font-bold text-[#221f1a] focus:outline-none"
                required
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={handleEditClose} className="neo-button flex-1 py-2.5 bg-[#f5e8cb] text-[#221f1a] font-black uppercase text-xs">
                Batal
              </button>
              <button type="submit" disabled={isEditSubmitting} className="neo-button flex-1 py-2.5 bg-[#4f7c82] text-[#fff8ea] font-black uppercase text-xs disabled:opacity-50">
                {isEditSubmitting ? (
                  <div className="flex items-center justify-center gap-1.5">
                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Simpan...</span>
                  </div>
                ) : 'Simpan'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default TransactionList;
