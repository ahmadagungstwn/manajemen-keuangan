import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/useApp';
import { Icon } from './Icon';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { settings, logout } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/transactions?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90 sm:px-6 transition-colors">
      {/* Left: Mobile Toggle & Search Form */}
      <div className="flex flex-1 items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 md:hidden"
          aria-label="Buka menu navigasi"
        >
          <Icon name="List" size={20} />
        </button>

        {/* Search Bar pill */}
        <form onSubmit={handleSearchSubmit} className="relative hidden max-w-xs w-full sm:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
            <Icon name="MagnifyingGlass" size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari transaksi..."
            className="w-full rounded-full border border-zinc-200 bg-zinc-50/80 pl-10 pr-4 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:bg-zinc-950"
          />
        </form>
      </div>

      {/* Right: Notifications & Profile User */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Notification Bell */}
        <button
          onClick={() => navigate('/reports')}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors shadow-2xs"
          title="Laporan & Notifikasi"
          aria-label="Lihat laporan & notifikasi"
        >
          <Icon name="Bell" size={18} />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-zinc-950" />
        </button>

        <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800" />

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 rounded-full p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 shadow-2xs flex items-center justify-center">
              {settings.profile_picture ? (
                <img
                  src={settings.profile_picture}
                  alt={settings.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                  {settings.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 m-0 flex items-center gap-1 leading-none">
                <span>{settings.name}</span>
                <Icon name="CaretDown" size={10} className="text-zinc-400" />
              </p>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium leading-none block mt-1">
                {settings.badge || 'Premium User'}
              </span>
            </div>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 z-50 rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-in">
                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Icon name="Gear" size={16} />
                  <span>Pengaturan Akun</span>
                </button>
                <div className="my-1 h-px bg-zinc-100 dark:bg-zinc-800" />
                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <Icon name="SignOut" size={16} />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

