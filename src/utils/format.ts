import type { OrderStatus, PaymentStatus, Product, ProductVariant, ShipmentStatus } from '../types/store';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${kg.toFixed(kg % 1 === 0 ? 0 : 2).replace('.', ',')} kg (${grams.toLocaleString('id-ID')} gr)`;
  }
  return `${grams.toLocaleString('id-ID')} gr`;
}

export function formatDateTimeID(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getEffectiveUnitPrice(product: Product, variant?: ProductVariant): number {
  const base = product.salePrice && product.salePrice < product.sellingPrice ? product.salePrice : product.sellingPrice;
  return base + (variant?.priceDelta ?? 0);
}

export function getAvailableStock(product: Product, variant?: ProductVariant): number {
  if (variant) {
    return Math.max(0, variant.stock);
  }
  return Math.max(0, product.stock - product.reservedStock);
}

export function getStockBadgeInfo(availableStock: number): {
  label: string;
  tone: 'available' | 'low' | 'out';
} {
  if (availableStock <= 0) {
    return { label: 'Stok Habis', tone: 'out' };
  }
  if (availableStock <= 5) {
    return { label: `Stok Terbatas (${availableStock})`, tone: 'low' };
  }
  return { label: `Tersedia (${availableStock})`, tone: 'available' };
}

export function getOrderStatusMeta(status: OrderStatus): { label: string; className: string } {
  switch (status) {
    case 'PENDING_PAYMENT':
      return { label: 'Menunggu Pembayaran', className: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'PAID':
      return { label: 'Dibayar', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'PROCESSING':
      return { label: 'Diproses Toko', className: 'bg-sky-100 text-sky-800 border-sky-200' };
    case 'SHIPPED':
      return { label: 'Dikirim', className: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    case 'COMPLETED':
      return { label: 'Selesai', className: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
    case 'CANCELLED':
      return { label: 'Dibatalkan', className: 'bg-zinc-200 text-zinc-700 border-zinc-300' };
    case 'NEEDS_ADMIN_REVIEW':
      return { label: 'Perlu Tinjauan Admin', className: 'bg-rose-100 text-rose-800 border-rose-200' };
  }
}

export function getPaymentStatusMeta(status: PaymentStatus): { label: string; className: string } {
  switch (status) {
    case 'PENDING':
      return { label: 'Pending', className: 'bg-amber-100 text-amber-800' };
    case 'SETTLEMENT':
      return { label: 'Lunas (Settlement)', className: 'bg-emerald-100 text-emerald-800' };
    case 'FAILED':
      return { label: 'Gagal', className: 'bg-rose-100 text-rose-800' };
    case 'EXPIRED':
      return { label: 'Kedaluwarsa', className: 'bg-zinc-200 text-zinc-700' };
    case 'CANCELLED':
      return { label: 'Dibatalkan', className: 'bg-zinc-200 text-zinc-700' };
    case 'REFUNDED':
      return { label: 'Dikembalikan', className: 'bg-purple-100 text-purple-800' };
  }
}

export function getShipmentStatusMeta(status: ShipmentStatus): { label: string; className: string } {
  switch (status) {
    case 'NOT_CREATED':
      return { label: 'Belum Dibuat', className: 'bg-zinc-100 text-zinc-700' };
    case 'READY_TO_SHIP':
      return { label: 'Siap Dikirim', className: 'bg-sky-100 text-sky-800' };
    case 'BOOKED':
      return { label: 'Booking Kurir', className: 'bg-sky-100 text-sky-800' };
    case 'PICKED_UP':
      return { label: 'Dijemput Kurir', className: 'bg-indigo-100 text-indigo-800' };
    case 'IN_TRANSIT':
      return { label: 'Dalam Perjalanan', className: 'bg-indigo-100 text-indigo-800' };
    case 'DELIVERED':
      return { label: 'Terkirim', className: 'bg-emerald-100 text-emerald-800' };
    case 'FAILED':
      return { label: 'Gagal Buat Pengiriman', className: 'bg-rose-100 text-rose-800' };
    case 'RETURNED':
      return { label: 'Retur', className: 'bg-amber-100 text-amber-800' };
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
