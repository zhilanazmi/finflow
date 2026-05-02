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
          <div className="h-8 bg-[#eadfc7] rounded w-1/3 mb-4"></div>
          <div className="h-52 bg-[#eadfc7] rounded-[24px] mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-[#eadfc7] rounded-[24px]"></div>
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
    positive: 'bg-[#dfe8c9] text-[#4a6337] border-[#221f1a]',
    negative: 'bg-[#f2c1af] text-[#9b4a33] border-[#221f1a]',
    neutral: 'bg-[#f2e5cb] text-[#5f5649] border-[#221f1a]',
  };

  const heroInsightCards = [
    {
      title: 'Status Bulan Ini',
      value: monthStatus.label,
      detail: monthStatus.detail,
      toneClass: heroPillClasses[monthStatus.tone],
      valueClass: 'text-[#221f1a]',
    },
    {
      title: 'Laju Pengeluaran',
      value: formatCurrencyWithVisibility(averageDailyExpense),
      detail: `Rata-rata pengeluaran harian sampai hari ke-${currentDay}`,
      toneClass: 'bg-[#d7e6df] text-[#2b5c61] border-[#221f1a]',
      valueClass: 'text-[#221f1a]',
    },
    {
      title: 'Sisa Hari Bulan Ini',
      value: `${remainingDays} hari`,
      detail: 'Masih ada waktu untuk menjaga ritme pencatatan dan cash flow',
      toneClass: 'bg-[#f9d66f] text-[#221f1a] border-[#221f1a]',
      valueClass: 'text-[#221f1a]',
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
      blue: 'bg-[#d7e6df] border-[#221f1a]',
      green: 'bg-[#dfe8c9] border-[#221f1a]',
      red: 'bg-[#f2c1af] border-[#221f1a]',
      purple: 'bg-[#e7d0c7] border-[#221f1a]',
    };

    const textClasses = {
      blue: 'text-[#2b5c61]',
      green: 'text-[#4a6337]',
      red: 'text-[#9b4a33]',
      purple: 'text-[#7c4f45]',
    };

    const trendClasses = {
      positive: 'bg-[#dfe8c9] text-[#4a6337] border-[#221f1a]',
      negative: 'bg-[#f2c1af] text-[#9b4a33] border-[#221f1a]',
      neutral: 'bg-[#f2e5cb] text-[#5f5649] border-[#221f1a]',
      info: 'bg-[#d7e6df] text-[#2b5c61] border-[#221f1a]',
    };

    const TrendIcon =
      trend.direction === 'up' ? ArrowUpRight : trend.direction === 'down' ? ArrowDownRight : Minus;

    return (
      <div className="neo-card bg-[#fff8ea] rounded-[22px] p-6 card-hover fade-in" style={{ animationDelay: `${delay}ms` }}>
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className={`p-4 rounded-[18px] border-[3px] border-[#221f1a] ${bgClasses[color]} relative overflow-hidden`}>
            <Icon className="w-7 h-7 text-[#221f1a] relative z-10" />
          </div>
          <div className={`inline-flex items-center gap-2 rounded-full border-[3px] px-3 py-1.5 text-sm font-black ${trendClasses[trend.tone]}`}>
            <TrendIcon className="w-4 h-4" />
            <span>{trend.label}</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-black text-[#7b6d60] uppercase tracking-[0.18em]">{title}</p>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${textClasses[color]}`}>
            {formatCurrencyWithVisibility(amount)}
          </p>
          <div className="space-y-1">
            <p className="text-sm font-black text-[#221f1a]">{trend.comparison}</p>
            <p className="text-sm font-semibold text-[#6f6659]">{trend.detail}</p>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#8a7e70]">{supportingText}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 text-[#221f1a]">
      {isNewUser && (
        <div className="neo-panel bg-[#d7e6df] p-6 fade-in">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-[#4f7c82] rounded-[18px] border-[3px] border-[#221f1a]">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-black uppercase text-[#221f1a]">Selamat datang di Finance Flow!</h3>
                <p className="font-semibold text-[#5f5649]">Mulai perjalanan keuangan Anda. Butuh bantuan?</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate?.('help')}
              className="neo-button px-4 py-2 bg-[#f9d66f] text-[#221f1a] rounded-[14px] font-black uppercase tracking-[0.08em]"
            >
              Lihat Panduan
            </button>
          </div>
        </div>
      )}

      <div className="neo-panel bg-[#fff1c9] p-5 sm:p-8 fade-in overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(233,180,76,0.26),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(203,109,81,0.16),_transparent_30%)]" />
        <div className="absolute inset-y-0 right-0 hidden xl:block w-[32%] bg-[#f7e3bc]/70" />

        <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] xl:items-stretch">
          <div className="neo-card bg-[#fff8ea] p-5 sm:p-7">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.2rem] border-[3px] border-[#221f1a] bg-[#f9d66f]">
                    <Sparkles className="w-8 h-8 text-[#221f1a]" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs sm:text-sm font-black uppercase tracking-[0.32em] text-[#8e5a3c]">{heroSummary.eyebrow}</p>
                    <h3 className="text-3xl sm:text-[2.4rem] leading-tight font-black tracking-tight text-[#221f1a] uppercase">
                      Dashboard Keuangan
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border-[3px] border-[#221f1a] bg-[#87986a] px-4 py-1.5 text-sm font-black text-[#221f1a]">
                  {heroSummary.badge}
                </div>
                <div className="inline-flex items-center rounded-full border-[3px] border-[#221f1a] bg-[#fff8ea] px-4 py-1.5 text-sm font-black text-[#221f1a]">
                  Update berdasarkan aktivitas bulan berjalan
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="max-w-2xl text-3xl sm:text-[2.85rem] leading-tight font-black tracking-tight text-[#221f1a]">
                  {heroSummary.title}
                </h4>
                <p className="max-w-2xl text-base sm:text-lg leading-8 font-semibold text-[#5f5649]">{heroSummary.description}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-[auto_auto] sm:justify-start">
                <button
                  onClick={() => onNavigate?.('add')}
                  className="neo-button inline-flex items-center justify-center gap-2 rounded-[18px] bg-[#cb6d51] px-6 py-4 text-[#fff8ea] font-black uppercase tracking-[0.08em]"
                >
                  <Target className="w-5 h-5" />
                  Catat Transaksi Sekarang
                </button>
                <button
                  onClick={() => onNavigate?.('help')}
                  className="neo-button inline-flex items-center justify-center gap-2 rounded-[18px] bg-[#f9d66f] px-6 py-4 text-[#221f1a] font-black uppercase tracking-[0.08em]"
                >
                  <HelpCircle className="w-5 h-5" />
                  Lihat Panduan
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col neo-card bg-[#f7ebd3] p-5 sm:p-6 xl:justify-between">
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-full bg-[#cb6d51] border border-[#221f1a] animate-pulse" />
                <p className="text-xs font-black uppercase tracking-[0.25em] text-[#5f5649]">Ringkasan Cepat</p>
              </div>
              <p className="text-sm font-semibold text-[#7b6d60]">Tiga metrik utama bulan ini</p>
            </div>

            <div className="flex flex-col gap-3 lg:gap-4">
              {heroInsightCards.map((card) => (
                <div
                  key={card.title}
                  className="group relative overflow-hidden rounded-[18px] border-[3px] border-[#221f1a] bg-[#fff8ea] p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#221f1a]"
                >
                  <div className="relative z-10 flex items-start gap-3">
                    <div className={`mt-0.5 h-full w-1 shrink-0 self-stretch rounded-full ${card.toneClass.split(' ')[0]}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#8a7e70]">{card.title}</p>
                        <div className={`rounded-full border-[3px] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${card.toneClass}`}>
                          {card.title.split(' ')[0]}
                        </div>
                      </div>
                      <p className={`text-xl font-black tracking-tight ${card.valueClass}`}>{card.value}</p>
                      <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#6f6659]">{card.detail}</p>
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
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#7b6d60]">Ringkasan Angka Utama</p>
          </div>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            className={`neo-button inline-flex items-center justify-center gap-2 self-start rounded-[18px] px-4 py-3 text-sm font-black uppercase tracking-[0.08em] group ${
              isBalanceVisible ? 'bg-[#fff8ea] text-[#221f1a]' : 'bg-[#cb6d51] text-[#fff8ea]'
            }`}
            title={isBalanceVisible ? 'Sembunyikan Saldo' : 'Tampilkan Saldo'}
          >
            {isBalanceVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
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

      <div className="neo-panel bg-[#fff4d6] p-8 fade-in" style={{ animationDelay: '400ms' }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-[#4f7c82] rounded-[18px] border-[3px] border-[#221f1a]">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-black uppercase text-[#221f1a]">Saldo Akun</h3>
          </div>
          <button onClick={() => onNavigate?.('accounts')} className="neo-button bg-[#fff8ea] p-2 rounded-[14px] text-[#221f1a] focus-ring">
            <ArrowRight className="w-5 h-5 text-[#221f1a]" />
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-10 h-10 text-[#7b6d60]" />
            </div>
            <h4 className="text-xl font-black uppercase text-[#221f1a] mb-2">Belum ada akun</h4>
            <p className="text-[#6f6659] text-lg font-semibold">Mulai catat pengeluaran untuk melihat insight</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.slice(0, 6).map((account, index) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 bg-[#fff8ea] rounded-[18px] transition-all duration-200 border-[3px] border-[#221f1a] hover:-translate-y-[2px]"
                style={{ animationDelay: `${500 + index * 50}ms` }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-[14px] flex items-center justify-center border-[3px] border-[#221f1a]" style={{ backgroundColor: account.color }}>
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-black text-[#221f1a] truncate uppercase">{account.name}</p>
                    <p className="text-sm text-[#7b6d60] font-semibold capitalize">{account.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-black text-lg ${account.balance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>
                    {formatCurrencyWithVisibility(account.balance)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="neo-panel bg-[#fff8ea] p-8 fade-in" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-[#e9b44c] rounded-[18px] border-[3px] border-[#221f1a]">
                <CreditCard className="w-6 h-6 text-[#221f1a]" />
              </div>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Aktivitas Terbaru</h3>
            </div>
            <button onClick={() => onNavigate?.('transactions')} className="neo-button bg-[#fff8ea] p-2 rounded-[14px] text-[#221f1a] focus-ring">
              <ArrowRight className="w-5 h-5 text-[#221f1a]" />
            </button>
          </div>

          {monthData.transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-10 h-10 text-[#7b6d60]" />
              </div>
              <h4 className="text-xl font-black uppercase text-[#221f1a] mb-2">Belum ada transaksi</h4>
              <p className="text-[#6f6659] text-lg font-semibold">Tambahkan transaksi pertama Anda</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthData.transactions.slice(0, 5).map((transaction, index) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-[#fff8ea] rounded-[18px] transition-all duration-200 border-[3px] border-[#221f1a] hover:-translate-y-[2px]"
                  style={{ animationDelay: `${600 + index * 50}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-[18px] flex items-center justify-center border-[3px] border-[#221f1a] ${
                        transaction.type === 'income'
                          ? 'bg-[#87986a]'
                          : transaction.type === 'transfer'
                            ? 'bg-[#4f7c82]'
                            : 'bg-[#cb6d51]'
                      }`}
                    >
                      <span className="text-white font-black text-lg">
                        {transaction.type === 'income' ? '+' : transaction.type === 'transfer' ? '<>' : '-'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-[#221f1a] truncate text-lg uppercase">{transaction.description}</p>
                      <p className="text-[#7b6d60] font-semibold">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-black text-xl ${
                        transaction.type === 'income'
                          ? 'text-[#4a6337]'
                          : transaction.type === 'transfer'
                            ? 'text-[#2b5c61]'
                            : 'text-[#9b4a33]'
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

        <div className="neo-panel bg-[#fff8ea] p-8 fade-in" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-[#cb6d51] rounded-[18px] border-[3px] border-[#221f1a]">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-black uppercase text-[#221f1a]">Kategori Teratas</h3>
            </div>
            <button onClick={() => onNavigate?.('analytics')} className="neo-button bg-[#fff8ea] p-2 rounded-[14px] text-[#221f1a] focus-ring">
              <ArrowRight className="w-5 h-5 text-[#221f1a]" />
            </button>
          </div>

          {topCategories.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="w-10 h-10 text-[#7b6d60]" />
              </div>
              <h4 className="text-xl font-black uppercase text-[#221f1a] mb-2">Belum ada data pengeluaran</h4>
              <p className="text-[#6f6659] text-lg font-semibold">Mulai catat pengeluaran untuk melihat insight</p>
            </div>
          ) : (
            <div className="space-y-5">
              {topCategories.map(([category, amount], index) => (
                <div
                  key={category}
                  className="flex items-center justify-between p-4 bg-[#fff8ea] rounded-[18px] transition-all duration-200 border-[3px] border-[#221f1a] hover:-translate-y-[2px]"
                  style={{ animationDelay: `${700 + index * 50}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-[#f9d66f] rounded-[18px] flex items-center justify-center text-[#221f1a] font-black text-lg border-[3px] border-[#221f1a]">
                      {index + 1}
                    </div>
                    <span className="font-black text-[#221f1a] text-lg uppercase">{category}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-[#221f1a] text-xl">{formatCurrencyWithVisibility(amount)}</p>
                    <p className="text-sm text-[#7b6d60] font-semibold">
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
