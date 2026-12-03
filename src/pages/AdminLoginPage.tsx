import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdminLoggedIn, loginAdminDemo } = useStore();

  const [email, setEmail] = useState('admin@motoparts-demo.local');
  const [password, setPassword] = useState('admin-demo-123');

  if (isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Admin Sudah Masuk</h1>
        <Link
          to="/admin/dashboard"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-6 py-3 text-sm font-bold"
        >
          Buka Dashboard Admin
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdminDemo(email, password)) {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-3 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white border border-zinc-200 p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#111318] text-orange-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#111318]">
              Login Admin Toko (Demo)
            </h1>
            <p className="text-xs text-zinc-500">
              Simulasi antarmuka portal pengelola MotoParts Store
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          Pada versi production Laravel, halaman <code>/admin/*</code> dilindungi autentikasi &amp; middleware otorisasi server-side. Pada pratinjau statis ini Anda dapat langsung masuk untuk menguji semua menu admin di HP.
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Admin</label>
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
            <Lock className="w-4 h-4" /> Masuk Dashboard Admin
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            loginAdminDemo('admin@motoparts-demo.local', 'demo');
            navigate('/admin/dashboard');
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-50 border border-orange-200 text-[#C2410C] py-2.5 text-xs font-bold cursor-pointer"
        >
          <Sparkles className="w-4 h-4" /> 1-Klik Buka Dashboard Admin Demo
        </button>

        <Link
          to="/"
          className="block text-center text-xs font-semibold text-zinc-500 hover:text-[#111318]"
        >
          ← Kembali ke Etalase Toko
        </Link>
      </div>
    </div>
  );
};
