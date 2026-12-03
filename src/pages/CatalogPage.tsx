import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Bike,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard, checkProductFitmentMatch } from '../components/ProductCard';
import { getAvailableStock, getEffectiveUnitPrice } from '../utils/format';
import type { ProductType } from '../types/store';

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'bestseller';
type StockFilter = 'all' | 'in_stock' | 'low_stock';

export const CatalogPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialPromo = searchParams.get('promo') === '1';
  const initialSort = (searchParams.get('sort') as SortOption) || 'newest';

  const {
    products,
    categories,
    brands,
    motorcycleBrands,
    motorcycleModels,
    activeGarage,
    setActiveGarage,
    clearGarage,
  } = useStore();

  const currentCategory = categories.find((c) => c.slug === slug);

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    currentCategory?.id ?? ''
  );
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const [selectedType, setSelectedType] = useState<ProductType | ''>('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [promoOnly, setPromoOnly] = useState(initialPromo);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyGarageMatch, setOnlyGarageMatch] = useState(Boolean(activeGarage.modelId));
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [visibleCount, setVisibleCount] = useState(8);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync slug param when navigating between /categories/:slug and /products
  const effectiveCategoryId = currentCategory ? currentCategory.id : selectedCategoryId;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (effectiveCategoryId && p.categoryId !== effectiveCategoryId) return false;
      if (selectedBrandId && p.brandId !== selectedBrandId) return false;
      if (selectedType && p.productType !== selectedType) return false;
      if (promoOnly && !(p.salePrice && p.salePrice < p.sellingPrice)) return false;

      const unitPrice = getEffectiveUnitPrice(p, p.variants[0]);
      if (unitPrice < min || unitPrice > max) return false;

      const avail = p.variants.length
        ? p.variants.reduce((s, v) => s + v.stock, 0)
        : getAvailableStock(p);

      if (stockFilter === 'in_stock' && avail <= 0) return false;
      if (stockFilter === 'low_stock' && (avail <= 0 || avail > 5)) return false;

      if (onlyGarageMatch && activeGarage.modelId) {
        const match = checkProductFitmentMatch(p, activeGarage.modelId, activeGarage.year);
        if (match !== 'match' && match !== 'universal') return false;
      }

      if (q) {
        const brandName = brands.find((b) => b.id === p.brandId)?.name.toLowerCase() ?? '';
        const catName = categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() ?? '';
        const hay = `${p.name} ${p.sku} ${p.partNumber ?? ''} ${brandName} ${catName} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return getEffectiveUnitPrice(a, a.variants[0]) - getEffectiveUnitPrice(b, b.variants[0]);
      }
      if (sortBy === 'price_desc') {
        return getEffectiveUnitPrice(b, b.variants[0]) - getEffectiveUnitPrice(a, a.variants[0]);
      }
      if (sortBy === 'bestseller') {
        return b.soldCount - a.soldCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    products,
    query,
    effectiveCategoryId,
    selectedBrandId,
    selectedType,
    promoOnly,
    minPrice,
    maxPrice,
    stockFilter,
    onlyGarageMatch,
    activeGarage,
    sortBy,
    brands,
    categories,
  ]);

  const activeModel = motorcycleModels.find((m) => m.id === activeGarage.modelId);
  const activeBrand = motorcycleBrands.find((b) => b.id === activeGarage.brandId);

  const resetAllFilters = () => {
    setQuery('');
    setSelectedCategoryId('');
    setSelectedBrandId('');
    setSelectedType('');
    setStockFilter('all');
    setPromoOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setOnlyGarageMatch(false);
    clearGarage();
  };

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* Garage Fitment Filter */}
      <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-[#111318] flex items-center gap-1.5">
            <Bike className="w-4 h-4 text-[#EA580C]" /> Kompatibilitas Motor
          </span>
          {activeGarage.modelId && (
            <button
              type="button"
              onClick={() => {
                clearGarage();
                setOnlyGarageMatch(false);
              }}
              className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Hapus
            </button>
          )}
        </div>

        <select
          aria-label="Filter model motor"
          value={activeGarage.modelId}
          onChange={(e) => {
            const id = e.target.value;
            const mod = motorcycleModels.find((m) => m.id === id);
            setActiveGarage({
              brandId: mod?.brandId ?? '',
              modelId: id,
              year: '',
            });
            setOnlyGarageMatch(Boolean(id));
          }}
          className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-[#111318]"
        >
          <option value="">-- Semua Motor --</option>
          {motorcycleModels.map((m) => {
            const mb = motorcycleBrands.find((b) => b.id === m.brandId);
            return (
              <option key={m.id} value={m.id}>
                {mb?.name} {m.name}
              </option>
            );
          })}
        </select>

        {activeGarage.modelId && (
          <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyGarageMatch}
              onChange={(e) => setOnlyGarageMatch(e.target.checked)}
              className="rounded accent-[#EA580C]"
            />
            Hanya tampilkan yang cocok / universal
          </label>
        )}
      </div>

      {/* Category Filter */}
      {!currentCategory && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
            Kategori
          </label>
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Semua Kategori</option>
            {categories
              .filter((c) => c.isActive)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Brand Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
          Merek Produk
        </label>
        <select
          value={selectedBrandId}
          onChange={(e) => setSelectedBrandId(e.target.value)}
          className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Semua Merek</option>
          {brands
            .filter((b) => b.isActive)
            .map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
        </select>
      </div>

      {/* Product Type */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
          Tipe Produk
        </label>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { val: '', label: 'Semua' },
              { val: 'original', label: 'Original' },
              { val: 'aftermarket', label: 'Aftermarket' },
              { val: 'universal', label: 'Universal' },
            ] as const
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setSelectedType(item.val)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                selectedType === item.val
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Availability */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
          Ketersediaan Stok
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { val: 'all', label: 'Semua Status Stok' },
            { val: 'in_stock', label: 'Hanya Stok Tersedia' },
            { val: 'low_stock', label: 'Stok Terbatas (1–5)' },
          ].map((opt) => (
            <label key={opt.val} className="flex items-center gap-2 cursor-pointer text-zinc-700">
              <input
                type="radio"
                name="stockFilter"
                checked={stockFilter === opt.val}
                onChange={() => setStockFilter(opt.val as StockFilter)}
                className="accent-[#EA580C]"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
          Rentang Harga (Rp)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Maks"
            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Promo Toggle */}
      <label className="flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={promoOnly}
          onChange={(e) => setPromoOnly(e.target.checked)}
          className="rounded accent-[#EA580C]"
        />
        Tampilkan produk promo saja
      </label>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Reset Semua Filter
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7">
      {/* Header Banner */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <nav className="text-xs text-zinc-500 mb-1 flex items-center gap-1.5">
            <Link to="/" className="hover:text-[#EA580C]">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-zinc-800 font-medium">
              {currentCategory ? currentCategory.name : initialQuery ? `Cari: "${initialQuery}"` : 'Katalog Produk'}
            </span>
          </nav>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111318]">
            {currentCategory ? currentCategory.name : 'Katalog Sparepart & Aksesori'}
          </h1>
          {currentCategory && (
            <p className="text-sm text-zinc-500 mt-0.5">{currentCategory.description}</p>
          )}
        </div>

        <div className="text-xs font-medium text-zinc-500">
          Menampilkan <strong className="text-[#111318]">{filteredProducts.length}</strong> produk
        </div>
      </div>

      {/* Active Garage Pill */}
      {activeModel && (
        <div className="mb-4 rounded-xl bg-orange-50 border border-orange-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#9A3412] font-semibold">
            <Bike className="w-4 h-4 text-[#EA580C]" />
            <span>
              Motor aktif: {activeBrand?.name} {activeModel.name}
              {activeGarage.year ? ` (${activeGarage.year})` : ''}
            </span>
          </div>
          <label className="flex items-center gap-2 text-zinc-700 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={onlyGarageMatch}
              onChange={(e) => setOnlyGarageMatch(e.target.checked)}
              className="accent-[#EA580C]"
            />
            Saring yang cocok saja
          </label>
        </div>
      )}

      {/* Search + Sort + Mobile Filter Button */}
      <div className="mb-5 flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter nama, SKU, merek, atau nomor part..."
            className="w-full rounded-xl bg-white border border-zinc-300 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-zinc-300 px-3.5 py-2.5 text-xs font-bold text-[#111318]"
          >
            <Filter className="w-4 h-4 text-[#EA580C]" /> Filter
          </button>

          <div className="flex-1 sm:flex-initial inline-flex items-center gap-1.5 rounded-xl bg-white border border-zinc-300 px-3 py-2">
            <SlidersHorizontal className="w-4 h-4 text-zinc-500 shrink-0" />
            <select
              aria-label="Urutkan produk"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-[#111318] focus:outline-none w-full"
            >
              <option value="newest">Terbaru</option>
              <option value="bestseller">Terlaris</option>
              <option value="price_asc">Harga Termurah</option>
              <option value="price_desc">Harga Termahal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid with Desktop Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl bg-white border border-zinc-200 p-4 sticky top-20">
          <h2 className="font-display font-bold text-sm text-[#111318] mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#EA580C]" /> Filter Katalog
          </h2>
          {renderFilterControls()}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-zinc-200 p-8 sm:p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#111318]">
                Tidak ada produk yang sesuai filter
              </p>
              <p className="text-sm text-zinc-500 max-w-md mx-auto">
                Coba ubah kata kunci pencarian, nonaktifkan saringan motor sementara, atau reset filter katalog.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] text-white px-4 py-2.5 text-sm font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Reset Filter
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {filteredProducts.slice(0, visibleCount).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 8)}
                    className="rounded-xl bg-white border border-zinc-300 hover:border-[#EA580C] px-6 py-3 text-sm font-bold text-[#111318] shadow-xs cursor-pointer"
                  >
                    Muat Lebih Banyak ({filteredProducts.length - visibleCount} lagi)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-h-[85vh] rounded-t-3xl bg-white flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
              <span className="font-display font-bold text-base">Filter Katalog</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">{renderFilterControls()}</div>
            <div className="p-4 border-t border-zinc-200 bg-zinc-50">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full rounded-xl bg-[#EA580C] text-white py-3 text-sm font-bold"
              >
                Terapkan ({filteredProducts.length} produk)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
