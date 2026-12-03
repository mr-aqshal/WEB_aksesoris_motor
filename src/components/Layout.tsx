import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bike,
  Home,
  LayoutGrid,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  Wrench,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GarageSelectorModal } from './GarageSelectorModal';
import { ToastHost } from './ToastHost';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    storeSettings,
    cartItemCount,
    activeGarage,
    motorcycleModels,
    motorcycleBrands,
    isCustomerLoggedIn,
    isAdminLoggedIn,
    resetDemoData,
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [garageOpen, setGarageOpen] = useState(false);

  const selectedModel = motorcycleModels.find((m) => m.id === activeGarage.modelId);
  const selectedBrand = motorcycleBrands.find((b) => b.id === activeGarage.brandId);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111318]">
      {/* Preview Mode Strip */}
      <div className="bg-[#1B1F27] text-zinc-300 border-b border-white/10 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span>
              <strong className="text-white">Pratinjau Front-End</strong> · Simulasi katalog, Biteship &amp; Midtrans (tanpa backend live)
            </span>
          </span>
          <div className="flex items-center gap-3">
            <Link
              to="/orders/track"
              className="hover:text-white underline underline-offset-2"
            >
              Lacak Pesanan
            </Link>
            <Link
              to={isAdminLoggedIn ? '/admin/dashboard' : '/admin/login'}
              className="inline-flex items-center gap-1 font-semibold text-orange-400 hover:text-orange-300"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {isAdminLoggedIn ? 'Panel Admin' : 'Admin Demo'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      {!isAdminRoute && (
        <header className="sticky top-0 z-40 bg-[#111318] text-white shadow-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
            <div className="flex items-center gap-2.5 sm:gap-4">
              {/* Brand Logo */}
              <Link to="/" className="flex items-center gap-2 shrink-0 group">
                <div className="w-9 h-9 rounded-xl bg-[#EA580C] flex items-center justify-center shadow-sm group-hover:bg-[#C2410C] transition-colors">
                  <Wrench className="w-5 h-5 text-white" />
                </div>
                <div className="hidden xs:block sm:block">
                  <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white block leading-none">
                    {storeSettings.storeName}
                  </span>
                  <span className="text-[10px] text-zinc-400 tracking-wider uppercase">
                    Sparepart &amp; Aksesori
                  </span>
                </div>
              </Link>

              {/* Desktop Search */}
              <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kampas rem, oli matic, SKU, atau nomor part..."
                    className="w-full rounded-xl bg-[#1F2430] border border-white/10 pl-10 pr-24 py-2.5 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#EA580C]"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    Cari
                  </button>
                </div>
              </form>

              {/* Right Quick Actions */}
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setGarageOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedModel
                      ? 'bg-[#EA580C]/20 border-[#EA580C] text-orange-200'
                      : 'bg-[#1F2430] border-white/10 text-zinc-200 hover:border-white/25'
                  }`}
                >
                  <Bike className="w-4 h-4 text-[#EA580C] shrink-0" />
                  <span className="max-w-[110px] sm:max-w-[170px] truncate">
                    {selectedModel
                      ? `${selectedBrand?.name ?? ''} ${selectedModel.name}`
                      : 'Pilih Motor'}
                  </span>
                </button>

                <Link
                  to={isCustomerLoggedIn ? '/account' : '/login'}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#1F2430] border border-white/10 hover:border-white/25 px-3 py-2 text-xs font-semibold text-zinc-200"
                >
                  <User className="w-4 h-4" />
                  <span>{isCustomerLoggedIn ? 'Akun Saya' : 'Masuk'}</span>
                </Link>

                <Link
                  to="/cart"
                  aria-label="Buka keranjang belanja"
                  className="relative inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] px-3 py-2 text-xs font-bold text-white transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">Keranjang</span>
                  {cartItemCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-[#111318] text-white text-[11px] font-extrabold tabular-nums">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              </div>
            </div>

            {/* Mobile Search Row */}
            <form onSubmit={handleSearchSubmit} className="mt-2.5 md:hidden">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari sparepart, SKU, atau nomor part..."
                  className="w-full rounded-xl bg-[#1F2430] border border-white/10 pl-9 pr-16 py-2.5 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#EA580C]"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#EA580C] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Cari
                </button>
              </div>
            </form>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${!isAdminRoute ? 'pb-24 md:pb-10' : 'pb-10'}`}>
        {children}
      </main>

      {/* Storefront Footer */}
      {!isAdminRoute && (
        <footer className="bg-[#111318] text-zinc-300 border-t border-zinc-800 pb-20 md:pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#EA580C] flex items-center justify-center">
                  <Wrench className="w-4 h-4 text-white" />
                </div>
                <span className="font-display font-bold text-white text-base">
                  {storeSettings.storeName}
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {storeSettings.tagline}. Single-vendor e-commerce sparepart &amp; aksesori sepeda motor.
              </p>
              <p className="text-[11px] text-zinc-500">
                Asal Pengiriman: {storeSettings.originDistrict}, {storeSettings.originCity}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Belanja &amp; Layanan
              </h3>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li>
                  <Link to="/products" className="hover:text-white">
                    Semua Katalog Produk
                  </Link>
                </li>
                <li>
                  <Link to="/orders/track" className="hover:text-white">
                    Lacak Pesanan (Guest)
                  </Link>
                </li>
                <li>
                  <Link to="/policies/cara-pemesanan" className="hover:text-white">
                    Cara Pemesanan
                  </Link>
                </li>
                <li>
                  <Link to="/policies/pengiriman" className="hover:text-white">
                    Kebijakan Pengiriman
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Informasi Toko
              </h3>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li>
                  <Link to="/about" className="hover:text-white">
                    Tentang Toko
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white">
                    Kontak &amp; Bantuan
                  </Link>
                </li>
                <li>
                  <Link to="/policies/retur" className="hover:text-white">
                    Kebijakan Retur &amp; Penukaran
                  </Link>
                </li>
                <li>
                  <Link to="/policies/syarat-ketentuan" className="hover:text-white">
                    Syarat &amp; Ketentuan
                  </Link>
                </li>
                <li>
                  <Link to="/policies/privasi" className="hover:text-white">
                    Kebijakan Privasi
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Kontak &amp; Kontrol Demo
              </h3>
              <div className="text-xs text-zinc-400 space-y-1">
                <p>WhatsApp: {storeSettings.whatsapp}</p>
                <p>Email: {storeSettings.email}</p>
                <p>{storeSettings.operatingHours}</p>
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                <Link
                  to={isAdminLoggedIn ? '/admin/dashboard' : '/admin/login'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-orange-400" /> Panel Admin
                </Link>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Data Demo
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800/80 py-4 text-center text-[11px] text-zinc-500 px-4">
            MotoParts Store Front-End Preview · Seluruh harga, stok, tarif Biteship &amp; Midtrans Snap pada pratinjau ini adalah simulasi sebelum integrasi backend Laravel.
          </div>
        </footer>
      )}

      {/* Mobile Bottom Navigation Bar (single-thumb friendly) */}
      {!isAdminRoute && (
        <nav
          aria-label="Navigasi utama mobile"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        >
          <div className="grid grid-cols-5 h-15">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-[#EA580C] font-bold' : 'text-zinc-500'
                }`
              }
            >
              <Home className="w-5 h-5" />
              <span>Beranda</span>
            </NavLink>

            <NavLink
              to="/products"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-[#EA580C] font-bold' : 'text-zinc-500'
                }`
              }
            >
              <LayoutGrid className="w-5 h-5" />
              <span>Katalog</span>
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-[#EA580C] font-bold' : 'text-zinc-500'
                }`
              }
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EA580C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <span>Keranjang</span>
            </NavLink>

            <NavLink
              to="/orders/track"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-[#EA580C] font-bold' : 'text-zinc-500'
                }`
              }
            >
              <PackageSearch className="w-5 h-5" />
              <span>Lacak</span>
            </NavLink>

            <NavLink
              to={isCustomerLoggedIn ? '/account' : '/login'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-[#EA580C] font-bold' : 'text-zinc-500'
                }`
              }
            >
              <User className="w-5 h-5" />
              <span>{isCustomerLoggedIn ? 'Akun' : 'Masuk'}</span>
            </NavLink>
          </div>
        </nav>
      )}

      <GarageSelectorModal open={garageOpen} onClose={() => setGarageOpen(false)} />
      <ToastHost />
    </div>
  );
};
