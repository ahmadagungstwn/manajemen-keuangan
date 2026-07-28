import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import type { Budget } from '../../types/api';
import { fireConfirm, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';

export const Budgets: React.FC = () => {
  const { budgets, categories, transactions, upsertBudget, deleteBudget, settings } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  // Month & Year selection for budgets view
  const today = useMemo(() => new Date(), []);
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());

  // Form State
  const [categoryId, setCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState<number>(0);

  // Current month expense category totals
  const categoryExpenses = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter(tx => {
        const d = new Date(tx.transaction_date);
        return (
          tx.type === 'expense' &&
          d.getMonth() === selectedMonth &&
          d.getFullYear() === selectedYear
        );
      })
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });
    return map;
  }, [transactions, selectedMonth, selectedYear]);

  // Filter budgets by selected month & year
  const activeBudgets = useMemo(() => {
    return budgets.filter(b => b.month === selectedMonth && b.year === selectedYear);
  }, [budgets, selectedMonth, selectedYear]);

  const openAddModal = () => {
    setEditingBudget(null);
    const expCats = categories.filter(c => c.type === 'expense');
    setCategoryId(expCats[0]?.id || '');
    setLimitAmount(0);
    setIsModalOpen(true);
  };

  const openEditModal = (b: Budget) => {
    setEditingBudget(b);
    setCategoryId(b.category_id);
    setLimitAmount(b.limit_amount);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || limitAmount <= 0) return;

    try {
      await upsertBudget(categoryId, limitAmount, selectedMonth, selectedYear);
      fireToast('success', editingBudget ? 'Anggaran berhasil diperbarui!' : 'Anggaran berhasil dibuat!');
      setIsModalOpen(false);
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await fireConfirm('Hapus Anggaran', 'Apakah Anda yakin ingin menghapus batas anggaran ini?');
    if (confirm) {
      try {
        await deleteBudget(id);
        fireToast('success', 'Anggaran berhasil dihapus!');
      } catch (err: unknown) {
        fireToast('error', getErrorMessage(err, 'Gagal menghapus anggaran.'));
      }
    }
  };

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">Batas Anggaran Bulanan</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">Kendalikan pengeluaran tiap kategori agar tetap sesuai dengan target finansial</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Month / Year Filter */}
          <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900 shadow-2xs">
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(Number(e.target.value))}
              aria-label="Pilih Bulan"
              className="bg-transparent px-2 py-1 text-xs font-semibold text-zinc-700 outline-none dark:text-zinc-300 cursor-pointer"
            >
              {monthNames.map((m, idx) => (
                <option key={idx} value={idx}>{m}</option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
              aria-label="Pilih Tahun"
              className="bg-transparent px-2 py-1 text-xs font-semibold text-zinc-700 outline-none dark:text-zinc-300 cursor-pointer border-l border-zinc-200 dark:border-zinc-800"
            >
              {[2024, 2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs"
          >
            <Icon name="Plus" size={16} weight="bold" />
            <span>Buat Anggaran</span>
          </button>
        </div>
      </div>

      {/* Grid: Budgets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeBudgets.length > 0 ? (
          activeBudgets.map(b => {
            const cat = categories.find(c => c.id === b.category_id);
            if (!cat) return null;

            const spent = categoryExpenses[b.category_id] || 0;
            const percent = Math.min(100, Math.round((spent / b.limit_amount) * 100));
            const isOver = spent >= b.limit_amount;
            const isWarning = spent >= b.limit_amount * 0.8 && !isOver;

            return (
              <div
                key={b.id}
                className="group relative rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                {/* Actions */}
                <div className="absolute right-4 top-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(b)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    title="Edit Anggaran"
                    aria-label="Edit Anggaran"
                  >
                    <Icon name="Pencil" size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                    title="Hapus Anggaran"
                    aria-label="Hapus Anggaran"
                  >
                    <Icon name="Trash" size={15} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${cat.color} shadow-2xs`}>
                    <Icon name={cat.icon} size={20} weight="fill" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                      {monthNames[b.month]} {b.year}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-500 dark:text-zinc-400">Terpakai</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(spent, settings.currency)} <span className="text-zinc-400 font-normal">/ {formatCurrency(b.limit_amount, settings.currency)}</span>
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOver
                          ? 'bg-rose-500'
                          : isWarning
                          ? 'bg-amber-500'
                          : 'bg-brand-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className={`font-bold ${isOver ? 'text-rose-600 dark:text-rose-400' : isWarning ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {percent}% Terpakai
                    </span>
                    <span className="text-zinc-400 dark:text-zinc-500">
                      Sisa: {formatCurrency(Math.max(0, b.limit_amount - spent), settings.currency)}
                    </span>
                  </div>
                </div>

                {isOver && (
                  <div className="mt-3.5 flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40">
                    <Icon name="Warning" size={14} weight="bold" />
                    <span>Melebihi batas anggaran yang ditentukan!</span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-zinc-200 py-16 text-center text-zinc-400 dark:border-zinc-800 dark:text-zinc-500 bg-white/50 dark:bg-zinc-900/50">
            <Icon name="ChartPie" size={36} className="mx-auto mb-2 opacity-40" />
            <h3 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 m-0">Belum ada anggaran untuk bulan ini</h3>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 max-w-sm mx-auto">
              Buat target pengeluaran bulanan Anda untuk memantau sisa saldo dengan aman.
            </p>
          </div>
        )}
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-in">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 m-0">
                {editingBudget ? 'Ubah Batas Anggaran' : 'Buat Anggaran Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                aria-label="Tutup modal"
              >
                <Icon name="X" size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="b-category" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Pilih Kategori Pengeluaran</label>
                <select
                  id="b-category"
                  required
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {categories
                    .filter(c => c.type === 'expense')
                    .map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="b-limit" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Batas Maksimal Pengeluaran ({settings.currency})</label>
                <input
                  id="b-limit"
                  type="number"
                  required
                  min="1000"
                  value={limitAmount}
                  onChange={e => setLimitAmount(Number(e.target.value))}
                  placeholder="Contoh: 1500000"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 font-bold"
                />
              </div>

              <div className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400 border border-zinc-100 dark:border-zinc-800">
                Anggaran ini dibuat untuk periode <span className="font-bold text-zinc-800 dark:text-zinc-200">{monthNames[selectedMonth]} {selectedYear}</span>.
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs"
                >
                  {editingBudget ? 'Simpan' : 'Buat Anggaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
