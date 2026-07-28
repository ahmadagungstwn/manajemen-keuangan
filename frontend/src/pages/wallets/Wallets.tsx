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
        return 'Uang Tunai (Cash)';
      case 'bank':
        return 'Rekening Bank';
      case 'e-wallet':
        return 'Dompet Digital';
      case 'savings':
        return 'Pos Tabungan';
      default:
        return 'Lainnya';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">Dompet Keuangan</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">Kelola sumber dana, rekening bank, dan pos tabungan Anda</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs self-start sm:self-auto"
        >
          <Icon name="Plus" size={16} weight="bold" />
          <span>Tambah Dompet</span>
        </button>
      </div>

      {/* Grid: Wallets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wallets.map(wallet => (
          <div
            key={wallet.id}
            className={`group relative rounded-2xl border border-zinc-200/80 p-5 shadow-xs transition-all hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700 ${
              wallet.is_active
                ? 'bg-white dark:bg-zinc-900'
                : 'bg-zinc-50/60 dark:bg-zinc-900/40 opacity-75'
            }`}
          >
            {/* Action Buttons */}
            <div className="absolute right-4 top-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => openEditModal(wallet)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                title="Edit Dompet"
                aria-label="Edit Dompet"
              >
                <Icon name="Pencil" size={15} />
              </button>
              <button
                onClick={() => handleDelete(wallet.id)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                title="Hapus Dompet"
                aria-label="Hapus Dompet"
              >
                <Icon name="Trash" size={15} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                wallet.type === 'savings' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/40' :
                wallet.type === 'bank' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/40' :
                wallet.type === 'e-wallet' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/40' :
                'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/40'
              }`}>
                <Icon name={getWalletIcon(wallet.type)} size={20} weight="fill" />
              </div>
              <div className="overflow-hidden">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 m-0 truncate">
                  {wallet.name}
                </h3>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {getWalletTypeLabel(wallet.type)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Saldo Saat Ini</span>
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-0.5 mb-0">
                {formatCurrency(wallet.current_balance, settings.currency)}
              </h2>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Awal: {formatCurrency(wallet.initial_balance, settings.currency)}
              </span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                wallet.is_active
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-in">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 m-0">
                {editingWallet ? 'Ubah Informasi Dompet' : 'Tambah Dompet Baru'}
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
                <label htmlFor="wallet-name" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Nama Dompet</label>
                <input
                  id="wallet-name"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Contoh: BCA Tabungan, Dompet Cash"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wallet-type" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Tipe Dompet</label>
                <select
                  id="wallet-type"
                  value={type}
                  onChange={e => setType(e.target.value as WalletType)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="cash">Cash (Uang Tunai)</option>
                  <option value="bank">Bank (Rekening/Tabungan)</option>
                  <option value="e-wallet">E-Wallet (GoPay, OVO, ShopeePay)</option>
                  <option value="savings">Pos Tabungan (Investasi/Masa Depan)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wallet-initial" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Saldo Awal ({settings.currency})</label>
                <input
                  id="wallet-initial"
                  type="number"
                  required
                  min="0"
                  value={initialBalance}
                  onChange={e => setInitialBalance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div className="flex items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={e => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500 dark:border-zinc-800 accent-brand-500"
                />
                <label htmlFor="isActive" className="text-xs font-medium text-zinc-700 dark:text-zinc-300 select-none cursor-pointer">
                  Dompet Aktif (Tampilkan di Dashboard & Ringkasan)
                </label>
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

