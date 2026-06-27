import React, { useState, useRef } from 'react';
import { useApp } from '../../contexts/useApp';
import { Icon } from '../../components/layout/Icon';
import { authRequest } from '../../lib/api';
import { fireAlert, getSwal, fireToast } from '../../lib/swal';
import { getErrorMessage } from '../../lib/errors';
import type { Currency } from '../../types/api';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useApp();
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email || 'aris.setiawan@keuanganku.com');
  const [currency, setCurrency] = useState<Currency>(settings.currency);
  const [profilePicture, setProfilePicture] = useState(settings.profile_picture || '');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        fireAlert({
          icon: 'error',
          title: 'File Terlalu Besar',
          text: 'Batas maksimal ukuran file adalah 2MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSave = async () => {
    try {
      await updateSettings({
        name,
        currency,
        profile_picture: profilePicture,
      });
      fireToast('success', 'Pengaturan berhasil diperbarui!');
    } catch (err: unknown) {
      fireToast('error', getErrorMessage(err, 'Gagal memperbarui pengaturan.'));
    }
  };

  const handleCancel = () => {
    // Reset fields to current settings
    setName(settings.name);
    setEmail(settings.email || 'aris.setiawan@keuanganku.com');
    setCurrency(settings.currency);
    setProfilePicture(settings.profile_picture || '');
  };

  const handleChangePassword = () => {
    getSwal().fire({
      title: 'Perbarui Kata Sandi',
      html: `
        <div class="text-left" style="display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label class="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">Kata Sandi Saat Ini</label>
            <input id="swal-current-password" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 outline-none focus:border-[#1f665c] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50" placeholder="••••••••">
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label class="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">Kata Sandi Baru</label>
            <input id="swal-new-password" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 outline-none focus:border-[#1f665c] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50" placeholder="••••••••">
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label class="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">Konfirmasi Kata Sandi Baru</label>
            <input id="swal-confirm-password" type="password" class="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 outline-none focus:border-[#1f665c] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50" placeholder="••••••••">
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Simpan',
      cancelButtonText: 'Batal',
      focusConfirm: false,
      preConfirm: () => {
        const currentPassword = (document.getElementById('swal-current-password') as HTMLInputElement).value;
        const newPassword = (document.getElementById('swal-new-password') as HTMLInputElement).value;
        const confirmPassword = (document.getElementById('swal-confirm-password') as HTMLInputElement).value;

        if (!currentPassword || !newPassword || !confirmPassword) {
          getSwal().showValidationMessage('Semua kolom harus diisi');
          return false;
        }
        if (newPassword.length < 8) {
          getSwal().showValidationMessage('Kata sandi baru minimal 8 karakter');
          return false;
        }
        if (newPassword !== confirmPassword) {
          getSwal().showValidationMessage('Konfirmasi kata sandi baru tidak cocok');
          return false;
        }
        return { currentPassword, newPassword };
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        const { currentPassword, newPassword } = result.value;
        try {
          await authRequest('/change-password', {
            currentPassword,
            newPassword
          });
          fireAlert({
            icon: 'success',
            title: 'Berhasil',
            text: 'Kata sandi Anda berhasil diperbarui!',
          });
        } catch (err: unknown) {
          fireAlert({
            icon: 'error',
            title: 'Gagal',
            text: getErrorMessage(err, 'Gagal memperbarui kata sandi.'),
          });
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Title Block */}
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 m-0">Pengaturan Akun</h1>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Kelola informasi profil, preferensi keuangan, dan keamanan akun Anda
        </p>
      </div>



      {/* Settings Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Left Column (col-span-1) - Profile Preview */}
        <div className="space-y-6">
          
          {/* User Profile Summary Card */}
          <div className="rounded-2xl border border-zinc-200/50 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900 shadow-sm animate-fade-in">
            <div className="flex items-center gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <span className="text-brand-500">
                <Icon name="User" size={18} weight="bold" />
              </span>
              <h3 className="text-sm font-bold text-brand-500 dark:text-zinc-100 m-0">Profil Pengguna</h3>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              {/* Avatar circle with upload trigger */}
              <div 
                onClick={triggerFileInput}
                className="relative cursor-pointer group"
              >
                <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-brand-500/30 bg-zinc-50 dark:border-brand-500/30 dark:bg-zinc-950 shadow-inner flex items-center justify-center group-hover:border-brand-500 transition-all duration-300">
                  {profilePicture ? (
                    <img
                      src={profilePicture}
                      alt="Profile"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <Icon name="User" size={36} className="text-zinc-300 dark:text-zinc-700" />
                  )}
                </div>
                
                {/* Camera overlay */}
                <div className="absolute -bottom-1 -right-1 rounded-full bg-[#1f665c] p-2 text-white border-2 border-white dark:border-zinc-900 shadow-md transition-transform group-hover:scale-110">
                  <Icon name="Camera" size={12} weight="fill" />
                </div>
              </div>

              {/* Reactive name and email display */}
              <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-100 mt-4 mb-0">
                {name || 'Nama Lengkap'}
              </h4>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 mb-0">
                {email || 'email@keuanganku.com'}
              </p>

              {/* Premium badge */}
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e6f4f1] text-[#1f665c] dark:bg-[#1f665c]/25 dark:text-[#a5f3fc] px-3 py-1 text-xs font-bold shadow-sm">
                <Icon name="Crown" size={12} weight="fill" />
                Premium User
              </span>

              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium text-center mt-5">
                Unggah JPG atau PNG. Ukuran maks. 2MB.
              </span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

        </div>

        {/* Right Column (lg:col-span-2) - Form Fields & Preferences */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Personal Details */}
          <div className="rounded-2xl border border-zinc-200/50 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900 shadow-sm">
            <div className="flex items-center gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <span className="text-brand-500">
                <Icon name="IdentificationCard" size={18} weight="bold" />
              </span>
              <h3 className="text-sm font-bold text-brand-500 dark:text-zinc-100 m-0">Informasi Pribadi</h3>
            </div>

            <div className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Nama Lengkap</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Aris Setiawan"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-[#1f665c] dark:border-zinc-850 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Alamat Email</label>
                <input
                  type="email"
                  value={email}
                  readOnly
                  placeholder="aris.setiawan@keuanganku.com"
                  className="w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-500 outline-none transition-all placeholder:text-zinc-400 dark:border-zinc-850 dark:bg-zinc-950 dark:text-zinc-500"
                />
                <p className="m-0 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                  Email akun dikunci. Perubahan email membutuhkan verifikasi.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Financial & Security Preferences */}
          <div className="rounded-2xl border border-zinc-200/50 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900 shadow-sm">
            <div className="flex items-center gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <span className="text-brand-500">
                <Icon name="ShieldCheck" size={18} weight="bold" />
              </span>
              <h3 className="text-sm font-bold text-brand-500 dark:text-zinc-100 m-0">Preferensi Keuangan & Keamanan</h3>
            </div>

            <div className="mt-5 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Mata Uang Utama</label>
                <select
                  value={currency}
                  onChange={e => setCurrency(e.target.value as Currency)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none focus:border-[#1f665c] dark:border-zinc-850 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  <option value="IDR">IDR - Rupiah Indonesia</option>
                  <option value="USD">USD - Dolar Amerika Serikat</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </div>

              {/* Divider */}
              <div className="h-px bg-zinc-100 dark:bg-zinc-800/60" />

              {/* Change Password row */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-250 m-0">Kata Sandi Akun</h4>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-550 mt-1 m-0">Terakhir diubah 3 bulan lalu.</p>
                </div>
                <button
                  type="button"
                  onClick={handleChangePassword}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-all shadow-sm"
                >
                  Perbarui Kata Sandi
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Actions Bar */}
      <div className="flex justify-end items-center gap-5 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={handleCancel}
          className="text-xs font-bold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-xl bg-[#1f665c] hover:bg-[#174d45] text-white px-6 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-[0.98]"
        >
          Simpan Perubahan
        </button>
      </div>

    </div>
  );
};

export default Settings;
