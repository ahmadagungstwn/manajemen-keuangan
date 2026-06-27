import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import type { Transaction } from '../../types/api';
import { fireConfirm, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';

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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Filters State
  const [filterType, setFilterType] = useState<string>('all');
  const [filterWallet, setFilterWallet] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Riwayat Transaksi</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Cari, filter, dan kelola semua transaksi pemasukan, pengeluaran, dan transfer dana</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all self-start sm:self-auto"
        >
          <Icon name="Plus" size={18} weight="bold" />
          <span>Tambah Transaksi</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
            <Icon name="Funnels" size={16} />
            Filter Transaksi
          </span>
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-zinc-400 hover:text-brand-600 dark:hover:text-brand-400"
          >
            Reset Filter
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Search bar */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Cari Catatan</span>
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Cari..."
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>

          {/* Type filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Tipe</span>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            >
              <option value="all">Semua Tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>

          {/* Wallet filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Dompet</span>
            <select
              value={filterWallet}
              onChange={e => setFilterWallet(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Kategori</span>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Mulai</span>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Selesai</span>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white shadow-sm dark:border-zinc-800/50 dark:bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/50 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500">
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Deskripsi / Catatan</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Dompet</th>
                <th className="px-6 py-4 text-right">Nominal</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map(tx => {
                  const wallet = wallets.find(w => w.id === tx.wallet_id);
                  const toWallet = tx.to_wallet_id ? wallets.find(w => w.id === tx.to_wallet_id) : null;
                  const cat = categories.find(c => c.id === tx.category_id);

                  return (
                    <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="px-6 py-4 font-medium whitespace-nowrap">{formatDate(tx.transaction_date)}</td>
                      <td className="px-6 py-4 max-w-[240px] truncate font-medium">
                        {tx.description || <span className="text-zinc-400 italic">Tanpa Catatan</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {cat ? (
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cat.color} bg-opacity-10 text-zinc-800 dark:text-zinc-100`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${cat.color}`} />
                            {cat.name}
                          </span>
                        ) : (
                          tx.type === 'transfer' ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                              Transfer Dana
                            </span>
                          ) : (
                            <span className="text-zinc-400 italic text-xs">Tanpa Kategori</span>
                          )
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-xs">
                          <span className="font-semibold text-zinc-800 dark:text-zinc-300">{wallet?.name}</span>
                          {toWallet && (
                            <>
                              <Icon name="ArrowRight" size={10} className="text-zinc-400" />
                              <span className="font-semibold text-zinc-800 dark:text-zinc-300">{toWallet.name}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className={`px-6 py-4 text-right font-bold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' :
                        tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' :
                        'text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatCurrency(tx.amount, settings.currency)}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(tx)}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                          >
                            <Icon name="Pencil" size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                          >
                            <Icon name="Trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                    <Icon name="Info" size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs">Tidak ada transaksi ditemukan</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200/50 bg-white p-6 shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {editingTransaction ? 'Ubah Transaksi' : 'Tambah Transaksi'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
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
                    className={`rounded-xl py-2 text-xs font-semibold uppercase tracking-wider transition-all border ${
                      type === t
                        ? t === 'income'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                          : t === 'expense'
                          ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                          : 'border-zinc-500 bg-zinc-50 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        : 'border-zinc-200 hover:bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:hover:bg-zinc-950'
                    }`}
                  >
                    {t === 'income' ? 'Masuk' : t === 'expense' ? 'Keluar' : 'Transfer'}
                  </button>
                ))}
              </div>

              {/* Wallet Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  {type === 'transfer' ? 'Dari Dompet (Asal)' : 'Dompet Keuangan'}
                </label>
                <select
                  required
                  value={walletId}
                  onChange={e => setWalletId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
                  <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Ke Dompet (Tujuan)</label>
                  <select
                    required
                    value={toWalletId}
                    onChange={e => setToWalletId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
                  <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Kategori</label>
                  <select
                    required
                    value={categoryId}
                    onChange={e => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Nominal ({settings.currency})</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 font-semibold text-lg"
                />
              </div>

              {/* Transaction Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Tanggal Transaksi</label>
                <input
                  type="date"
                  required
                  value={transactionDate}
                  onChange={e => setTransactionDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Catatan / Deskripsi</label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Contoh: Beli makan siang, Transfer tabungan"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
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
