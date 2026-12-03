import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  MessageSquarePlus,
  Package,
  RefreshCw,
  Search,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import {
  formatDateTimeID,
  formatRupiah,
  formatWeight,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getShipmentStatusMeta,
} from '../utils/format';

export const OrderTrackingPage: React.FC = () => {
  const { orderCode: paramOrderCode } = useParams<{ orderCode?: string }>();
  const navigate = useNavigate();

  const {
    orders,
    refreshOrderTracking,
    applyMidtransOutcome,
    submitSupportTicket,
    showToast,
  } = useStore();

  const [lookupCode, setLookupCode] = useState(paramOrderCode ?? '');
  const [lookupContact, setLookupContact] = useState('');
  const [cooldownSec, setCooldownSec] = useState(0);

  // Complaint / Help form state
  const [helpTopic, setHelpTopic] = useState('Kendala Pengiriman / Resi');
  const [helpMessage, setHelpMessage] = useState('');

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setTimeout(() => setCooldownSec((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldownSec]);

  const activeOrder = paramOrderCode
    ? orders.find((o) => o.orderCode.toUpperCase() === paramOrderCode.toUpperCase())
    : undefined;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const code = lookupCode.trim().toUpperCase();
    const contact = lookupContact.trim().toLowerCase();
    if (!code) {
      showToast('Masukkan kode pesanan.', 'error');
      return;
    }
    const found = orders.find((o) => o.orderCode.toUpperCase() === code);
    if (!found) {
      showToast(`Pesanan dengan kode "${code}" tidak ditemukan.`, 'error');
      return;
    }
    if (contact) {
      const phoneMatch = found.recipientPhone.toLowerCase() === contact;
      const emailMatch = found.recipientEmail?.toLowerCase() === contact;
      if (!phoneMatch && !emailMatch) {
        showToast('Nomor HP atau email tidak cocok dengan kode pesanan tersebut.', 'error');
        return;
      }
    }
    navigate(`/orders/${found.orderCode}`);
  };

  const handleRefreshTracking = () => {
    if (!activeOrder || cooldownSec > 0) return;
    refreshOrderTracking(activeOrder.orderCode);
    setCooldownSec(8);
    showToast('Status pelacakan Biteship (Simulasi) diperbarui.', 'success');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || !helpMessage.trim()) {
      showToast('Tulis detail pertanyaan atau kendala Anda.', 'error');
      return;
    }
    submitSupportTicket({
      orderCode: activeOrder.orderCode,
      name: activeOrder.recipientName,
      contact: activeOrder.recipientPhone,
      topic: helpTopic,
      message: helpMessage.trim(),
    });
    setHelpMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      {/* Lookup Form */}
      <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111318]">
            Lacak Pesanan &amp; Status Pengiriman
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Masukkan kode pesanan dan nomor HP/email penerima (berlaku untuk pembelian Guest maupun Akun).
          </p>
        </div>

        <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            placeholder="Kode Pesanan (mis. MP-20261203-001)"
            className="sm:col-span-5 rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#EA580C]"
          />
          <input
            type="text"
            value={lookupContact}
            onChange={(e) => setLookupContact(e.target.value)}
            placeholder="No. HP / Email (opsional pada demo)"
            className="sm:col-span-5 rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white py-2.5 px-4 text-sm font-bold cursor-pointer"
          >
            <Search className="w-4 h-4" /> Cek
          </button>
        </form>

        {/* Demo quick chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500">Contoh order siap coba:</span>
          {orders.slice(0, 4).map((o) => (
            <Link
              key={o.orderCode}
              to={`/orders/${o.orderCode}`}
              onClick={() => setLookupCode(o.orderCode)}
              className={`rounded-lg border px-2.5 py-1 font-mono font-semibold transition-colors ${
                activeOrder?.orderCode === o.orderCode
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-[#EA580C]'
              }`}
            >
              {o.orderCode}
            </Link>
          ))}
        </div>
      </div>

      {/* Order Detail Display */}
      {activeOrder && (
        <div className="space-y-5">
          {/* Separated Order / Payment / Shipment Badges (PRD Section 9) */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-zinc-500">Kode Pesanan</p>
                <h2 className="font-display text-xl font-extrabold font-mono text-[#111318]">
                  {activeOrder.orderCode}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Dibuat: {formatDateTimeID(activeOrder.createdAt)} ·{' '}
                  {activeOrder.isGuest ? 'Guest Order' : 'Pesanan Akun'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-zinc-500 block">Total Pembayaran</span>
                <span className="text-xl font-extrabold text-[#EA580C] tabular-nums">
                  {formatRupiah(activeOrder.grandTotal)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3">
                <span className="text-[11px] font-semibold uppercase text-zinc-500 block mb-1">
                  Status Pesanan
                </span>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    getOrderStatusMeta(activeOrder.orderStatus).className
                  }`}
                >
                  {getOrderStatusMeta(activeOrder.orderStatus).label}
                </span>
              </div>

              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3">
                <span className="text-[11px] font-semibold uppercase text-zinc-500 block mb-1">
                  Status Pembayaran
                </span>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    getPaymentStatusMeta(activeOrder.payment.status).className
                  }`}
                >
                  {getPaymentStatusMeta(activeOrder.payment.status).label}
                </span>
              </div>

              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3">
                <span className="text-[11px] font-semibold uppercase text-zinc-500 block mb-1">
                  Status Pengiriman
                </span>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    getShipmentStatusMeta(activeOrder.shipment.status).className
                  }`}
                >
                  {getShipmentStatusMeta(activeOrder.shipment.status).label}
                </span>
              </div>
            </div>

            {activeOrder.payment.status === 'PENDING' && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-amber-900">
                  <strong>Menunggu Pembayaran.</strong> Anda dapat menguji simulasi pelunasan di sini atau melalui halaman Admin.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    applyMidtransOutcome(activeOrder.orderCode, 'SETTLEMENT', 'QRIS');
                    showToast('Pembayaran disimulasikan berhasil (SETTLEMENT).', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-3 py-2 font-bold cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Simulasikan Bayar Sekarang
                </button>
              </div>
            )}
          </div>

          {/* Shipment & Tracking Timeline */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#EA580C]" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#111318]">
                    Pengiriman &amp; Pelacakan Resi
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {activeOrder.shipment.courierName} — {activeOrder.shipment.serviceName}
                  </p>
                </div>
              </div>

              {activeOrder.shipment.trackingNumber && (
                <button
                  type="button"
                  disabled={cooldownSec > 0}
                  onClick={handleRefreshTracking}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 hover:border-[#EA580C] disabled:opacity-50 px-3.5 py-2 text-xs font-bold text-[#111318] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {cooldownSec > 0 ? `Tunggu ${cooldownSec}d` : 'Refresh Tracking'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-zinc-50 border border-zinc-200 rounded-xl p-3.5">
              <div>
                <span className="text-zinc-500 block">Nomor Resi</span>
                <span className="font-mono font-bold text-sm text-[#111318]">
                  {activeOrder.shipment.trackingNumber ?? 'Belum diterbitkan admin'}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Penerima &amp; Tujuan</span>
                <span className="font-semibold text-[#111318] block">
                  {activeOrder.recipientName} ({activeOrder.recipientPhone})
                </span>
                <span className="text-zinc-600">
                  {activeOrder.shippingAddress.fullAddress}, {activeOrder.shippingAddress.district},{' '}
                  {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.province}{' '}
                  {activeOrder.shippingAddress.postalCode}
                </span>
              </div>
            </div>

            {activeOrder.shipment.history.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">
                Belum ada riwayat pelacakan kurir. Resi akan muncul setelah pembayaran lunas dan admin membuat pengiriman.
              </p>
            ) : (
              <ol className="relative border-l-2 border-zinc-200 ml-2.5 space-y-4 pl-5 py-1">
                {[...activeOrder.shipment.history].reverse().map((ev, idx) => (
                  <li key={idx} className="relative">
                    <span
                      className={`absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        idx === 0 ? 'bg-[#EA580C]' : 'bg-zinc-400'
                      }`}
                    />
                    <p className="text-xs font-bold text-[#111318] flex items-center gap-1.5">
                      {ev.statusLabel === 'Delivered' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      {ev.statusLabel} ·{' '}
                      <span className="font-normal text-zinc-500">{ev.location}</span>
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">{ev.description}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {formatDateTimeID(ev.timestamp)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Items Snapshot */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#111318] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#EA580C]" /> Barang dalam Pesanan (Snapshot)
            </h3>
            <div className="divide-y divide-zinc-100">
              {activeOrder.items.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-zinc-200 shrink-0">
                    <ProductVisual
                      visualKey={item.visualKey}
                      accentColor={item.accentColor}
                      alt={item.productName}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#111318] truncate">{item.productName}</p>
                    <p className="text-xs text-zinc-500">
                      {item.variantName ? `${item.variantName} · ` : ''}
                      SKU: {item.sku} · {formatWeight(item.weightGram)}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      {item.quantity} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#111318] tabular-nums">
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Support / Complaint Request */}
          <form
            onSubmit={handleSupportSubmit}
            className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-[#111318] flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#EA580C]" /> Butuh Bantuan / Ajukan Komplain?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={helpTopic}
                onChange={(e) => setHelpTopic(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm bg-white"
              >
                <option>Kendala Pengiriman / Resi</option>
                <option>Barang Tidak Cocok / Salah Kirim</option>
                <option>Kendala Pembayaran</option>
                <option>Lainnya</option>
              </select>
              <input
                type="text"
                value={helpMessage}
                onChange={(e) => setHelpMessage(e.target.value)}
                placeholder="Tulis kendala Anda untuk pesanan ini..."
                className="sm:col-span-2 rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#111318] hover:bg-[#EA580C] text-white px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors"
            >
              Kirim Permintaan Bantuan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
