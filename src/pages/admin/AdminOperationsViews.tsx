import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, History, RefreshCw, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { OrderStatus } from '../../types/store';
import {
  formatDateTimeID,
  formatRupiah,
  getAvailableStock,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getShipmentStatusMeta,
} from '../../utils/format';

export const AdminInventoryView: React.FC = () => {
  const { products, inventoryMovements, adjustInventoryStock } = useStore();
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? '');
  const [delta, setDelta] = useState<number>(5);
  const [reason, setReason] = useState('Restok supplier mingguan');

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProdId || delta === 0) return;
    adjustInventoryStock(selectedProdId, delta, reason);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-extrabold text-[#111318]">
          Stok &amp; Mutasi Inventori
        </h1>
        <p className="text-xs text-zinc-500">
          Pantau stok fisik, stok tereservasi checkout, dan log riwayat mutasi stok
        </p>
      </div>

      <form
        onSubmit={handleAdjust}
        className="rounded-2xl bg-white border border-zinc-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <select
          value={selectedProdId}
          onChange={(e) => setSelectedProdId(e.target.value)}
          className="sm:col-span-5 rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.sku} — {p.name} (Stok: {p.stock}, Resv: {p.reservedStock})
            </option>
          ))}
        </select>
        <input
          type="number"
          value={delta}
          onChange={(e) => setDelta(Number(e.target.value))}
          placeholder="+/- jumlah"
          className="sm:col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Alasan penyesuaian stok"
          className="sm:col-span-3 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="sm:col-span-2 rounded-xl bg-[#EA580C] text-white py-2 px-3 text-xs font-bold cursor-pointer"
        >
          Simpan Mutasi
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-zinc-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 font-display font-bold text-sm">
            Posisi Stok Produk
          </div>
          <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
            {products.map((p) => {
              const avail = getAvailableStock(p);
              return (
                <div key={p.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-[#111318] truncate">{p.name}</p>
                    <p className="font-mono text-zinc-400">{p.sku}</p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="font-bold text-[#111318] block">Bebas: {avail}</span>
                    <span className="text-zinc-500">
                      Fisik {p.stock} · Resv {p.reservedStock}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-zinc-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 font-display font-bold text-sm flex items-center gap-2">
            <History className="w-4 h-4 text-[#EA580C]" /> Riwayat Perubahan Stok
          </div>
          <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
            {inventoryMovements.map((m) => (
              <div key={m.id} className="px-4 py-2.5 text-xs space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span className="text-[#111318] truncate pr-2">{m.productName}</span>
                  <span className={m.delta >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                    {m.delta >= 0 ? `+${m.delta}` : m.delta} (Sisa {m.stockAfter})
                  </span>
                </div>
                <p className="text-zinc-600">{m.reason}</p>
                <p className="text-[11px] text-zinc-400">
                  {m.actor} · {formatDateTimeID(m.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminOrdersView: React.FC = () => {
  const { orders, applyMidtransOutcome, updateOrderStatusByAdmin, showToast } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = orders.filter((o) =>
    statusFilter === 'ALL' ? true : o.orderStatus === statusFilter
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-[#111318]">Kelola Pesanan</h1>
          <p className="text-xs text-zinc-500">
            Status order, verifikasi webhook Midtrans (simulasi), dan status pemrosesan
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold"
        >
          <option value="ALL">Semua Status ({orders.length})</option>
          <option value="PENDING_PAYMENT">Menunggu Pembayaran</option>
          <option value="PAID">Dibayar</option>
          <option value="PROCESSING">Diproses</option>
          <option value="SHIPPED">Dikirim</option>
          <option value="NEEDS_ADMIN_REVIEW">Perlu Tinjauan Admin</option>
          <option value="COMPLETED">Selesai</option>
          <option value="CANCELLED">Dibatalkan</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((order) => {
          const oMeta = getOrderStatusMeta(order.orderStatus);
          const pMeta = getPaymentStatusMeta(order.payment.status);
          const sMeta = getShipmentStatusMeta(order.shipment.status);
          return (
            <div
              key={order.orderCode}
              className="rounded-2xl bg-white border border-zinc-200 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-sm text-[#111318]">
                      {order.orderCode}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${oMeta.className}`}>
                      {oMeta.label}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${pMeta.className}`}>
                      Pay: {pMeta.label}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${sMeta.className}`}>
                      Ship: {sMeta.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">
                    {order.recipientName} ({order.recipientPhone}) · {order.shippingAddress.city},{' '}
                    {order.shippingAddress.province} · {formatDateTimeID(order.createdAt)}
                  </p>
                </div>
                <span className="text-base font-extrabold text-[#EA580C] tabular-nums">
                  {formatRupiah(order.grandTotal)}
                </span>
              </div>

              <div className="text-xs text-zinc-600 bg-zinc-50 rounded-xl p-3 space-y-1">
                {order.items.map((it, idx) => (
                  <p key={idx}>
                    • {it.quantity}× {it.productName} {it.variantName ? `(${it.variantName})` : ''}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {order.payment.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        applyMidtransOutcome(order.orderCode, 'SETTLEMENT', 'Webhook Simulasi');
                        showToast(`Webhook Settlement diterapkan pada ${order.orderCode}.`, 'success');
                      }}
                      className="rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      Simulasi Webhook Lunas
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        applyMidtransOutcome(order.orderCode, 'EXPIRED', 'Webhook Simulasi');
                        showToast(`Order ${order.orderCode} kedaluwarsa & stok dilepas.`, 'info');
                      }}
                      className="rounded-lg border border-rose-300 text-rose-700 px-3 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      Simulasi Expired
                    </button>
                  </>
                )}

                <select
                  aria-label={`Ubah status ${order.orderCode}`}
                  value={order.orderStatus}
                  onChange={(e) =>
                    updateOrderStatusByAdmin(order.orderCode, e.target.value as OrderStatus)
                  }
                  className="ml-auto rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                  <option value="PAID">PAID</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="NEEDS_ADMIN_REVIEW">NEEDS_ADMIN_REVIEW</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminShipmentsView: React.FC = () => {
  const { orders, adminCreateShipment, refreshOrderTracking, showToast } = useStore();
  const [simulateBiteshipFail, setSimulateBiteshipFail] = useState(false);

  const shippableOrders = orders.filter((o) => o.payment.status === 'SETTLEMENT');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-[#111318]">
            Pengelolaan Pengiriman (Simulasi Biteship)
          </h1>
          <p className="text-xs text-zinc-500">
            Buat booking pengiriman &amp; resi hanya untuk order yang sudah lunas
          </p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateBiteshipFail}
            onChange={(e) => setSimulateBiteshipFail(e.target.checked)}
            className="accent-[#EA580C]"
          />
          Uji skenario Biteship Error (PRD 5.1.H)
        </label>
      </div>

      {shippableOrders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-zinc-200 p-8 text-center text-sm text-zinc-500">
          Belum ada pesanan berstatus pembayaran lunas.
        </div>
      ) : (
        <div className="space-y-3">
          {shippableOrders.map((order) => {
            const sMeta = getShipmentStatusMeta(order.shipment.status);
            const needsBooking =
              order.shipment.status === 'NOT_CREATED' || order.shipment.status === 'FAILED';
            return (
              <div
                key={order.orderCode}
                className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-sm text-[#111318]">
                        {order.orderCode}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${sMeta.className}`}>
                        {sMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 mt-1">
                      {order.recipientName} · {order.shippingAddress.district},{' '}
                      {order.shippingAddress.city} · Kurir: {order.shipment.courierName}{' '}
                      {order.shipment.serviceName}
                    </p>
                  </div>

                  {order.shipment.trackingNumber && (
                    <div className="text-right">
                      <span className="text-[11px] text-zinc-500 block">Nomor Resi</span>
                      <span className="font-mono font-bold text-sm text-[#111318]">
                        {order.shipment.trackingNumber}
                      </span>
                    </div>
                  )}
                </div>

                {order.shipment.lastError && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{order.shipment.lastError}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {needsBooking ? (
                    <button
                      type="button"
                      onClick={() => adminCreateShipment(order.orderCode, simulateBiteshipFail)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      {order.shipment.status === 'FAILED'
                        ? 'Coba Ulang Buat Shipment'
                        : 'Buat Shipment & Resi Biteship'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        refreshOrderTracking(order.orderCode);
                        showToast(`Status kurir ${order.orderCode} dimajukan 1 tahap.`, 'success');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#EA580C] text-white px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Majukan Status Tracking (Simulasi)
                    </button>
                  )}

                  {order.shipment.status === 'DELIVERED' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 px-2">
                      <CheckCircle2 className="w-4 h-4" /> Paket Terkirim
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
