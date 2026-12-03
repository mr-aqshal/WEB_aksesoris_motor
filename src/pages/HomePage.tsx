import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const {
    categories,
    products,
    storeSettings,
    motorcycleBrands,
    motorcycleModels,
    activeGarage,
    setActiveGarage,
    showToast,
  } = useStore();

  const navigate = useNavigate();
  const activeBanners = storeSettings.banners.filter((b) => b.isActive);
  const [bannerIndex, setBannerIndex] = useState(0);

  // Quick fitment widget state
  const [quickBrandId, setQuickBrandId] = useState(activeGarage.brandId);
  const [quickModelId, setQuickModelId] = useState(activeGarage.modelId);
  const [quickYear, setQuickYear] = useState(activeGarage.year);

  const modelsForQuickBrand = useMemo(
    () => motorcycleModels.filter((m) => !quickBrandId || m.brandId === quickBrandId),
    [motorcycleModels, quickBrandId]
  );

  const selectedQuickModel = motorcycleModels.find((m) => m.id === quickModelId);

  const yearOptions = useMemo(() => {
    if (!selectedQuickModel) return [];
    const list: number[] = [];
    for (let y = selectedQuickModel.yearEnd; y >= selectedQuickModel.yearStart; y -= 1) {
      list.push(y);
    }
    return list;
  }, [selectedQuickModel]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);

  const promoProducts = useMemo(
    () => activeProducts.filter((p) => p.salePrice && p.salePrice < p.sellingPrice).slice(0, 4),
    [activeProducts]
  );

  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.isFeatured).slice(0, 8),
    [activeProducts]
  );

  const newestProducts = useMemo(
    () =>
      [...activeProducts]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    [activeProducts]
  );

  const currentBanner = activeBanners[bannerIndex % Math.max(1, activeBanners.length)];

  const handleQuickFitmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickModelId) {
      showToast('Pilih model motor terlebih dahulu untuk menyaring katalog.', 'info');
      return;
    }
    const model = motorcycleModels.find((m) => m.id === quickModelId);
    setActiveGarage({
      brandId: model?.brandId ?? quickBrandId,
      modelId: quickModelId,
      year: quickYear,
    });
    navigate('/products?fitment=1');
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Banner & Quick Fitment Finder */}
      <section className="bg-[#111318] text-white border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Promo Banner */}
          {currentBanner && (
            <div
              className={`lg:col-span-8 relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[230px] sm:min-h-[270px] overflow-hidden border ${
                currentBanner.theme === 'accent'
                  ? 'bg-gradient-to-br from-[#C2410C] via-[#EA580C] to-[#9A3412] border-orange-400/30'
                  : currentBanner.theme === 'steel'
                  ? 'bg-gradient-to-br from-[#1E2430] via-[#171B24] to-[#0F1115] border-zinc-700'
                  : 'bg-gradient-to-br from-[#1B1F27] via-[#14171D] to-[#0D0F13] border-zinc-800'
              }`}
            >
              <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl pointer-events-none" />
              <div className="relative z-10 max-w-xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 border border-white/15 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-orange-200">
                  <Sparkles className="w-3.5 h-3.5" /> {currentBanner.badge}
                </span>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight">
                  {currentBanner.title}
                </h1>
                <p className="text-sm sm:text-base text-zinc-200/90 leading-relaxed">
                  {currentBanner.subtitle}
                </p>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between gap-4">
                <Link
                  to={currentBanner.targetPath}
                  className="inline-flex items-center gap-2 rounded-xl bg-white text-[#111318] hover:bg-orange-50 px-4 py-2.5 text-sm font-bold shadow-sm transition-colors"
                >
                  {currentBanner.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {activeBanners.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerIndex(
                          (prev) => (prev - 1 + activeBanners.length) % activeBanners.length
                        )
                      }
                      aria-label="Banner sebelumnya"
                      className="p-2 rounded-lg bg-black/35 hover:bg-black/55 border border-white/15 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex gap-1.5">
                      {activeBanners.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBannerIndex(idx)}
                          aria-label={`Banner ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === bannerIndex % activeBanners.length
                              ? 'w-6 bg-white'
                              : 'w-2 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setBannerIndex((prev) => (prev + 1) % activeBanners.length)}
                      aria-label="Banner berikutnya"
                      className="p-2 rounded-lg bg-black/35 hover:bg-black/55 border border-white/15 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Motorcycle Fitment Widget */}
          <form
            onSubmit={handleQuickFitmentSubmit}
            className="lg:col-span-4 rounded-2xl bg-[#1B1F27] border border-zinc-800 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Bike className="w-4 h-4" /> Pencari Kompatibilitas
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                Cari Part Sesuai Motor Kamu
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Data kecocokan berasal langsung dari daftar motor yang didaftarkan toko.
              </p>
            </div>

            <div className="space-y-2.5">
              <select
                aria-label="Merek motor"
                value={quickBrandId}
                onChange={(e) => {
                  setQuickBrandId(e.target.value);
                  setQuickModelId('');
                  setQuickYear('');
                }}
                className="w-full rounded-xl bg-[#111318] border border-zinc-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#EA580C]"
              >
                <option value="">Semua Merek Motor</option>
                {motorcycleBrands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Model motor"
                value={quickModelId}
                onChange={(e) => {
                  const id = e.target.value;
                  setQuickModelId(id);
                  setQuickYear('');
                  const found = motorcycleModels.find((m) => m.id === id);
                  if (found) setQuickBrandId(found.brandId);
                }}
                className="w-full rounded-xl bg-[#111318] border border-zinc-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#EA580C]"
              >
                <option value="">Pilih Model Motor...</option>
                {modelsForQuickBrand.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.yearStart}–{m.yearEnd})
                  </option>
                ))}
              </select>

              <select
                aria-label="Tahun motor"
                value={quickYear}
                disabled={!selectedQuickModel}
                onChange={(e) => setQuickYear(e.target.value)}
                className="w-full rounded-xl bg-[#111318] border border-zinc-700 disabled:opacity-50 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#EA580C]"
              >
                <option value="">Semua Tahun Produksi</option>
                {yearOptions.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white py-3 text-sm font-bold transition-colors cursor-pointer"
            >
              Temukan Sparepart Cocok
            </button>
          </form>
        </div>
      </section>

      {/* Categories Navigation */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111318]">
              Kategori Sparepart &amp; Aksesori
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500">
              10 kategori utama yang dapat dikelola penuh oleh admin
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1"
          >
            Semua Produk <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {activeCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group flex items-center sm:flex-col sm:text-center gap-3 sm:gap-2 rounded-2xl bg-white border border-zinc-200 p-3 sm:p-4 hover:border-[#EA580C] hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] group-hover:bg-[#EA580C] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <CategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#111318] leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Produk Promo */}
      {promoProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111318]">
                  Produk Promo
                </h2>
                <p className="text-xs text-zinc-500">Harga khusus untuk servis &amp; upgrade harian</p>
              </div>
            </div>
            <Link
              to="/products?promo=1"
              className="text-xs sm:text-sm font-bold text-[#EA580C] hover:underline"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {promoProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Produk Pilihan */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111318]">
              Produk Pilihan Toko
            </h2>
            <p className="text-xs text-zinc-500">Sparepart fast-moving paling sering dicari pemilik motor</p>
          </div>
          <Link
            to="/products?sort=bestseller"
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:underline"
          >
            Terlaris
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Produk Terbaru */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111318]">
              Produk Terbaru
            </h2>
            <p className="text-xs text-zinc-500">Item terbaru yang baru masuk etalase</p>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-xs sm:text-sm font-bold text-[#EA580C] hover:underline"
          >
            Buka Katalog
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {newestProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Store Highlights */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-zinc-200 p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#111318]">Ongkir Multi-Kurir Terukur</h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Total berat gram dihitung otomatis untuk estimasi tarif kurir (simulasi Biteship API).
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-zinc-200 p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#111318]">Pembayaran QRIS, VA &amp; E-Wallet</h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Checkout langsung sebagai Guest atau Akun Pelanggan dengan simulasi alur Midtrans Snap.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-zinc-200 p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#111318]">Pelacakan Order &amp; Resi Mandiri</h3>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Status order, pembayaran, dan pengiriman terpisah jelas dan bisa dicek lewat kode pesanan.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
