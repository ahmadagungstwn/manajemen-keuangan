import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import { downloadFile } from '../../lib/api';

export const Reports: React.FC = () => {
  const { transactions, categories, settings } = useApp();

  // Current month default period
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);

  // Filter transactions
  const filteredTx = useMemo(() => {
    return transactions.filter(tx => {
      if (!tx.transaction_date) return false;
      return tx.transaction_date >= startDate && tx.transaction_date <= endDate;
    });
  }, [transactions, startDate, endDate]);

  // Calculations
  const incomeTotal = useMemo(() => {
    return filteredTx.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
  }, [filteredTx]);

  const expenseTotal = useMemo(() => {
    return filteredTx.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
  }, [filteredTx]);

  const netCashFlow = useMemo(() => {
    return incomeTotal - expenseTotal;
  }, [incomeTotal, expenseTotal]);

  // Categorized expenses
  const categoryExpenses = useMemo(() => {
    const map: Record<string, number> = {};
    filteredTx
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });

    const list = categories
      .filter(c => c.type === 'expense')
      .map(cat => {
        const amount = map[cat.id] || 0;
        const percentage = expenseTotal > 0 ? Math.round((amount / expenseTotal) * 100) : 0;
        return {
          ...cat,
          amount,
          percentage,
        };
      })
      .filter(item => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    return list;
  }, [filteredTx, categories, expenseTotal]);

  // Export functions
  const handleExportPdf = async () => {
    await downloadFile('/api/reports/export/pdf', `Laporan_Keuangan_${startDate}_s.d._${endDate}.pdf`, {
      startDate,
      endDate,
    });
  };

  const handleExportExcel = async () => {
    await downloadFile('/api/reports/export/excel', `Laporan_Keuangan_${startDate}_s.d._${endDate}.xlsx`, {
      startDate,
      endDate,
    });
  };

  return (
    <div className="space-y-6 print:p-8 print:bg-white print:text-zinc-950">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:flex-row">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Laporan Keuangan</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 print:hidden">
            Analisis detail pemasukan, pengeluaran, dan alokasi dana per periode
          </p>
          <p className="text-xs text-zinc-600 hidden print:block mt-1">
            Periode: {formatDate(startDate)} s.d. {formatDate(endDate)}
          </p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 active:scale-[0.98] transition-all dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <Icon name="Printer" size={16} />
            <span>Ekspor PDF</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all"
          >
            <Icon name="DownloadSimple" size={16} />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* Date Filters (Hidden in print) */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900 print:hidden">
        <h3 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-1.5">
          <Icon name="Calendar" size={16} />
          Pilih Periode Laporan
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Dari:</span>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Sampai:</span>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 print:grid-cols-3">
        {/* Income Card */}
        <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.01)] dark:border-zinc-800/50 dark:bg-zinc-900 print:border-zinc-200 print:text-zinc-900 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ebdcc5] text-[#8c6239] dark:bg-[#8c6239]/10 dark:text-[#ebdcc5]">
              <Icon name="ShoppingBag" size={20} weight="fill" />
            </div>
            <span className="text-xs font-semibold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Total Pemasukan</span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <h3 className="text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 m-0 leading-none">
              {formatCurrency(incomeTotal, settings.currency)}
            </h3>
            <span className="text-emerald-500 text-sm font-bold flex items-center">
              <Icon name="ArrowUpRight" size={16} weight="bold" />
            </span>
          </div>
          <p className="mt-2 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 m-0">Total dana masuk periode ini</p>
        </div>

        {/* Expenses Card */}
        <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.01)] dark:border-zinc-800/50 dark:bg-zinc-900 print:border-zinc-200 print:text-zinc-900 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dbeafe] text-[#2563eb] dark:bg-[#2563eb]/10 dark:text-[#dbeafe]">
              <Icon name="ShoppingCart" size={20} weight="fill" />
            </div>
            <span className="text-xs font-semibold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Total Pengeluaran</span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <h3 className="text-2xl font-extrabold tracking-tight text-rose-600 dark:text-rose-400 m-0 leading-none">
              {formatCurrency(expenseTotal, settings.currency)}
            </h3>
            <span className="text-rose-550 dark:text-rose-400 text-sm font-bold flex items-center">
              <Icon name="ArrowDownRight" size={16} weight="bold" />
            </span>
          </div>
          <p className="mt-2 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 m-0">Total dana keluar periode ini</p>
        </div>

        {/* Net Cashflow Card */}
        <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-[0_4px_20px_rgb(0,0,0,0.01)] dark:border-zinc-800/50 dark:bg-zinc-900 print:border-zinc-200 print:text-zinc-900 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              netCashFlow >= 0 
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
            }`}>
              <Icon name={netCashFlow >= 0 ? 'TrendUp' : 'TrendDown'} size={20} weight="fill" />
            </div>
            <span className="text-xs font-semibold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Selisih (Net Cash Flow)</span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <h3 className={`text-2xl font-extrabold tracking-tight m-0 leading-none ${
              netCashFlow >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}>
              {netCashFlow >= 0 ? '+' : ''}
              {formatCurrency(netCashFlow, settings.currency)}
            </h3>
            <span className={`text-sm font-bold flex items-center ${
              netCashFlow >= 0 ? 'text-emerald-500' : 'text-rose-550 dark:text-rose-400'
            }`}>
              <Icon name={netCashFlow >= 0 ? 'ArrowUpRight' : 'ArrowDownRight'} size={16} weight="bold" />
            </span>
          </div>
          <p className="mt-2 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 m-0">Selisih bersih pendapatan & pengeluaran</p>
        </div>
      </div>

      {/* Expense Allocation breakdown */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900 print:border-zinc-200">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-4">Rincian Pengeluaran Berdasarkan Kategori</h3>
        {categoryExpenses.length > 0 ? (
          <div className="space-y-4">
            {categoryExpenses.map(item => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                    <span className={`h-3 w-3 rounded-xl ${item.color}`} />
                    <span>{item.name}</span>
                    <span className="text-zinc-400 dark:text-zinc-500">({item.percentage}%)</span>
                  </div>
                  <span className="font-bold text-zinc-850 dark:text-zinc-200">
                    {formatCurrency(item.amount, settings.currency)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
            <Icon name="Info" size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-xs">Tidak ada data pengeluaran pada periode ini</p>
          </div>
        )}
      </div>

      {/* Printable transactions table (only visible on print or as preview) */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900 print:border-zinc-200 overflow-hidden">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
          Daftar Transaksi Terkait ({filteredTx.length} Transaksi)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/50 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500">
                <th className="px-6 py-3">Tanggal</th>
                <th className="px-6 py-3">Catatan</th>
                <th className="px-6 py-3">Kategori</th>
                <th className="px-6 py-3">Tipe</th>
                <th className="px-6 py-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300">
              {filteredTx.length > 0 ? (
                filteredTx.map(tx => {
                  const cat = categories.find(c => c.id === tx.category_id);
                  return (
                    <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="px-6 py-3 whitespace-nowrap">{formatDate(tx.transaction_date)}</td>
                      <td className="px-6 py-3 max-w-[200px] truncate">{tx.description || <span className="italic text-zinc-400">Tanpa Catatan</span>}</td>
                      <td className="px-6 py-3 whitespace-nowrap">
                        {cat ? cat.name : tx.type === 'transfer' ? 'Transfer' : '-'}
                      </td>
                      <td className="px-6 py-3 whitespace-nowrap uppercase tracking-wider text-[10px] font-semibold">
                        {tx.type === 'income' ? 'Masuk' : tx.type === 'expense' ? 'Keluar' : 'Transfer'}
                      </td>
                      <td className={`px-6 py-3 text-right font-bold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                        tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' :
                        'text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatCurrency(tx.amount, settings.currency)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                    Tidak ada transaksi pada periode ini
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
