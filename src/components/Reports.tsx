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
          <div className="h-8 bg-[#eadfc7] rounded w-1/3 mb-4"></div>
          <div className="h-40 bg-[#eadfc7] rounded-[24px] mb-6"></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-[#eadfc7] rounded-[24px]"></div>
            ))}
          </div>
          <div className="h-96 bg-[#eadfc7] rounded-[24px]"></div>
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
      color: categories.find((c) => c.name === category)?.color || '#6B7280',
    }))
    .sort((a, b) => b.value - a.value);

  const barChartData = pieChartData.slice(0, 8);
  const COLORS = pieChartData.map((item) => item.color);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="neo-card bg-[#fff8ea] p-4 text-[#221f1a]">
          <p className="font-black uppercase">{label || payload[0].payload.name}</p>
          <p className="text-[#4a6337] font-black">{formatCurrency(payload[0].value)}</p>
          {reportData.totalExpenses > 0 && <p className="text-[#7b6d60] text-sm font-semibold">{((payload[0].value / reportData.totalExpenses) * 100).toFixed(1)}% dari total</p>}
          <p className="text-[#8a7e70] text-xs mt-2 font-semibold">Klik buat detail</p>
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
          <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
            <h4 className="text-xl font-black uppercase text-[#221f1a] mb-6 text-center">Distribusi Pengeluaran</h4>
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
                    fill="#8884d8"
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

          <div className="neo-card bg-[#fff8ea] p-5 sm:p-6">
            <h4 className="text-xl font-black uppercase text-[#221f1a] mb-6 text-center">Top Kategori</h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 20, left: 10, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#c8b79c" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5f5649' }} angle={-35} textAnchor="end" height={70} />
                  <YAxis tick={{ fontSize: 12, fill: '#5f5649' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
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
          <h4 className="text-xl font-black uppercase text-[#221f1a]">Rincian Detail</h4>
          {pieChartData.map(({ name, value, color }, index) => (
            <div key={name} className="neo-card bg-[#fff8ea] p-4 cursor-pointer" style={{ animationDelay: `${index * 80}ms` }} onClick={() => handleCategoryClick(name)}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-[2px] border-[#221f1a]" style={{ backgroundColor: color }} />
                  <span className="text-lg font-black uppercase text-[#221f1a]">{name}</span>
                  <Eye className="w-4 h-4 text-[#7b6d60]" />
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-2xl font-black text-[#221f1a]">{formatCurrency(value)}</span>
                  <span className="text-sm font-semibold text-[#7b6d60] block sm:inline sm:ml-3">{((value / total) * 100).toFixed(1)}%</span>
                </div>
              </div>
              <div className="w-full bg-[#eadfc7] rounded-full h-4 overflow-hidden border-[2px] border-[#221f1a]">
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
          return 'bg-[#f2c1af]';
        case 'success':
          return 'bg-[#dfe8c9]';
        case 'info':
          return 'bg-[#d7e6df]';
        default:
          return 'bg-[#f5e8cb]';
      }
    };

    const TrendTooltip = ({ active, payload, label }: any) => {
      if (active && payload && payload.length) {
        return (
          <div className="neo-card bg-[#fff8ea] p-4">
            <p className="font-black uppercase text-[#221f1a] mb-2">{spendingTrends.trends.find((t) => t.monthShort === label)?.month || label}</p>
            {payload.map((item: any, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-[#5f5649] capitalize font-semibold">{item.dataKey}:</span>
                <span className="font-black" style={{ color: item.color }}>{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        );
      }
      return null;
    };

    return (
      <div className="space-y-8 text-[#221f1a]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="neo-card bg-[#6d7d8c] p-4 rounded-[20px]"><LineChart className="w-8 h-8 text-white" /></div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Trend Board</p>
              <h3 className="text-3xl font-black uppercase text-[#221f1a]">Tren 6 Bulan</h3>
            </div>
          </div>
          <button onClick={() => setShowTrendsView(false)} className="neo-button px-6 py-3 bg-[#f5e8cb] text-[#221f1a] font-black uppercase self-start">Kembali</button>
        </div>

        {spendingTrends.insights.length > 0 && (
          <div className="neo-panel bg-[#fff4d6] p-6 sm:p-8">
            <h4 className="text-xl font-black uppercase text-[#221f1a] mb-6 flex items-center"><Info className="w-6 h-6 mr-3 text-[#2b5c61]" />Wawasan Cerdas</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {spendingTrends.insights.map((insight, index) => {
                const IconComponent = getInsightIcon(insight.type);
                return (
                  <div key={index} className={`neo-card p-4 ${getInsightColor(insight.type)} fade-in`} style={{ animationDelay: `${index * 80}ms` }}>
                    <div className="flex items-start space-x-3">
                      <IconComponent className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#221f1a]" />
                      <p className="font-semibold text-sm leading-relaxed text-[#221f1a]">{insight.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8">
          <h4 className="text-xl font-black uppercase text-[#221f1a] mb-6 text-center">Grafik Tren Pemasukan vs Pengeluaran</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={lineChartData} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#c8b79c" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5f5649' }} />
                <YAxis tick={{ fontSize: 12, fill: '#5f5649' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                <Tooltip content={<TrendTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#87986A" strokeWidth={3} name="Pemasukan" dot={{ fill: '#87986A', strokeWidth: 2, r: 6 }} activeDot={{ r: 8, fill: '#87986A' }} />
                <Line type="monotone" dataKey="expenses" stroke="#CB6D51" strokeWidth={3} name="Pengeluaran" dot={{ fill: '#CB6D51', strokeWidth: 2, r: 6 }} activeDot={{ r: 8, fill: '#CB6D51' }} />
                <Line type="monotone" dataKey="balance" stroke="#4F7C82" strokeWidth={2} strokeDasharray="5 5" name="Saldo Bersih" dot={{ fill: '#4F7C82', strokeWidth: 2, r: 4 }} />
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="neo-card bg-[#dfe8c9] p-6 fade-in"><p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Rata-rata Pemasukan</p><p className="text-2xl font-black text-[#4a6337]">{formatCurrency(spendingTrends.summary.avgMonthlyIncome)}</p></div>
          <div className="neo-card bg-[#f2c1af] p-6 fade-in" style={{ animationDelay: '100ms' }}><p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Rata-rata Pengeluaran</p><p className="text-2xl font-black text-[#9b4a33]">{formatCurrency(spendingTrends.summary.avgMonthlyExpenses)}</p></div>
          <div className="neo-card bg-[#f9d66f] p-6 fade-in" style={{ animationDelay: '200ms' }}><p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Pengeluaran Tertinggi</p><p className="text-lg font-black text-[#221f1a]">{spendingTrends.summary.highestExpenseMonth.monthShort}</p><p className="text-sm font-semibold text-[#5f5649]">{formatCurrency(spendingTrends.summary.highestExpenseMonth.expenses)}</p></div>
          <div className="neo-card bg-[#d7e6df] p-6 fade-in" style={{ animationDelay: '300ms' }}><p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Pengeluaran Terendah</p><p className="text-lg font-black text-[#221f1a]">{spendingTrends.summary.lowestExpenseMonth.monthShort}</p><p className="text-sm font-semibold text-[#5f5649]">{formatCurrency(spendingTrends.summary.lowestExpenseMonth.expenses)}</p></div>
        </div>

        <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8">
          <h4 className="text-xl font-black uppercase text-[#221f1a] mb-6">Rincian Bulanan</h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-[3px] border-[#221f1a]">
                  <th className="text-left py-4 px-4 font-black uppercase text-[#221f1a]">Bulan</th>
                  <th className="text-right py-4 px-4 font-black uppercase text-[#221f1a]">Pemasukan</th>
                  <th className="text-right py-4 px-4 font-black uppercase text-[#221f1a]">Pengeluaran</th>
                  <th className="text-right py-4 px-4 font-black uppercase text-[#221f1a]">Saldo</th>
                  <th className="text-center py-4 px-4 font-black uppercase text-[#221f1a]">Transaksi</th>
                </tr>
              </thead>
              <tbody>
                {spendingTrends.trends.map((trend, index) => (
                  <tr key={trend.month} className="border-b border-[#e6d7ba]" style={{ animationDelay: `${index * 50}ms` }}>
                    <td className="py-4 px-4 font-semibold text-[#221f1a]">{trend.month}</td>
                    <td className="py-4 px-4 text-right font-black text-[#4a6337]">{formatCurrency(trend.income)}</td>
                    <td className="py-4 px-4 text-right font-black text-[#9b4a33]">{formatCurrency(trend.expenses)}</td>
                    <td className={`py-4 px-4 text-right font-black ${trend.balance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>{formatCurrency(trend.balance)}</td>
                    <td className="py-4 px-4 text-center text-[#5f5649] font-semibold">{trend.transactionCount}</td>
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
    <div className="space-y-8 text-[#221f1a]">
      <div className="fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="neo-card bg-[#cb6d51] p-4 rounded-[20px]"><BarChart3 className="w-8 h-8 text-white" /></div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8e5a3c]">Report Board</p>
              <h2 className="text-4xl sm:text-3xl font-black uppercase tracking-tight">Laporan</h2>
              <p className="text-base font-semibold text-[#5f5649]">Taruh angka utama di atas. Detail kategori dan tren turun di bawah.</p>
            </div>
          </div>
          <button onClick={() => setShowTrendsView(true)} className="neo-button flex items-center gap-3 px-6 py-4 bg-[#6d7d8c] text-white font-black uppercase tracking-[0.08em] self-start">
            <LineChart className="w-5 h-5" />
            <span>Lihat Tren</span>
          </button>
        </div>
      </div>

      <div className="neo-panel bg-[#fff4d6] p-6 sm:p-8 fade-in" style={{ animationDelay: '100ms' }}>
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
                  className={`rounded-[18px] border-[3px] px-5 py-4 font-black uppercase transition-all duration-200 ${selectedPeriod === period ? 'bg-[#4f7c82] text-white border-[#221f1a] shadow-[4px_4px_0_0_#221f1a]' : 'bg-[#fff8ea] text-[#221f1a] border-[#221f1a]'}`}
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
            className={`w-full sm:w-auto flex items-center justify-between gap-3 rounded-[18px] border-[3px] px-5 py-4 font-black uppercase transition-all duration-200 ${selectedPeriod === 'custom' ? 'bg-[#cb6d51] text-white border-[#221f1a] shadow-[4px_4px_0_0_#221f1a]' : 'bg-[#fff8ea] text-[#221f1a] border-[#221f1a]'}`}
          >
            <span>Rentang Kustom</span>
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${showCustomRange ? 'rotate-180' : ''}`} />
          </button>

          {showCustomRange && selectedPeriod === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 slide-in">
              <div>
                <label className="block text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Dari</label>
                <input type="date" value={customRange.from} onChange={(e) => setCustomRange({ ...customRange, from: e.target.value })} className="neo-input w-full px-5 py-4 text-base font-bold text-[#221f1a] focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Sampai</label>
                <input type="date" value={customRange.to} onChange={(e) => setCustomRange({ ...customRange, to: e.target.value })} className="neo-input w-full px-5 py-4 text-base font-bold text-[#221f1a] focus:outline-none" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="neo-panel bg-[#dfe8c9] p-6 fade-in" style={{ animationDelay: '200ms' }}>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Total Pemasukan</p>
          <p className="text-4xl font-black text-[#4a6337] tracking-tight">{formatCurrency(reportData.totalIncome)}</p>
        </div>
        <div className="neo-panel bg-[#f2c1af] p-6 fade-in" style={{ animationDelay: '300ms' }}>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Total Pengeluaran</p>
          <p className="text-4xl font-black text-[#9b4a33] tracking-tight">{formatCurrency(reportData.totalExpenses)}</p>
        </div>
        <div className="neo-panel bg-[#fff1c9] p-6 fade-in" style={{ animationDelay: '400ms' }}>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-[#5f5649] mb-2">Saldo Bersih</p>
          <p className={`text-4xl font-black tracking-tight ${reportData.balance >= 0 ? 'text-[#4a6337]' : 'text-[#9b4a33]'}`}>{formatCurrency(reportData.balance)}</p>
        </div>
      </div>

      <div className="neo-panel bg-[#fff8ea] p-6 sm:p-8 fade-in" style={{ animationDelay: '500ms' }}>
        <div className="flex items-center gap-4 mb-8">
          <div className="neo-card bg-[#f9d66f] p-4 rounded-[20px]"><PieChart className="w-8 h-8 text-[#221f1a]" /></div>
          <div>
            <h3 className="text-3xl font-black uppercase text-[#221f1a]">Rincian Pengeluaran</h3>
            <p className="text-sm font-semibold text-[#5f5649]">Periode aktif: {getPeriodLabel()}</p>
          </div>
        </div>

        {reportData.totalExpenses === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 border-[3px] border-[#221f1a] bg-[#f5e8cb] rounded-[24px] flex items-center justify-center mx-auto mb-6">
              <PieChart className="w-12 h-12 text-[#7b6d60]" />
            </div>
            <h4 className="text-2xl font-black uppercase text-[#221f1a] mb-3">Tidak ada pengeluaran</h4>
            <p className="text-[#7b6d60] text-lg max-w-md mx-auto font-semibold">Tidak ada data pengeluaran untuk periode dipilih.</p>
          </div>
        ) : (
          <CategoryChart />
        )}
      </div>

      {showCategoryDetail && selectedCategory && (
        <div className="fixed inset-0 bg-[#221f1a]/60 z-50 flex items-center justify-center p-4" onClick={() => setShowCategoryDetail(false)}>
          <div className="neo-panel bg-[#fff8ea] max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b-[3px] border-[#221f1a] bg-[#f7ebd3]">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded-full border-[3px] border-[#221f1a]" style={{ backgroundColor: pieChartData.find((item) => item.name === selectedCategory)?.color || '#6B7280' }} />
                <div>
                  <h3 className="text-2xl font-black uppercase text-[#221f1a]">{selectedCategory}</h3>
                  <p className="text-[#5f5649] font-semibold">{getCategoryTransactions(selectedCategory).length} transaksi • {formatCurrency(getCategoryTransactions(selectedCategory).reduce((sum, t) => sum + t.amount, 0))}</p>
                </div>
              </div>
              <button onClick={() => setShowCategoryDetail(false)} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="space-y-4">
                {getCategoryTransactions(selectedCategory).length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-[#f5e8cb] border-[3px] border-[#221f1a] rounded-full flex items-center justify-center mx-auto mb-4"><PieChart className="w-8 h-8 text-[#7b6d60]" /></div>
                    <p className="text-[#7b6d60] text-lg font-semibold">Tidak ada transaksi ditemukan</p>
                  </div>
                ) : (
                  getCategoryTransactions(selectedCategory)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((transaction, index) => (
                      <div key={transaction.id} className="neo-card bg-[#fff4d6] p-5" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-start gap-4">
                              <div className="p-3 bg-[#f2c1af] border-[3px] border-[#221f1a] rounded-[16px]"><TrendingUp className="w-5 h-5 text-[#9b4a33] rotate-180" /></div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-lg font-black uppercase text-[#221f1a] truncate">{transaction.description || 'Tanpa deskripsi'}</h4>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0 mt-2">
                                  <div className="flex items-center space-x-2 text-[#5f5649]"><Clock className="w-4 h-4" /><span className="font-semibold">{formatDate(transaction.date)}</span></div>
                                  <div className="flex items-center space-x-2 text-[#5f5649]"><CreditCard className="w-4 h-4" /><span className="font-semibold">{getAccountName(transaction.accountId)}</span></div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-left sm:text-right">
                            <span className="text-2xl font-black text-[#9b4a33]">-{formatCurrency(transaction.amount)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="flex justify-end p-6 border-t-[3px] border-[#221f1a] bg-[#f7ebd3]">
              <button onClick={() => setShowCategoryDetail(false)} className="neo-button px-6 py-3 bg-[#6d7d8c] text-white font-black uppercase">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
