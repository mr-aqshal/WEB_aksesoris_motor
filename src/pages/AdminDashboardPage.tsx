import React from 'react';
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bike,
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Truck,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminOverview } from './admin/AdminOverview';
import {
  AdminBrandsView,
  AdminCategoriesView,
  AdminMotorcyclesView,
  AdminProductsView,
} from './admin/AdminCatalogViews';
import {
  AdminInventoryView,
  AdminOrdersView,
  AdminShipmentsView,
} from './admin/AdminOperationsViews';
import { AdminSettingsView } from './admin/AdminSettingsView';

const ADMIN_MENU = [
  { to: '/admin/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/categories', label: 'Kategori', icon: FolderTree },
  { to: '/admin/brands', label: 'Merek', icon: Award },
  { to: '/admin/motorcycles', label: 'Motor & Fitment', icon: Bike },
  { to: '/admin/inventory', label: 'Stok / Inventori', icon: Boxes },
  { to: '/admin/orders', label: 'Pesanan', icon: ShoppingBag },
  { to: '/admin/shipments', label: 'Pengiriman', icon: Truck },
  { to: '/admin/settings', label: 'Promo & Pengaturan', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const { isAdminLoggedIn, logoutAdmin, storeSettings } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  const path = location.pathname;

  const renderView = () => {
    if (path.startsWith('/admin/products')) return <AdminProductsView />;
    if (path.startsWith('/admin/categories')) return <AdminCategoriesView />;
    if (path.startsWith('/admin/brands')) return <AdminBrandsView />;
    if (path.startsWith('/admin/motorcycles')) return <AdminMotorcyclesView />;
    if (path.startsWith('/admin/inventory')) return <AdminInventoryView />;
    if (path.startsWith('/admin/orders')) return <AdminOrdersView />;
    if (path.startsWith('/admin/shipments')) return <AdminShipmentsView />;
    if (path.startsWith('/admin/settings')) return <AdminSettingsView />;
    return <AdminOverview />;
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      {/* Top Bar */}
      <header className="bg-[#111318] text-white border-b border-zinc-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EA580C] flex items-center justify-center">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-sm block leading-none">
                {storeSettings.storeName} · Admin
              </span>
              <span className="text-[10px] text-zinc-400">Panel Pengelola Demo</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Lihat Toko
            </Link>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                navigate('/admin/login');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Scrollable Admin Nav */}
        <nav className="lg:hidden flex gap-1.5 overflow-x-auto no-scrollbar px-3 pb-2.5">
          {ADMIN_MENU.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    isActive ? 'bg-[#EA580C] text-white' : 'bg-[#1F2430] text-zinc-300'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl bg-white border border-zinc-200 p-3 space-y-1 sticky top-20">
          {ADMIN_MENU.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#111318] text-white'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-[#EA580C]" />
                {item.label}
              </NavLink>
            );
          })}
        </aside>

        <section className="lg:col-span-9 min-w-0">{renderView()}</section>
      </div>
    </div>
  );
};
