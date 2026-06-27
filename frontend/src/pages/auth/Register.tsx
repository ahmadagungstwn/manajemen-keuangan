import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../contexts/useApp';
import { Icon } from '../../components/layout/Icon';
import bgImage from '../../assets/bg.png';

export const Register: React.FC = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Semua kolom wajib diisi');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok');
      return;
    }

    try {
      setLoading(true);
      await register(email, name, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: 'TrendUp',
      desc: 'Catat setiap pengeluaran dengan presisi',
    },
    {
      icon: 'Sparkles',
      desc: 'Analisis anggaran pintar berbasis AI',
    },
    {
      icon: 'ShieldCheck',
      desc: 'Aman & Privat secara bawaan',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-white dark:bg-zinc-950">
      
      {/* Left Column: Website Info (Matches Reference Image) */}
      <div 
        className="hidden md:flex md:w-[48%] flex-col justify-between p-12 lg:p-16 text-white relative overflow-hidden"
        style={{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        {/* Dark overlay to ensure readability of white text */}
        <div className="absolute inset-0 bg-[#1f665c]/80 pointer-events-none" />
        {/* Top Logo */}
        <div className="flex items-center gap-3 z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white border border-white/15">
            <Icon name="Coins" size={18} weight="fill" />
          </div>
          <h2 className="text-base font-bold tracking-tight text-white m-0">KeuanganKu</h2>
        </div>

        {/* Brand message & Features */}
        <div className="my-auto space-y-10 max-w-lg z-10">
          <h1 className="text-4xl lg:text-[46px] font-bold tracking-tight text-white leading-[1.1] m-0">
            Kendalikan Masa Depan <span className="text-[#4ade80]">Keuangan</span> Anda.
          </h1>

          <div className="space-y-5 pt-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#4ade80]">
                  <Icon name={f.icon} size={16} weight="bold" />
                </div>
                <span className="text-sm font-medium text-zinc-200">{f.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial Box */}
        <div className="z-10 bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl space-y-4 max-w-md">
          <p className="text-sm text-zinc-200 leading-relaxed m-0 font-medium italic">
            "KeuanganKu mengubah cara saya berpikir tentang tabungan. Ini bukan sekadar aplikasi, melainkan teman finansial saya."
          </p>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-zinc-650 flex items-center justify-center text-xs font-bold text-white uppercase border border-white/20">
              SJ
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-100 m-0">Sarah Jenkins</h4>
              <p className="text-[9px] text-zinc-400 uppercase tracking-wider mt-0.5 m-0 font-bold">KLIEN MANAJEMEN KEUANGAN</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Register Form */}
      <div className="flex w-full md:w-[52%] items-center justify-center p-6 sm:p-12 grid-bg relative overflow-hidden">
        {/* Aesthetic background glow spots */}
        <div className="absolute -top-40 -right-40 h-[350px] w-[350px] rounded-full bg-brand-500/5 blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-[420px] space-y-8 z-10">
          
          {/* Card Wrapper */}
          <div className="rounded-3xl border border-zinc-100/80 bg-white/80 p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.015)] backdrop-blur-md dark:border-zinc-900 dark:bg-zinc-900/60">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-[26px] font-bold tracking-tight text-zinc-900 dark:text-zinc-550 m-0">
                Buat Akun Baru
              </h1>
              <p className="mt-2 text-sm text-zinc-450 dark:text-zinc-400 m-0">
                Masukkan data diri Anda untuk membuat akun aman
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 p-4 text-xs text-rose-600 dark:bg-rose-950/20 dark:text-rose-450">
                <Icon name="WarningCircle" size={18} weight="fill" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="User" size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="w-full rounded-xl border border-zinc-200 bg-white/70 pl-10 pr-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Alamat Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Envelope" size={16} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-zinc-200 bg-white/70 pl-10 pr-4 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Lock" size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 bg-white/70 pl-10 pr-10 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250"
                  >
                    <Icon name={showPassword ? 'EyeClosed' : 'Eye'} size={16} />
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Lock" size={16} />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 bg-white/70 pl-10 pr-10 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250"
                  >
                    <Icon name={showConfirmPassword ? 'EyeClosed' : 'Eye'} size={16} />
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f665c] py-3 text-xs font-bold text-white uppercase tracking-wider transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <span className="h-4 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <span>Daftar Sekarang</span>
                )}
              </button>
            </form>
          </div>

          {/* Footer Navigation */}
          <div className="text-center space-y-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-450">
              Sudah punya akun?{' '}
              <Link
                to="/login"
                className="font-bold text-[#14b8a6] hover:text-[#0d9488] dark:text-[#2dd4bf]"
              >
                Masuk
              </Link>
            </p>
            <p className="text-[9px] font-bold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest leading-relaxed">
              © 2026 KEUANGANKU INTERNATIONAL • AMAN & PRIVAT
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Register;
