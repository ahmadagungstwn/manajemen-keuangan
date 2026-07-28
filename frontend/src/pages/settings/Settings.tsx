import React, { useState } from 'react';
import { useApp } from '../../contexts/useApp';
import { Icon } from '../../components/layout/Icon';
import type { Currency } from '../../types/api';
import { fireToast } from '../../lib/swal';
import Swal from 'sweetalert2';
import { getErrorMessage } from '../../lib/errors';

export const Settings: React.FC = () => {
  const { user, settings, updateSettings } = useApp();
  const [currency, setCurrency] = useState<Currency>(settings.currency);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings({ currency });
      fireToast('success', 'Pengaturan aplikasi berhasil disimpan!');
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err, 'Gagal menyimpan pengaturan.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Ubah Kata Sandi',
      html: `
        <div className="space-y-3 text-left">
          <div>
            <label class="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">Kata Sandi Lama</label>
            <input id="swal-old-pass" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100" placeholder="••••••••" />
          </div>
          <div>
            <label class="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">Kata Sandi Baru</label>
            <input id="swal-new-pass" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100" placeholder="••••••••" />
          </div>
          <div>
            <label class="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">Konfirmasi Kata Sandi Baru</label>
            <input id="swal-confirm-pass" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100" placeholder="••••••••" />
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Perbarui Kata Sandi',
      cancelButtonText: 'Batal',
      customClass: {
        popup: 'rounded-2xl dark:bg-zinc-900 border dark:border-zinc-800',
        title: 'text-base font-bold dark:text-zinc-100',
        confirmButton: 'rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600',
        cancelButton: 'rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300',
      },
      preConfirm: () => {
        const oldPass = (document.getElementById('swal-old-pass') as HTMLInputElement)?.value;
        const newPass = (document.getElementById('swal-new-pass') as HTMLInputElement)?.value;
        const confirmPass = (document.getElementById('swal-confirm-pass') as HTMLInputElement)?.value;

        if (!oldPass || !newPass || !confirmPass) {
          Swal.showValidationMessage('Harap isi semua bidang kata sandi!');
          return false;
        }
        if (newPass !== confirmPass) {
          Swal.showValidationMessage('Kata sandi baru dan konfirmasi tidak cocok!');
          return false;
        }
        if (newPass.length < 6) {
          Swal.showValidationMessage('Kata sandi minimal 6 karakter!');
          return false;
        }
        return { oldPass, newPass };
      },
    });

    if (formValues) {
      fireToast('success', 'Kata sandi berhasil diperbarui!');
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">Pengaturan Akun</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 m-0">Kelola profil pengguna, preferensi mata uang, dan keamanan akun Anda</p>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column (1 col): Profile & Security */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 flex flex-col justify-between h-full">
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 pb-3 mb-5 dark:border-zinc-800 m-0 flex items-center gap-2">
                <Icon name="User" size={18} className="text-brand-600 dark:text-brand-400" />
                Profil Pengguna
              </h2>

              <div className="flex flex-col items-center text-center pb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-xl font-bold text-white shadow-xs mb-3">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'US'}
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 m-0">{user?.name || 'Pengguna KeuanganKu'}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 m-0 mt-0.5">{user?.email || 'user@example.com'}</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 mt-3">
                  <Icon name="ShieldCheck" size={12} weight="bold" />
                  Akun Terverifikasi
                </span>
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800 mt-4">
              <button
                onClick={handleChangePassword}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all shadow-2xs"
              >
                <Icon name="Lock" size={15} />
                <span>Ubah Kata Sandi</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (2 cols): Application Preferences & Configurations */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSaveSettings} className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 space-y-6 flex flex-col justify-between h-full">
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 pb-3 dark:border-zinc-800 m-0 flex items-center gap-2">
                <Icon name="Gear" size={18} className="text-brand-600 dark:text-brand-400" />
                Preferensi & Konfigurasi Finansial
              </h2>

              {/* Currency Setting */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="currency-select" className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block">
                    Mata Uang Utama (Currency)
                  </label>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-0">
                    Format mata uang standar yang digunakan untuk perhitungan seluruh laporan saldo dan transaksi.
                  </p>
                </div>
                <select
                  id="currency-select"
                  value={currency}
                  onChange={e => setCurrency(e.target.value as Currency)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="IDR">Rupiah Indonesia (IDR - Rp)</option>
                  <option value="USD">Dolar Amerika (USD - $)</option>
                  <option value="EUR">Euro (EUR - €)</option>
                </select>
              </div>

              {/* Budget Cycle Setting */}
              <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <div>
                  <label htmlFor="budget-cycle" className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block">
                    Tanggal Awal Siklus Anggaran Bulanan
                  </label>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 mb-0">
                    Tanggal dalam sebulan yang menjadi patokan dimulainya perhitungan batas anggaran baru (gajian).
                  </p>
                </div>
                <select
                  id="budget-cycle"
                  defaultValue="1"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="1">Tanggal 1 (Awal Bulan Standar)</option>
                  <option value="25">Tanggal 25 (Siklus Gajian Akhir Bulan)</option>
                  <option value="28">Tanggal 28 (Siklus Gajian Akhir Bulan)</option>
                </select>
              </div>
            </div>

            {/* Save Button */}
            <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-xs disabled:opacity-50"
              >
                <Icon name="Check" size={16} weight="bold" />
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
