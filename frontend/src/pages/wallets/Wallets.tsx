import React, { useState } from 'react';
import { useApp } from '../../contexts/useApp';
import { formatCurrency } from '../../lib/utils';
import { Icon } from '../../components/layout/Icon';
import type { Wallet, WalletType } from '../../types/api';
import { fireConfirm, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';

export const Wallets: React.FC = () => {
  const { wallets, addWallet, updateWallet, deleteWallet, settings } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState<'cash' | 'bank' | 'e-wallet' | 'savings'>('cash');
  const [initialBalance, setInitialBalance] = useState<number>(0);
  const [isActive, setIsActive] = useState(true);

  const openAddModal = () => {
    setEditingWallet(null);
    setName('');
    setType('cash');
    setInitialBalance(0);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (wallet: Wallet) => {
    setEditingWallet(wallet);
    setName(wallet.name);
    setType(wallet.type);
    setInitialBalance(wallet.initial_balance);
    setIsActive(wallet.is_active);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingWallet) {
        await updateWallet(editingWallet.id, {
          name,
          type,
          initial_balance: initialBalance,
          is_active: isActive,
        });
        fireToast('success', 'Dompet berhasil diperbarui!');
      } else {
        await addWallet({
          name,
          type,
          initial_balance: initialBalance,
          is_active: isActive,
        });
        fireToast('success', 'Dompet berhasil ditambahkan!');
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await fireConfirm(
      'Hapus Dompet',
      'Apakah Anda yakin ingin menghapus dompet ini? Riwayat saldo akan berubah.'
    );
    if (confirm) {
      try {
        await deleteWallet(id);
        fireToast('success', 'Dompet berhasil dihapus!');
      } catch (err: unknown) {
        fireToast('error', getErrorMessage(err, 'Gagal menghapus dompet.'));
      }
    }
  };

  const getWalletIcon = (wType: string) => {
    switch (wType) {
      case 'cash':
        return 'Coins';
      case 'bank':
        return 'CreditCard';
      case 'e-wallet':
        return 'DeviceMobile';
      case 'savings':
        return 'PiggyBank';
      default:
        return 'Wallet';
    }
  };

  const getWalletTypeLabel = (wType: string) => {
    switch (wType) {
      case 'cash':
        return 'Cash';
      case 'bank':
        return 'Bank';
      case 'e-wallet':
        return 'E-Wallet';
      case 'savings':
        return 'Tabungan';
      default:
        return 'Lainnya';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Dompet Keuangan</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Kelola sumber dana, rekening bank, dan pos tabungan Anda</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-[0.98] transition-all"
        >
          <Icon name="Plus" size={18} weight="bold" />
          <span>Tambah Dompet</span>
        </button>
      </div>

      {/* Grid: Wallets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wallets.map(wallet => (
          <div
            key={wallet.id}
            className={`group relative rounded-2xl border border-zinc-200/50 p-6 shadow-sm transition-all hover:-translate-y-0.5 dark:border-zinc-800/50 ${
              wallet.is_active
                ? 'bg-white dark:bg-zinc-900'
                : 'bg-zinc-50/50 dark:bg-zinc-900/30 opacity-70'
            }`}
          >
            {/* Action Buttons (Hover visible) */}
            <div className="absolute right-4 top-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => openEditModal(wallet)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                title="Edit Dompet"
              >
                <Icon name="Pencil" size={16} />
              </button>
              <button
                onClick={() => handleDelete(wallet.id)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                title="Hapus Dompet"
              >
                <Icon name="Trash" size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                wallet.type === 'savings' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400' :
                wallet.type === 'bank' ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-500' :
                wallet.type === 'e-wallet' ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-500' :
                'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500'
              }`}>
                <Icon name={getWalletIcon(wallet.type)} size={22} weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 m-0">
                  {wallet.name}
                </h3>
                <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                  {getWalletTypeLabel(wallet.type)}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <span className="text-xs text-zinc-400 dark:text-zinc-500">Saldo Saat Ini</span>
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1 mb-0">
                {formatCurrency(wallet.current_balance, settings.currency)}
              </h2>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                Saldo Awal: {formatCurrency(wallet.initial_balance, settings.currency)}
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                wallet.is_active
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
              }`}>
                {wallet.is_active ? 'Aktif' : 'Non-aktif'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200/50 bg-white p-6 shadow-xl dark:border-zinc-800/50 dark:bg-zinc-900">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {editingWallet ? 'Ubah Dompet' : 'Tambah Dompet Baru'}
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
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Nama Dompet</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Contoh: BCA Tabungan, Dompet Cash"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Tipe Dompet</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as WalletType)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  <option value="cash">Cash (Uang Tunai)</option>
                  <option value="bank">Bank (Rekening/Tabungan)</option>
                  <option value="e-wallet">E-Wallet (GoPay, OVO, dll)</option>
                  <option value="savings">Pos Tabungan (Investasi/Masa Depan)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Saldo Awal ({settings.currency})</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={initialBalance}
                  onChange={e => setInitialBalance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={e => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500 dark:border-zinc-800"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 select-none">
                  Dompet Aktif (Tampilkan di Ringkasan & Dashboard)
                </label>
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
                  {editingWallet ? 'Simpan Perubahan' : 'Tambah Dompet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallets;
