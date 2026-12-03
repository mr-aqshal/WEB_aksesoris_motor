import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  CreditCard,
  MessageSquare,
  PackageCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDateTimeID, formatRupiah, getAvailableStock, getOrderStatusMeta } from '../../utils/format';

export const AdminOverview: React.FC = () => {
  const { orders, products, supportTickets } = useStore();

  const newOrdersCount = orders.filter(
    (o) => o.orderStatus === 'PENDING_PAYMENT' || o.orderStatus === 'PAID'
  ).length;
  const awaitingPayCount = orders.filter((o) => o.orderStatus === 'PENDING_PAYMENT').length;
  const paidOrdersCount = orders.filter(
    (o) => o.orderStatus === 'PAID' || o.orderStatus === 'PROCESSING'
  ).length;
  const shippedOrdersCount = orders.filter((o) => o.orderStatus === 'SHIPPED').length;

  const totalSales = orders
    .filter((o) => o.payment.status === 'SETTLEMENT')
    .reduce((sum, o) => sum + o.grandTotal, 0);

  const lowStockProducts = products.filter((p) => {
    const avail = p.variants.length
      ? p.variants.reduce((s, v) => s + v.stock, 0)
      : getAvailableStock(p);
    return p.isActive && avail <= 5;
  });

  const actionQueueOrders = orders.filter(
    (o) => o.orderStatus === 'PAID' || o.orderStatus === 'NEEDS_ADMIN_REVIEW'
  );

  const cards = [
    {
      label: 'Pesanan Baru',
      value: newOrdersCount,
      icon: ShoppingBag,
      tone: 'bg-orange-50 text-[#EA580C]',
    },
    {
      label: 'Menunggu Pembayaran',
      value: awaitingPayCount,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Pesanan Dibayar',
      value: paidOrdersCount,
      icon: PackageCheck,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pesanan Dikirim',
      value: shippedOrdersCount,
      icon: Truck,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Total Penjualan Lunas',
      value: formatRupiah(totalSales),
      icon: CreditCard,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Produk Stok Rendah / Habis',
      value: lowStockProducts.length,
      icon: AlertTriangle,
      tone: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111318]">
          Ringkasan Toko
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500">
          Pantau pesanan masuk, status pembayaran, stok kritis, dan pengiriman
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-white border border-zinc-200 p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-medium text-zinc-500">{c.label}</p>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#111318] mt-1 tabular-nums">
                  {c.value}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Action Queue */}
        <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Antrean Pengiriman &amp; Tinjauan
            </h2>
            <Link
              to="/admin/shipments"
              className="text-xs font-bold text-[#EA580C] inline-flex items-center gap-1"
            >
              Kelola Pengiriman <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {actionQueueOrders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              Tidak ada pesanan lunas yang menunggu pembuatan pengiriman.
            </p>
          ) : (
            <div className="space-y-2.5">
              {actionQueueOrders.map((o) => {
                const meta = getOrderStatusMeta(o.orderStatus);
                return (
                  <div
                    key={o.orderCode}
                    className="rounded-xl border border-zinc-200 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#111318] block">
                        {o.orderCode}
                      </span>
                      <span className="text-zinc-500">
                        {o.recipientName} · {o.shipment.courierName}
                      </span>
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 font-bold ${meta.className}`}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Peringatan Stok Rendah
            </h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-bold text-[#EA580C] inline-flex items-center gap-1"
            >
              Atur Stok <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {lowStockProducts.map((p) => {
              const avail = p.variants.length
                ? p.variants.reduce((s, v) => s + v.stock, 0)
                : getAvailableStock(p);
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-zinc-200 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#111318] truncate">{p.name}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{p.sku}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold shrink-0 ${
                      avail <= 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    Sisa {avail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Support Tickets */}
      {supportTickets.length > 0 && (
        <div className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#111318] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#EA580C]" /> Pesan Bantuan Pelanggan
          </h2>
          <div className="space-y-2">
            {supportTickets.map((t) => (
              <div key={t.id} className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 text-xs">
                <div className="flex justify-between font-bold text-[#111318]">
                  <span>
                    {t.name} ({t.contact}) — {t.topic}
                  </span>
                  <span className="text-zinc-400 font-normal">{formatDateTimeID(t.createdAt)}</span>
                </div>
                <p className="text-zinc-700 mt-1">{t.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
