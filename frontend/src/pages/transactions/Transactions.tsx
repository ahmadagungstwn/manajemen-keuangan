import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../contexts/useApp';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import type { Transaction } from '../../types/api';
import { fireConfirm, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';

// Maps category bg-color class to muted text color classes
const categoryTextColor = (bgColor: string): string => {
  const colorMap: Record<string, string> = {
    'bg-rose-500': 'text-rose-600/80 dark:text-rose-400/80',
    'bg-amber-500': 'text-amber-600/80 dark:text-amber-400/80',
    'bg-sky-500': 'text-sky-600/80 dark:text-sky-400/80',
    'bg-blue-500': 'text-blue-600/80 dark:text-blue-400/80',
    'bg-violet-500': 'text-violet-600/80 dark:text-violet-400/80',
    'bg-purple-500': 'text-purple-600/80 dark:text-purple-400/80',
    'bg-indigo-500': 'text-indigo-600/80 dark:text-indigo-400/80',
    'bg-indigo-600': 'text-indigo-600/80 dark:text-indigo-400/80',
    'bg-emerald-500': 'text-emerald-600/80 dark:text-emerald-400/80',
    'bg-teal-500': 'text-teal-600/80 dark:text-teal-400/80',
    'bg-cyan-500': 'text-cyan-600/80 dark:text-cyan-400/80',
  };
  return colorMap[bgColor] || 'text-zinc-500 dark:text-zinc-400';
};

export const Transactions: React.FC = () => {
  const {
    transactions,
    wallets,
    categories,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    settings,
  } = useApp();

  const [searchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Filters State
  const [filterType, setFilterType] = useState<string>('all');
  const [filterWallet, setFilterWallet] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Sync search query from URL parameter (e.g., from Header search)
  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setSearchTerm(query);
    }
  }, [searchParams]);

  // Form State
  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [walletId, setWalletId] = useState('');
  const [toWalletId, setToWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState('');

  // Open modals
  const openAddModal = () => {
    setEditingTransaction(null);
    setType('expense');
    setWalletId(wallets[0]?.id || '');
    setToWalletId(wallets[1]?.id || '');
    setCategoryId(categories.filter(c => c.type === 'expense')[0]?.id || '');
    setAmount(0);
    setDescription('');
    setTransactionDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setType(tx.type);
    setWalletId(tx.wallet_id);
    setToWalletId(tx.to_wallet_id || '');
    setCategoryId(tx.category_id || '');
    setAmount(tx.amount);
    setDescription(tx.description);
    setTransactionDate(tx.transaction_date);
    setIsModalOpen(true);
  };

  // Adjust defaults in form when type changes
  const handleTypeChange = (newType: 'income' | 'expense' | 'transfer') => {
    setType(newType);
    if (newType === 'income') {
      const incCats = categories.filter(c => c.type === 'income');
      setCategoryId(incCats[0]?.id || '');
    } else if (newType === 'expense') {
      const expCats = categories.filter(c => c.type === 'expense');
      setCategoryId(expCats[0]?.id || '');
    } else {
      setCategoryId('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || amount <= 0 || !transactionDate) return;

    const payload = {
      wallet_id: walletId,
      to_wallet_id: type === 'transfer' ? toWalletId : null,
      category_id: type !== 'transfer' ? categoryId : null,
      type,
      amount,
      description: description.trim(),
      transaction_date: transactionDate,
    };

    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
        fireToast('success', 'Transaksi berhasil diperbarui!');
      } else {
        await addTransaction(payload);
        fireToast('success', 'Transaksi berhasil ditambahkan!');
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await fireConfirm(
      'Hapus Transaksi',
      'Apakah Anda yakin ingin menghapus transaksi ini? Saldo dompet akan dihitung ulang.'
    );
    if (confirm) {
      try {
        await deleteTransaction(id);
        fireToast('success', 'Transaksi berhasil dihapus!');
      } catch (err: unknown) {
        fireToast('error', getErrorMessage(err, 'Gagal menghapus transaksi.'));
      }
    }
  };

  // Filter logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Type filter
      if (filterType !== 'all' && tx.type !== filterType) return false;

      // Wallet filter
      if (filterWallet !== 'all' && tx.wallet_id !== filterWallet && tx.to_wallet_id !== filterWallet) return false;

      // Category filter
      if (filterCategory !== 'all' && tx.category_id !== filterCategory) return false;

      // Search term
      if (searchTerm && !tx.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;

      // Start date
      if (startDate && new Date(tx.transaction_date) < new Date(startDate)) return false;

      // End date
      if (endDate && new Date(tx.transaction_date) > new Date(endDate)) return false;

      return true;
    });
  }, [transactions, filterType, filterWallet, filterCategory, searchTerm, startDate, endDate]);

  const clearFilters = () => {
    setFilterType('all');
    setFilterWallet('all');
    setFilterCategory('all');
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">Riwayat Transaksi</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">Cari, filter, dan kelola semua mutasi transaksi keuangan Anda</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs self-start sm:self-auto"
        >
          <Icon name="Plus" size={16} weight="bold" />
          <span>Tambah Transaksi</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <Icon name="Funnels" size={16} className="text-brand-600 dark:text-brand-400" />
            Filter Transaksi
          </span>
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-zinc-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
          >
            Reset Filter
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Search bar */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-search" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Cari Catatan</label>
            <input
              id="filter-search"
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Cari transaksi..."
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {/* Type filter */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-type" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Tipe</label>
            <select
              id="filter-type"
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all">Semua Tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>

          {/* Wallet filter */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-wallet" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Dompet</label>
            <select
              id="filter-wallet"
              value={filterWallet}
              onChange={e => setFilterWallet(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all">Semua Dompet</option>
              {wallets.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category filter */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-cat" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Kategori</label>
            <select
              id="filter-cat"
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all">Semua Kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-start" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Mulai Tanggal</label>
            <input
              id="filter-start"
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-end" className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Sampai Tanggal</label>
            <input
              id="filter-end"
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* Transactions Container */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-500">
                <th className="px-5 py-3.5">Tanggal</th>
                <th className="px-5 py-3.5">Deskripsi / Catatan</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Dompet</th>
                <th className="px-5 py-3.5 text-right">Nominal</th>
                <th className="px-5 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs text-zinc-700 dark:divide-zinc-800/80 dark:text-zinc-300">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map(tx => {
                  const wallet = wallets.find(w => w.id === tx.wallet_id);
                  const toWallet = tx.to_wallet_id ? wallets.find(w => w.id === tx.to_wallet_id) : null;
                  const cat = categories.find(c => c.id === tx.category_id);

                  return (
                    <tr key={tx.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors">
                      <td className="px-5 py-3.5 font-medium whitespace-nowrap">{formatDate(tx.transaction_date)}</td>
                      <td className="px-5 py-3.5 max-w-[220px] truncate font-semibold text-zinc-900 dark:text-zinc-100">
                        {tx.description || <span className="text-zinc-400 font-normal italic">Tanpa Catatan</span>}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                        {cat ? (
                          <span className={`font-medium ${categoryTextColor(cat.color)}`}>{cat.name}</span>
                        ) : tx.type === 'transfer' ? (
                          <span className="text-zinc-400 dark:text-zinc-500">Transfer Dana</span>
                        ) : (
                          <span className="italic text-zinc-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-xs">
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{wallet?.name}</span>
                          {toWallet && (
                            <>
                              <Icon name="ArrowRight" size={10} className="text-zinc-400" />
                              <span className="font-semibold text-zinc-800 dark:text-zinc-200">{toWallet.name}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className={`px-5 py-3.5 text-right font-bold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                        tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' :
                        'text-zinc-600 dark:text-zinc-400'
                      }`}>
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatCurrency(tx.amount, settings.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(tx)}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                            title="Edit Transaksi"
                            aria-label="Edit Transaksi"
                          >
                            <Icon name="Pencil" size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                            title="Hapus Transaksi"
                            aria-label="Hapus Transaksi"
                          >
                            <Icon name="Trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                    <Icon name="Info" size={30} className="mx-auto mb-2 opacity-40" />
                    <p className="text-xs font-medium">Tidak ada transaksi ditemukan</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List View (< 640px) */}
        <div className="block sm:hidden divide-y divide-zinc-100 dark:divide-zinc-800">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map(tx => {
              const wallet = wallets.find(w => w.id === tx.wallet_id);
              const toWallet = tx.to_wallet_id ? wallets.find(w => w.id === tx.to_wallet_id) : null;
              const cat = categories.find(c => c.id === tx.category_id);

              return (
                <div key={tx.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-medium ${cat ? categoryTextColor(cat.color) : 'text-zinc-400 dark:text-zinc-500'}`}>
                        {cat ? cat.name : tx.type === 'transfer' ? 'Transfer' : 'Transaksi'}
                      </span>
                      <span className="text-[10px] text-zinc-400">{formatDate(tx.transaction_date)}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(tx)}
                        className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                        aria-label="Edit Transaksi"
                      >
                        <Icon name="Pencil" size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Hapus Transaksi"
                      >
                        <Icon name="Trash" size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 m-0">
                        {tx.description || <span className="text-zinc-400 font-normal italic">Tanpa Catatan</span>}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 m-0 mt-0.5">
                        {wallet?.name} {toWallet ? `→ ${toWallet.name}` : ''}
                      </p>
                    </div>
                    <span className={`text-sm font-bold ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                      tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' :
                      'text-zinc-600 dark:text-zinc-400'
                    }`}>
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatCurrency(tx.amount, settings.currency)}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
              <Icon name="Info" size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs font-medium">Tidak ada transaksi ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-in">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 m-0">
                {editingTransaction ? 'Ubah Transaksi' : 'Tambah Transaksi Baru'}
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
              {/* Type Toggle Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {(['expense', 'income', 'transfer'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className={`rounded-xl py-2 text-xs font-bold uppercase tracking-wider transition-all border ${
                      type === t
                        ? t === 'income'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                          : t === 'expense'
                          ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
                          : 'border-zinc-500 bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {t === 'income' ? 'Pemasukan' : t === 'expense' ? 'Pengeluaran' : 'Transfer'}
                  </button>
                ))}
              </div>

              {/* Wallet Select */}
              <div className="space-y-1.5">
                <label htmlFor="tx-wallet" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {type === 'transfer' ? 'Dari Dompet (Asal)' : 'Dompet Keuangan'}
                </label>
                <select
                  id="tx-wallet"
                  required
                  value={walletId}
                  onChange={e => setWalletId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {wallets.map(w => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({formatCurrency(w.current_balance, settings.currency)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Wallet (Transfer ONLY) */}
              {type === 'transfer' && (
                <div className="space-y-1.5">
                  <label htmlFor="tx-towallet" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Ke Dompet (Tujuan)</label>
                  <select
                    id="tx-towallet"
                    required
                    value={toWalletId}
                    onChange={e => setToWalletId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {wallets
                      .filter(w => w.id !== walletId)
                      .map(w => (
                        <option key={w.id} value={w.id}>
                          {w.name} ({formatCurrency(w.current_balance, settings.currency)})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Category Select (Income/Expense ONLY) */}
              {type !== 'transfer' && (
                <div className="space-y-1.5">
                  <label htmlFor="tx-category" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Kategori</label>
                  <select
                    id="tx-category"
                    required
                    value={categoryId}
                    onChange={e => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    {categories
                      .filter(c => c.type === type)
                      .map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Nominal Amount */}
              <div className="space-y-1.5">
                <label htmlFor="tx-amount" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Nominal ({settings.currency})</label>
                <input
                  id="tx-amount"
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-bold text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              {/* Transaction Date */}
              <div className="space-y-1.5">
                <label htmlFor="tx-date" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Tanggal Transaksi</label>
                <input
                  id="tx-date"
                  type="date"
                  required
                  value={transactionDate}
                  onChange={e => setTransactionDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label htmlFor="tx-desc" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Catatan / Deskripsi</label>
                <input
                  id="tx-desc"
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Contoh: Makan siang, Transfer tabungan, Gaji"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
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
                  {editingTransaction ? 'Simpan Perubahan' : 'Tambah Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

