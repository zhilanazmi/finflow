import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  ArrowRight,
  BarChart3,
  Sparkles,
  Wallet,
  HelpCircle,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Target,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../lib/motion';
import { formatCurrency, getDateRange } from '../utils/dateUtils';
import { useBudget } from '../hooks/useBudget';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

type TrendTone = 'positive' | 'negative' | 'neutral' | 'info';
type TrendDirection = 'up' | 'down' | 'flat';

interface TrendMeta {
  label: string;
  comparison: string;
  detail: string;
  tone: TrendTone;
  direction: TrendDirection;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { getReportData, accounts, loading, transactions } = useBudget();
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-surface-soft rounded w-1/3 mb-4"></div>
          <div className="h-52 bg-surface-soft rounded-[24px] mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-surface-soft rounded-[24px]"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const currentDay = now.getDate();
  const daysInCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(daysInCurrentMonth - currentDay, 0);

  const todayData = getReportData(getDateRange('today'));
  const monthData = getReportData(getDateRange('month'));

  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const previousMonthData = getReportData({
    from: previousMonthStart.toISOString().split('T')[0],
    to: previousMonthEnd.toISOString().split('T')[0],
  });

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
  const currentNetBalance = monthData.totalIncome - monthData.totalExpenses;
  const openingBalanceEstimate = totalBalance - currentNetBalance;
  const daysElapsed = Math.max(currentDay, 1);
  const averageDailyExpense = daysElapsed > 0 ? monthData.totalExpenses / daysElapsed : 0;
  const todayTransactionCount = todayData.transactions.length;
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
          : 'Mulai dari jumlahnya saja, deskripsi boleh kosong.',
      done: transactions.length > 0,
    },
  ];
  const onboardingDoneCount = onboardingSteps.filter((step) => step.done).length;
  const isSetupIncomplete = transactions.length === 0;
  const onboardingCta =
    accounts.length === 0
      ? { label: 'Buat dompet pertama', tab: 'accounts' }
      : totalBalance === 0
        ? { label: 'Isi saldo awal', tab: 'accounts' }
        : { label: 'Catat transaksi pertama', tab: 'add' };

  const formatCurrencyWithVisibility = (amount: number): string => {
    if (!isBalanceVisible) return '*** *** ***';
    return formatCurrency(amount);
  };

  const formatDeltaValue = (value: number): string => {
    if (value === 0) return formatCurrency(0);
    return `${value > 0 ? '+' : '-'}${formatCurrency(Math.abs(value))}`;
  };

  const formatPercentChange = (current: number, previous: number): string => {
    if (previous === 0) {
      if (current === 0) return '0%';
      return 'baru';
    }

    const change = ((current - previous) / Math.abs(previous)) * 100;

    if (Math.abs(change) > 999) {
      return `${change > 0 ? '+' : '-'}999%`;
    }

    return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
  };

  const buildTrend = ({
    current,
    previous,
    comparison,
    higherIsBetter = true,
    zeroLabel,
  }: {
    current: number;
    previous: number;
    comparison: string;
    higherIsBetter?: boolean;
    zeroLabel: string;
  }): TrendMeta => {
    if (previous === 0 && current === 0) {
      return {
        label: 'Stabil',
        comparison,
        detail: zeroLabel,
        tone: 'neutral',
        direction: 'flat',
      };
    }

    if (previous === 0 && current > 0) {
      return {
        label: 'Data baru',
        comparison,
        detail: `${formatCurrency(current)} tercatat`,
        tone: higherIsBetter ? 'positive' : 'info',
        direction: 'up',
      };
    }

    const delta = current - previous;
    const percentLabel = formatPercentChange(current, previous);
    const improved = higherIsBetter ? delta >= 0 : delta <= 0;
    const tone: TrendTone = delta === 0 ? 'neutral' : improved ? 'positive' : 'negative';
    const direction: TrendDirection = delta === 0 ? 'flat' : delta > 0 ? 'up' : 'down';

    return {
      label: delta === 0 ? 'Tetap' : percentLabel,
      comparison,
      detail: `${formatDeltaValue(delta)} vs ${formatCurrency(previous)}`,
      tone,
      direction,
    };
  };

  const balanceTrend = buildTrend({
    current: totalBalance,
    previous: openingBalanceEstimate,
    comparison: 'dibanding saldo awal bulan',
    higherIsBetter: true,
    zeroLabel: 'Belum ada perubahan saldo bulan ini',
  });

  const incomeTrend = buildTrend({
    current: monthData.totalIncome,
    previous: previousMonthData.totalIncome,
    comparison: 'dibanding pemasukan bulan lalu',
    higherIsBetter: true,
    zeroLabel: 'Belum ada pemasukan pada dua periode',
  });

  const expenseTrend = buildTrend({
    current: monthData.totalExpenses,
    previous: previousMonthData.totalExpenses,
    comparison: 'dibanding pengeluaran bulan lalu',
    higherIsBetter: false,
    zeroLabel: 'Belum ada pengeluaran pada dua periode',
  });

  const todayExpenseTrend = buildTrend({
    current: todayData.totalExpenses,
    previous: averageDailyExpense,
    comparison: 'dibanding rata-rata harian bulan ini',
    higherIsBetter: false,
    zeroLabel: 'Belum ada pengeluaran harian bulan ini',
  });

  const topCategories = Object.entries(monthData.categoryBreakdown)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const monthStatus =
    currentNetBalance > 0
      ? {
          tone: 'positive' as const,
          label: 'Arus kas sehat',
          detail: `${formatCurrency(currentNetBalance)} lebih besar daripada pengeluaran bulan ini`,
        }
      : currentNetBalance < 0
        ? {
            tone: 'negative' as const,
            label: 'Perlu atensi',
            detail: `${formatCurrency(Math.abs(currentNetBalance))} defisit bulan ini`,
          }
        : {
            tone: 'neutral' as const,
            label: 'Seimbang',
            detail: 'Pemasukan dan pengeluaran bulan ini masih setara',
          };

  const heroSummary = isSetupIncomplete
    ? {
        eyebrow: 'Mulai dari langkah pertama',
        title:
          accounts.length === 0
            ? 'Buat dompet pertamamu dulu'
            : totalBalance === 0
              ? 'Isi saldo awal dompetmu'
              : 'Catat transaksi pertamamu',
        description:
          accounts.length === 0
            ? 'Transaksi butuh dompet/rekening sebagai sumber atau tujuan uang. Buat satu, isi saldo awalnya, lalu catat transaksi pertama.'
            : totalBalance === 0
              ? 'Dompetmu sudah siap, tapi saldonya masih nol. Isi saldo awal lewat menu Dompet & Rekening supaya pengeluaran bisa tercatat dengan benar.'
              : 'Saldo awal sudah tercatat. Sekarang catat satu pemasukan atau pengeluaran, mulai dari jumlahnya saja.',
        badge: `Langkah ${Math.min(onboardingDoneCount + 1, 3)} dari 3`,
      }
    : {
        eyebrow: 'Fokus utama hari ini',
        title:
          todayTransactionCount > 0
            ? `Ada ${todayTransactionCount} aktivitas hari ini`
            : 'Belum ada transaksi yang dicatat hari ini',
        description:
          currentNetBalance >= 0
            ? `Arus kas bulan ini masih positif ${formatCurrency(currentNetBalance)}. Jaga ritmenya dengan catat transaksi berikutnya tepat waktu.`
            : `Arus kas bulan ini minus ${formatCurrency(Math.abs(currentNetBalance))}. Tambahkan transaksi terbaru agar analisis pengeluaran lebih akurat.`,
        badge: monthStatus.label,
      };

  const heroPillClasses = {
    positive: 'bg-olive-soft text-olive-deep border-line',
    negative: 'bg-terracotta-soft text-terracotta-deep border-line',
    neutral: 'bg-surface-soft text-muted border-line',
  };

  const heroInsightCards = [
    {
      title: 'Status Bulan Ini',
      value: monthStatus.label,
      detail: monthStatus.detail,
      toneClass: heroPillClasses[monthStatus.tone],
      valueClass: 'text-ink',
    },
    {
      title: 'Laju Pengeluaran',
      value: formatCurrencyWithVisibility(averageDailyExpense),
      detail: `Rata-rata pengeluaran harian sampai hari ke-${currentDay}`,
      toneClass: 'bg-teal-soft text-teal-deep border-line',
      valueClass: 'text-ink',
    },
    {
      title: 'Sisa Hari Bulan Ini',
      value: `${remainingDays} hari`,
      detail: 'Masih ada waktu untuk menjaga ritme pencatatan dan cash flow',
      toneClass: 'bg-mustard text-ink border-line',
      valueClass: 'text-ink',
    },
  ];

  const StatCard = ({
    title,
    amount,
    icon: Icon,
    trend,
    color = 'blue',
    supportingText,
  }: {
    title: string;
    amount: number;
    icon: React.ComponentType<{ className?: string }>;
    trend: TrendMeta;
    color?: 'blue' | 'green' | 'red' | 'purple';
    supportingText: string;
  }) => {
    const bgClasses = {
      blue: 'bg-teal-soft border-line',
      green: 'bg-olive-soft border-line',
      red: 'bg-terracotta-soft border-line',
      purple: 'bg-rose-soft border-line',
    };

    const textClasses = {
      blue: 'text-teal-deep',
      green: 'text-olive-deep',
      red: 'text-terracotta-deep',
      purple: 'text-rose-deep',
    };

    const trendClasses = {
      positive: 'bg-olive-soft text-olive-deep border-line',
      negative: 'bg-terracotta-soft text-terracotta-deep border-line',
      neutral: 'bg-surface-soft text-muted border-line',
      info: 'bg-teal-soft text-teal-deep border-line',
    };

    const TrendIcon =
      trend.direction === 'up' ? ArrowUpRight : trend.direction === 'down' ? ArrowDownRight : Minus;

    return (
      <motion.div variants={staggerItem} className="soft-card bg-surface rounded-[22px] p-6 card-hover">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className={`p-4 rounded-[18px] border border-line ${bgClasses[color]} relative overflow-hidden`}>
            <Icon className="w-7 h-7 text-ink relative z-10" />
          </div>
          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold ${trendClasses[trend.tone]}`}>
            <TrendIcon className="w-4 h-4" />
            <span>{trend.label}</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-bold text-muted tracking-normal">{title}</p>
          <p className={`text-3xl sm:text-4xl font-bold tracking-tight ${textClasses[color]}`}>
            {formatCurrencyWithVisibility(amount)}
          </p>
          <div className="space-y-1">
            <p className="text-sm font-bold text-ink">{trend.comparison}</p>
            <p className="text-sm font-semibold text-muted">{trend.detail}</p>
            <p className="text-xs font-bold tracking-normal text-muted">{supportingText}</p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      className="space-y-8 text-ink"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {isSetupIncomplete && (
        <motion.section variants={staggerItem} aria-label="Langkah awal memakai FinFlow" className="soft-panel bg-teal-soft p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-normal text-teal-deep">Mulai di sini</p>
              <h3 className="text-xl sm:text-2xl font-bold text-ink">Tiga langkah sampai siap catat</h3>
            </div>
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
              const isCurrent = !step.done && onboardingSteps.slice(0, index).every((prev) => prev.done);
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
                      <Circle className={`mt-0.5 h-6 w-6 shrink-0 ${isCurrent ? 'text-terracotta-deep' : 'text-muted'}`} aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-bold text-ink">
                        {index + 1}. {step.title}
                        {step.done ? <span className="sr-only"> (selesai)</span> : isCurrent ? <span className="sr-only"> (langkah saat ini)</span> : null}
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
            className="soft-button mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 bg-terracotta px-6 py-3 font-bold text-white"
          >
            <Target className="w-5 h-5" />
            {onboardingCta.label}
          </button>
        </motion.section>
      )}

      <motion.div variants={staggerItem} className="soft-panel bg-mustard-soft p-5 sm:p-8 overflow-hidden relative">
        <div
          aria-hidden="true"
          className="parallax-slow absolute -inset-y-10 inset-x-0 bg-[radial-gradient(circle_at_top_right,_rgba(198,242,78,0.26),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(22,199,132,0.18),_transparent_30%)]"
        />
        <div aria-hidden="true" className="parallax-mid pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-teal/15 blur-3xl" />
        <div aria-hidden="true" className="parallax-fast pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-terracotta/15 blur-3xl" />


        <div className={`relative grid gap-6 xl:items-stretch ${isSetupIncomplete ? '' : 'xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)]'}`}>
          <div className="rounded-card bg-surface/80 p-5 sm:p-7">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.2rem] border border-line bg-mustard">
                    <Sparkles className="w-8 h-8 text-ink" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs sm:text-sm font-bold tracking-normal text-terracotta-deep">{heroSummary.eyebrow}</p>
                    <h3 className="text-3xl sm:text-[2.4rem] leading-tight font-bold tracking-tight text-ink ">
                      Dashboard Keuangan
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-line bg-olive px-4 py-1.5 text-sm font-bold text-ink">
                  {heroSummary.badge}
                </div>
                <div className="inline-flex items-center rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-bold text-ink">
                  Update berdasarkan aktivitas bulan berjalan
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="max-w-2xl text-3xl sm:text-[2.85rem] leading-tight font-bold tracking-tight text-ink">
                  {heroSummary.title}
                </h4>
                <p className="max-w-2xl text-base sm:text-lg leading-8 font-semibold text-muted">{heroSummary.description}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-[auto_auto] sm:justify-start">
                <button
                  onClick={() => onNavigate?.(isSetupIncomplete ? onboardingCta.tab : 'add')}
                  className="soft-button inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[18px] bg-terracotta px-6 py-4 text-white font-bold tracking-normal"
                >
                  <Target className="w-5 h-5" />
                  {isSetupIncomplete ? onboardingCta.label : 'Catat Transaksi Sekarang'}
                </button>
                <button
                  onClick={() => onNavigate?.('help')}
                  className="soft-button inline-flex items-center justify-center gap-2 rounded-[18px] bg-mustard px-6 py-4 text-ink font-bold tracking-normal"
                >
                  <HelpCircle className="w-5 h-5" />
                  Lihat Panduan
                </button>
              </div>
            </div>
          </div>

          {!isSetupIncomplete && (
          <div className="flex flex-col rounded-card bg-surface/70 p-5 sm:p-6 xl:justify-between">
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-full bg-terracotta border border-line animate-pulse" />
                <p className="text-xs font-bold tracking-normal text-muted">Ringkasan Cepat</p>
              </div>
              <p className="text-sm font-semibold text-muted">Tiga metrik utama bulan ini</p>
            </div>

            <div className="flex flex-col gap-3 lg:gap-4">
              {heroInsightCards.map((card) => (
                <div
                  key={card.title}
                  className="group relative overflow-hidden rounded-[18px] border border-line bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-sm"
                >
                  <div className="relative z-10 flex items-start gap-3">
                    <div className={`mt-0.5 h-full w-1 shrink-0 self-stretch rounded-full ${card.toneClass.split(' ')[0]}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <p className="text-xs font-bold tracking-wide text-muted">{card.title}</p>
                        <div className={`rounded-full border px-2 py-0.5 text-xs font-bold tracking-wide ${card.toneClass}`}>
                          {card.title.split(' ')[0]}
                        </div>
                      </div>
                      <p className={`text-xl font-bold tracking-tight ${card.valueClass}`}>{card.value}</p>
                      <p className="mt-1.5 text-xs font-semibold leading-relaxed text-muted">{card.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}
        </div>
      </motion.div>

      <motion.div variants={staggerItem} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-normal text-muted">Ringkasan Angka Utama</p>
          </div>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            className={`soft-button inline-flex items-center justify-center gap-2 self-start rounded-[18px] px-4 py-3 text-sm font-bold tracking-normal group ${
              isBalanceVisible ? 'bg-surface text-ink' : 'bg-terracotta text-white'
            }`}
            title={isBalanceVisible ? 'Sembunyikan Saldo' : 'Tampilkan Saldo'}
          >
            {isBalanceVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            {isBalanceVisible ? 'Saldo Terlihat' : 'Saldo Disamarkan'}
          </button>
        </div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <StatCard
            title="Total Saldo"
            amount={totalBalance}
            icon={Wallet}
            color={totalBalance >= 0 ? 'green' : 'red'}
            trend={balanceTrend}
            supportingText="Estimasi perubahan sejak awal bulan"
          />
          <StatCard
            title="Pemasukan Bulan Ini"
            amount={monthData.totalIncome}
            icon={TrendingUp}
            color="green"
            trend={incomeTrend}
            supportingText="Periode pembanding: total bulan lalu"
          />
          <StatCard
            title="Pengeluaran Bulan Ini"
            amount={monthData.totalExpenses}
            icon={TrendingDown}
            color="red"
            trend={expenseTrend}
            supportingText="Turun berarti lebih efisien dari bulan lalu"
          />
          <StatCard
            title="Pengeluaran Hari Ini"
            amount={todayData.totalExpenses}
            icon={CreditCard}
            color="purple"
            trend={todayExpenseTrend}
            supportingText="Patokan: rerata pengeluaran harian bulan berjalan"
          />
        </motion.div>
      </motion.div>

      <motion.div variants={staggerItem} className="soft-panel bg-surface-soft p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-teal rounded-[18px] border border-line">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-ink">Saldo Akun</h3>
          </div>
          <button onClick={() => onNavigate?.('accounts')} className="soft-button bg-surface p-2 rounded-[14px] text-ink focus-ring">
            <ArrowRight className="w-5 h-5 text-ink" />
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 border border-line bg-surface-soft rounded-[24px] flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-10 h-10 text-muted" />
            </div>
            <h4 className="text-xl font-bold text-ink mb-2">Belum ada akun</h4>
            <p className="text-muted text-lg font-semibold">Buat dompet pertama dan isi saldo awalnya untuk mulai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.slice(0, 6).map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 bg-surface rounded-[18px] transition-all duration-200 border border-line hover:-translate-y-0.5"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-[14px] flex items-center justify-center border border-line" style={{ backgroundColor: account.color }}>
                    <Wallet className="w-5 h-5 text-onbright" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-ink truncate ">{account.name}</p>
                    <p className="text-sm text-muted font-semibold capitalize">{account.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-bold text-lg ${account.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>
                    {formatCurrencyWithVisibility(account.balance)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="soft-panel bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-mustard rounded-[18px] border border-line">
                <CreditCard className="w-6 h-6 text-ink" />
              </div>
              <h3 className="text-2xl font-bold text-ink">Aktivitas Terbaru</h3>
            </div>
            <button onClick={() => onNavigate?.('transactions')} className="soft-button bg-surface p-2 rounded-[14px] text-ink focus-ring">
              <ArrowRight className="w-5 h-5 text-ink" />
            </button>
          </div>

          {monthData.transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 border border-line bg-surface-soft rounded-[24px] flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-10 h-10 text-muted" />
              </div>
              <h4 className="text-xl font-bold text-ink mb-2">Belum ada transaksi</h4>
              <p className="text-muted text-lg font-semibold">Tambahkan transaksi pertama Anda</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthData.transactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-surface rounded-[18px] transition-all duration-200 border border-line hover:-translate-y-0.5"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-[18px] flex items-center justify-center border border-line ${
                        transaction.type === 'income'
                          ? 'bg-olive'
                          : transaction.type === 'transfer'
                            ? 'bg-teal'
                            : 'bg-terracotta'
                      }`}
                    >
                      <span className="text-white font-bold text-lg">
                        {transaction.type === 'income' ? '+' : transaction.type === 'transfer' ? '<>' : '-'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-ink truncate text-lg ">{transaction.description}</p>
                      <p className="text-muted font-semibold">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-bold text-xl ${
                        transaction.type === 'income'
                          ? 'text-olive-deep'
                          : transaction.type === 'transfer'
                            ? 'text-teal-deep'
                            : 'text-terracotta-deep'
                      }`}
                    >
                      {isBalanceVisible
                        ? `${transaction.type === 'income' ? '+' : transaction.type === 'transfer' ? '' : '-'}${formatCurrency(transaction.amount)}`
                        : '*** *** ***'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="soft-panel bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-terracotta rounded-[18px] border border-line">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-ink">Kategori Teratas</h3>
            </div>
            <button onClick={() => onNavigate?.('analytics')} className="soft-button bg-surface p-2 rounded-[14px] text-ink focus-ring">
              <ArrowRight className="w-5 h-5 text-ink" />
            </button>
          </div>

          {topCategories.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 border border-line bg-surface-soft rounded-[24px] flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="w-10 h-10 text-muted" />
              </div>
              <h4 className="text-xl font-bold text-ink mb-2">Belum ada data pengeluaran</h4>
              <p className="text-muted text-lg font-semibold">Buat dompet pertama dan isi saldo awalnya untuk mulai.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {topCategories.map(([category, amount], index) => (
                <div
                  key={category}
                  className="flex items-center justify-between p-4 bg-surface rounded-[18px] transition-all duration-200 border border-line hover:-translate-y-0.5"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-mustard rounded-[18px] flex items-center justify-center text-ink font-bold text-lg border border-line">
                      {index + 1}
                    </div>
                    <span className="font-bold text-ink text-lg ">{category}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-ink text-xl">{formatCurrencyWithVisibility(amount)}</p>
                    <p className="text-sm text-muted font-semibold">
                      {isBalanceVisible && monthData.totalExpenses > 0
                        ? `${((amount / monthData.totalExpenses) * 100).toFixed(1)}% dari total pengeluaran`
                        : '***'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
