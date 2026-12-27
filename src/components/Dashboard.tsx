import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Plus,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../lib/motion';
import { formatCurrency, getDateRange } from '../utils/dateUtils';
import { useBudget } from '../hooks/useBudget';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

// Dashboard hierarchy, top to bottom: one flat deep-emerald summary
// panel (total balance, this month's cashflow, the single primary
// action), then accounts, then
// recent activity beside top categories. Secondary numbers live inside
// the summary as plain rows instead of competing cards, so the balance
// stays the one focal point on the screen.
const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { getReportData, accounts, loading, transactions } = useBudget();
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);

  if (loading) {
    return (
      <div className="space-y-6" aria-label="Memuat dashboard">
        <div className="animate-pulse">
          <div className="h-44 bg-surface-soft rounded-[24px] mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-56 bg-surface-soft rounded-[24px]"></div>
            <div className="h-56 bg-surface-soft rounded-[24px]"></div>
          </div>
        </div>
      </div>
    );
  }

  const monthData = getReportData(getDateRange('month'));
  const todayData = getReportData(getDateRange('today'));
  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const monthNet = monthData.totalIncome - monthData.totalExpenses;
  const isSetupIncomplete = transactions.length === 0;

  // Sequential onboarding derived from existing state (no backend fields):
  // 1) wallet exists, 2) opening balance filled, 3) first transaction.
  const onboardingSteps = [
    {
      title: 'Buat dompet/rekening',
      detail:
        accounts.length > 0
          ? `${accounts.length} dompet siap dipakai.`
          : 'Sumber dan tujuan uangmu dicatat di sini.',
      done: accounts.length > 0,
    },
    {
      title: 'Isi saldo awal',
      detail:
        totalBalance !== 0
          ? `Saldo tercatat ${formatCurrency(totalBalance)}.`
          : 'Diisi saat buat dompet, atau edit dompet lalu isi Saldo Saat Ini.',
      done: accounts.length > 0 && totalBalance !== 0,
    },
    {
      title: 'Catat transaksi pertama',
      detail:
        transactions.length > 0
          ? `${transactions.length} transaksi sudah tercatat.`
          : 'Isi jumlah, tanggal, dan deskripsinya.',
      done: transactions.length > 0,
    },
  ];
  const onboardingDoneCount = onboardingSteps.filter((step) => step.done).length;
  const onboardingCta =
    accounts.length === 0
      ? { label: 'Buat dompet pertama', tab: 'accounts' }
      : totalBalance === 0
        ? { label: 'Isi saldo awal', tab: 'accounts' }
        : { label: 'Catat transaksi pertama', tab: 'add' };

  const topCategories = Object.entries(monthData.categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const money = (amount: number): string =>
    isBalanceVisible ? formatCurrency(amount) : '*** *** ***';

  const signedMoney = (amount: number): string => {
    if (!isBalanceVisible) return '*** *** ***';
    if (amount === 0) return formatCurrency(0);
    return `${amount > 0 ? '+' : '-'}${formatCurrency(Math.abs(amount))}`;
  };

  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const sectionLink = (tab: string, label: string) => (
    <button
      onClick={() => onNavigate?.(tab)}
      aria-label={label}
      className="soft-button inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[14px] bg-surface px-3 text-sm font-bold text-ink focus-ring"
    >
      <span className="hidden sm:inline">Lihat semua</span>
      <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </button>
  );

  return (
    <motion.div
      className="space-y-6 text-ink"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {isSetupIncomplete && (
        <motion.section
          variants={staggerItem}
          aria-label="Langkah awal memakai FinFlow"
          className="soft-panel bg-teal-soft p-5 sm:p-6"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="text-xl sm:text-2xl font-bold text-ink">Tiga langkah sampai siap catat</h3>
            <p className="text-sm font-bold text-muted" aria-live="polite">
              {onboardingDoneCount} dari 3 selesai
            </p>
          </div>
          <div
            className="mt-4 h-3 overflow-hidden rounded-full border border-line bg-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={3}
            aria-valuenow={onboardingDoneCount}
            aria-label="Kemajuan langkah awal"
          >
            <div
              className="h-full rounded-full bg-olive transition-all duration-500"
              style={{ width: `${(onboardingDoneCount / 3) * 100}%` }}
            />
          </div>
          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {onboardingSteps.map((step, index) => {
              const isCurrent =
                !step.done && onboardingSteps.slice(0, index).every((prev) => prev.done);
              return (
                <li
                  key={step.title}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`rounded-card border p-4 ${
                    step.done
                      ? 'border-line bg-olive-soft'
                      : isCurrent
                        ? 'border-line bg-surface shadow-soft-sm'
                        : 'border-line bg-surface/60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {step.done ? (
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-olive-deep" aria-hidden="true" />
                    ) : (
                      <Circle
                        className={`mt-0.5 h-6 w-6 shrink-0 ${isCurrent ? 'text-terracotta-deep' : 'text-muted'}`}
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-bold text-ink">
                        {index + 1}. {step.title}
                        {step.done ? (
                          <span className="sr-only"> (selesai)</span>
                        ) : isCurrent ? (
                          <span className="sr-only"> (langkah saat ini)</span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-muted">{step.detail}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <button
            onClick={() => onNavigate?.(onboardingCta.tab)}
            className="soft-button mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 bg-terracotta px-6 py-3 font-bold text-white focus-ring"
          >
            {onboardingCta.label}
          </button>
        </motion.section>
      )}

      <motion.section variants={staggerItem} aria-label="Ringkasan saldo dan arus kas" className="soft-panel border-panel bg-panel p-5 text-on-panel sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-on-panel-muted">Total saldo</p>
            <p className="mt-1 text-4xl sm:text-5xl font-bold tracking-tight text-on-panel">
              {money(totalBalance)}
            </p>
            <p className="mt-2 text-sm font-semibold text-on-panel-muted">
              {accounts.length === 0
                ? 'Belum ada dompet/rekening'
                : `Dari ${accounts.length} dompet/rekening`}
            </p>
          </div>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            aria-pressed={!isBalanceVisible}
            aria-label={isBalanceVisible ? 'Sembunyikan saldo' : 'Tampilkan saldo'}
            className="soft-button inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[14px] border-on-panel/25 bg-on-panel/10 text-on-panel focus-ring [--tw-ring-color:rgb(var(--color-mustard))] [--tw-ring-offset-color:rgb(var(--color-panel))]"
          >
            {isBalanceVisible ? (
              <Eye className="w-5 h-5" aria-hidden="true" />
            ) : (
              <EyeOff className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-on-panel/20 pt-5 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-bold text-on-panel-muted">Arus kas {monthLabel}</dt>
            <dd
              className={`mt-1 text-lg sm:text-xl font-bold ${
                monthNet > 0
                  ? 'text-lime'
                  : monthNet < 0
                    ? 'text-on-panel-expense'
                    : 'text-on-panel'
              }`}
            >
              {signedMoney(monthNet)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-on-panel-muted">Pemasukan bulan ini</dt>
            <dd className="mt-1 text-lg sm:text-xl font-bold text-lime">
              {money(monthData.totalIncome)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-on-panel-muted">Pengeluaran bulan ini</dt>
            <dd className="mt-1 text-lg sm:text-xl font-bold text-on-panel-expense">
              {money(monthData.totalExpenses)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-on-panel-muted">Pengeluaran hari ini</dt>
            <dd className="mt-1 text-lg sm:text-xl font-bold text-on-panel">
              {money(todayData.totalExpenses)}
            </dd>
          </div>
        </dl>

        {!isSetupIncomplete && (
          <button
            onClick={() => onNavigate?.('add')}
            className="soft-button mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 border-lime bg-lime px-6 py-3 font-bold text-onbright focus-ring [--tw-ring-color:rgb(var(--color-on-panel))] [--tw-ring-offset-color:rgb(var(--color-panel))] sm:w-auto"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Catat transaksi
          </button>
        )}
      </motion.section>

      <motion.section variants={staggerItem} aria-label="Saldo akun" className="soft-panel bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-bold text-ink">Saldo akun</h3>
          {accounts.length > 0 && sectionLink('accounts', 'Lihat semua dompet dan rekening')}
        </div>
        {accounts.length === 0 ? (
          <p className="mt-4 text-base font-semibold text-muted">
            Belum ada akun. Buat dompet pertama dan isi saldo awalnya untuk mulai.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {accounts.slice(0, 6).map((account) => (
              <li key={account.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-line"
                    style={{ backgroundColor: account.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink">{account.name}</p>
                    <p className="text-sm font-semibold capitalize text-muted">
                      {account.type.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <p
                  className={`shrink-0 font-bold ${
                    account.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'
                  }`}
                >
                  {money(account.balance)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </motion.section>

      <motion.div variants={staggerItem} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-label="Aktivitas terbaru" className="soft-panel bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-ink">Aktivitas terbaru</h3>
            {monthData.transactions.length > 0 &&
              sectionLink('transactions', 'Lihat semua riwayat transaksi')}
          </div>
          {monthData.transactions.length === 0 ? (
            <p className="mt-4 text-base font-semibold text-muted">
              Belum ada transaksi bulan ini.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {monthData.transactions.slice(0, 5).map((transaction) => (
                <li key={transaction.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink">{transaction.description}</p>
                    <p className="text-sm font-semibold text-muted">{transaction.category}</p>
                  </div>
                  <p
                    className={`shrink-0 font-bold ${
                      transaction.type === 'income'
                        ? 'text-olive-deep'
                        : transaction.type === 'transfer'
                          ? 'text-teal-deep'
                          : 'text-terracotta-deep'
                    }`}
                  >
                    {isBalanceVisible
                      ? `${
                          transaction.type === 'income'
                            ? '+'
                            : transaction.type === 'transfer'
                              ? ''
                              : '-'
                        }${formatCurrency(transaction.amount)}`
                      : '*** *** ***'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Kategori pengeluaran teratas" className="soft-panel bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-ink">Kategori teratas</h3>
            {topCategories.length > 0 && sectionLink('analytics', 'Lihat analitik pengeluaran')}
          </div>
          {topCategories.length === 0 ? (
            <p className="mt-4 text-base font-semibold text-muted">
              Belum ada data pengeluaran bulan ini.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {topCategories.map(([category, amount]) => (
                <li key={category} className="flex items-center justify-between gap-4 py-3">
                  <p className="min-w-0 truncate font-bold text-ink">{category}</p>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-ink">{money(amount)}</p>
                    <p className="text-sm font-semibold text-muted">
                      {isBalanceVisible && monthData.totalExpenses > 0
                        ? `${((amount / monthData.totalExpenses) * 100).toFixed(1)}% dari pengeluaran`
                        : '***'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
