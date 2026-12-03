import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles, UserPlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CustomerAuthPage: React.FC<{ initialMode?: 'login' | 'register' }> = ({
  initialMode = 'login',
}) => {
  const navigate = useNavigate();
  const { loginCustomerDemo, registerCustomerDemo, isCustomerLoggedIn, showToast } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('budi.demo@example.com');
  const [phone, setPhone] = useState('081234567890');
  const [password, setPassword] = useState('password-demo');

  if (isCustomerLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Anda Sudah Masuk</h1>
        <p className="text-sm text-zinc-600">
          Kelola profil, alamat pengiriman, dan riwayat pesanan di halaman Akun.
        </p>
        <Link
          to="/account"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-5 py-3 text-sm font-bold"
        >
          Buka Akun Saya
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      if (!email.trim() || !password.trim()) {
        showToast('Isi email dan kata sandi.', 'error');
        return;
      }
      loginCustomerDemo();
      navigate('/account');
      return;
    }

    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      showToast('Lengkapi semua field pendaftaran.', 'error');
      return;
    }
    registerCustomerDemo(name.trim(), email.trim(), phone.trim());
    navigate('/account');
  };

  return (
    <div className="max-w-md mx-auto px-3 sm:px-6 py-8 sm:py-12">
      <div className="rounded-2xl bg-white border border-zinc-200 p-6 shadow-xs space-y-5">
        <div className="flex rounded-xl bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#111318] shadow-xs' : 'text-zinc-500'
            }`}
          >
            Masuk Pelanggan
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#111318] shadow-xs' : 'text-zinc-500'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        <div>
          <h1 className="font-display text-xl font-extrabold text-[#111318]">
            {mode === 'login' ? 'Masuk ke Akun Pelanggan' : 'Daftar Akun Pelanggan'}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Tidak wajib login untuk melihat katalog atau checkout sebagai Guest.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Nomor HP</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kata Sandi</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#111318] hover:bg-[#EA580C] text-white py-3 text-sm font-bold cursor-pointer transition-colors"
          >
            {mode === 'login' ? (
              <>
                <LogIn className="w-4 h-4" /> Masuk
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" /> Buat Akun
              </>
            )}
          </button>
        </form>

        <div className="pt-3 border-t border-zinc-100 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              loginCustomerDemo();
              navigate('/account');
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-50 border border-orange-200 hover:bg-orange-100 text-[#C2410C] py-2.5 text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> 1-Klik Masuk Akun Demo (Budi Santoso)
          </button>

          <Link
            to="/checkout"
            className="block text-center text-xs font-semibold text-zinc-500 hover:text-[#111318]"
          >
            Lanjutkan belanja tanpa akun (Guest Checkout)
          </Link>
        </div>
      </div>
    </div>
  );
};
