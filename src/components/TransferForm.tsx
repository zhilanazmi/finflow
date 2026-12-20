import React, { useState } from 'react';
import { ArrowRightLeft, ArrowRight, Calendar, FileText, DollarSign, Wallet } from 'lucide-react';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from '../utils/dateUtils';

const TransferForm: React.FC = () => {
  const { accounts, addTransaction } = useBudget();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    fromAccountId: '',
    toAccountId: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [displayAmount, setDisplayAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fromAccountId || !formData.toAccountId || !formData.amount || !formData.description) {
      showToast('Mohon lengkapi semua field yang diperlukan', 'error');
      return;
    }

    if (formData.fromAccountId === formData.toAccountId) {
      showToast('Akun asal dan tujuan tidak boleh sama', 'error');
      return;
    }

    const amount = parseFloat(parseFormattedNumber(formData.amount));
    if (amount <= 0 || isNaN(amount)) {
      showToast('Jumlah transfer harus lebih besar dari nol', 'error');
      return;
    }

    const sourceAccount = accounts.find((acc) => acc.id === formData.fromAccountId);
    if (sourceAccount && sourceAccount.balance < amount) {
      showToast('Saldo tidak mencukupi untuk transfer ini', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      await addTransaction({
        type: 'transfer',
        amount,
        category: 'Transfer',
        description: formData.description,
        date: formData.date,
        accountId: formData.fromAccountId,
        transferToAccountId: formData.toAccountId,
      });

      setFormData({
        fromAccountId: '',
        toAccountId: '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      setDisplayAmount('');

      showToast('Transfer berhasil dilakukan!', 'success');
    } catch {
      showToast('Gagal melakukan transfer. Silakan coba lagi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fromAccount = accounts.find((acc) => acc.id === formData.fromAccountId);
  const toAccount = accounts.find((acc) => acc.id === formData.toAccountId);
  const parsedAmount = parseFloat(parseFormattedNumber(formData.amount || '0')) || 0;
  const inputBase = 'soft-input w-full px-5 py-4 text-base font-bold text-ink placeholder:text-muted focus:outline-none';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="soft-panel bg-surface-soft p-6 sm:p-8 lg:p-10 slide-in">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="soft-card bg-teal p-4 rounded-[22px]">
              <ArrowRightLeft className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Transfer Board</p>
              <h2 className="text-3xl sm:text-4xl font-bold leading-none text-ink">Transfer Antar Akun</h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base font-semibold text-muted">
                Pilih akun asal, akun tujuan, jumlah. Highlight utama: saldo sumber harus cukup.
              </p>
            </div>
          </div>

          <div className="soft-card bg-mustard px-4 py-3 text-sm font-bold tracking-normal text-ink self-start">
            Langkah: sumber → tujuan → jumlah → simpan
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-5 items-start mb-7">
          <div className="soft-card bg-surface p-5 sm:p-6">
            <label className="block text-sm font-bold tracking-normal text-muted mb-3">Dari Akun</label>
            <div className="relative">
              <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                value={formData.fromAccountId}
                onChange={(e) => setFormData({ ...formData, fromAccountId: e.target.value, toAccountId: formData.toAccountId === e.target.value ? '' : formData.toAccountId })}
                className={`${inputBase} pl-14 pr-5 appearance-none`}
                required
              >
                <option value="">Pilih akun sumber</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
            </div>
            {fromAccount ? (
              <div className="mt-4 rounded-[18px] border border-line bg-terracotta-soft px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-ink">Saldo sumber</span>
                <span className="text-sm font-bold text-terracotta-deep">{formatCurrency(fromAccount.balance)}</span>
              </div>
            ) : (
              <p className="mt-4 text-sm font-semibold text-muted">Pilih akun sumber lebih dulu.</p>
            )}
          </div>

          <div className="flex justify-center pt-12 lg:pt-20">
            <div className="soft-card bg-mustard p-4 rounded-full">
              <ArrowRight className="w-8 h-8 text-ink" />
            </div>
          </div>

          <div className="soft-card bg-surface p-5 sm:p-6">
            <label className="block text-sm font-bold tracking-normal text-muted mb-3">Ke Akun</label>
            <div className="relative">
              <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                value={formData.toAccountId}
                onChange={(e) => setFormData({ ...formData, toAccountId: e.target.value })}
                className={`${inputBase} pl-14 pr-5 appearance-none`}
                required
              >
                <option value="">Pilih akun tujuan</option>
                {accounts
                  .filter((account) => account.id !== formData.fromAccountId)
                  .map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} - {formatCurrency(account.balance)}
                    </option>
                  ))}
              </select>
            </div>
            {toAccount ? (
              <div className="mt-4 rounded-[18px] border border-line bg-teal-soft px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-ink">Saldo tujuan</span>
                <span className="text-sm font-bold text-teal-deep">{formatCurrency(toAccount.balance)}</span>
              </div>
            ) : (
              <p className="mt-4 text-sm font-semibold text-muted">Pilih akun tujuan berbeda dari sumber.</p>
            )}
          </div>
        </div>

        <div className="soft-panel bg-surface-soft p-5 sm:p-6 mb-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Highlight Penting</p>
              <p className="text-sm font-semibold text-muted">Nominal transfer harus masuk akal dan tidak melebihi saldo sumber.</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-bold tracking-normal text-muted">Jumlah Saat Ini</p>
              <p className="text-2xl font-bold text-ink">{parsedAmount > 0 ? formatCurrency(parsedAmount) : 'Rp 0'}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Jumlah Transfer</label>
              <div className="relative">
                <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                <input
                  type="text"
                  value={displayAmount}
                  onChange={(e) => {
                    const formatted = formatNumberWithDots(e.target.value);
                    setDisplayAmount(formatted);
                    setFormData({ ...formData, amount: formatted });
                  }}
                  className={`${inputBase} pl-14 pr-20 text-2xl`}
                  placeholder="Contoh: 100.000"
                  inputMode="numeric"
                  required
                />
                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-bold tracking-normal text-muted">IDR</div>
              </div>
            </div>

            <div className="soft-card bg-surface p-5 sm:p-6">
              <label className="block text-sm font-bold tracking-normal text-muted mb-3">Tanggal</label>
              <div className="relative">
                <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={`${inputBase} pl-14 pr-5`}
                  required
                />
              </div>
            </div>
          </div>

          <div className="soft-card bg-surface p-5 sm:p-6">
            <label className="block text-sm font-bold tracking-normal text-muted mb-3">Keterangan</label>
            <div className="relative">
              <FileText className="absolute left-5 top-5 w-5 h-5 text-muted" />
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`${inputBase} pl-14 pr-5`}
                placeholder="Contoh: pindah saldo operasional, top up e-wallet"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="soft-card bg-surface-soft px-4 py-3 text-sm font-semibold text-muted">
              Primary action di bawah. Pastikan akun tujuan benar.
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !formData.fromAccountId || !formData.toAccountId}
              className="soft-button px-8 py-5 bg-teal text-white text-lg font-bold tracking-normal disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-3"
            >
              <ArrowRightLeft className="w-6 h-6" />
              {isSubmitting ? 'Memproses Transfer...' : 'Transfer Dana'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferForm;
