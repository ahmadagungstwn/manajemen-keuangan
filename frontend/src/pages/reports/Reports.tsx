import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import { fireToast } from '../../lib/swal';

export const Reports: React.FC = () => {
  const { transactions, categories, settings } = useApp();

  const today = useMemo(() => new Date(), []);
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(lastDayOfMonth);

  // Filtered transactions for report
  const reportTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const d = tx.transaction_date;
      if (startDate && d < startDate) return false;
      if (endDate && d > endDate) return false;
      return true;
    });
  }, [transactions, startDate, endDate]);

  // Aggregates
  const totalIncome = useMemo(() => {
    return reportTransactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [reportTransactions]);

  const totalExpense = useMemo(() => {
    return reportTransactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [reportTransactions]);

  const netCashflow = totalIncome - totalExpense;

  // Group expense by category
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    reportTransactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });
    return Object.entries(map)
      .map(([catId, amount]) => {
        const cat = categories.find(c => c.id === catId);
        return {
          id: catId,
          name: cat?.name || 'Lainnya',
          color: cat?.color || 'bg-zinc-500',
          icon: cat?.icon || 'Tag',
          amount,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [reportTransactions, categories]);

  // Group income by category
  const incomeByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    reportTransactions
      .filter(tx => tx.type === 'income')
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });
    return Object.entries(map)
      .map(([catId, amount]) => {
        const cat = categories.find(c => c.id === catId);
        return {
          id: catId,
          name: cat?.name || 'Lainnya',
          color: cat?.color || 'bg-zinc-500',
          icon: cat?.icon || 'Tag',
          amount,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [reportTransactions, categories]);

  // Export CSV
  const handleExportCSV = () => {
    if (reportTransactions.length === 0) {
      fireToast('info', 'Tidak ada data transaksi untuk diekspor.');
      return;
    }

    const headers = ['ID', 'Tanggal', 'Tipe', 'Deskripsi', 'Nominal'];
    const rows = reportTransactions.map(tx => [
      tx.id,
      tx.transaction_date,
      tx.type,
      `"${(tx.description || '').replace(/"/g, '""')}"`,
      tx.amount,
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Keuangan_${startDate}_sd_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    fireToast('success', 'Laporan CSV berhasil diunduh!');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">Laporan Keuangan</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">Ringkasan arus kas, statistik pengeluaran, dan cetak dokumen</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all shadow-2xs"
          >
            <Icon name="DownloadSimple" size={15} weight="bold" />
            <span>Ekspor CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs"
          >
            <Icon name="Printer" size={15} weight="bold" />
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Date Filter Bar (Hidden when printing) */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <Icon name="Calendar" size={16} className="text-brand-600 dark:text-brand-400" />
            Periode Laporan:
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="rep-start" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Dari Tanggal:</label>
            <input
              id="rep-start"
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="rep-end" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Sampai Tanggal:</label>
            <input
              id="rep-end"
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* Printable Area Wrapper */}
      <div className="space-y-6 print:p-0">
        
        {/* Printable Header Title */}
        <div className="hidden print:block mb-6 border-b border-zinc-300 pb-4">
          <h1 className="text-2xl font-bold text-zinc-900 m-0">Laporan Transaksi Keuangan</h1>
          <p className="text-xs text-zinc-600 m-0 mt-1">Periode: {formatDate(startDate)} s.d. {formatDate(endDate)}</p>
        </div>

        {/* 1. Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Pemasukan</span>
            <h2 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-2 m-0">
              {formatCurrency(totalIncome, settings.currency)}
            </h2>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1 m-0">Periode terpilih</p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Pengeluaran</span>
            <h2 className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-2 m-0">
              {formatCurrency(totalExpense, settings.currency)}
            </h2>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1 m-0">Periode terpilih</p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Arus Kas Bersih (Net)</span>
            <h2 className={`text-xl font-bold mt-2 m-0 ${netCashflow >= 0 ? 'text-brand-600 dark:text-brand-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(netCashflow, settings.currency)}
            </h2>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1 m-0">Pemasukan dikurangi pengeluaran</p>
          </div>
        </div>

        {/* 2. Category Distributions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Income Categories Table */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 pb-3 mb-4 dark:border-zinc-800 m-0 flex items-center gap-2">
              <Icon name="TrendUp" className="text-emerald-500" size={16} weight="bold" />
              Rincian Pemasukan Per Kategori
            </h3>
            <div className="space-y-3">
              {incomeByCategory.length > 0 ? (
                incomeByCategory.map(item => {
                  const percent = totalIncome > 0 ? Math.round((item.amount / totalIncome) * 100) : 0;
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{item.name}</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(item.amount, settings.currency)} ({percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-zinc-400">Tidak ada pemasukan pada periode ini</p>
              )}
            </div>
          </div>

          {/* Expense Categories Table */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 pb-3 mb-4 dark:border-zinc-800 m-0 flex items-center gap-2">
              <Icon name="TrendDown" className="text-rose-500" size={16} weight="bold" />
              Rincian Pengeluaran Per Kategori
            </h3>
            <div className="space-y-3">
              {expenseByCategory.length > 0 ? (
                expenseByCategory.map(item => {
                  const percent = totalExpense > 0 ? Math.round((item.amount / totalExpense) * 100) : 0;
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{item.name}</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {formatCurrency(item.amount, settings.currency)} ({percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-rose-500 rounded-full" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-zinc-400">Tidak ada pengeluaran pada periode ini</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Reports;
