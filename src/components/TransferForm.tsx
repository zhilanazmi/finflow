import React, { useState } from 'react';
import { ArrowRightLeft, ArrowUpDown, Calendar, ChevronDown, FileText, Wallet } from 'lucide-react';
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
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.fromAccountId || !formData.toAccountId) {
      setError('Pilih dompet asal dan tujuan dulu.');
      return;
    }
    if (formData.fromAccountId === formData.toAccountId) {
      setError('Dompet asal dan tujuan tidak boleh sama.');
      return;
    }
    const amount = parseFloat(parseFormattedNumber(formData.amount));
    if (!amount || amount <= 0 || Number.isNaN(amount)) {
      setError('Isi jumlah transfer lebih dari nol.');
      return;
    }
    const sourceAccount = accounts.find((acc) => acc.id === formData.fromAccountId);
    if (sourceAccount && sourceAccount.balance < amount) {
      setError(
        `Saldo ${sourceAccount.name} (${formatCurrency(sourceAccount.balance)}) tidak cukup untuk transfer ini.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await addTransaction({
        type: 'transfer',
        amount,
        category: 'Transfer',
        description: formData.description.trim() || 'Transfer antar akun',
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

      showToast('Transfer berhasil. Saldo kedua dompet sudah diperbarui.', 'success');
    } catch {
      showToast('Gagal melakukan transfer. Silakan coba lagi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fromAccount = accounts.find((acc) => acc.id === formData.fromAccountId);
  const toAccount = accounts.find((acc) => acc.id === formData.toAccountId);
  const parsedAmount = parseFloat(parseFormattedNumber(formData.amount || '0')) || 0;
  const swapAccounts = () =>
    setFormData((prev) => ({
      ...prev,
      fromAccountId: prev.toAccountId,
      toAccountId: prev.fromAccountId,
    }));
  const insufficient =
    fromAccount !== undefined && parsedAmount > 0 && parsedAmount > fromAccount.balance;
  const inputBase = 'soft-input w-full px-5 py-4 text-base font-bold text-ink placeholder:text-muted focus:outline-none';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="soft-panel bg-surface p-5 sm:p-8">
        <header className="mb-6">
          <h2 className="text-3xl font-bold leading-none text-ink sm:text-4xl">Transfer Antar Dompet</h2>
          <p className="mt-2 text-sm font-semibold text-muted sm:text-base">
            Pindahkan saldo antar dompet/rekening. Total uangmu tidak berubah.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-3 border-t border-line/70 pt-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-5">
          <div>
            <label htmlFor="transfer-from" className="mb-2 block text-sm font-bold text-muted">Dari dompet</label>
            <div className="relative">
              <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                id="transfer-from"
                value={formData.fromAccountId}
                onChange={(e) => setFormData({ ...formData, fromAccountId: e.target.value, toAccountId: formData.toAccountId === e.target.value ? '' : formData.toAccountId })}
                className={`${inputBase} pl-14 pr-12 appearance-none`}
              >
                <option value="">Pilih akun sumber</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm font-semibold text-muted" aria-live="polite">
              {fromAccount ? (
                <>
                  Saldo:{' '}
                  <span className="font-bold tabular-nums text-ink">{formatCurrency(fromAccount.balance)}</span>
                  {parsedAmount > 0 && !insufficient && (
                    <span className="tabular-nums"> → sisa {formatCurrency(fromAccount.balance - parsedAmount)}</span>
                  )}
                </>
              ) : (
                'Pilih dompet sumber lebih dulu.'
              )}
            </p>
          </div>

          <div className="flex justify-center lg:pt-9">
            <button
              type="button"
              onClick={swapAccounts}
              disabled={!formData.fromAccountId && !formData.toAccountId}
              aria-label="Tukar dompet asal dan tujuan"
              title="Tukar dompet asal dan tujuan"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-mustard text-onbright transition-transform hover:-translate-y-0.5 disabled:opacity-40 focus-ring"
            >
              <ArrowUpDown className="h-5 w-5 lg:rotate-90" aria-hidden="true" />
            </button>
          </div>

          <div>
            <label htmlFor="transfer-to" className="mb-2 block text-sm font-bold text-muted">Ke dompet</label>
            <div className="relative">
              <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
              <select
                id="transfer-to"
                value={formData.toAccountId}
                onChange={(e) => setFormData({ ...formData, toAccountId: e.target.value })}
                className={`${inputBase} pl-14 pr-12 appearance-none`}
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
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm font-semibold text-muted" aria-live="polite">
              {toAccount ? (
                <>
                  Saldo:{' '}
                  <span className="font-bold tabular-nums text-ink">{formatCurrency(toAccount.balance)}</span>
                  {parsedAmount > 0 && (
                    <span className="tabular-nums"> → jadi {formatCurrency(toAccount.balance + parsedAmount)}</span>
                  )}
                </>
              ) : (
                'Pilih dompet tujuan yang berbeda dari sumber.'
              )}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-2 divide-y divide-line/70" noValidate>
          <div className="grid grid-cols-1 gap-5 py-5 lg:grid-cols-2">
            <div>
              <label htmlFor="transfer-amount" className="mb-2 block text-sm font-bold text-muted">Jumlah transfer</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg font-bold text-muted">Rp</span>
                <input
                  type="text"
                  value={displayAmount}
                  onChange={(e) => {
                    const formatted = formatNumberWithDots(e.target.value);
                    setDisplayAmount(formatted);
                    setFormData({ ...formData, amount: formatted });
                  }}
                  className={`${inputBase} pl-14 pr-5 text-3xl tabular-nums`}
                  placeholder="0"
                  inputMode="numeric"
                  />
                
              </div>
            </div>

            <div>
              <label htmlFor="transfer-date" className="mb-2 block text-sm font-bold text-muted">Tanggal</label>
              <div className="relative">
                <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={`${inputBase} pl-14 pr-5`}
                  />
              </div>
            </div>
          </div>

          <div className="py-5">
            <label htmlFor="transfer-description" className="mb-2 block text-sm font-bold text-muted">Keterangan (opsional)</label>
            <div className="relative">
              <FileText className="absolute left-5 top-5 w-5 h-5 text-muted" />
              <input
                id="transfer-description"
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`${inputBase} pl-14 pr-5`}
                placeholder="Contoh: top up e-wallet"
              />
            </div>
          </div>

          <div className="py-5">
            {(error || insufficient) && (
              <p role="alert" className="mb-3 text-sm font-bold text-terracotta-deep">
                {error ||
                  `Saldo ${fromAccount?.name} (${formatCurrency(fromAccount?.balance ?? 0)}) tidak cukup untuk transfer ini.`}
              </p>
            )}
            <div className="sticky bottom-24 z-10 -mx-1 flex items-center justify-between gap-3 rounded-[20px] border border-line/70 bg-surface/90 px-4 py-3 backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <p className="min-w-0 text-sm font-semibold text-muted" aria-live="polite">
                {parsedAmount > 0 ? (
                  <>
                    <span className="block truncate font-bold tabular-nums text-ink">
                      {formatCurrency(parsedAmount)}
                    </span>
                    <span className="block truncate">
                      {fromAccount?.name ?? 'Dompet asal'} → {toAccount?.name ?? 'dompet tujuan'}
                    </span>
                  </>
                ) : (
                  'Isi jumlah untuk mulai.'
                )}
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="soft-button inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 bg-teal px-7 py-3 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 focus-ring"
              >
                <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
                {isSubmitting ? 'Memproses…' : 'Transfer Dana'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferForm;
