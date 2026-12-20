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
import { formatCurrency, formatDate, formatNumberWithDots, parseFormattedNumber } from '../utils/dateUtils';

const AccountManager: React.FC = () => {
  const { accounts, addAccount, updateAccount, deleteAccount, loading, transactions } = useBudget();
  const { showToast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [selectedAccountDetails, setSelectedAccountDetails] = useState<Account | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'other' as Account['type'],
    color: '#16C784',
    icon: 'Wallet',
    balance: '',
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

  const predefinedColors = ['#16C784', '#0B7A63', '#C6F24E', '#FF6B57', '#FF8A7A', '#1D7FA8', '#5F7A00', '#5F7A72'];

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

    const openingBalance = formData.balance ? parseFloat(parseFormattedNumber(formData.balance)) : 0;
    if (Number.isNaN(openingBalance) || openingBalance < 0) {
      showToast('Saldo awal tidak valid', 'error');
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
          balance: openingBalance,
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
          balance: openingBalance,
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
      color: '#16C784',
      icon: 'Wallet',
      balance: '',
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
      balance: account.balance ? formatNumberWithDots(account.balance.toString()) : '',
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
      return transaction.accountId === accountId ? 'text-terracotta-deep' : 'text-teal-deep';
    }
    return transaction.type === 'income' ? 'text-olive-deep' : 'text-terracotta-deep';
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
          <div className="h-8 bg-surface-soft rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-surface-soft rounded-[24px]"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-ink">
      <div className="fade-in">
        <div className="flex items-center space-x-4 mb-4">
          <div className="soft-card bg-teal p-4 rounded-[20px]">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep">Kelola Saldo</p>
            <h2 className="text-4xl sm:text-3xl font-bold tracking-tight">Dompet & Rekening</h2>
            <p className="text-base font-semibold text-muted">Hal penting dibuat menonjol: total saldo, tambah akun, aksi lihat/edit/hapus.</p>
          </div>
        </div>
      </div>

      <div className="soft-panel bg-mustard-soft p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep mb-2">Highlight Utama</p>
            <p className="text-lg font-bold text-ink mb-2">Total Saldo</p>
            <p className={`text-4xl sm:text-5xl font-bold tracking-tight ${totalBalance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>
              {formatCurrency(totalBalance)}
            </p>
            <p className="text-muted mt-2 font-semibold">{accounts.length} akun aktif</p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="soft-button inline-flex items-center justify-center gap-3 px-6 py-4 bg-terracotta text-white font-bold tracking-normal self-start lg:self-auto"
          >
            <Plus className="w-5 h-5" />
            {editingAccount ? 'Edit Akun' : 'Tambah Akun Baru'}
          </button>
        </div>
      </div>

      {accounts.length > 0 && totalBalance === 0 && transactions.length === 0 && !showAddForm && (
        <div className="soft-panel bg-teal-soft p-5 sm:p-6 fade-in">
          <h3 className="text-lg font-bold text-ink">Langkah berikutnya: isi saldo awal</h3>
          <p className="mt-1 font-semibold text-muted">
            Dompetmu sudah siap, tapi saldonya masih nol. Tambah akun baru dengan saldo awal, atau edit akun yang ada lalu isi
            kolom Saldo Saat Ini — setelah itu kamu bisa catat transaksi pertama.
          </p>
        </div>
      )}

      {showAddForm && (
        <div className="soft-panel bg-surface-soft p-8 slide-in">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Form Akun</p>
              <h3 className="text-2xl font-bold text-ink">{editingAccount ? 'Edit Akun' : 'Tambah Akun Baru'}</h3>
            </div>
            <div className="soft-card bg-mustard px-4 py-3 text-sm font-bold text-ink self-start">Langkah berikutnya: simpan akun</div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Nama Akun</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="soft-input w-full px-5 py-4 text-lg font-bold text-ink placeholder:text-muted focus:outline-none"
                placeholder="Contoh: Bank BCA, GoPay, Tunai"
                required
              />
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label htmlFor="account-balance" className="block text-sm font-bold tracking-normal text-muted mb-3">
                {editingAccount ? 'Saldo Saat Ini' : 'Saldo Awal'}
              </label>
              <div className="relative">
                <input
                  id="account-balance"
                  type="text"
                  inputMode="numeric"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: formatNumberWithDots(e.target.value) })}
                  className="soft-input w-full px-5 py-4 pr-20 text-lg font-bold text-ink placeholder:text-muted focus:outline-none"
                  placeholder="Contoh: 500.000"
                />
                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">IDR</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-muted">
                {editingAccount
                  ? 'Ubah kalau saldo tercatat belum sama dengan saldo sebenarnya.'
                  : 'Isi saldo yang sudah ada di dompet/rekening ini. Boleh dikosongkan kalau mulai dari nol.'}
              </p>
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Jenis Akun</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {accountTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: type.value as Account['type'] })}
                      className={`rounded-[18px] border p-4 transition-all duration-200 ${
                        formData.type === type.value
                          ? 'border-line bg-olive text-ink shadow-soft-sm'
                          : 'border-line bg-surface-soft text-ink hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent className="w-5 h-5" />
                        <span className="font-bold text-sm text-left">{type.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Warna Akun</label>
              <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-3">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-12 h-12 rounded-[16px] border transition-all duration-200 ${
                      formData.color === color ? 'border-line scale-110 shadow-soft-sm' : 'border-line'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="soft-button flex-1 py-5 bg-teal text-white font-bold text-lg tracking-normal">
                {editingAccount ? 'Perbarui Akun' : 'Tambah Akun'}
              </button>
              <button type="button" onClick={resetForm} className="soft-button px-8 py-5 bg-surface-soft text-ink font-bold tracking-normal">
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
            <div key={account.id} className="soft-panel bg-surface p-6 group fade-in" style={{ animationDelay: `${300 + index * 100}ms` }}>
              <div className="flex items-center justify-between mb-6 gap-3">
                <div className="p-4 rounded-[18px] border border-line" style={{ backgroundColor: account.color }}>
                  <IconComponent className="w-8 h-8 text-onbright" />
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSelectedAccountDetails(account)} className="soft-button bg-mustard p-2 text-ink focus-ring" title="Lihat detail transaksi">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => startEdit(account)} className="soft-button bg-teal-soft p-2 text-ink focus-ring" title="Edit akun">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(account)} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring" title="Hapus akun">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-ink mb-2">{account.name}</h3>
              <p className="text-sm text-muted mb-4 font-semibold capitalize">{accountTypes.find((t) => t.value === account.type)?.label || account.type}</p>
              <p className={`text-3xl font-bold tracking-tight ${account.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>{formatCurrency(account.balance)}</p>

              <div className="mt-5 soft-card bg-surface-soft p-4">
                <div className="text-xs text-muted mb-2 font-bold tracking-normal">Preview Transaksi</div>
                {accountTransactions.length > 0 ? (
                  <div className="space-y-2">
                    {accountTransactions.slice(0, 2).map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted truncate flex-1 mr-2 font-semibold">{transaction.description}</span>
                        <span className={`font-bold ${getTransactionColor(transaction, account.id)}`}>
                          {getTransactionAmount(transaction, account.id) > 0 ? '+' : ''}
                          {formatCurrency(Math.abs(getTransactionAmount(transaction, account.id)))}
                        </span>
                      </div>
                    ))}
                    {accountTransactions.length > 2 && <div className="text-xs text-muted text-center pt-1 font-semibold">+{accountTransactions.length - 2} transaksi lainnya</div>}
                  </div>
                ) : (
                  <div className="text-xs text-muted italic font-semibold">Belum ada transaksi</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-16 fade-in" style={{ animationDelay: '400ms' }}>
          <div className="w-24 h-24 border border-line bg-surface-soft rounded-[24px] flex items-center justify-center mx-auto mb-6">
            <Wallet className="w-12 h-12 text-muted" />
          </div>
          <h3 className="text-2xl font-bold text-ink mb-3">Belum ada akun</h3>
          <p className="text-muted text-lg max-w-md mx-auto font-semibold">Tambahkan akun pertama Anda untuk mulai mengelola keuangan lebih terorganisir.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="soft-button mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 bg-terracotta px-6 py-3 font-bold text-white"
          >
            <Plus className="w-5 h-5" />
            Buat dompet pertama
          </button>
        </div>
      )}

      {selectedAccountDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 dark:bg-black/70 p-4">
          <div className="soft-panel bg-surface w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-line bg-surface-soft">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-[18px] border border-line" style={{ backgroundColor: selectedAccountDetails.color }}>
                  {React.createElement(getIconComponent(selectedAccountDetails.icon), { className: 'w-6 h-6 text-onbright' })}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-ink">{selectedAccountDetails.name}</h3>
                  <p className="text-muted capitalize font-semibold">{accountTypes.find((t) => t.value === selectedAccountDetails.type)?.label || selectedAccountDetails.type}</p>
                </div>
              </div>
              <button onClick={() => setSelectedAccountDetails(null)} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 border-b border-line text-center bg-mustard-soft">
              <p className="text-sm font-bold text-muted mb-2 tracking-normal">Saldo Saat Ini</p>
              <p className={`text-4xl font-bold tracking-tight ${selectedAccountDetails.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>
                {formatCurrency(selectedAccountDetails.balance)}
              </p>
            </div>

            <div className="p-6">
              <h4 className="text-lg font-bold text-ink mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Riwayat Transaksi (10 Terbaru)
              </h4>

              <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
                {getAccountTransactions(selectedAccountDetails.id).length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 text-sand mx-auto mb-4" />
                    <h5 className="text-xl font-bold text-muted mb-2">Belum ada transaksi</h5>
                    <p className="text-muted font-semibold">Transaksi akan muncul di sini setelah Anda menambahkannya.</p>
                  </div>
                ) : (
                  getAccountTransactions(selectedAccountDetails.id).map((transaction, index) => {
                    const amount = getTransactionAmount(transaction, selectedAccountDetails.id);
                    const isIncoming = amount > 0;

                    return (
                      <div key={transaction.id} className="soft-card bg-surface-soft p-4" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center space-x-4 flex-1 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-[14px] border border-line flex items-center justify-center ${
                                transaction.type === 'transfer'
                                  ? transaction.accountId === selectedAccountDetails.id
                                    ? 'bg-terracotta-soft text-terracotta-deep'
                                    : 'bg-teal-soft text-teal-deep'
                                  : isIncoming
                                    ? 'bg-olive-soft text-olive-deep'
                                    : 'bg-terracotta-soft text-terracotta-deep'
                              }`}
                            >
                              {getTransactionIcon(transaction, selectedAccountDetails.id)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h6 className="font-bold text-ink truncate ">{transaction.description}</h6>
                              <div className="flex items-center space-x-2 text-sm text-muted font-semibold">
                                <span>{transaction.category}</span>
                                <span>•</span>
                                <span>{formatDate(transaction.date)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right ml-4">
                            <span className={`text-lg font-bold ${getTransactionColor(transaction, selectedAccountDetails.id)}`}>
                              {isIncoming ? '+' : ''}
                              {formatCurrency(Math.abs(amount))}
                            </span>
                            {transaction.type === 'transfer' && <p className="text-xs text-muted font-semibold">{transaction.accountId === selectedAccountDetails.id ? 'Keluar' : 'Masuk'}</p>}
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
