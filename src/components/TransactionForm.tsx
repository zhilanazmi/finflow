import React, { useEffect, useState } from 'react';
import { Plus, Minus, Calendar, Tag, FileText, Wallet, DollarSign, HelpCircle } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { Transaction } from '../types';
import { formatCurrency, formatNumberWithDots, parseFormattedNumber, getTodayDateString } from '../utils/dateUtils';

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

const TransactionForm: React.FC<TransactionFormProps> = ({ onNavigate, initialType = 'expense', initialTemplate }) => {
  const { addTransaction, categories, incomeCategories, accounts } = useBudget();
  const { showToast } = useToast();

  const getInitialFormData = () => {
    if (initialTemplate) {
      return {
        type: initialTemplate.type,
        amount: initialTemplate.amount ? initialTemplate.amount.toString() : '',
        category: initialTemplate.category,
        description: initialTemplate.description,
        date: new Date().toISOString().split('T')[0],
        accountId: initialTemplate.accountId || '',
      };
    }
    return {
      type: initialType,
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      accountId: '',
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());
  const [displayAmount, setDisplayAmount] = useState(
    initialTemplate?.amount ? formatNumberWithDots(initialTemplate.amount.toString()) : ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialTemplate) {
      setFormData({
        type: initialTemplate.type,
        amount: initialTemplate.amount ? initialTemplate.amount.toString() : '',
        category: initialTemplate.category,
        description: initialTemplate.description,
        date: new Date().toISOString().split('T')[0],
        accountId: initialTemplate.accountId || '',
      });
      setDisplayAmount(initialTemplate.amount ? formatNumberWithDots(initialTemplate.amount.toString()) : '');
      return;
    }

    setFormData({
      type: initialType,
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      accountId: '',
    });
    setDisplayAmount('');
  }, [initialTemplate, initialType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount || !formData.category || !formData.description || !formData.accountId) {
      showToast('Mohon lengkapi semua field yang diperlukan', 'error');
      return;
    }

    const amount = parseFloat(parseFormattedNumber(formData.amount));
    if (amount <= 0 || isNaN(amount)) {
      showToast('Jumlah harus lebih besar dari nol', 'error');
      return;
    }

    if (formData.type === 'expense') {
      const selectedAccount = accounts.find((acc) => acc.id === formData.accountId);
      if (selectedAccount && selectedAccount.balance < amount) {
        showToast('Saldo akun tidak mencukupi untuk pengeluaran ini', 'error');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const transaction: Omit<Transaction, 'id' | 'createdAt'> = {
        type: formData.type,
        amount,
        category: formData.category,
        description: formData.description,
        date: formData.date,
        accountId: formData.accountId,
      };

      console.log('=== DEBUG TAMBAH TRANSAKSI ===');
      console.log('Tanggal hari ini (sistem):', getTodayDateString());
      console.log('Transaksi yang akan ditambahkan:', transaction);
      console.log('Apakah transaksi ini hari ini?', transaction.date === getTodayDateString());
      console.log('=============================');

      await addTransaction(transaction);

      setFormData({
        type: initialType,
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        accountId: '',
      });
      setDisplayAmount('');

      showToast(`${formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} berhasil ditambahkan!`, 'success');
    } catch {
      showToast('Gagal menambahkan transaksi. Silakan coba lagi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableCategories = formData.type === 'income' ? incomeCategories : categories;
  const selectedAccount = accounts.find((acc) => acc.id === formData.accountId);

  const inputBase =
    'neo-input w-full px-5 py-4 text-base font-bold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="neo-panel bg-[#fff4d6] p-6 sm:p-8 lg:p-10 slide-in">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="neo-card bg-[#f9d66f] p-4 rounded-[22px]">
              <Plus className="w-8 h-8 text-[#221f1a]" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Input Board</p>
              <h2 className="text-3xl sm:text-4xl font-black uppercase leading-none text-[#221f1a]">Tambah Transaksi</h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base font-semibold text-[#665d53]">
                Catat pemasukan atau pengeluaran dengan cepat. Fokus ke field penting. Baca saldo sebelum simpan.
              </p>
            </div>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="neo-button bg-[#4f7c82] px-5 py-3 text-[#fff8ea] font-black uppercase tracking-[0.08em] focus-ring flex items-center gap-2 self-start"
              title="Buka Panduan Cara Tambah Transaksi"
            >
              <HelpCircle className="w-5 h-5" />
              Panduan
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          <div className="neo-card bg-[#f7ebd3] p-5 sm:p-6 fade-in">
            <label className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-4">Jenis Transaksi</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'expense', category: '', accountId: '' })}
                className={`rounded-[20px] border-[3px] px-5 py-5 text-left transition-all duration-200 focus-ring ${
                  formData.type === 'expense'
                    ? 'border-[#221f1a] bg-[#e7896e] text-[#221f1a] shadow-[6px_6px_0_0_#221f1a] -translate-y-[2px]'
                    : 'border-[#221f1a] bg-[#fff8ea] text-[#221f1a] shadow-[4px_4px_0_0_#221f1a] hover:-translate-y-[2px]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[16px] border-[3px] border-[#221f1a] bg-[#fff8ea] flex items-center justify-center">
                    <Minus className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-lg font-black uppercase">Pengeluaran</p>
                    <p className="text-sm font-semibold">Uang keluar dari akun.</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, type: 'income', category: '', accountId: '' })}
                className={`rounded-[20px] border-[3px] px-5 py-5 text-left transition-all duration-200 focus-ring ${
                  formData.type === 'income'
                    ? 'border-[#221f1a] bg-[#87986a] text-[#221f1a] shadow-[6px_6px_0_0_#221f1a] -translate-y-[2px]'
                    : 'border-[#221f1a] bg-[#fff8ea] text-[#221f1a] shadow-[4px_4px_0_0_#221f1a] hover:-translate-y-[2px]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-[16px] border-[3px] border-[#221f1a] bg-[#fff8ea] flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-lg font-black uppercase">Pemasukan</p>
                    <p className="text-sm font-semibold">Uang masuk ke akun.</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6 fade-in">
              <label htmlFor="account" className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">
                Pilih Akun
              </label>
              <div className="relative">
                <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5f5649]" />
                <select
                  id="account"
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className={`${inputBase} pl-14 pr-5 appearance-none`}
                  required
                >
                  <option value="">Pilih akun</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} - {formatCurrency(account.balance)}
                    </option>
                  ))}
                </select>
              </div>
              {selectedAccount && (
                <div className="mt-4 rounded-[18px] border-[3px] border-[#221f1a] bg-[#f5e8cb] px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-2 border-[#221f1a]" style={{ backgroundColor: selectedAccount.color }} />
                    <span className="text-sm font-black text-[#221f1a]">{selectedAccount.name}</span>
                  </div>
                  <span className="text-sm font-black text-[#4f7c82]">{formatCurrency(selectedAccount.balance)}</span>
                </div>
              )}
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6 fade-in">
              <label htmlFor="amount" className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">
                Jumlah
              </label>
              <div className="relative">
                <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5f5649]" />
                <input
                  type="text"
                  id="amount"
                  value={displayAmount}
                  onChange={(e) => {
                    const formatted = formatNumberWithDots(e.target.value);
                    setDisplayAmount(formatted);
                    setFormData({ ...formData, amount: formatted });
                  }}
                  className={`${inputBase} pl-14 pr-20 text-2xl`}
                  placeholder="Contoh: 50.000"
                  inputMode="numeric"
                  required
                />
                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-black uppercase tracking-[0.16em] text-[#8a7e70]">
                  IDR
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6 fade-in">
              <label htmlFor="category" className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">
                Kategori
              </label>
              <div className="relative">
                <Tag className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5f5649]" />
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`${inputBase} pl-14 pr-5 appearance-none`}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {availableCategories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {availableCategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {availableCategories.slice(0, 8).map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: category.name })}
                      className={`rounded-[14px] border-[3px] px-3 py-2 text-sm font-black transition-all duration-200 ${
                        formData.category === category.name
                          ? 'border-[#221f1a] bg-[#f9d66f] text-[#221f1a] shadow-[4px_4px_0_0_#221f1a]'
                          : 'border-[#221f1a] bg-[#fff3dc] text-[#221f1a] hover:-translate-y-[1px]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full border border-[#221f1a]" style={{ backgroundColor: category.color }} />
                        {category.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="neo-card bg-[#fff8ea] p-5 sm:p-6 fade-in">
              <label htmlFor="date" className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">
                Tanggal
              </label>
              <div className="relative">
                <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5f5649]" />
                <input
                  type="date"
                  id="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={`${inputBase} pl-14 pr-5`}
                  required
                />
              </div>
            </div>
          </div>

          <div className="neo-card bg-[#fff8ea] p-5 sm:p-6 fade-in">
            <label htmlFor="description" className="block text-sm font-black uppercase tracking-[0.18em] text-[#5f5649] mb-3">
              Deskripsi
            </label>
            <div className="relative">
              <FileText className="absolute left-5 top-5 w-5 h-5 text-[#5f5649]" />
              <input
                type="text"
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`${inputBase} pl-14 pr-5`}
                placeholder="Contoh: makan siang, gaji bulanan, top up e-wallet"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="neo-card bg-[#f5e8cb] px-4 py-3 text-sm font-semibold text-[#5f5649]">
              Cek akun, jumlah, kategori. Baru simpan.
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`neo-button px-8 py-5 text-lg font-black uppercase tracking-[0.08em] disabled:opacity-60 disabled:cursor-not-allowed ${
                formData.type === 'income' ? 'bg-[#87986a] text-[#221f1a]' : 'bg-[#cb6d51] text-[#fff8ea]'
              }`}
            >
              {isSubmitting ? 'Menyimpan...' : `Tambah ${formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
