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
          className="fixed inset-0 z-40 bg-zinc-950/20 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-[#1f665c] px-4 py-6 transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand/Logo (Matches reference design) */}
        <div className="mb-8 flex items-center justify-between px-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white border border-white/15">
              <Icon name="Coins" size={18} weight="fill" />
            </div>
            <h1 className="text-base font-extrabold tracking-tight text-white m-0 leading-none">
              KeuanganKu
            </h1>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex group items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#c5f870] text-[#1f665c] shadow-sm shadow-[#c5f870]/10'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    size={20}
                    weight={isActive ? 'fill' : 'regular'}
                    className={isActive ? 'text-[#1f665c]' : 'text-white/50 group-hover:text-white'}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer Info / Logout */}
        <div className="border-t border-white/10 pt-4">
          <div className="mb-4 flex items-center gap-3 px-3">
            <div className="flex h-10 w-10 overflow-hidden shrink-0 items-center justify-center rounded-full bg-white/10 text-white border border-white/10">
              {settings.profile_picture ? (
                <img
                  src={settings.profile_picture}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon name="User" size={20} />
              )}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-sm font-semibold text-white m-0">
                {settings.name}
              </p>
              <p className="truncate text-xs text-white/50 m-0 mt-0.5 font-medium">
                {settings.badge || 'Premium User'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex group w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/10"
          >
            <Icon name="SignOut" size={20} className="text-red-400 group-hover:text-red-300" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
