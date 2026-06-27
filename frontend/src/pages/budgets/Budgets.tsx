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
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState<number>(0);

  // Time details
  const today = new Date();
  const currentMonth = today.getMonth(); // 0-11
  const currentYear = today.getFullYear();

  // Get only expense categories
  const expenseCategories = useMemo(() => {
    return categories.filter(c => c.type === 'expense');
  }, [categories]);

  // Filter budgets of current month
  const monthlyBudgets = useMemo(() => {
    return budgets.filter(b => b.month === currentMonth && b.year === currentYear);
  }, [budgets, currentMonth, currentYear]);

  // Group transactions of current month by category
  const categoryExpenses = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter(tx => {
        const txDate = new Date(tx.transaction_date);
        return (
          tx.type === 'expense' &&
          txDate.getMonth() === currentMonth &&
          txDate.getFullYear() === currentYear
        );
      })
      .forEach(tx => {
        if (tx.category_id) {
          map[tx.category_id] = (map[tx.category_id] || 0) + tx.amount;
        }
      });
    return map;
  }, [transactions, currentMonth, currentYear]);

  const openAddModal = () => {
    // Select first category that doesn't have a budget yet
    const unbudgeted = expenseCategories.find(
      c => !monthlyBudgets.some(b => b.category_id === c.id)
    );
    setSelectedCategoryId(unbudgeted?.id || expenseCategories[0]?.id || '');
    setLimitAmount(0);
    setIsModalOpen(true);
  };

  const openEditModal = (budget: Budget) => {
    setSelectedCategoryId(budget.category_id);
    setLimitAmount(budget.limit_amount);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId || limitAmount <= 0) return;

    try {
      await upsertBudget(selectedCategoryId, limitAmount, currentMonth, currentYear);
      // Wait, is it edit or add? We can check if selectedCategory already has a budget in this month
      const isExisting = monthlyBudgets.some(b => b.category_id === selectedCategoryId);
      if (isExisting) {
        fireToast('success', 'Anggaran berhasil diperbarui!');
      } else {
        fireToast('success', 'Anggaran berhasil diatur!');
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await fireConfirm(
      'Hapus Anggaran',
      'Apakah Anda yakin ingin menghapus anggaran kategori ini?'
    );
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Anggaran Bulanan</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
            Periode: {monthNames[currentMonth]} {currentYear} • Kontrol pengeluaran kategori bulanan Anda
          </p>
        </div>
        <button
          onClick={openAddModal}
          disabled={expenseCategories.length === 0}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <Icon name="Plus" size={18} weight="bold" />
          <span>Atur Anggaran</span>
        </button>
      </div>

      {/* Grid: Budgets list */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {monthlyBudgets.length > 0 ? (
          monthlyBudgets.map(b => {
            const cat = categories.find(c => c.id === b.category_id);
            if (!cat) return null;

            const spent = categoryExpenses[b.category_id] || 0;
            const remaining = Math.max(0, b.limit_amount - spent);
            const percent = Math.min(100, Math.round((spent / b.limit_amount) * 100));

            // Status checks
            let statusLabel = 'Aman';
            let colorClass = 'bg-emerald-500';
            let badgeClass = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';

            if (spent >= b.limit_amount) {
              statusLabel = 'Melebihi Batas';
              colorClass = 'bg-rose-500';
              badgeClass = 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400';
            } else if (spent >= b.limit_amount * 0.8) {
              statusLabel = 'Hampir Habis';
              colorClass = 'bg-amber-500';
              badgeClass = 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
            }

            return (
              <div
                key={b.id}
                className="group relative rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900"
              >
                {/* Actions */}
                <div className="absolute right-4 top-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(b)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                    title="Ubah Anggaran"
                  >
                    <Icon name="Pencil" size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                    title="Hapus Anggaran"
                  >
                    <Icon name="Trash" size={15} />
                  </button>
                </div>

                {/* Category Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${cat.color}`}>
                      <Icon name={cat.icon} size={18} weight="fill" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 m-0">{cat.name}</h3>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Anggaran Kategori</span>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                    {statusLabel}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>Terpakai: {percent}%</span>
                    <span>Sisa: {formatCurrency(remaining, settings.currency)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full ${colorClass} rounded-full transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Detailed Amounts */}
                <div className="mt-4 flex justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
                  <span>Realisasi: {formatCurrency(spent, settings.currency)}</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    Batas: {formatCurrency(b.limit_amount, settings.currency)}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-2 rounded-2xl border border-zinc-200/50 bg-white p-12 text-center text-zinc-400 dark:border-zinc-800/50 dark:bg-zinc-900 dark:text-zinc-500">
            <Icon name="Info" size={36} className="mx-auto mb-2 opacity-50" />
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 m-0">Belum Ada Anggaran</h3>
            <p className="text-xs mt-1">Anda belum membuat anggaran belanja bulanan untuk periode ini.</p>
          </div>
        )}
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200/50 bg-white p-6 shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Atur Anggaran Kategori
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
              >
                <Icon name="X" size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Pilih Kategori Belanja</label>
                <select
                  required
                  value={selectedCategoryId}
                  onChange={e => setSelectedCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  {expenseCategories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Batas Anggaran ({settings.currency})</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={limitAmount}
                  onChange={e => setLimitAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 font-bold"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all"
                >
                  Simpan Anggaran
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
