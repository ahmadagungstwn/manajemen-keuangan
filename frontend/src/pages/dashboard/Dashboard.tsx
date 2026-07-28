import React, { useMemo } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { Currency } from '../../types/api';

type ChartTooltipPayload = {
  name?: string;
  value?: number;
  stroke?: string;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: ChartTooltipPayload[];
  label?: string;
  currency: Currency;
};

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, currency }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl bg-zinc-900 text-white px-3.5 py-2.5 shadow-xl border border-zinc-800 text-xs text-left animate-fade-in font-medium">
        <p className="m-0 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{label}</p>
        <div className="space-y-1 mt-1.5 text-left">
          {payload.map((p, i) => {
            const dotColor = p.stroke || '#0d9488';
            return (
              <p key={i} className="m-0 font-semibold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dotColor }} />
                <span>{p.name}: {formatCurrency(Number(p.value ?? 0), currency)}</span>
              </p>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};

export const Dashboard: React.FC = () => {
  const { wallets, transactions, categories, budgets, settings } = useApp();

  const activeWallets = useMemo(() => wallets.filter(w => w.is_active), [wallets]);

  // Total Balance
  const totalBalance = useMemo(() => {
    return activeWallets.reduce((sum, w) => sum + w.current_balance, 0);
  }, [activeWallets]);

  // Current month & year details
  const today = useMemo(() => new Date(), []);
  const currentMonth = today.getMonth(); // 0-11
  const currentYear = today.getFullYear();

  // Filter transactions of current month
  const monthlyTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const txDate = new Date(tx.transaction_date);
      return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  // Monthly Inflow & Outflow
  const monthlyInflow = useMemo(() => {
    return monthlyTransactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [monthlyTransactions]);

  const monthlyOutflow = useMemo(() => {
    return monthlyTransactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [monthlyTransactions]);

  // Total Savings balance (savings type wallets)
  const savingsBalance = useMemo(() => {
    return activeWallets
      .filter(w => w.type === 'savings')
      .reduce((sum, w) => sum + w.current_balance, 0);
  }, [activeWallets]);

  // Group transactions by category
  const categoryExpenses = useMemo(() => {
    const map: Record<string, number> = {};
    monthlyTransactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });
    return map;
  }, [monthlyTransactions]);

  // Cashflow Chart Data (10 Hari Terakhir) - Real Data Only
  const chartData = useMemo(() => {
    const dailyMap: Record<number, { income: number; expense: number }> = {};
    
    monthlyTransactions.forEach(tx => {
      const day = new Date(tx.transaction_date).getDate();
      if (!dailyMap[day]) {
        dailyMap[day] = { income: 0, expense: 0 };
      }
      if (tx.type === 'income') {
        dailyMap[day].income += tx.amount;
      } else if (tx.type === 'expense') {
        dailyMap[day].expense += tx.amount;
      }
    });

    const dataList = [];
    
    // Loop over the last 10 days
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dayNum = d.getDate();
      const monthLabel = d.toLocaleDateString('id-ID', { month: 'short' });
      
      const income = dailyMap[dayNum]?.income || 0;
      const expense = dailyMap[dayNum]?.expense || 0;
      
      dataList.push({
        label: `${dayNum} ${monthLabel}`,
        Pemasukan: income,
        Pengeluaran: expense,
      });
    }

    return dataList;
  }, [monthlyTransactions, today]);

  // Expense Category Pie Chart Data - Real Data Only
  const pieData = useMemo(() => {
    const list: { name: string; value: number }[] = [];
    categories
      .filter(c => c.type === 'expense')
      .forEach(cat => {
        const spent = categoryExpenses[cat.id] || 0;
        if (spent > 0) {
          list.push({
            name: cat.name,
            value: spent,
          });
        }
      });
    
    // Sort descending by amount
    list.sort((a, b) => b.value - a.value);
    return list;
  }, [categories, categoryExpenses]);

  // Top 4 categories with percentages
  const pieDataWithPercentages = useMemo(() => {
    const total = pieData.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) return [];
    return pieData
      .map(item => ({
        ...item,
        percentage: Math.round((item.value / total) * 100),
      }))
      .slice(0, 4);
  }, [pieData]);

  // Colors matching brand palette
  const PIE_COLORS = ['#0f766e', '#0d9488', '#14b8a6', '#2dd4bf'];

  // Recent Transactions (limit 5)
  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5);
  }, [transactions]);

  // Budgets of current month
  const currentMonthBudgets = useMemo(() => {
    return budgets.filter(b => b.month === currentMonth && b.year === currentYear);
  }, [budgets, currentMonth, currentYear]);

  return (
    <div className="space-y-6">
      
      {/* Dashboard Title & Welcome */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">
            Dashboard Keuangan
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">
            Ringkasan kas, pengeluaran, dan anggaran periode {today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            to="/transactions"
            className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs"
          >
            <Icon name="Plus" size={16} weight="bold" />
            <span>Tambah Transaksi</span>
          </Link>
        </div>
      </div>

      {/* 1. Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Pemasukan */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 transition-all hover:border-zinc-300 dark:hover:border-zinc-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Pemasukan Bulan Ini</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40">
              <Icon name="ArrowDownLeft" size={18} weight="bold" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">
              {formatCurrency(monthlyInflow, settings.currency)}
            </h3>
            <p className="mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 m-0 flex items-center gap-1">
              <Icon name="TrendUp" size={12} />
              <span>Pemasukan aktif dicatat</span>
            </p>
          </div>
        </div>

        {/* Card 2: Total Pengeluaran */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 transition-all hover:border-zinc-300 dark:hover:border-zinc-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Pengeluaran Bulan Ini</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40">
              <Icon name="ArrowUpRight" size={18} weight="bold" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">
              {formatCurrency(monthlyOutflow, settings.currency)}
            </h3>
            <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 m-0 flex items-center gap-1">
              <Icon name="TrendDown" size={12} />
              <span>Real pengeluaran bulanan</span>
            </p>
          </div>
        </div>

        {/* Card 3: Pos Tabungan */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 transition-all hover:border-zinc-300 dark:hover:border-zinc-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Pos Tabungan</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/40">
              <Icon name="PiggyBank" size={18} weight="fill" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">
              {formatCurrency(savingsBalance, settings.currency)}
            </h3>
            <p className="mt-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 m-0">
              Dari dompet tipe tabungan
            </p>
          </div>
        </div>

        {/* Card 4: Sisa Total Saldo */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 transition-all hover:border-zinc-300 dark:hover:border-zinc-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Saldo Aktif</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 border border-teal-200/60 dark:border-teal-900/40">
              <Icon name="Wallet" size={18} weight="fill" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold tracking-tight text-brand-600 dark:text-brand-400 m-0">
              {formatCurrency(totalBalance, settings.currency)}
            </h3>
            <p className="mt-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 m-0">
              Akumulasi seluruh dompet
            </p>
          </div>
        </div>
      </div>

      {/* 2. Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cashflow Trend Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0">Tren Arus Kas</h3>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 m-0 mt-0.5">Pemasukan vs Pengeluaran (10 Hari Terakhir)</p>
            </div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
              10 Hari Terakhir
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPemasukan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" opacity={0.6} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: '#a1a1aa', fontWeight: 500 }} />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  style={{ fontSize: 10, fill: '#a1a1aa', fontWeight: 500 }}
                  tickFormatter={(val) => `${val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}k`}`} 
                />
                <Tooltip content={<CustomTooltip currency={settings.currency} />} cursor={{ stroke: '#0d9488', strokeWidth: 1, strokeDasharray: '3 3' }} />
                <Area 
                  type="monotone" 
                  dataKey="Pemasukan" 
                  name="Pemasukan" 
                  stroke="#0d9488" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorPemasukan)" 
                  activeDot={{ r: 5, fill: '#0d9488', stroke: '#fff', strokeWidth: 2 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="Pengeluaran" 
                  name="Pengeluaran" 
                  stroke="#f43f5e" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorPengeluaran)" 
                  activeDot={{ r: 5, fill: '#f43f5e', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Sales / Expense Pie Chart */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 flex flex-col justify-between">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0">Kategori Terbesar</h3>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 m-0 mt-0.5">Proporsi Pengeluaran</p>
            </div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
              Bulan Ini
            </span>
          </div>
          
          {pieDataWithPercentages.length > 0 ? (
            <>
              <div className="flex h-48 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieDataWithPercentages}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      dataKey="value"
                      paddingAngle={3}
                    >
                      {pieDataWithPercentages.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => {
                        const amount = Array.isArray(value) ? Number(value[0] ?? 0) : Number(value ?? 0);
                        return formatCurrency(amount, settings.currency);
                      }}
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                {pieDataWithPercentages.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2 overflow-hidden">
                    <span 
                      className="h-2.5 w-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} 
                    />
                    <span className="truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {entry.name} ({entry.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-zinc-400 dark:text-zinc-500 my-auto">
              <Icon name="ChartPie" size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs font-medium">Belum ada data pengeluaran bulan ini</p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Recent Transactions & Active Budgets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Transactions List */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0">Transaksi Terbaru</h3>
            <Link to="/transactions" className="text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Lihat Semua
            </Link>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {recentTransactions.length > 0 ? (
              recentTransactions.map(tx => {
                const wallet = wallets.find(w => w.id === tx.wallet_id);
                const toWallet = tx.to_wallet_id ? wallets.find(w => w.id === tx.to_wallet_id) : null;
                const cat = categories.find(c => c.id === tx.category_id);
                
                return (
                  <div key={tx.id} className="flex items-center justify-between py-3.5 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 px-2 rounded-xl transition-colors">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        tx.type === 'income' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' :
                        tx.type === 'expense' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' :
                        'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}>
                        <Icon name={cat ? cat.icon : (tx.type === 'transfer' ? 'ArrowsLeftRight' : 'Question')} size={18} />
                      </div>
                      <div className="overflow-hidden">
                        <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100 m-0">
                          {tx.description || (cat ? cat.name : tx.type === 'transfer' ? 'Transfer' : 'Transaksi')}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 m-0 flex items-center gap-1.5 truncate mt-0.5">
                          <span>{wallet?.name}</span>
                          {toWallet && (
                            <>
                              <Icon name="CaretRight" size={10} />
                              <span>{toWallet.name}</span>
                            </>
                          )}
                          <span>•</span>
                          <span>{tx.transaction_date}</span>
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold shrink-0 ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                      tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' :
                      'text-zinc-600 dark:text-zinc-400'
                    }`}>
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatCurrency(tx.amount, settings.currency)}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                <Icon name="Info" size={28} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">Belum ada transaksi dicatat</p>
              </div>
            )}
          </div>
        </div>

        {/* Budget Status Widget */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0">Status Anggaran</h3>
            <Link to="/budgets" className="text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Kelola
            </Link>
          </div>
          <div className="space-y-4">
            {currentMonthBudgets.length > 0 ? (
              currentMonthBudgets.map(b => {
                const cat = categories.find(c => c.id === b.category_id);
                if (!cat) return null;
                const spent = categoryExpenses[b.category_id] || 0;
                const percent = Math.min(100, Math.round((spent / b.limit_amount) * 100));
                
                let colorClass = 'bg-brand-500';
                if (spent >= b.limit_amount) {
                  colorClass = 'bg-rose-500';
                } else if (spent >= b.limit_amount * 0.8) {
                  colorClass = 'bg-amber-500';
                }

                return (
                  <div key={b.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
                        <span className={`h-2.5 w-2.5 rounded-full ${cat.color}`} />
                        <span>{cat.name}</span>
                      </div>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatCurrency(spent, settings.currency)} / {formatCurrency(b.limit_amount, settings.currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div className={`h-full ${colorClass} rounded-full transition-all duration-300`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                <Icon name="ChartPie" size={28} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">Belum ada anggaran dibuat bulan ini</p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

