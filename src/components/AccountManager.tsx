import React, { useState } from 'react';
import {
  Plus,
  Wallet,
  Building2,
  Smartphone,
  CreditCard,
  PiggyBank,
  TrendingUp,
  MoreHorizontal,
  Edit3,
  Trash2,
  Eye,
  X,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { Account, Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/dateUtils';

const AccountManager: React.FC = () => {
  const { accounts, addAccount, updateAccount, deleteAccount, loading, transactions } = useBudget();
  const { showToast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [selectedAccountDetails, setSelectedAccountDetails] = useState<Account | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'other' as Account['type'],
    color: '#4F7C82',
    icon: 'Wallet',
  });

  const accountTypes = [
    { value: 'bank', label: 'Bank', icon: Building2 },
    { value: 'cash', label: 'Tunai', icon: Wallet },
    { value: 'digital_wallet', label: 'Dompet Digital', icon: Smartphone },
    { value: 'credit_card', label: 'Kartu Kredit', icon: CreditCard },
    { value: 'savings', label: 'Tabungan', icon: PiggyBank },
    { value: 'investment', label: 'Investasi', icon: TrendingUp },
    { value: 'other', label: 'Lainnya', icon: MoreHorizontal },
  ];

  const predefinedColors = ['#4F7C82', '#87986A', '#E9B44C', '#CB6D51', '#D9867C', '#7E8C65', '#B5835A', '#C8B79C'];

  const getIconComponent = (iconName: string) => {
    const icons: { [key: string]: any } = {
      Wallet,
      Building2,
      Smartphone,
      CreditCard,
      PiggyBank,
      TrendingUp,
      MoreHorizontal,
    };
    return icons[iconName] || Wallet;
  };

  const getAccountTransactions = (accountId: string): Transaction[] => {
    return transactions
      .filter((t) => t.accountId === accountId || t.transferToAccountId === accountId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast('Nama akun tidak boleh kosong', 'error');
      return;
    }

    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, {
          name: formData.name.trim(),
          type: formData.type,
          color: formData.color,
          icon: formData.icon,
          isActive: true,
        });
        showToast('Akun berhasil diperbarui!', 'success');
        setEditingAccount(null);
      } else {
        await addAccount({
          name: formData.name.trim(),
          type: formData.type,
          color: formData.color,
          icon: formData.icon,
          isActive: true,
        });
        showToast('Akun berhasil ditambahkan!', 'success');
      }

      resetForm();
    } catch {
      showToast('Gagal menyimpan akun. Silakan coba lagi.', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'other',
      color: '#4F7C82',
      icon: 'Wallet',
    });
    setShowAddForm(false);
    setEditingAccount(null);
  };

  const startEdit = (account: Account) => {
    setFormData({
      name: account.name,
      type: account.type,
      color: account.color,
      icon: account.icon,
    });
    setEditingAccount(account);
    setShowAddForm(true);
  };

  const handleDelete = async (account: Account) => {
    const confirmMessage = `Apakah Anda yakin ingin menghapus akun "${account.name}"?\n\nPerhatian: akun tidak dapat dihapus jika masih punya transaksi atau saldo.`;

    if (window.confirm(confirmMessage)) {
      try {
        await deleteAccount(account.id);
        showToast(`Akun "${account.name}" berhasil dihapus!`, 'success');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Gagal menghapus akun';
        showToast(errorMessage, 'error');
      }
    }
  };

  const getTransactionIcon = (transaction: Transaction, accountId: string) => {
    if (transaction.type === 'transfer') {
      return transaction.accountId === accountId ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />;
    }
    return transaction.type === 'income' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />;
  };

  const getTransactionColor = (transaction: Transaction, accountId: string) => {
    if (transaction.type === 'transfer') {
      return transaction.accountId === accountId ? 'text-[#9b4a33]' : 'text-[#2b5c61]';
    }
    return transaction.type === 'income' ? 'text-[#4a6337]' : 'text-[#9b4a33]';
  };

  const getTransactionAmount = (transaction: Transaction, accountId: string) => {
    if (transaction.type === 'transfer') {
      return transaction.accountId === accountId ? -transaction.amount : transaction.amount;
    }
    return transaction.type === 'income' ? transaction.amount : -transaction.amount;
  };

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-[#eadfc7] rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-[#eadfc7] rounded-[24px]"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-[#221f1a]">
      <div className="fade-in">
        <div className="flex items-center space-x-4 mb-4">
          <div className="neo-card bg-[#4f7c82] p-4 rounded-[20px]">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Account Board</p>
            <h2 className="text-4xl sm:text-3xl font-black uppercase tracking-tight">Dompet & Rekening</h2>
            <p className="text-base font-semibold text-[#5f5649]">Hal penting dibuat menonjol: total saldo, tambah akun, aksi lihat/edit/hapus.</p>
          </div>
        </div>
      </div>

      <div className="neo-panel bg-[#fff1c9] p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c] mb-2">Highlight Utama</p>
            <p className="text-lg font-black uppercase text-[#221f1a] mb-2">Total Saldo</p>
            <p className={`text-4xl sm:text-5xl font-black tracking-tight ${totalBalance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>
              {formatCurrency(totalBalance)}
            </p>
            <p className="text-[#6f6659] mt-2 font-semibold">{accounts.length} akun aktif</p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="neo-button inline-flex items-center justify-center gap-3 px-6 py-4 bg-[#cb6d51] text-[#fff8ea] font-black uppercase tracking-[0.08em] self-start lg:self-auto"
          >
            <Plus className="w-5 h-5" />
            {editingAccount ? 'Edit Akun' : 'Tambah Akun Baru'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="neo-panel bg-[#fff4d6] p-8 slide-in">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#8e5a3c]">Form Akun</p>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">{editingAccount ? 'Edit Akun' : 'Tambah Akun Baru'}</h3>
            </div>
            <div className="neo-card bg-[#f9d66f] px-4 py-3 text-sm font-black text-[#221f1a] self-start">Primary action: simpan akun</div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Nama Akun</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="neo-input w-full px-5 py-4 text-lg font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
                placeholder="Contoh: Bank BCA, GoPay, Tunai"
                required
              />
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Jenis Akun</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {accountTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: type.value as Account['type'] })}
                      className={`rounded-[18px] border-[3px] p-4 transition-all duration-200 ${
                        formData.type === type.value
                          ? 'border-[#221f1a] bg-[#87986a] text-[#221f1a] shadow-[4px_4px_0_0_#221f1a]'
                          : 'border-[#221f1a] bg-[#fff3dc] text-[#221f1a] hover:-translate-y-[1px]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent className="w-5 h-5" />
                        <span className="font-black text-sm text-left">{type.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
              <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">Warna Akun</label>
              <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-3">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-12 h-12 rounded-[16px] border-[3px] transition-all duration-200 ${
                      formData.color === color ? 'border-[#221f1a] scale-110 shadow-[4px_4px_0_0_#221f1a]' : 'border-[#221f1a]'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="neo-button flex-1 py-5 bg-[#4f7c82] text-[#fff8ea] font-black text-lg uppercase tracking-[0.08em]">
                {editingAccount ? 'Perbarui Akun' : 'Tambah Akun'}
              </button>
              <button type="button" onClick={resetForm} className="neo-button px-8 py-5 bg-[#f5e8cb] text-[#221f1a] font-black uppercase tracking-[0.08em]">
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account, index) => {
          const IconComponent = getIconComponent(account.icon);
          const accountTransactions = getAccountTransactions(account.id);

          return (
            <div key={account.id} className="neo-panel bg-[#fff8ea] p-6 group fade-in" style={{ animationDelay: `${300 + index * 100}ms` }}>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="p-4 rounded-[18px] border-[3px] border-[#221f1a]" style={{ backgroundColor: account.color }}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSelectedAccountDetails(account)} className="neo-button bg-[#f9d66f] p-2 text-[#221f1a] focus-ring" title="Lihat detail transaksi">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => startEdit(account)} className="neo-button bg-[#d7e6df] p-2 text-[#221f1a] focus-ring" title="Edit akun">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(account)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring" title="Hapus akun">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-black uppercase text-[#221f1a] mb-2">{account.name}</h3>
              <p className="text-sm text-[#7b6d60] mb-4 font-semibold capitalize">{accountTypes.find((t) => t.value === account.type)?.label || account.type}</p>
              <p className={`text-3xl font-black tracking-tight ${account.balance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>{formatCurrency(account.balance)}</p>

              <div className="mt-5 neo-card bg-[#f7ebd3] p-4">
                <div className="text-xs text-[#7b6d60] mb-2 font-black uppercase tracking-[0.16em]">Preview Transaksi</div>
                {accountTransactions.length > 0 ? (
                  <div className="space-y-2">
                    {accountTransactions.slice(0, 2).map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#5f5649] truncate flex-1 mr-2 font-semibold">{transaction.description}</span>
                        <span className={`font-black ${getTransactionColor(transaction, account.id)}`}>
                          {getTransactionAmount(transaction, account.id) > 0 ? '+' : ''}
                          {formatCurrency(Math.abs(getTransactionAmount(transaction, account.id)))}
                        </span>
                      </div>
                    ))}
                    {accountTransactions.length > 2 && <div className="text-xs text-[#8a7e70] text-center pt-1 font-semibold">+{accountTransactions.length - 2} transaksi lainnya</div>}
                  </div>
                ) : (
                  <div className="text-xs text-[#8a7e70] italic font-semibold">Belum ada transaksi</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-16 fade-in" style={{ animationDelay: '400ms' }}>
          <div className="w-24 h-24 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-6">
            <Wallet className="w-12 h-12 text-[#7b6d60]" />
          </div>
          <h3 className="text-2xl font-black uppercase text-[#221f1a] mb-3">Belum ada akun</h3>
          <p className="text-[#6f6659] text-lg max-w-md mx-auto font-semibold">Tambahkan akun pertama Anda untuk mulai mengelola keuangan lebih terorganisir.</p>
        </div>
      )}

      {selectedAccountDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#221f1a]/60 p-4">
          <div className="neo-panel bg-[#fff8ea] w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b-[3px] border-[#221f1a] bg-[#f7ebd3]">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-[18px] border-[3px] border-[#221f1a]" style={{ backgroundColor: selectedAccountDetails.color }}>
                  {React.createElement(getIconComponent(selectedAccountDetails.icon), { className: 'w-6 h-6 text-white' })}
                </div>
                <div>
                  <h3 className="text-2xl font-black uppercase text-[#221f1a]">{selectedAccountDetails.name}</h3>
                  <p className="text-[#5f5649] capitalize font-semibold">{accountTypes.find((t) => t.value === selectedAccountDetails.type)?.label || selectedAccountDetails.type}</p>
                </div>
              </div>
              <button onClick={() => setSelectedAccountDetails(null)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 border-b-[3px] border-[#221f1a] text-center bg-[#fff1c9]">
              <p className="text-sm font-black text-[#5f5649] mb-2 uppercase tracking-[0.18em]">Saldo Saat Ini</p>
              <p className={`text-4xl font-black tracking-tight ${selectedAccountDetails.balance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>
                {formatCurrency(selectedAccountDetails.balance)}
              </p>
            </div>

            <div className="p-6">
              <h4 className="text-lg font-black uppercase text-[#221f1a] mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Riwayat Transaksi (10 Terbaru)
              </h4>

              <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
                {getAccountTransactions(selectedAccountDetails.id).length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 text-[#b8aa96] mx-auto mb-4" />
                    <h5 className="text-xl font-black uppercase text-[#5f5649] mb-2">Belum ada transaksi</h5>
                    <p className="text-[#7b6d60] font-semibold">Transaksi akan muncul di sini setelah Anda menambahkannya.</p>
                  </div>
                ) : (
                  getAccountTransactions(selectedAccountDetails.id).map((transaction, index) => {
                    const amount = getTransactionAmount(transaction, selectedAccountDetails.id);
                    const isIncoming = amount > 0;

                    return (
                      <div key={transaction.id} className="neo-card bg-[#f7ebd3] p-4" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center space-x-4 flex-1 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-[14px] border-[3px] border-[#221f1a] flex items-center justify-center ${
                                transaction.type === 'transfer'
                                  ? transaction.accountId === selectedAccountDetails.id
                                    ? 'bg-[#f2c1af] text-[#9b4a33]'
                                    : 'bg-[#d7e6df] text-[#2b5c61]'
                                  : isIncoming
                                    ? 'bg-[#dfe8c9] text-[#4a6337]'
                                    : 'bg-[#f2c1af] text-[#9b4a33]'
                              }`}
                            >
                              {getTransactionIcon(transaction, selectedAccountDetails.id)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h6 className="font-black text-[#221f1a] truncate uppercase">{transaction.description}</h6>
                              <div className="flex items-center space-x-2 text-sm text-[#7b6d60] font-semibold">
                                <span>{transaction.category}</span>
                                <span>•</span>
                                <span>{formatDate(transaction.date)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right ml-4">
                            <span className={`text-lg font-black ${getTransactionColor(transaction, selectedAccountDetails.id)}`}>
                              {isIncoming ? '+' : ''}
                              {formatCurrency(Math.abs(amount))}
                            </span>
                            {transaction.type === 'transfer' && <p className="text-xs text-[#7b6d60] font-semibold">{transaction.accountId === selectedAccountDetails.id ? 'Keluar' : 'Masuk'}</p>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountManager;
