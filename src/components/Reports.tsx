import React, { useState } from 'react';
import { Calendar, TrendingUp, PieChart, ChevronDown, BarChart3, X, Eye, CreditCard, Clock, LineChart, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart as RechartsLineChart, Line } from 'recharts';
import { useBudget } from '../hooks/useBudget';
import { formatCurrency, getDateRange, formatDate } from '../utils/dateUtils';
import { DateRange } from '../types';

const Reports: React.FC = () => {
  const { getReportData, getSpendingTrends, categories, loading, accounts } = useBudget();
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year' | 'custom'>('month');
  const [customRange, setCustomRange] = useState<DateRange>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCategoryDetail, setShowCategoryDetail] = useState(false);
  const [showTrendsView, setShowTrendsView] = useState(false);

  React.useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showCategoryDetail) setShowCategoryDetail(false);
    };

    document.addEventListener('keydown', handleEscKey);
    return () => document.removeEventListener('keydown', handleEscKey);
  }, [showCategoryDetail]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-surface-soft rounded w-1/3 mb-4"></div>
          <div className="h-40 bg-surface-soft rounded-[24px] mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-surface-soft rounded-[24px]"></div>
            ))}
          </div>
          <div className="h-96 bg-surface-soft rounded-[24px]"></div>
        </div>
      </div>
    );
  }

  const getDateRangeForPeriod = () => (selectedPeriod === 'custom' ? customRange : getDateRange(selectedPeriod));
  const reportData = getReportData(getDateRangeForPeriod());
  const spendingTrends = getSpendingTrends(6);

  const getCategoryTransactions = (categoryName: string) => reportData.transactions.filter((t) => t.type === 'expense' && t.category === categoryName);

  const getAccountName = (accountId?: string) => {
    if (!accountId) return 'Akun Tidak Diketahui';
    const account = accounts.find((acc) => acc.id === accountId);
    return account ? account.name : 'Akun Tidak Diketahui';
  };

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setShowCategoryDetail(true);
  };

  const pieChartData = Object.entries(reportData.categoryBreakdown)
    .map(([category, amount]) => ({
      name: category,
      value: amount,
      color: categories.find((c) => c.name === category)?.color || '#5F7A72',
    }))
    .sort((a, b) => b.value - a.value);

  const barChartData = pieChartData.slice(0, 8);
  const COLORS = pieChartData.map((item) => item.color);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="soft-card bg-surface p-4 text-ink">
          <p className="font-bold ">{label || payload[0].payload.name}</p>
          <p className="text-olive-deep font-bold">{formatCurrency(payload[0].value)}</p>
          {reportData.totalExpenses > 0 && <p className="text-muted text-sm font-semibold">{((payload[0].value / reportData.totalExpenses) * 100).toFixed(1)}% dari total</p>}
          <p className="text-muted text-xs mt-2 font-semibold">Klik buat detail</p>
        </div>
      );
    }
    return null;
  };

  const handleChartClick = (data: any) => {
    if (data && data.name) handleCategoryClick(data.name);
  };

  const CategoryChart = () => {
    const total = reportData.totalExpenses;
    if (total === 0) return null;

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="soft-card bg-surface p-5 sm:p-6">
            <h4 className="text-xl font-bold text-ink mb-6 text-center">Distribusi Pengeluaran</h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#0E9F6E"
                    dataKey="value"
                    onClick={handleChartClick}
                    style={{ cursor: 'pointer' }}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="soft-card bg-surface p-5 sm:p-6">
            <h4 className="text-xl font-bold text-ink mb-6 text-center">Top Kategori</h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 20, left: 10, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} angle={-35} textAnchor="end" height={70} />
                  <YAxis tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} onClick={handleChartClick} style={{ cursor: 'pointer' }}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xl font-bold text-ink">Rincian Detail</h4>
          {pieChartData.map(({ name, value, color }, index) => (
            <div key={name} className="soft-card bg-surface p-4 cursor-pointer" style={{ animationDelay: `${index * 80}ms` }} onClick={() => handleCategoryClick(name)}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border border-line" style={{ backgroundColor: color }} />
                  <span className="text-lg font-bold text-ink">{name}</span>
                  <Eye className="w-4 h-4 text-muted" />
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-2xl font-bold text-ink">{formatCurrency(value)}</span>
                  <span className="text-sm font-semibold text-muted block sm:inline sm:ml-3">{((value / total) * 100).toFixed(1)}%</span>
                </div>
              </div>
              <div className="w-full bg-surface-soft rounded-full h-4 overflow-hidden border border-line">
                <div className="h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(value / total) * 100}%`, backgroundColor: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const SpendingTrendsView = () => {
    const lineChartData = spendingTrends.trends.map((trend) => ({
      month: trend.monthShort,
      fullMonth: trend.month,
      income: trend.income,
      expenses: trend.expenses,
      balance: trend.balance,
    }));

    const getInsightIcon = (type: string) => {
      switch (type) {
        case 'warning':
          return AlertTriangle;
        case 'success':
          return CheckCircle;
        case 'info':
          return Info;
        default:
          return Info;
      }
    };

    const getInsightColor = (type: string) => {
      switch (type) {
        case 'warning':
          return 'bg-terracotta-soft';
        case 'success':
          return 'bg-olive-soft';
        case 'info':
          return 'bg-teal-soft';
        default:
          return 'bg-surface-soft';
      }
    };

    const TrendTooltip = ({ active, payload, label }: any) => {
      if (active && payload && payload.length) {
        return (
          <div className="soft-card bg-surface p-4">
            <p className="font-bold text-ink mb-2">{spendingTrends.trends.find((t) => t.monthShort === label)?.month || label}</p>
            {payload.map((item: any, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-muted capitalize font-semibold">{item.dataKey}:</span>
                <span className="font-bold" style={{ color: item.color }}>{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        );
      }
      return null;
    };

    return (
      <div className="space-y-8 text-ink">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="soft-card bg-slate-soft p-4 rounded-[20px]"><LineChart className="w-8 h-8 text-white" /></div>
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Trend Board</p>
              <h3 className="text-3xl font-bold text-ink">Tren 6 Bulan</h3>
            </div>
          </div>
          <button onClick={() => setShowTrendsView(false)} className="soft-button px-6 py-3 bg-surface-soft text-ink font-bold self-start">Kembali</button>
        </div>

        {spendingTrends.insights.length > 0 && (
          <div className="soft-panel bg-surface-soft p-6 sm:p-8">
            <h4 className="text-xl font-bold text-ink mb-6 flex items-center"><Info className="w-6 h-6 mr-3 text-teal-deep" />Wawasan Cerdas</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {spendingTrends.insights.map((insight, index) => {
                const IconComponent = getInsightIcon(insight.type);
                return (
                  <div key={index} className={`soft-card p-4 ${getInsightColor(insight.type)} fade-in`} style={{ animationDelay: `${index * 80}ms` }}>
                    <div className="flex items-start space-x-3">
                      <IconComponent className="w-5 h-5 mt-0.5 flex-shrink-0 text-ink" />
                      <p className="font-semibold text-sm leading-relaxed text-ink">{insight.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="soft-panel bg-surface p-6 sm:p-8">
          <h4 className="text-xl font-bold text-ink mb-6 text-center">Grafik Tren Pemasukan vs Pengeluaran</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={lineChartData} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                <Tooltip content={<TrendTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#0E9F6E" strokeWidth={3} name="Pemasukan" dot={{ fill: '#0E9F6E', strokeWidth: 2, r: 6 }} activeDot={{ r: 8, fill: '#0E9F6E' }} />
                <Line type="monotone" dataKey="expenses" stroke="#F04E3A" strokeWidth={3} name="Pengeluaran" dot={{ fill: '#F04E3A', strokeWidth: 2, r: 6 }} activeDot={{ r: 8, fill: '#F04E3A' }} />
                <Line type="monotone" dataKey="balance" stroke="#12A97B" strokeWidth={2} strokeDasharray="5 5" name="Saldo Bersih" dot={{ fill: '#12A97B', strokeWidth: 2, r: 4 }} />
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="soft-card bg-olive-soft p-6 fade-in"><p className="text-sm font-bold tracking-normal text-muted mb-2">Rata-rata Pemasukan</p><p className="text-2xl font-bold text-olive-deep">{formatCurrency(spendingTrends.summary.avgMonthlyIncome)}</p></div>
          <div className="soft-card bg-terracotta-soft p-6 fade-in" style={{ animationDelay: '100ms' }}><p className="text-sm font-bold tracking-normal text-muted mb-2">Rata-rata Pengeluaran</p><p className="text-2xl font-bold text-terracotta-deep">{formatCurrency(spendingTrends.summary.avgMonthlyExpenses)}</p></div>
          <div className="soft-card bg-mustard p-6 fade-in" style={{ animationDelay: '200ms' }}><p className="text-sm font-bold tracking-normal text-muted mb-2">Pengeluaran Tertinggi</p><p className="text-lg font-bold text-ink">{spendingTrends.summary.highestExpenseMonth.monthShort}</p><p className="text-sm font-semibold text-muted">{formatCurrency(spendingTrends.summary.highestExpenseMonth.expenses)}</p></div>
          <div className="soft-card bg-teal-soft p-6 fade-in" style={{ animationDelay: '300ms' }}><p className="text-sm font-bold tracking-normal text-muted mb-2">Pengeluaran Terendah</p><p className="text-lg font-bold text-ink">{spendingTrends.summary.lowestExpenseMonth.monthShort}</p><p className="text-sm font-semibold text-muted">{formatCurrency(spendingTrends.summary.lowestExpenseMonth.expenses)}</p></div>
        </div>

        <div className="soft-panel bg-surface p-6 sm:p-8">
          <h4 className="text-xl font-bold text-ink mb-6">Rincian Bulanan</h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-4 px-4 font-bold text-ink">Bulan</th>
                  <th className="text-right py-4 px-4 font-bold text-ink">Pemasukan</th>
                  <th className="text-right py-4 px-4 font-bold text-ink">Pengeluaran</th>
                  <th className="text-right py-4 px-4 font-bold text-ink">Saldo</th>
                  <th className="text-center py-4 px-4 font-bold text-ink">Transaksi</th>
                </tr>
              </thead>
              <tbody>
                {spendingTrends.trends.map((trend, index) => (
                  <tr key={trend.month} className="border-b border-line" style={{ animationDelay: `${index * 50}ms` }}>
                    <td className="py-4 px-4 font-semibold text-ink">{trend.month}</td>
                    <td className="py-4 px-4 text-right font-bold text-olive-deep">{formatCurrency(trend.income)}</td>
                    <td className="py-4 px-4 text-right font-bold text-terracotta-deep">{formatCurrency(trend.expenses)}</td>
                    <td className={`py-4 px-4 text-right font-bold ${trend.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>{formatCurrency(trend.balance)}</td>
                    <td className="py-4 px-4 text-center text-muted font-semibold">{trend.transactionCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'today':
        return 'Hari Ini';
      case 'week':
        return 'Minggu Ini';
      case 'month':
        return 'Bulan Ini';
      case 'year':
        return 'Tahun Ini';
      case 'custom':
        return `${formatDate(customRange.from)} - ${formatDate(customRange.to)}`;
      default:
        return '';
    }
  };

  if (showTrendsView) {
    return (
      <div className="space-y-8">
        <SpendingTrendsView />
      </div>
    );
  }

  return (
    <div className="space-y-8 text-ink">
      <div className="fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="soft-card bg-terracotta p-4 rounded-[20px]"><BarChart3 className="w-8 h-8 text-white" /></div>
            <div>
              <p className="text-xs font-bold tracking-normal text-terracotta-deep">Report Board</p>
              <h2 className="text-4xl sm:text-3xl font-bold tracking-tight">Laporan</h2>
              <p className="text-base font-semibold text-muted">Taruh angka utama di atas. Detail kategori dan tren turun di bawah.</p>
            </div>
          </div>
          <button onClick={() => setShowTrendsView(true)} className="soft-button flex items-center gap-3 px-6 py-4 bg-slate-soft text-white font-bold tracking-normal self-start">
            <LineChart className="w-5 h-5" />
            <span>Lihat Tren</span>
          </button>
        </div>
      </div>

      <div className="soft-panel bg-surface-soft p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
            {(['today', 'week', 'month', 'year'] as const).map((period) => {
              const labels = { today: 'Hari Ini', week: 'Minggu', month: 'Bulan', year: 'Tahun' };
              return (
                <button
                  key={period}
                  onClick={() => {
                    setSelectedPeriod(period);
                    setShowCustomRange(false);
                  }}
                  className={`rounded-[18px] border px-5 py-4 font-bold transition-all duration-200 ${selectedPeriod === period ? 'bg-teal text-white border-line shadow-soft-sm' : 'bg-surface text-ink border-line'}`}
                >
                  {labels[period]}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setSelectedPeriod('custom');
              setShowCustomRange(!showCustomRange);
            }}
            className={`w-full sm:w-auto flex items-center justify-between gap-3 rounded-[18px] border px-5 py-4 font-bold transition-all duration-200 ${selectedPeriod === 'custom' ? 'bg-terracotta text-white border-line shadow-soft-sm' : 'bg-surface text-ink border-line'}`}
          >
            <span>Rentang Kustom</span>
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${showCustomRange ? 'rotate-180' : ''}`} />
          </button>

          {showCustomRange && selectedPeriod === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 slide-in">
              <div>
                <label className="block text-sm font-bold tracking-normal text-muted mb-2">Dari</label>
                <input type="date" value={customRange.from} onChange={(e) => setCustomRange({ ...customRange, from: e.target.value })} className="soft-input w-full px-5 py-4 text-base font-bold text-ink focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold tracking-normal text-muted mb-2">Sampai</label>
                <input type="date" value={customRange.to} onChange={(e) => setCustomRange({ ...customRange, to: e.target.value })} className="soft-input w-full px-5 py-4 text-base font-bold text-ink focus:outline-none" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="soft-panel bg-olive-soft p-6 fade-in" style={{ animationDelay: '200ms' }}>
          <p className="text-sm font-bold tracking-normal text-muted mb-2">Total Pemasukan</p>
          <p className="text-4xl font-bold text-olive-deep tracking-tight">{formatCurrency(reportData.totalIncome)}</p>
        </div>
        <div className="soft-panel bg-terracotta-soft p-6 fade-in" style={{ animationDelay: '300ms' }}>
          <p className="text-sm font-bold tracking-normal text-muted mb-2">Total Pengeluaran</p>
          <p className="text-4xl font-bold text-terracotta-deep tracking-tight">{formatCurrency(reportData.totalExpenses)}</p>
        </div>
        <div className="soft-panel bg-mustard-soft p-6 fade-in" style={{ animationDelay: '400ms' }}>
          <p className="text-sm font-bold tracking-normal text-muted mb-2">Saldo Bersih</p>
          <p className={`text-4xl font-bold tracking-tight ${reportData.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>{formatCurrency(reportData.balance)}</p>
        </div>
      </div>

      <div className="soft-panel bg-surface p-6 sm:p-8 fade-in" style={{ animationDelay: '500ms' }}>
        <div className="flex items-center gap-4 mb-8">
          <div className="soft-card bg-mustard p-4 rounded-[20px]"><PieChart className="w-8 h-8 text-ink" /></div>
          <div>
            <h3 className="text-3xl font-bold text-ink">Rincian Pengeluaran</h3>
            <p className="text-sm font-semibold text-muted">Periode aktif: {getPeriodLabel()}</p>
          </div>
        </div>

        {reportData.totalExpenses === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 border border-line bg-surface-soft rounded-[24px] flex items-center justify-center mx-auto mb-6">
              <PieChart className="w-12 h-12 text-muted" />
            </div>
            <h4 className="text-2xl font-bold text-ink mb-3">Tidak ada pengeluaran</h4>
            <p className="text-muted text-lg max-w-md mx-auto font-semibold">Tidak ada data pengeluaran untuk periode dipilih.</p>
          </div>
        ) : (
          <CategoryChart />
        )}
      </div>

      {showCategoryDetail && selectedCategory && (
        <div className="fixed inset-0 bg-ink/60 dark:bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowCategoryDetail(false)}>
          <div className="soft-panel bg-surface max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-line bg-surface-soft">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full border border-line" style={{ backgroundColor: pieChartData.find((item) => item.name === selectedCategory)?.color || '#5F7A72' }} />
                <div>
                  <h3 className="text-2xl font-bold text-ink">{selectedCategory}</h3>
                  <p className="text-muted font-semibold">{getCategoryTransactions(selectedCategory).length} transaksi • {formatCurrency(getCategoryTransactions(selectedCategory).reduce((sum, t) => sum + t.amount, 0))}</p>
                </div>
              </div>
              <button onClick={() => setShowCategoryDetail(false)} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="space-y-4">
                {getCategoryTransactions(selectedCategory).length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-surface-soft border border-line rounded-full flex items-center justify-center mx-auto mb-4"><PieChart className="w-8 h-8 text-muted" /></div>
                    <p className="text-muted text-lg font-semibold">Tidak ada transaksi ditemukan</p>
                  </div>
                ) : (
                  getCategoryTransactions(selectedCategory)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((transaction, index) => (
                      <div key={transaction.id} className="soft-card bg-surface-soft p-5" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-start gap-4">
                              <div className="p-3 bg-terracotta-soft border border-line rounded-[16px]"><TrendingUp className="w-5 h-5 text-terracotta-deep rotate-180" /></div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-lg font-bold text-ink truncate">{transaction.description || 'Tanpa deskripsi'}</h4>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0 mt-2">
                                  <div className="flex items-center space-x-2 text-muted"><Clock className="w-4 h-4" /><span className="font-semibold">{formatDate(transaction.date)}</span></div>
                                  <div className="flex items-center space-x-2 text-muted"><CreditCard className="w-4 h-4" /><span className="font-semibold">{getAccountName(transaction.accountId)}</span></div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-left sm:text-right">
                            <span className="text-2xl font-bold text-terracotta-deep">-{formatCurrency(transaction.amount)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="flex justify-end p-6 border-t border-line bg-surface-soft">
              <button onClick={() => setShowCategoryDetail(false)} className="soft-button px-6 py-3 bg-slate-soft text-white font-bold ">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
