import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, Wrench } from 'lucide-react';
import type { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import {
  formatRupiah,
  getAvailableStock,
  getEffectiveUnitPrice,
  getStockBadgeInfo,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function checkProductFitmentMatch(
  product: Product,
  modelId: string,
  year: string
): 'universal' | 'match' | 'unverified' | 'mismatch' {
  if (!modelId) return 'unverified';
  if (product.isUniversal) return 'universal';
  if (product.fitments.length === 0) return 'unverified';
  const y = year ? Number(year) : undefined;
  const hit = product.fitments.some((f) => {
    if (f.motorcycleModelId !== modelId) return false;
    if (!y) return true;
    return y >= f.yearStart && y <= f.yearEnd;
  });
  return hit ? 'match' : 'mismatch';
}

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { brands, categories, activeGarage, addToCart } = useStore();

  const brand = brands.find((b) => b.id === product.brandId);
  const category = categories.find((c) => c.id === product.categoryId);
  const defaultVariant = product.variants[0];
  const available = product.variants.length
    ? product.variants.reduce((sum, v) => sum + v.stock, 0)
    : getAvailableStock(product);
  const stockBadge = getStockBadgeInfo(available);
  const effectivePrice = getEffectiveUnitPrice(product, defaultVariant);
  const hasPromo = Boolean(product.salePrice && product.salePrice < product.sellingPrice);
  const discountPct = hasPromo
    ? Math.round(((product.sellingPrice - product.salePrice!) / product.sellingPrice) * 100)
    : 0;

  const fitmentStatus = checkProductFitmentMatch(
    product,
    activeGarage.modelId,
    activeGarage.year
  );

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (available <= 0) return;
    if (product.variants.length > 0) {
      const firstAvail = product.variants.find((v) => v.stock > 0);
      if (firstAvail) {
        addToCart(product.id, firstAvail.id, 1);
      }
      return;
    }
    addToCart(product.id, undefined, 1);
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl bg-white border border-zinc-200/90 overflow-hidden shadow-xs hover:shadow-md hover:border-zinc-300 transition-all"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <ProductVisual
          visualKey={product.images[0]?.visualKey ?? 'tools'}
          accentColor={product.images[0]?.accentColor}
          customUrl={product.images[0]?.customUrl}
          alt={product.name}
          className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
          badgeText={brand?.name}
        />

        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1.5 pointer-events-none">
          <div className="flex flex-wrap gap-1">
            {hasPromo && (
              <span className="rounded-md bg-[#DC2626] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
                -{discountPct}%
              </span>
            )}
            <span className="rounded-md bg-black/70 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-100">
              {product.productType === 'original'
                ? 'Original'
                : product.productType === 'universal'
                ? 'Universal'
                : 'Aftermarket'}
            </span>
          </div>
        </div>

        {/* Out of stock overlay */}
        {available <= 0 && (
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] flex items-center justify-center">
            <span className="rounded-full bg-zinc-900/90 border border-white/20 px-3 py-1 text-xs font-bold text-white uppercase tracking-wider">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-3 sm:p-3.5 gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="truncate font-medium">{category?.name ?? 'Sparepart'}</span>
          <span className="font-mono text-[10px] text-zinc-400 shrink-0">{product.sku}</span>
        </div>

        <h3 className="text-sm font-semibold text-[#111318] leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-[#EA580C] transition-colors">
          {product.name}
        </h3>

        {/* Fitment match pill when garage motor is selected */}
        {activeGarage.modelId && (
          <div>
            {fitmentStatus === 'match' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="w-3 h-3" /> Cocok dgn motor Anda
              </span>
            )}
            {fitmentStatus === 'universal' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                <Wrench className="w-3 h-3" /> Universal (Umum)
              </span>
            )}
            {fitmentStatus === 'unverified' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                Kompatibilitas belum tercatat
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-1 flex flex-col gap-2">
          <div>
            {hasPromo && (
              <div className="text-xs text-zinc-400 line-through tabular-nums">
                {formatRupiah(product.sellingPrice + (defaultVariant?.priceDelta ?? 0))}
              </div>
            )}
            <div className="text-base sm:text-lg font-extrabold text-[#111318] tabular-nums leading-tight">
              {formatRupiah(effectivePrice)}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-100">
            <span
              className={`text-[11px] font-semibold ${
                stockBadge.tone === 'available'
                  ? 'text-emerald-700'
                  : stockBadge.tone === 'low'
                  ? 'text-amber-700'
                  : 'text-rose-600'
              }`}
            >
              {stockBadge.label}
            </span>

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={available <= 0}
              className="inline-flex items-center gap-1 rounded-lg bg-[#111318] hover:bg-[#EA580C] disabled:bg-zinc-200 disabled:text-zinc-400 text-white px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              aria-label={`Tambah ${product.name} ke keranjang`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keranjang</span>
              <span className="sm:hidden">+</span>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};
