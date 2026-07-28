import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../contexts/useApp';
import { Icon } from './Icon';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout, settings } = useApp();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: 'House' },
    { to: '/wallets', label: 'Dompet', icon: 'Wallet' },
    { to: '/transactions', label: 'Transaksi', icon: 'ArrowsLeftRight' },
    { to: '/categories', label: 'Kategori', icon: 'Tag' },
    { to: '/budgets', label: 'Anggaran', icon: 'ChartPie' },
    { to: '/reports', label: 'Laporan', icon: 'FileText' },
    { to: '/settings', label: 'Pengaturan', icon: 'Gear' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-xs md:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-teal-900/40 bg-[#0a3832] dark:bg-[#072723] px-4 py-6 transition-transform duration-300 ease-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="mb-8 flex items-center justify-between px-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/20 shadow-xs">
              <Icon name="Coins" size={20} weight="fill" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-base font-bold tracking-tight text-white m-0 leading-none">
                KeuanganKu
              </h1>
              <span className="text-[10px] font-medium text-teal-300/70 tracking-wider uppercase mt-1">
                Workspace Finansial
              </span>
            </div>
          </div>
          {/* Close button on mobile */}
          <button
            onClick={onClose}
            className="md:hidden text-teal-200/70 hover:text-white p-1 rounded-lg"
            aria-label="Tutup menu"
          >
            <Icon name="X" size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5" aria-label="Navigasi Utama">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex group items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-teal-400/15 text-teal-200 border border-teal-400/30 shadow-xs'
                    : 'text-zinc-300/70 hover:bg-white/5 hover:text-white border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    size={19}
                    weight={isActive ? 'fill' : 'regular'}
                    className={isActive ? 'text-teal-300' : 'text-teal-200/60 group-hover:text-white'}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-teal-950/60 dark:border-teal-900/30 pt-4 mt-auto">
          <div className="mb-3 flex items-center gap-3 px-3 py-2 rounded-xl bg-teal-950/40 border border-teal-900/30">
            <div className="flex h-9 w-9 overflow-hidden shrink-0 items-center justify-center rounded-full bg-teal-800/40 text-teal-200 border border-teal-700/40">
              {settings.profile_picture ? (
                <img
                  src={settings.profile_picture}
                  alt={settings.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-teal-300">
                  {settings.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="truncate text-xs font-bold text-white m-0">
                {settings.name}
              </p>
              <p className="truncate text-[10px] text-teal-300/70 m-0 font-medium">
                {settings.badge || 'Premium User'}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex group w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-rose-300/90 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
          >
            <Icon name="SignOut" size={18} className="text-rose-400 group-hover:text-rose-300" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

