import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  PackageSearch,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTimeID,
  formatRupiah,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from '../utils/format';

export const PaymentFinishPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const orderCode = searchParams.get('order') ?? '';
  const { orders } = useStore();

  const order = orders.find((o) => o.orderCode === orderCode);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Transaksi Tidak Ditemukan</h1>
        <p className="text-sm text-zinc-500">
          Pastikan kode pesanan Anda benar atau periksa riwayat di halaman Lacak Pesanan.
        </p>
        <Link
          to="/orders/track"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-5 py-3 text-sm font-bold"
        >
          Lacak Pesanan
        </Link>
      </div>
    );
  }

  const pStatus = order.payment.status;
  const orderMeta = getOrderStatusMeta(order.orderStatus);
  const payMeta = getPaymentStatusMeta(pStatus);

  const isSuccess = pStatus === 'SETTLEMENT';
  const isPending = pStatus === 'PENDING';

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-6 py-7 sm:py-10">
      <div className="rounded-2xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-3">
          {isSuccess ? (
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
          ) : isPending ? (
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-9 h-9" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <XCircle className="w-9 h-9" />
            </div>
          )}

          <h1 className="font-display text-2xl font-extrabold text-[#111318]">
            {isSuccess
              ? 'Pembayaran Berhasil Terkonfirmasi'
              : isPending
              ? 'Menunggu Pembayaran'
              : 'Pembayaran Tidak Berhasil / Dibatalkan'}
          </h1>
          <p className="text-sm text-zinc-600">
            {isSuccess
              ? 'Terima kasih! Pesanan Anda siap diproses dan dikirim oleh admin toko.'
              : isPending
              ? 'Pesanan dibuat dan stok direservasi sementara hingga batas waktu pembayaran berakhir.'
              : 'Reservasi stok sementara untuk pesanan ini telah dilepaskan kembali ke katalog.'}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-zinc-500">Kode Pesanan</span>
            <span className="font-mono font-bold text-[#111318]">{order.orderCode}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-zinc-500">ID Transaksi Midtrans</span>
            <span className="font-mono text-xs text-zinc-700">{order.payment.transactionId}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-zinc-500">Status Pesanan</span>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${orderMeta.className}`}>
              {orderMeta.label}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-zinc-500">Status Pembayaran</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${payMeta.className}`}>
              {payMeta.label}
            </span>
          </div>
          {order.payment.method && (
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Metode</span>
              <span className="font-semibold">{order.payment.method}</span>
            </div>
          )}
          <div className="flex justify-between gap-2 pt-2 border-t border-zinc-200">
            <span className="font-semibold text-zinc-700">Total Tagihan</span>
            <span className="font-extrabold text-lg text-[#EA580C] tabular-nums">
              {formatRupiah(order.grandTotal)}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-xs text-zinc-500">
            <span>Waktu Pembaruan</span>
            <span>{formatDateTimeID(order.updatedAt)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-900 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
          <span>
            Catatan arsitektur PRD: pada implementasi backend Laravel, halaman redirect browser tidak pernah langsung melunaskan pesanan—status <strong>PAID</strong> hanya dipicu oleh verifikasi signature webhook Midtrans di server.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            to={`/orders/${order.orderCode}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#111318] hover:bg-[#EA580C] text-white py-3 px-4 text-sm font-bold transition-colors"
          >
            <PackageSearch className="w-4 h-4" /> Lihat Detail &amp; Lacak Pesanan
          </Link>
          <Link
            to="/products"
            className="flex-1 inline-flex items-center justify-center rounded-xl border border-zinc-300 hover:bg-zinc-50 py-3 px-4 text-sm font-bold text-[#111318]"
          >
            Belanja Lagi
          </Link>
        </div>
      </div>
    </div>
  );
};
