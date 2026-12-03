import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Wrench,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard, checkProductFitmentMatch } from '../components/ProductCard';
import {
  formatRupiah,
  formatWeight,
  getAvailableStock,
  getEffectiveUnitPrice,
  getStockBadgeInfo,
} from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const {
    products,
    categories,
    brands,
    motorcycleBrands,
    motorcycleModels,
    activeGarage,
    addToCart,
  } = useStore();

  const product = products.find((p) => p.slug === slug);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id ?? ''
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const activeVariant = useMemo(() => {
    if (!product) return undefined;
    return product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  }, [product, selectedVariantId]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.isActive && p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Produk Tidak Ditemukan</h1>
        <p className="text-sm text-zinc-500">
          Slug produk tidak ditemukan atau item sudah diarsipkan.
        </p>
        <Link
          to="/products"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-5 py-2.5 text-sm font-bold"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const availableStock = getAvailableStock(product, activeVariant);
  const stockBadge = getStockBadgeInfo(availableStock);
  const unitPrice = getEffectiveUnitPrice(product, activeVariant);
  const hasPromo = Boolean(product.salePrice && product.salePrice < product.sellingPrice);
  const originalPrice = product.sellingPrice + (activeVariant?.priceDelta ?? 0);

  const fitmentStatus = checkProductFitmentMatch(
    product,
    activeGarage.modelId,
    activeGarage.year
  );
  const activeGarageModel = motorcycleModels.find((m) => m.id === activeGarage.modelId);

  const activeImage = product.images[activeImageIdx] ?? product.images[0];
  const displaySku = activeVariant ? `${product.sku}-${activeVariant.skuSuffix}` : product.sku;

  const handleAddToCart = () => {
    const ok = addToCart(product.id, activeVariant?.id, quantity);
    return ok;
  };

  const handleBuyNow = () => {
    const ok = addToCart(product.id, activeVariant?.id, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-zinc-500 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-[#EA580C]">
          Beranda
        </Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/categories/${category.slug}`} className="hover:text-[#EA580C]">
              {category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-zinc-800 font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left: Photo Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden border border-zinc-200 bg-white shadow-xs">
            <ProductVisual
              visualKey={activeImage?.visualKey ?? 'tools'}
              accentColor={activeImage?.accentColor}
              customUrl={activeImage?.customUrl}
              alt={product.name}
              badgeText={activeImage?.label}
              className="w-full h-full"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    idx === activeImageIdx
                      ? 'border-[#EA580C] ring-2 ring-[#EA580C]/20'
                      : 'border-zinc-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductVisual
                    visualKey={img.visualKey}
                    accentColor={img.accentColor}
                    customUrl={img.customUrl}
                    alt={img.label}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#111318] text-white px-2.5 py-1 font-bold uppercase tracking-wide">
                {product.productType}
              </span>
              <span className="rounded-md bg-zinc-100 text-zinc-700 px-2.5 py-1 font-semibold">
                Kondisi: {product.condition}
              </span>
              {brand && (
                <span className="rounded-md bg-orange-50 text-[#C2410C] px-2.5 py-1 font-semibold">
                  Merek: {brand.name}
                </span>
              )}
              <span className="font-mono text-zinc-500 ml-auto">SKU: {displaySku}</span>
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111318] leading-snug">
              {product.name}
            </h1>

            {product.partNumber && (
              <p className="text-xs text-zinc-500 font-mono">
                Nomor Part: <span className="text-zinc-800 font-semibold">{product.partNumber}</span>
              </p>
            )}

            {/* Price & Stock */}
            <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-zinc-100">
              <div>
                {hasPromo && (
                  <p className="text-sm text-zinc-400 line-through tabular-nums">
                    {formatRupiah(originalPrice)}
                  </p>
                )}
                <p className="text-2xl sm:text-3xl font-extrabold text-[#EA580C] tabular-nums">
                  {formatRupiah(unitPrice)}
                </p>
              </div>

              <div className="text-right">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                    stockBadge.tone === 'available'
                      ? 'bg-emerald-100 text-emerald-800'
                      : stockBadge.tone === 'low'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {stockBadge.label}
                </span>
                {product.reservedStock > 0 && (
                  <p className="text-[11px] text-zinc-400 mt-1">
                    ({product.reservedStock} unit sedang direservasi checkout lain)
                  </p>
                )}
              </div>
            </div>

            {/* Active Garage Check */}
            {activeGarageModel && (
              <div
                className={`rounded-xl border p-3 text-xs flex items-start gap-2.5 ${
                  fitmentStatus === 'match'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : fitmentStatus === 'universal'
                    ? 'bg-sky-50 border-sky-200 text-sky-800'
                    : fitmentStatus === 'unverified'
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {fitmentStatus === 'match' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : fitmentStatus === 'universal' ? (
                  <Wrench className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div>
                  {fitmentStatus === 'match' && (
                    <p>
                      <strong>Terdaftar cocok</strong> untuk {activeGarageModel.name}
                      {activeGarage.year ? ` (${activeGarage.year})` : ''}. Periksa catatan varian bila ada.
                    </p>
                  )}
                  {fitmentStatus === 'universal' && (
                    <p>
                      Produk bertipe <strong>Universal</strong> — dapat dipakai umum sesuai ukuran/soket motor Anda.
                    </p>
                  )}
                  {fitmentStatus === 'unverified' && (
                    <p>
                      <strong>Data kompatibilitas belum tersedia</strong> dari admin. Jangan berasumsi cocok sebelum memeriksa spesifikasi atau menghubungi admin toko.
                    </p>
                  )}
                  {fitmentStatus === 'mismatch' && (
                    <p>
                      <strong>Tidak tercatat cocok</strong> untuk {activeGarageModel.name}. Lihat tabel kompatibilitas di bawah.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Variants */}
            {product.variants.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
                  Pilih Varian
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const selected = activeVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setQuantity(1);
                        }}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          selected
                            ? 'border-[#EA580C] bg-orange-50 text-[#C2410C] ring-1 ring-[#EA580C]'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        } ${v.stock <= 0 ? 'opacity-50' : ''}`}
                      >
                        {v.name} {v.stock <= 0 ? '(Habis)' : `(${v.stock})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Weight & Dimensions quick specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 flex items-center gap-2">
                <Scale className="w-4 h-4 text-zinc-500 shrink-0" />
                <div>
                  <span className="text-zinc-400 block text-[10px]">Berat Kirim</span>
                  <span className="font-bold text-[#111318]">{formatWeight(product.weightGram)}</span>
                </div>
              </div>
              {product.lengthCm && product.widthCm && product.heightCm && (
                <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-zinc-500 shrink-0" />
                  <div>
                    <span className="text-zinc-400 block text-[10px]">Dimensi Kemasan</span>
                    <span className="font-bold text-[#111318]">
                      {product.lengthCm}×{product.widthCm}×{product.heightCm} cm
                    </span>
                  </div>
                </div>
              )}
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2.5 flex items-center gap-2 col-span-2 sm:col-span-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-zinc-400 block text-[10px]">Terjual (Simulasi)</span>
                  <span className="font-bold text-[#111318]">{product.soldCount} unit</span>
                </div>
              </div>
            </div>

            {/* Quantity + Desktop Purchase Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between sm:justify-start rounded-xl border border-zinc-300 bg-white px-2 py-1.5">
                <button
                  type="button"
                  disabled={quantity <= 1 || availableStock <= 0}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="p-2 rounded-lg text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold text-sm tabular-nums">
                  {availableStock <= 0 ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= availableStock || availableStock <= 0}
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  aria-label="Tambah jumlah"
                  className="p-2 rounded-lg text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="hidden sm:flex flex-1 gap-2.5">
                <button
                  type="button"
                  disabled={availableStock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#111318] bg-white hover:bg-zinc-50 disabled:opacity-40 text-[#111318] py-3 px-4 text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" /> Tambah ke Keranjang
                </button>
                <button
                  type="button"
                  disabled={availableStock <= 0}
                  onClick={handleBuyNow}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:bg-zinc-300 text-white py-3 px-4 text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  <Zap className="w-4 h-4" /> Beli Sekarang
                </button>
              </div>
            </div>
          </div>

          {/* Description, Specs & Warranty */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#111318] mb-2">
                Deskripsi Produk
              </h2>
              <p className="text-sm text-zinc-700 leading-relaxed">{product.description}</p>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-[#111318] mb-2">
                Spesifikasi Teknis
              </h3>
              <dl className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="grid grid-cols-3 bg-white px-3.5 py-2.5 gap-2">
                    <dt className="text-zinc-500 font-medium">{key.replace(/_/g, ' ')}</dt>
                    <dd className="col-span-2 text-[#111318] font-semibold">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 text-xs text-zinc-700">
              <strong className="text-[#111318] block mb-1">Informasi Garansi:</strong>
              {product.warrantyInformation}
            </div>
          </div>

          {/* Compatibility Table */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Bike className="w-5 h-5 text-[#EA580C]" />
              <h2 className="font-display text-base font-bold text-[#111318]">
                Informasi Kompatibilitas Motor
              </h2>
            </div>

            {product.isUniversal ? (
              <p className="text-sm text-sky-800 bg-sky-50 border border-sky-200 rounded-xl p-3.5">
                Produk ini dikategorikan <strong>Universal</strong> (dapat dipakai pada berbagai merek/model motor sesuai spesifikasi ukuran/tegangan).
              </p>
            ) : product.fitments.length === 0 ? (
              <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                Belum ada data kompatibilitas motor yang didaftarkan admin untuk produk ini. Hubungi toko untuk konfirmasi kecocokan sebelum membeli.
              </p>
            ) : (
              <div className="overflow-x-auto border border-zinc-200 rounded-xl">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-zinc-50 text-zinc-600 border-b border-zinc-200">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Merek</th>
                      <th className="px-3.5 py-2.5 font-semibold">Model / Tipe</th>
                      <th className="px-3.5 py-2.5 font-semibold">Tahun</th>
                      <th className="px-3.5 py-2.5 font-semibold">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {product.fitments.map((f, idx) => {
                      const model = motorcycleModels.find((m) => m.id === f.motorcycleModelId);
                      const mBrand = motorcycleBrands.find((b) => b.id === model?.brandId);
                      return (
                        <tr key={`${f.motorcycleModelId}-${idx}`}>
                          <td className="px-3.5 py-2.5 font-semibold">{mBrand?.name ?? '-'}</td>
                          <td className="px-3.5 py-2.5">{model?.name ?? f.motorcycleModelId}</td>
                          <td className="px-3.5 py-2.5 tabular-nums">
                            {f.yearStart}–{f.yearEnd}
                          </td>
                          <td className="px-3.5 py-2.5 text-zinc-500">{f.notes ?? '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111318]">
            Produk Terkait
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Action Bar (positioned cleanly above bottom nav) */}
      <div className="sm:hidden fixed bottom-16 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-3 py-2.5 flex items-center gap-2 shadow-lg">
        <button
          type="button"
          disabled={availableStock <= 0}
          onClick={handleAddToCart}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#111318] bg-white disabled:opacity-40 text-[#111318] py-2.5 text-xs font-bold"
        >
          <ShoppingBag className="w-4 h-4" /> + Keranjang
        </button>
        <button
          type="button"
          disabled={availableStock <= 0}
          onClick={handleBuyNow}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EA580C] disabled:bg-zinc-300 text-white py-2.5 text-xs font-bold"
        >
          <Zap className="w-4 h-4" /> Beli Sekarang
        </button>
      </div>
    </div>
  );
};
