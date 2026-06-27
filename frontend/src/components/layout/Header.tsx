import React from 'react';
import { useApp } from '../../contexts/useApp';
import { Icon } from './Icon';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { settings } = useApp();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/20 bg-white/30 px-4 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.03)] dark:border-zinc-800/20 dark:bg-zinc-950/30 md:px-6">
      {/* Left: Mobile Toggle & Search Input (Matches Reference Image) */}
      <div className="flex flex-1 items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden animate-fade-in"
        >
          <Icon name="List" size={20} />
        </button>

        {/* Search Bar pill */}
        <div className="relative hidden max-w-xs w-full sm:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
            <Icon name="MagnifyingGlass" size={16} />
          </span>
          <input
            type="text"
            placeholder="Cari transaksi..."
            className="w-full rounded-full border border-zinc-200 bg-zinc-50 pl-10 pr-4 py-2 text-xs text-zinc-800 outline-none transition-all placeholder:text-zinc-450 focus:border-[#1f665c] focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>

      {/* Right: Notification & Profile */}
      <div className="flex items-center gap-4">
        {/* Notification Bell (Matches reference image) */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 transition-colors dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-450 dark:hover:bg-zinc-800 shadow-sm">
          <Icon name="Bell" size={18} />
          <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
        </button>

        <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800" />

        {/* User profile dropdown alignment (Matches Reference Image) */}
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 m-0 flex items-center justify-end gap-1.5 cursor-pointer">
              <span>{settings.name}</span>
              <Icon name="CaretDown" size={10} weight="bold" className="text-zinc-450 mt-0.5" />
            </p>
            <span className="text-[10px] text-zinc-450 dark:text-zinc-500 m-0 font-medium leading-none block mt-0.5">
              {settings.badge || 'Premium User'}
            </span>
          </div>

          {/* Profile Picture Avatar */}
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-150 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm flex items-center justify-center">
            {settings.profile_picture ? (
              <img
                src={settings.profile_picture}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold text-[#1f665c] dark:text-[#2dd4bf]">
                {settings.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
