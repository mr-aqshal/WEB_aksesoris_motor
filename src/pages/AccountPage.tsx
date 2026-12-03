import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INDONESIA_PROVINCE_ZONES } from '../services/simulationService';
import { formatDateTimeID, formatRupiah, getOrderStatusMeta } from '../utils/format';

export const AccountPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    isCustomerLoggedIn,
    customerUser,
    orders,
    logoutCustomer,
    addCustomerAddress,
    setDefaultCustomerAddress,
    deleteCustomerAddress,
    showToast,
  } = useStore();

  const activeTab: 'profile' | 'addresses' | 'orders' = location.pathname.includes('/addresses')
    ? 'addresses'
    : location.pathname.includes('/orders')
    ? 'orders'
    : 'profile';

  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('');
  const [recipientName, setRecipientName] = useState(customerUser?.name.replace(' (Akun Demo)', '') ?? '');
  const [phone, setPhone] = useState(customerUser?.phone ?? '');
  const [province, setProvince] = useState('DKI Jakarta');
  const [city, setCity] = useState('Jakarta Selatan');
  const [district, setDistrict] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  if (!isCustomerLoggedIn || !customerUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Masuk ke Akun Pelanggan</h1>
        <p className="text-sm text-zinc-500">
          Silakan masuk untuk melihat profil, alamat tersimpan, dan riwayat pesanan Anda.
        </p>
        <Link
          to="/login"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-6 py-3 text-sm font-bold"
        >
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) => o.customerUserId === customerUser.id || o.recipientPhone === customerUser.phone
  );

  const citiesForProv =
    INDONESIA_PROVINCE_ZONES.find((z) => z.province === province)?.cities ?? [];

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !recipientName.trim() || !district.trim() || !fullAddress.trim()) {
      showToast('Lengkapi label alamat, penerima, kecamatan, dan alamat lengkap.', 'error');
      return;
    }
    addCustomerAddress({
      label: label.trim(),
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      province,
      city,
      district: district.trim(),
      postalCode: postalCode.trim() || '12000',
      fullAddress: fullAddress.trim(),
      isDefault: customerUser.addresses.length === 0,
    });
    setLabel('');
    setDistrict('');
    setPostalCode('');
    setFullAddress('');
    setShowAddForm(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      <div className="rounded-2xl bg-[#111318] text-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#EA580C] flex items-center justify-center font-bold text-lg">
            {customerUser.name.charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-lg font-extrabold">{customerUser.name}</h1>
            <p className="text-xs text-zinc-400">
              {customerUser.email} · {customerUser.phone}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutCustomer();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-bold cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <Link
          to="/account"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border ${
            activeTab === 'profile'
              ? 'bg-[#EA580C] text-white border-[#EA580C]'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <User className="w-4 h-4" /> Profil
        </Link>
        <Link
          to="/account/addresses"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border ${
            activeTab === 'addresses'
              ? 'bg-[#EA580C] text-white border-[#EA580C]'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <MapPin className="w-4 h-4" /> Alamat ({customerUser.addresses.length})
        </Link>
        <Link
          to="/account/orders"
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border ${
            activeTab === 'orders'
              ? 'bg-[#EA580C] text-white border-[#EA580C]'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <Package className="w-4 h-4" /> Riwayat Pesanan ({myOrders.length})
        </Link>
      </div>

      {activeTab === 'profile' && (
        <div className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#111318]">Informasi Akun</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5">
              <span className="text-xs text-zinc-500 block">Nama</span>
              <span className="font-bold text-[#111318]">{customerUser.name}</span>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5">
              <span className="text-xs text-zinc-500 block">Email</span>
              <span className="font-bold text-[#111318]">{customerUser.email}</span>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5">
              <span className="text-xs text-zinc-500 block">Nomor HP</span>
              <span className="font-bold text-[#111318]">{customerUser.phone}</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111318]">
              Daftar Alamat Pengiriman
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Alamat
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAddress}
              className="rounded-2xl bg-white border border-zinc-200 p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Label (mis. Rumah / Bengkel)"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nama Penerima"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="No. HP"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={province}
                  onChange={(e) => {
                    const p = e.target.value;
                    setProvince(p);
                    const c =
                      INDONESIA_PROVINCE_ZONES.find((z) => z.province === p)?.cities[0] ?? '';
                    setCity(c);
                  }}
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
                >
                  {INDONESIA_PROVINCE_ZONES.map((z) => (
                    <option key={z.province} value={z.province}>
                      {z.province}
                    </option>
                  ))}
                </select>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm bg-white"
                >
                  {citiesForProv.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Kecamatan"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Kode Pos"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Alamat lengkap"
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#EA580C] text-white px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Simpan Alamat
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customerUser.addresses.map((addr) => (
              <div
                key={addr.id}
                className={`rounded-2xl bg-white border p-4 space-y-2 ${
                  addr.isDefault ? 'border-[#EA580C] ring-1 ring-[#EA580C]/20' : 'border-zinc-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#111318]">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 text-[#C2410C] px-2.5 py-0.5 text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Utama
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-zinc-700">
                  {addr.recipientName} · {addr.phone}
                </p>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {addr.fullAddress}, {addr.district}, {addr.city}, {addr.province} {addr.postalCode}
                </p>
                <div className="pt-2 flex items-center gap-3 text-xs">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultCustomerAddress(addr.id)}
                      className="font-bold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteCustomerAddress(addr.id)}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-600 ml-auto cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="rounded-2xl bg-white border border-zinc-200 p-8 text-center text-sm text-zinc-500">
              Belum ada pesanan di akun ini.
            </div>
          ) : (
            myOrders.map((order) => {
              const meta = getOrderStatusMeta(order.orderStatus);
              return (
                <Link
                  key={order.orderCode}
                  to={`/account/orders/${order.orderCode}`}
                  className="block rounded-2xl bg-white border border-zinc-200 hover:border-[#EA580C] p-4 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono font-bold text-sm text-[#111318]">
                      {order.orderCode}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.className}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {formatDateTimeID(order.createdAt)} · {order.items.length} jenis produk · Kurir{' '}
                    {order.shipment.courierName}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-zinc-600">
                      Resi: {order.shipment.trackingNumber ?? 'Belum terbit'}
                    </span>
                    <span className="text-base font-extrabold text-[#EA580C] tabular-nums">
                      {formatRupiah(order.grandTotal)}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
