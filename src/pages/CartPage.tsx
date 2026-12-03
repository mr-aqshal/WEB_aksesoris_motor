import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import {
  formatRupiah,
  formatWeight,
  getAvailableStock,
  getEffectiveUnitPrice,
} from '../utils/format';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    products,
    cartSubtotal,
    cartTotalWeightGram,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId);
      const unitPrice = getEffectiveUnitPrice(product, variant);
      const maxStock = getAvailableStock(product, variant);
      return {
        item,
        product,
        variant,
        unitPrice,
        maxStock,
        lineSubtotal: unitPrice * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  if (detailedItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-zinc-200/80 text-zinc-500 flex items-center justify-center mx-auto">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#111318]">
          Keranjang Belanja Kosong
        </h1>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">
          Belum ada sparepart atau aksesori di keranjang. Pilih kategori atau cari sesuai tipe motor Anda.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-6 py-3 text-sm font-bold"
        >
          Jelajahi Katalog <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111318]">
            Keranjang Belanja
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Periksa jumlah barang dan total berat sebelum menghitung ongkos kirim
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
        >
          Kosongkan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Item List */}
        <div className="lg:col-span-8 space-y-3">
          {detailedItems.map(({ item, product, variant, unitPrice, maxStock, lineSubtotal }) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-zinc-200 p-3.5 sm:p-4 flex gap-3.5 sm:gap-4"
            >
              <Link
                to={`/products/${product.slug}`}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-zinc-200 shrink-0"
              >
                <ProductVisual
                  visualKey={product.images[0]?.visualKey ?? 'tools'}
                  accentColor={product.images[0]?.accentColor}
                  customUrl={product.images[0]?.customUrl}
                  alt={product.name}
                  className="w-full h-full"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/products/${product.slug}`}
                      className="text-sm sm:text-base font-bold text-[#111318] hover:text-[#EA580C] line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 mt-1">
                      {variant && (
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-medium text-zinc-700">
                          Varian: {variant.name}
                        </span>
                      )}
                      <span>Berat: {formatWeight(product.weightGram)}</span>
                      <span className="font-mono text-[11px]">
                        SKU: {variant ? `${product.sku}-${variant.skuSuffix}` : product.sku}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Hapus ${product.name}`}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div>
                    <span className="text-xs text-zinc-400 block tabular-nums">
                      {formatRupiah(unitPrice)} / unit · Tersedia {maxStock}
                    </span>
                    <span className="text-base font-extrabold text-[#111318] tabular-nums">
                      {formatRupiah(lineSubtotal)}
                    </span>
                  </div>

                  <div className="inline-flex items-center rounded-xl border border-zinc-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      aria-label="Kurangi"
                      className="p-2 text-zinc-700 hover:bg-zinc-100 rounded-l-xl cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= maxStock}
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      aria-label="Tambah"
                      className="p-2 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 rounded-r-xl cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-zinc-200 p-5 space-y-4 lg:sticky lg:top-20">
          <h2 className="font-display text-base font-extrabold text-[#111318]">
            Ringkasan Keranjang
          </h2>

          <div className="space-y-2.5 text-sm border-b border-zinc-100 pb-4">
            <div className="flex justify-between text-zinc-600">
              <span>Total Berat Barang</span>
              <span className="font-semibold text-[#111318] inline-flex items-center gap-1 tabular-nums">
                <Scale className="w-3.5 h-3.5 text-zinc-400" />
                {formatWeight(cartTotalWeightGram)}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal Sementara</span>
              <span className="text-lg font-extrabold text-[#EA580C] tabular-nums">
                {formatRupiah(cartSubtotal)}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 text-xs text-zinc-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Ongkos kirim dihitung di halaman checkout berdasarkan area tujuan dan berat total. Di versi produksi, harga &amp; stok divalidasi ulang di server.
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 px-4 text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            Lanjut ke Checkout <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            to="/products"
            className="block text-center text-xs font-semibold text-zinc-600 hover:text-[#111318]"
          >
            + Tambah Sparepart Lainnya
          </Link>
        </aside>
      </div>
    </div>
  );
};
