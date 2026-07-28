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
      desc: 'Catat setiap pengeluaran dengan presisi & rapi',
    },
    {
      icon: 'Sparkles',
      desc: 'Analisis anggaran pintar berbasis AI',
    },
    {
      icon: 'ShieldCheck',
      desc: 'Privasi & Keamanan data terjamin bawaan',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950">
      
      {/* Left Column: Product Showcase */}
      <div 
        className="hidden md:flex md:w-[48%] flex-col justify-between p-12 lg:p-16 text-white relative overflow-hidden"
        style={{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-[#0a3832]/85 pointer-events-none" />
        
        {/* Top Logo */}
        <div className="flex items-center gap-3 z-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/20 shadow-xs">
            <Icon name="Coins" size={20} weight="fill" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white m-0 leading-none">KeuanganKu</h2>
            <span className="text-[10px] text-teal-300/70 font-medium tracking-wider uppercase">Workspace Finansial</span>
          </div>
        </div>

        {/* Brand message & Features */}
        <div className="my-auto space-y-8 max-w-lg z-10">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight m-0">
            Kendalikan Masa Depan <span className="text-teal-300">Keuangan</span> Anda.
          </h1>

          <div className="space-y-4 pt-2">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-400/15 text-teal-300 border border-teal-400/20">
                  <Icon name={f.icon} size={16} weight="bold" />
                </div>
                <span className="text-xs font-medium text-zinc-200">{f.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial Box */}
        <div className="z-10 bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xs space-y-3 max-w-md">
          <p className="text-xs text-zinc-200 leading-relaxed m-0 font-normal italic">
            "KeuanganKu membantu saya merencanakan anggaran bulanan dengan presisi dan melihat arus kas tanpa ribet."
          </p>
          <div className="flex items-center gap-3 pt-1">
            <div className="h-8 w-8 rounded-full bg-teal-800/60 flex items-center justify-center text-xs font-bold text-teal-200 uppercase border border-teal-600/30">
              AS
            </div>
            <div>
              <h4 className="text-xs font-bold text-white m-0">Aris Setiawan</h4>
              <p className="text-[10px] text-teal-300/80 uppercase tracking-wider m-0 font-medium">Pengguna Aktif</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Register Form */}
      <div className="flex w-full md:w-[52%] items-center justify-center p-6 sm:p-12 relative overflow-hidden">
        <div className="w-full max-w-[400px] space-y-6 z-10">
          
          {/* Card Wrapper */}
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-7 sm:p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 m-0">
                Buat Akun Baru
              </h1>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 m-0">
                Lengkapi data diri untuk memulai pengelolaan keuangan
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-5 flex items-center gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                <Icon name="WarningCircle" size={18} weight="fill" className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div className="space-y-1">
                <label htmlFor="register-name" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="User" size={16} />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="register-email" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Alamat Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Envelope" size={16} />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label htmlFor="register-password" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Lock" size={16} />
                  </span>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-10 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    <Icon name={showPassword ? 'EyeClosed' : 'Eye'} size={16} />
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label htmlFor="register-confirm-password" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400 pointer-events-none">
                    <Icon name="Lock" size={16} />
                  </span>
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-10 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                    aria-label={showConfirmPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    <Icon name={showConfirmPassword ? 'EyeClosed' : 'Eye'} size={16} />
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-xs font-bold text-white uppercase tracking-wider transition-all hover:bg-brand-600 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 mt-3 shadow-xs"
              >
                {loading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <span>Daftar Sekarang</span>
                )}
              </button>
            </form>
          </div>

          {/* Footer Navigation */}
          <div className="text-center space-y-3">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Sudah memiliki akun?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                Masuk akun
              </Link>
            </p>
            <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest">
              © 2026 KEUANGANKU • AMAN & PRIVAT
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Register;

