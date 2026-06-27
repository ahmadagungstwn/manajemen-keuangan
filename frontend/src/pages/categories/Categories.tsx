import React, { useState } from 'react';
import { useApp } from '../../contexts/useApp';
import { Icon } from '../../components/layout/Icon';
import type { Category } from '../../types/api';
import { fireConfirm, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';

const COLOR_OPTIONS = [
  { name: 'Emerald', class: 'bg-emerald-500', textClass: 'text-emerald-500' },
  { name: 'Teal', class: 'bg-teal-500', textClass: 'text-teal-500' },
  { name: 'Cyan', class: 'bg-cyan-500', textClass: 'text-cyan-500' },
  { name: 'Indigo', class: 'bg-indigo-500', textClass: 'text-indigo-500' },
  { name: 'Blue', class: 'bg-blue-500', textClass: 'text-blue-500' },
  { name: 'Sky', class: 'bg-sky-500', textClass: 'text-sky-500' },
  { name: 'Purple', class: 'bg-purple-500', textClass: 'text-purple-500' },
  { name: 'Violet', class: 'bg-violet-500', textClass: 'text-violet-500' },
  { name: 'Rose', class: 'bg-rose-500', textClass: 'text-rose-500' },
  { name: 'Amber', class: 'bg-amber-500', textClass: 'text-amber-500' },
];

const ICON_OPTIONS = [
  'Cardholder',
  'Laptop',
  'TrendUp',
  'Gift',
  'CookingPot',
  'Car',
  'ShoppingCart',
  'BookOpen',
  'Lightning',
  'Ticket',
  'Heart',
  'GameController',
  'Wine',
  'House',
  'Airplane',
  'ShieldCheck',
  'Wrench',
  'Sparkles',
];

export const Categories: React.FC = () => {
  const { categories, addCategory, updateCategory, deleteCategory } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [icon, setIcon] = useState('ShoppingCart');
  const [color, setColor] = useState('bg-sky-500');

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setType('expense');
    setIcon('ShoppingCart');
    setColor('bg-sky-500');
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setType(cat.type);
    setIcon(cat.icon);
    setColor(cat.color);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, type, icon, color });
        fireToast('success', 'Kategori berhasil diperbarui!');
      } else {
        await addCategory({ name, type, icon, color });
        fireToast('success', 'Kategori berhasil ditambahkan!');
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await fireConfirm(
      'Hapus Kategori',
      'Apakah Anda yakin ingin menghapus kategori ini? Transaksi dengan kategori ini akan kehilangan relasinya.'
    );
    if (confirm) {
      try {
        await deleteCategory(id);
        fireToast('success', 'Kategori berhasil dihapus!');
      } catch (err: unknown) {
        fireToast('error', getErrorMessage(err, 'Gagal menghapus kategori.'));
      }
    }
  };

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Kategori Transaksi</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Sesuaikan kategori pemasukan dan pengeluaran Anda</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all"
        >
          <Icon name="Plus" size={18} weight="bold" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Income Categories */}
        <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900">
          <h2 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 mb-4">
            <Icon name="TrendUp" size={18} weight="fill" />
            Kategori Pemasukan
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {incomeCategories.map(cat => (
              <div
                key={cat.id}
                className="group flex items-center justify-between rounded-xl border border-zinc-100 p-3.5 hover:border-zinc-200 transition-all dark:border-zinc-800 dark:hover:border-zinc-700"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${cat.color}`}>
                    <Icon name={cat.icon} size={18} weight="fill" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                </div>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <Icon name="Pencil" size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                  >
                    <Icon name="Trash" size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900">
          <h2 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 mb-4">
            <Icon name="TrendDown" size={18} weight="fill" />
            Kategori Pengeluaran
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {expenseCategories.map(cat => (
              <div
                key={cat.id}
                className="group flex items-center justify-between rounded-xl border border-zinc-100 p-3.5 hover:border-zinc-200 transition-all dark:border-zinc-800 dark:hover:border-zinc-700"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${cat.color}`}>
                    <Icon name={cat.icon} size={18} weight="fill" />
                  </div>
                  <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{cat.name}</span>
                </div>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <Icon name="Pencil" size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                  >
                    <Icon name="Trash" size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200/50 bg-white p-6 shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {editingCategory ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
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
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Contoh: Hiburan, Uang Saku, dll."
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Tipe Kategori</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['expense', 'income'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`rounded-xl py-2 text-xs font-semibold uppercase tracking-wider transition-all border ${
                        type === t
                          ? t === 'income'
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                            : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                          : 'border-zinc-200 hover:bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:hover:bg-zinc-950'
                      }`}
                    >
                      {t === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Grid Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Pilih Warna</label>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_OPTIONS.map(opt => (
                    <button
                      key={opt.name}
                      type="button"
                      onClick={() => setColor(opt.class)}
                      className={`h-8 rounded-lg transition-all ${opt.class} ${
                        color === opt.class
                          ? 'ring-2 ring-zinc-950 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900 scale-105'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                      title={opt.name}
                    />
                  ))}
                </div>
              </div>

              {/* Icon Grid Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Pilih Ikon</label>
                <div className="grid grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1 border border-zinc-100 rounded-xl dark:border-zinc-800">
                  {ICON_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setIcon(opt)}
                      className={`flex h-10 items-center justify-center rounded-lg border transition-all ${
                        icon === opt
                          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-400'
                          : 'border-zinc-100 hover:bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:hover:bg-zinc-950'
                      }`}
                    >
                      <Icon name={opt} size={20} weight={icon === opt ? 'fill' : 'regular'} />
                    </button>
                  ))}
                </div>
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
                  {editingCategory ? 'Simpan' : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
