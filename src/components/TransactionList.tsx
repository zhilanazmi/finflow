import React, { useState } from 'react';
import { Search, Calendar, Filter, Trash2, ChevronDown, Eye, Plus, Minus, ArrowRightLeft, Wallet } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate } from '../utils/dateUtils';

const TransactionList: React.FC = () => {
  const { transactions, deleteTransaction, loading, accounts } = useBudget();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [showFilters, setShowFilters] = useState(false);

  const getAccountName = (accountId?: string) => {
    if (!accountId) return 'Akun tidak diketahui';
    const account = accounts.find((acc) => acc.id === accountId);
    return account ? account.name : 'Akun tidak ditemukan';
  };

  const getAccountDisplayText = (transaction: any) => {
    if (transaction.type === 'transfer' && transaction.transferToAccountId) {
      return `${getAccountName(transaction.accountId)} → ${getAccountName(transaction.transferToAccountId)}`;
    }
    return getAccountName(transaction.accountId);
  };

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

  const filteredTransactions = transactions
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
      case 'income':
        return <Plus className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'expense':
        return <Minus className="w-5 h-5 sm:w-6 sm:h-6" />;
      case 'transfer':
        return <ArrowRightLeft className="w-5 h-5 sm:w-6 sm:h-6" />;
      default:
        return <Minus className="w-5 h-5 sm:w-6 sm:h-6" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'bg-[#87986a]';
      case 'expense':
        return 'bg-[#cb6d51]';
      case 'transfer':
        return 'bg-[#4f7c82]';
      default:
        return 'bg-[#c8b79c]';
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'text-[#4a6337]';
      case 'expense':
        return 'text-[#9b4a33]';
      case 'transfer':
        return 'text-[#2b5c61]';
      default:
        return 'text-[#5f5649]';
    }
  };

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'income':
        return '+';
      case 'expense':
        return '-';
      case 'transfer':
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 text-[#221f1a]">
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
                onChange={(e) => setSearchTerm(e.target.value)}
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
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense' | 'transfer')}
                className="neo-input w-full px-4 py-4 text-base font-bold text-[#221f1a] appearance-none focus:outline-none"
              >
                <option value="all">Semua Jenis</option>
                <option value="income">Pemasukan Saja</option>
                <option value="expense">Pengeluaran Saja</option>
                <option value="transfer">Transfer Saja</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-2">Urutkan</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
                className="neo-input w-full px-4 py-4 text-base font-bold text-[#221f1a] appearance-none focus:outline-none"
              >
                <option value="date">Tanggal Terbaru</option>
                <option value="amount">Jumlah Terbesar</option>
              </select>
            </div>
          </div>
        </div>
      </div>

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
            {filteredTransactions.map((transaction, index) => (
              <div
                key={transaction.id}
                className="neo-card bg-[#fff8ea] p-4 sm:p-5 group"
                style={{ animationDelay: `${300 + index * 50}ms` }}
              >
                <div className="sm:hidden">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex items-start space-x-3 min-w-0 flex-1">
                      <div className={`w-12 h-12 rounded-[16px] border-[3px] border-[#221f1a] flex items-center justify-center text-white ${getTransactionColor(transaction.type)}`}>
                        {getTransactionIcon(transaction.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-black text-[#221f1a] text-base truncate mb-1 uppercase">{transaction.description}</h4>
                        <div className="space-y-1 text-sm">
                          <div className="font-semibold text-[#5f5649]">{transaction.category}</div>
                          <div className="flex items-center gap-2 text-[#7b6d60]"><Wallet className="w-3 h-3" /><span className="font-semibold truncate">{getAccountDisplayText(transaction)}</span></div>
                          <div className="flex items-center gap-2 text-[#7b6d60]"><Calendar className="w-3 h-3" /><span className="font-semibold">{formatDate(transaction.date)}</span></div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(transaction.id, transaction.description)}
                      className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring"
                      title="Hapus transaksi"
                      aria-label={`Hapus ${transaction.description}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-right">
                    <span className={`text-xl font-black ${getAmountColor(transaction.type)}`}>
                      {getAmountPrefix(transaction.type)}{formatCurrency(transaction.amount)}
                    </span>
                  </div>
                </div>

                <div className="hidden sm:flex items-center justify-between gap-5">
                  <div className="flex items-center space-x-4 lg:space-x-6 min-w-0 flex-1">
                    <div className={`w-12 h-12 lg:w-16 lg:h-16 rounded-[18px] border-[3px] border-[#221f1a] flex items-center justify-center text-white ${getTransactionColor(transaction.type)}`}>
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

                  <div className="flex items-center space-x-4 ml-6">
                    <div className="text-right">
                      <span className={`text-xl lg:text-2xl font-black ${getAmountColor(transaction.type)}`}>
                        {getAmountPrefix(transaction.type)}{formatCurrency(transaction.amount)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(transaction.id, transaction.description)}
                      className="neo-button bg-[#f2c1af] p-2 lg:p-3 text-[#221f1a] focus-ring opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                      title="Hapus transaksi"
                      aria-label={`Hapus ${transaction.description}`}
                    >
                      <Trash2 className="w-5 h-5 lg:w-6 lg:h-6" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionList;
