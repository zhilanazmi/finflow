import React, { useState } from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, BarChart3, Calendar, Activity, Brain } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { useBudget } from '../hooks/useBudget';
import { formatCurrency, formatDate } from '../utils/dateUtils';
import { FinancialAnalytics } from '../utils/analytics';

const Analytics: React.FC = () => {
  const { transactions, accounts, loading } = useBudget();
  const [activeTab, setActiveTab] = useState<'predictions' | 'comparison' | 'cashflow' | 'anomalies'>('predictions');

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-surface-soft rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-surface-soft rounded-[20px]"></div>
            ))}
          </div>
          <div className="h-96 bg-surface-soft rounded-[24px]"></div>
        </div>
      </div>
    );
  }

  const predictions = FinancialAnalytics.predictExpenses(transactions);
  const monthComparisons = FinancialAnalytics.compareMonths(transactions);
  const cashFlowData = FinancialAnalytics.analyzeCashFlow(transactions, accounts);
  const anomalies = FinancialAnalytics.detectAnomalies(transactions);

  const tabs = [
    { id: 'predictions', label: 'Prediksi', icon: Brain, color: 'bg-slate-soft' },
    { id: 'comparison', label: 'Banding', icon: BarChart3, color: 'bg-teal' },
    { id: 'cashflow', label: 'Arus Kas', icon: Activity, color: 'bg-olive' },
    { id: 'anomalies', label: 'Anomali', icon: AlertTriangle, color: 'bg-terracotta' },
  ] as const;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="soft-card bg-surface p-4 text-ink">
          <p className="font-bold mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="font-bold">
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PredictionsView = () => (
    <div className="space-y-6">
      <div className="soft-panel bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="soft-card bg-slate-soft p-3 rounded-[18px]"><Brain className="w-6 h-6 text-white" /></div>
          <div>
            <h3 className="text-2xl font-bold text-ink">Prediksi Pengeluaran</h3>
            <p className="text-sm font-semibold text-muted">Prioritas baca: kategori paling besar dulu.</p>
          </div>
        </div>

        {predictions.length === 0 ? (
          <div className="text-center py-12">
            <Brain className="w-16 h-16 text-sand mx-auto mb-4" />
            <h4 className="text-xl font-bold text-muted mb-2">Belum cukup data</h4>
            <p className="text-muted font-semibold">Tambah transaksi lagi biar prediksi lebih akurat.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="soft-card bg-surface-soft p-4 sm:p-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={predictions.slice(0, 8)} margin={{ top: 20, right: 20, left: 10, bottom: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                    <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} angle={-35} textAnchor="end" height={70} />
                    <YAxis tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="predictedAmount" radius={[4, 4, 0, 0]}>
                      {predictions.slice(0, 8).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.trend === 'increasing' ? '#F04E3A' : entry.trend === 'decreasing' ? '#0E9F6E' : '#12A97B'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              {predictions.map((prediction, index) => (
                <div key={prediction.category} className="soft-card bg-surface-soft p-5" style={{ animationDelay: `${index * 80}ms` }}>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-[16px] border border-line flex items-center justify-center ${prediction.trend === 'increasing' ? 'bg-terracotta-soft text-terracotta-deep' : prediction.trend === 'decreasing' ? 'bg-olive-soft text-olive-deep' : 'bg-teal-soft text-teal-deep'}`}>
                        {prediction.trend === 'increasing' ? <TrendingUp className="w-6 h-6" /> : prediction.trend === 'decreasing' ? <TrendingDown className="w-6 h-6" /> : <BarChart3 className="w-6 h-6" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-ink text-lg">{prediction.category}</h4>
                        <p className="text-sm font-semibold text-muted">Rata-rata historis: {formatCurrency(prediction.historicalAverage)}</p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-2xl font-bold text-ink">{formatCurrency(prediction.predictedAmount)}</p>
                      <p className="text-sm font-semibold text-muted">Akurasi {Math.round(prediction.confidence * 100)}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const ComparisonView = () => (
    <div className="space-y-6">
      <div className="soft-panel bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="soft-card bg-teal p-3 rounded-[18px]"><BarChart3 className="w-6 h-6 text-white" /></div>
          <div>
            <h3 className="text-2xl font-bold text-ink">Perbandingan Bulanan</h3>
            <p className="text-sm font-semibold text-muted">Lihat pemasukan, pengeluaran, saldo bersih per bulan.</p>
          </div>
        </div>

        {monthComparisons.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-sand mx-auto mb-4" />
            <h4 className="text-xl font-bold text-muted mb-2">Belum ada data banding</h4>
            <p className="text-muted font-semibold">Tambahkan transaksi untuk lihat perubahan bulanan.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="soft-card bg-surface-soft p-4 sm:p-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthComparisons.slice(0, 6)} margin={{ top: 20, right: 20, left: 10, bottom: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} angle={-35} textAnchor="end" height={70} />
                    <YAxis tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="income" fill="#0E9F6E" name="Pemasukan" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="expenses" fill="#F04E3A" name="Pengeluaran" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-4">
              {monthComparisons.map((comparison, index) => (
                <div key={comparison.month} className="soft-card bg-surface-soft p-5 sm:p-6" style={{ animationDelay: `${index * 80}ms` }}>
                  <h4 className="font-bold text-ink text-xl mb-4">{comparison.month}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="soft-card bg-olive-soft p-4 text-center">
                      <p className="text-xs font-bold tracking-normal text-muted mb-2">Pemasukan</p>
                      <p className="text-xl font-bold text-olive-deep">{formatCurrency(comparison.income)}</p>
                    </div>
                    <div className="soft-card bg-terracotta-soft p-4 text-center">
                      <p className="text-xs font-bold tracking-normal text-muted mb-2">Pengeluaran</p>
                      <p className="text-xl font-bold text-terracotta-deep">{formatCurrency(comparison.expenses)}</p>
                    </div>
                    <div className="soft-card bg-teal-soft p-4 text-center">
                      <p className="text-xs font-bold tracking-normal text-muted mb-2">Saldo Bersih</p>
                      <p className={`text-xl font-bold ${comparison.balance >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>{formatCurrency(comparison.balance)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const CashFlowView = () => (
    <div className="space-y-6">
      <div className="soft-panel bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="soft-card bg-olive p-3 rounded-[18px]"><Activity className="w-6 h-6 text-white" /></div>
          <div>
            <h3 className="text-2xl font-bold text-ink">Arus Kas 30 Hari</h3>
            <p className="text-sm font-semibold text-muted">Pakai ini buat lihat naik turun saldo berjalan.</p>
          </div>
        </div>

        {cashFlowData.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="w-16 h-16 text-sand mx-auto mb-4" />
            <h4 className="text-xl font-bold text-muted mb-2">Belum ada data arus kas</h4>
            <p className="text-muted font-semibold">Tambahkan transaksi untuk analisis arus kas.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="soft-card bg-surface-soft p-4 sm:p-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cashFlowData} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => new Date(value).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' })} />
                    <YAxis tick={{ fontSize: 12, fill: 'rgb(var(--color-muted))' }} tickFormatter={(value) => formatCurrency(value).replace('Rp', 'Rp ')} />
                    <Tooltip content={<CustomTooltip />} labelFormatter={(value) => formatDate(value)} />
                    <Line type="monotone" dataKey="runningBalance" stroke="#12A97B" strokeWidth={3} name="Saldo Berjalan" dot={{ fill: '#12A97B', strokeWidth: 2, r: 4 }} />
                    <Line type="monotone" dataKey="netFlow" stroke="#0E9F6E" strokeWidth={2} name="Arus Kas Bersih" dot={{ fill: '#0E9F6E', strokeWidth: 2, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {cashFlowData.map((flow, index) => (
                <div key={flow.date} className="soft-card bg-surface-soft p-4" style={{ animationDelay: `${index * 40}ms` }}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-[14px] border border-line flex items-center justify-center font-bold ${flow.netFlow > 0 ? 'bg-olive-soft text-olive-deep' : flow.netFlow < 0 ? 'bg-terracotta-soft text-terracotta-deep' : 'bg-surface-soft text-muted'}`}>
                        {flow.netFlow > 0 ? '+' : flow.netFlow < 0 ? '-' : '='}
                      </div>
                      <div>
                        <p className="font-bold text-ink">{formatDate(flow.date)}</p>
                        <p className="text-sm font-semibold text-muted">Masuk: {formatCurrency(flow.income)} | Keluar: {formatCurrency(flow.expenses)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${flow.netFlow >= 0 ? 'text-olive-deep' : 'text-terracotta-deep'}`}>{flow.netFlow >= 0 ? '+' : ''}{formatCurrency(flow.netFlow)}</p>
                      <p className="text-sm font-semibold text-muted">Saldo: {formatCurrency(flow.runningBalance)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const AnomaliesView = () => (
    <div className="space-y-6">
      <div className="soft-panel bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="soft-card bg-terracotta p-3 rounded-[18px]"><AlertTriangle className="w-6 h-6 text-white" /></div>
          <div>
            <h3 className="text-2xl font-bold text-ink">Deteksi Anomali</h3>
            <p className="text-sm font-semibold text-muted max-w-2xl">Warning panel buat transaksi yang jauh di atas pola normal kategori.</p>
          </div>
        </div>

        {anomalies.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-olive-soft border border-line rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-olive-deep" />
            </div>
            <h4 className="text-xl font-bold text-olive-deep mb-2">Tidak ada anomali</h4>
            <p className="text-muted font-semibold">Pola pengeluaran masih normal.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {anomalies.map((anomaly, index) => (
              <div key={`${anomaly.date}-${anomaly.category}`} className={`soft-card p-5 border ${anomaly.severity === 'high' ? 'bg-terracotta-soft border-line' : anomaly.severity === 'medium' ? 'bg-mustard border-line' : 'bg-mustard-soft border-line'}`} style={{ animationDelay: `${index * 80}ms` }}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-[16px] border border-line bg-surface flex items-center justify-center text-terracotta-deep"><AlertTriangle className="w-6 h-6" /></div>
                    <div>
                      <h4 className="font-bold text-ink text-lg">{anomaly.category}</h4>
                      <p className="font-semibold text-muted">{anomaly.description}</p>
                      <p className="text-sm font-semibold text-muted mt-1">{formatDate(anomaly.date)} • Rata-rata: {formatCurrency(anomaly.averageAmount)}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-2xl font-bold text-terracotta-deep">{formatCurrency(anomaly.amount)}</p>
                    <p className="text-sm font-semibold text-muted">{anomaly.deviation.toFixed(1)}x dari normal</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 text-ink">
      <div className="fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="soft-card bg-slate-soft p-4 rounded-[20px]"><Brain className="w-8 h-8 text-white" /></div>
          <div>
            <p className="text-xs font-bold tracking-normal text-terracotta-deep">Insight Board</p>
            <h2 className="text-4xl sm:text-3xl font-bold tracking-tight">Analitik Cerdas</h2>
            <p className="text-base font-semibold text-muted">Bikin insight penting gampang ketemu: prediksi, banding, arus kas, warning.</p>
          </div>
        </div>
      </div>

      <div className="soft-panel bg-mustard-soft p-6 fade-in" style={{ animationDelay: '100ms' }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[18px] border px-4 py-4 font-bold transition-all duration-200 ${activeTab === tab.id ? `${tab.color} text-white border-line shadow-soft-sm` : 'bg-surface text-ink border-line'}`}
                style={{ animationDelay: `${200 + index * 50}ms` }}
              >
                <div className="flex items-center justify-center gap-2">
                  <Icon className="w-5 h-5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="fade-in" style={{ animationDelay: '300ms' }}>
        {activeTab === 'predictions' && <PredictionsView />}
        {activeTab === 'comparison' && <ComparisonView />}
        {activeTab === 'cashflow' && <CashFlowView />}
        {activeTab === 'anomalies' && <AnomaliesView />}
      </div>
    </div>
  );
};

export default Analytics;
