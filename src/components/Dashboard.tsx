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
} from 'lucide-react';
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
          <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
          <div className="h-52 bg-slate-200 rounded-3xl mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-3xl"></div>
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
  const isNewUser = accounts.length === 0 && transactions.length === 0;

  const formatCurrencyWithVisibility = (amount: number): string => {
    if (!isBalanceVisible) {
      return '*** *** ***';
    }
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

  const heroSummary = isNewUser
    ? {
        eyebrow: 'Mulai dari langkah pertama',
        title: 'Bangun kebiasaan pencatatan sejak hari ini',
        description:
          'Tambahkan transaksi pertama agar dashboard mulai menampilkan tren, perbandingan periode, dan insight yang relevan.',
        badge: 'Siap setup',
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
    positive: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    negative: 'bg-red-100 text-red-700 border-red-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const heroInsightCards = [
    {
      title: 'Status Bulan Ini',
      value: monthStatus.label,
      detail: monthStatus.detail,
      toneClass: heroPillClasses[monthStatus.tone],
      valueClass: 'text-slate-900 dark:text-slate-100',
    },
    {
      title: 'Laju Pengeluaran',
      value: formatCurrencyWithVisibility(averageDailyExpense),
      detail: `Rata-rata pengeluaran harian sampai hari ke-${currentDay}`,
      toneClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-200 dark:border-blue-400/20',
      valueClass: 'text-slate-900 dark:text-slate-100',
    },
    {
      title: 'Sisa Hari Bulan Ini',
      value: `${remainingDays} hari`,
      detail: 'Masih ada waktu untuk menjaga ritme pencatatan dan cash flow',
      toneClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:border-amber-400/20',
      valueClass: 'text-slate-900 dark:text-slate-100',
    },
  ];

  const StatCard = ({
    title,
    amount,
    icon: Icon,
    trend,
    color = 'blue',
    supportingText,
    delay = 0,
  }: {
    title: string;
    amount: number;
    icon: React.ComponentType<{ className?: string }>;
    trend: TrendMeta;
    color?: 'blue' | 'green' | 'red' | 'purple';
    supportingText: string;
    delay?: number;
  }) => {
    const bgClasses = {
      blue: 'bg-blue-50 border-blue-100',
      green: 'bg-emerald-50 border-emerald-100',
      red: 'bg-red-50 border-red-100',
      purple: 'bg-purple-50 border-purple-100',
    };

    const textClasses = {
      blue: 'text-blue-700',
      green: 'text-emerald-700',
      red: 'text-red-700',
      purple: 'text-purple-700',
    };

    const trendClasses = {
      positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      negative: 'bg-red-50 text-red-700 border-red-200',
      neutral: 'bg-slate-100 text-slate-700 border-slate-200',
      info: 'bg-blue-50 text-blue-700 border-blue-200',
    };

    const TrendIcon =
      trend.direction === 'up'
        ? ArrowUpRight
        : trend.direction === 'down'
          ? ArrowDownRight
          : Minus;

    return (
      <div
        className="glass-effect rounded-3xl p-6 card-hover fade-in border border-white/20"
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className={`p-4 rounded-2xl ${bgClasses[color]} relative overflow-hidden`}>
            <Icon className="w-7 h-7 text-slate-700 relative z-10" />
            <div className="absolute inset-0 bg-gradient-to-br opacity-10 from-white to-transparent" />
          </div>
          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${trendClasses[trend.tone]}`}>
            <TrendIcon className="w-4 h-4" />
            <span>{trend.label}</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">{title}</p>
          <p className={`text-3xl sm:text-4xl font-bold tracking-tight ${textClasses[color]} dark:text-slate-100`}>
            {formatCurrencyWithVisibility(amount)}
          </p>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{trend.comparison}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{trend.detail}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {supportingText}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {isNewUser && (
        <div className="glass-effect rounded-3xl p-6 border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50 fade-in">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Selamat datang di Finance Flow!</h3>
                <p className="text-slate-600">Mulai perjalanan keuangan Anda. Butuh bantuan?</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate?.('help')}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold"
            >
              Lihat Panduan
            </button>
          </div>
        </div>
      )}

      <div className="glass-effect rounded-[2rem] border border-white/30 p-5 sm:p-8 fade-in overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.14),_transparent_30%)]" />
        <div className="absolute inset-y-0 right-0 hidden xl:block w-[32%] bg-white/35 dark:bg-slate-900/10 backdrop-blur-[2px]" />

        <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] xl:items-stretch">
          <div className="rounded-[1.75rem] border border-white/40 bg-white/55 p-5 sm:p-7 shadow-[0_18px_50px_-30px_rgba(30,41,59,0.45)] dark:border-slate-700/40 dark:bg-slate-900/20">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.32em] text-emerald-600 dark:text-emerald-400">
                      {heroSummary.eyebrow}
                    </p>
                    <h3 className="text-3xl sm:text-[2.4rem] leading-tight font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      Dashboard Keuangan
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                  {heroSummary.badge}
                </div>
                <div className="inline-flex items-center rounded-full border border-white/60 bg-white/70 px-4 py-1.5 text-sm font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/65 dark:text-slate-300">
                  Update berdasarkan aktivitas bulan berjalan
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="max-w-2xl text-3xl sm:text-[2.85rem] leading-tight font-bold tracking-tight text-slate-950 dark:text-white">
                  {heroSummary.title}
                </h4>
                <p className="max-w-2xl text-base sm:text-lg leading-8 text-slate-600 dark:text-slate-300">
                  {heroSummary.description}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-[auto_auto] sm:justify-start">
                <button
                  onClick={() => onNavigate?.('add')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-600 px-6 py-4 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 button-press"
                >
                  <Target className="w-5 h-5" />
                  Catat Transaksi Sekarang
                </button>
                <button
                  onClick={() => onNavigate?.('help')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/60 bg-white/80 px-6 py-4 text-slate-700 font-semibold hover:bg-white transition-all duration-200 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <HelpCircle className="w-5 h-5" />
                  Lihat Panduan
                </button>
              </div>

            </div>
          </div>

          <div className="flex flex-col rounded-[1.75rem] border border-white/40 bg-white/60 p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md dark:border-slate-700/50 dark:bg-slate-900/40 xl:justify-between">
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-600 dark:text-slate-300">
                  Ringkasan Cepat
                </p>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Tiga metrik utama bulan ini
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:gap-4">
              {heroInsightCards.map((card) => (
                <div
                  key={card.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgb(0,0,0,0.04)] dark:border-slate-600/50 dark:bg-slate-800/80"
                >
                  {/* Decorative background accent based on tone */}
                  <div className={`absolute -right-6 -top-6 z-0 h-24 w-24 rounded-full opacity-20 blur-2xl transition-all duration-300 group-hover:scale-150 group-hover:opacity-30 ${card.toneClass.split(' ')[0]}`} />
                  
                  <div className="relative z-10 flex items-start gap-3">
                    <div className={`mt-0.5 h-full w-1 shrink-0 self-stretch rounded-full ${card.toneClass.split(' ')[0]}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                          {card.title}
                        </p>
                        <div className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest ${card.toneClass}`}>
                          {card.title.split(' ')[0]}
                        </div>
                      </div>
                      <p className={`text-xl font-extrabold tracking-tight ${card.valueClass}`}>
                        {card.value}
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                        {card.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Ringkasan Angka Utama
            </p>
            {/* <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Kontrol ini akan menampilkan atau menyamarkan nominal pada seluruh kartu KPI.
            </p> */}
          </div>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            className={`inline-flex items-center justify-center gap-2 self-start rounded-2xl px-4 py-3 text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-200 group ${
              isBalanceVisible
                ? 'bg-white/85 text-slate-700 border border-white/70 dark:bg-slate-800/85 dark:text-slate-100 dark:border-slate-700'
                : 'bg-gradient-to-br from-orange-500 to-red-600 text-white'
            }`}
            title={isBalanceVisible ? 'Sembunyikan Saldo' : 'Tampilkan Saldo'}
          >
            {isBalanceVisible ? (
              <Eye className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
            ) : (
              <EyeOff className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
            )}
            {isBalanceVisible ? 'Saldo Terlihat' : 'Saldo Disamarkan'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Saldo"
          amount={totalBalance}
          icon={Wallet}
          color={totalBalance >= 0 ? 'green' : 'red'}
          trend={balanceTrend}
          supportingText="Estimasi perubahan sejak awal bulan"
          delay={0}
        />
        <StatCard
          title="Pemasukan Bulan Ini"
          amount={monthData.totalIncome}
          icon={TrendingUp}
          color="green"
          trend={incomeTrend}
          supportingText="Periode pembanding: total bulan lalu"
          delay={100}
        />
        <StatCard
          title="Pengeluaran Bulan Ini"
          amount={monthData.totalExpenses}
          icon={TrendingDown}
          color="red"
          trend={expenseTrend}
          supportingText="Turun berarti lebih efisien dari bulan lalu"
          delay={200}
        />
        <StatCard
          title="Pengeluaran Hari Ini"
          amount={todayData.totalExpenses}
          icon={CreditCard}
          color="purple"
          trend={todayExpenseTrend}
          supportingText="Patokan: rerata pengeluaran harian bulan berjalan"
          delay={300}
        />
        </div>
      </div>

      <div className="glass-effect rounded-3xl p-8 border border-white/20 fade-in" style={{ animationDelay: '400ms' }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Saldo Akun</h3>
          </div>
          <button
            onClick={() => onNavigate?.('accounts')}
            className="p-2 hover:bg-white/50 rounded-xl transition-colors duration-200 focus-ring"
          >
            <ArrowRight className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Wallet className="w-10 h-10 text-slate-400" />
            </div>
            <h4 className="text-xl font-semibold text-slate-700 mb-2">Belum ada akun</h4>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Mulai catat pengeluaran untuk melihat insight</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.slice(0, 6).map((account, index) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 hover:bg-white/40 rounded-2xl transition-all duration-200 border border-transparent hover:border-white/40"
                style={{ animationDelay: `${500 + index * 50}ms` }}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: account.color }}
                  >
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{account.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{account.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-bold text-lg ${account.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrencyWithVisibility(account.balance)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-effect rounded-3xl p-8 border border-white/20 fade-in" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Aktivitas Terbaru</h3>
            </div>
            <button
              onClick={() => onNavigate?.('transactions')}
              className="p-2 hover:bg-white/50 rounded-xl transition-colors duration-200 focus-ring"
            >
              <ArrowRight className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {monthData.transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CreditCard className="w-10 h-10 text-slate-400" />
              </div>
              <h4 className="text-xl font-semibold text-slate-700 mb-2">Belum ada transaksi</h4>
              <p className="text-slate-500 text-lg">Tambahkan transaksi pertama Anda</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthData.transactions.slice(0, 5).map((transaction, index) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 hover:bg-white/40 rounded-2xl transition-all duration-200 border border-transparent hover:border-white/40"
                  style={{ animationDelay: `${600 + index * 50}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${
                        transaction.type === 'income'
                          ? 'bg-gradient-to-br from-emerald-400 to-emerald-500'
                          : transaction.type === 'transfer'
                            ? 'bg-gradient-to-br from-purple-400 to-purple-500'
                            : 'bg-gradient-to-br from-red-400 to-red-500'
                      }`}
                    >
                      <span className="text-white font-bold text-lg">
                        {transaction.type === 'income' ? '+' : transaction.type === 'transfer' ? '<>' : '-'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 truncate text-lg">{transaction.description}</p>
                      <p className="text-slate-500 dark:text-slate-400 font-medium">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-bold text-xl ${
                        transaction.type === 'income'
                          ? 'text-emerald-600'
                          : transaction.type === 'transfer'
                            ? 'text-purple-600'
                            : 'text-red-600'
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

        <div className="glass-effect rounded-3xl p-8 border border-white/20 fade-in" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Kategori Teratas</h3>
            </div>
            <button
              onClick={() => onNavigate?.('analytics')}
              className="p-2 hover:bg-white/50 rounded-xl transition-colors duration-200 focus-ring"
            >
              <ArrowRight className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {topCategories.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <BarChart3 className="w-10 h-10 text-slate-400" />
              </div>
              <h4 className="text-xl font-semibold text-slate-700 mb-2">Belum ada data pengeluaran</h4>
              <p className="text-slate-500 text-lg">Mulai catat pengeluaran untuk melihat insight</p>
            </div>
          ) : (
            <div className="space-y-5">
              {topCategories.map(([category, amount], index) => (
                <div
                  key={category}
                  className="flex items-center justify-between p-4 hover:bg-white/40 rounded-2xl transition-all duration-200"
                  style={{ animationDelay: `${700 + index * 50}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
                      {index + 1}
                    </div>
                    <span className="font-semibold text-slate-800 dark:text-slate-100 text-lg">{category}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800 dark:text-slate-100 text-xl">{formatCurrencyWithVisibility(amount)}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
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
      </div>
    </div>
  );
};

export default Dashboard;
