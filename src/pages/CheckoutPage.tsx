import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  MapPin,
  RefreshCw,
  Scale,
  ShieldAlert,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  INDONESIA_PROVINCE_ZONES,
  fetchSimulatedBiteshipRates,
} from '../services/simulationService';
import type { Order, PaymentStatus, ShippingRateOption } from '../types/store';
import { formatRupiah, formatWeight, getEffectiveUnitPrice } from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    products,
    cartSubtotal,
    cartTotalWeightGram,
    isCustomerLoggedIn,
    customerUser,
    storeSettings,
    createOrderFromCheckout,
    applyMidtransOutcome,
    showToast,
  } = useStore();

  const defaultAddr = customerUser?.addresses.find((a) => a.isDefault) ?? customerUser?.addresses[0];

  const [recipientName, setRecipientName] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.recipientName : ''
  );
  const [recipientPhone, setRecipientPhone] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.phone : ''
  );
  const [recipientEmail, setRecipientEmail] = useState(
    isCustomerLoggedIn && customerUser ? customerUser.email : ''
  );
  const [province, setProvince] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.province : 'Banten'
  );
  const [city, setCity] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.city : 'Kota Tangerang Selatan'
  );
  const [district, setDistrict] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.district : ''
  );
  const [postalCode, setPostalCode] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.postalCode : ''
  );
  const [fullAddress, setFullAddress] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.fullAddress : ''
  );
  const [courierNote, setCourierNote] = useState(
    isCustomerLoggedIn && defaultAddr ? defaultAddr.courierNote ?? '' : ''
  );

  // Biteship rates simulation state
  const [rates, setRates] = useState<ShippingRateOption[]>([]);
  const [selectedRateId, setSelectedRateId] = useState<string>('');
  const [loadingRates, setLoadingRates] = useState(false);
  const [ratesError, setRatesError] = useState<string | null>(null);
  const [simulateBiteshipError, setSimulateBiteshipError] = useState(false);

  // Promo & T&C
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Midtrans Snap simulation modal
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [selectedSnapMethod, setSelectedSnapMethod] = useState('QRIS');

  const citiesForProvince = useMemo(() => {
    return INDONESIA_PROVINCE_ZONES.find((z) => z.province === province)?.cities ?? [];
  }, [province]);

  const selectedRate = rates.find((r) => r.id === selectedRateId);

  const discountAmount = useMemo(() => {
    if (
      !appliedPromo ||
      !storeSettings.promoCodeEnabled ||
      appliedPromo.toUpperCase() !== storeSettings.promoCode.toUpperCase() ||
      cartSubtotal < storeSettings.promoMinSubtotal
    ) {
      return 0;
    }
    return Math.round((cartSubtotal * storeSettings.promoDiscountPercent) / 100);
  }, [appliedPromo, storeSettings, cartSubtotal]);

  const grandTotal = cartSubtotal - discountAmount + (selectedRate?.price ?? 0);

  const cartLines = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          const variant = product.variants.find((v) => v.id === item.variantId);
          const unitPrice = getEffectiveUnitPrice(product, variant);
          return { item, product, variant, unitPrice };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products]
  );

  const handleSelectSavedAddress = (addrId: string) => {
    const found = customerUser?.addresses.find((a) => a.id === addrId);
    if (!found) return;
    setRecipientName(found.recipientName);
    setRecipientPhone(found.phone);
    setProvince(found.province);
    setCity(found.city);
    setDistrict(found.district);
    setPostalCode(found.postalCode);
    setFullAddress(found.fullAddress);
    setCourierNote(found.courierNote ?? '');
    setRates([]);
    setSelectedRateId('');
    showToast(`Alamat "${found.label}" dipilih.`, 'info');
  };

  const handleFetchRates = async () => {
    if (!province || !city) {
      showToast('Pilih provinsi dan kota tujuan terlebih dahulu.', 'error');
      return;
    }
    setLoadingRates(true);
    setRatesError(null);
    try {
      const result = await fetchSimulatedBiteshipRates({
        province,
        city,
        totalWeightGram: cartTotalWeightGram,
        simulateError: simulateBiteshipError,
      });
      setRates(result);
      setSelectedRateId(result[0]?.id ?? '');
    } catch (err) {
      setRates([]);
      setSelectedRateId('');
      setRatesError(err instanceof Error ? err.message : 'Gagal memuat ongkos kirim.');
    } finally {
      setLoadingRates(false);
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (!storeSettings.promoCodeEnabled) {
      showToast('Fitur kode promo sedang dinonaktifkan admin.', 'info');
      return;
    }
    if (code !== storeSettings.promoCode.toUpperCase()) {
      showToast(`Kode promo "${code}" tidak valid.`, 'error');
      return;
    }
    if (cartSubtotal < storeSettings.promoMinSubtotal) {
      showToast(
        `Minimal belanja ${formatRupiah(storeSettings.promoMinSubtotal)} untuk memakai ${code}.`,
        'error'
      );
      return;
    }
    setAppliedPromo(code);
    showToast(`Promo ${code} (-${storeSettings.promoDiscountPercent}%) diterapkan.`, 'success');
  };

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!recipientName.trim()) errs.recipientName = 'Nama penerima wajib diisi.';
    if (!/^08[0-9]{8,12}$/.test(recipientPhone.trim())) {
      errs.recipientPhone = 'Masukkan nomor HP Indonesia yang valid (contoh: 081234567890).';
    }
    if (!district.trim()) errs.district = 'Kecamatan wajib diisi.';
    if (!/^[0-9]{5}$/.test(postalCode.trim())) {
      errs.postalCode = 'Kode pos harus 5 digit angka.';
    }
    if (fullAddress.trim().length < 10) {
      errs.fullAddress = 'Alamat lengkap minimal 10 karakter (nama jalan, nomor rumah/patokan).';
    }
    if (!selectedRate) {
      errs.shipping = 'Muat dan pilih layanan kurir terlebih dahulu.';
    }
    if (!agreeTerms) {
      errs.agreeTerms = 'Centang persetujuan syarat & ketentuan pembelian.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedRate) {
      showToast('Lengkapi data pengiriman dan kurir dengan benar.', 'error');
      return;
    }

    const res = createOrderFromCheckout({
      recipientName,
      recipientPhone,
      recipientEmail,
      province,
      city,
      district,
      postalCode,
      fullAddress,
      courierNote,
      selectedRate,
      promoCode: appliedPromo,
    });

    if (!res.ok || !res.order) {
      showToast(res.error ?? 'Gagal membuat pesanan.', 'error');
      return;
    }

    setPendingOrder(res.order);
  };

  const handleMidtransDecision = (outcome: PaymentStatus) => {
    if (!pendingOrder) return;
    applyMidtransOutcome(pendingOrder.orderCode, outcome, selectedSnapMethod);
    const code = pendingOrder.orderCode;
    setPendingOrder(null);
    navigate(`/payment/finish?order=${encodeURIComponent(code)}`);
  };

  if (cartLines.length === 0 && !pendingOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Keranjang Masih Kosong</h1>
        <p className="text-sm text-zinc-500">
          Tambahkan sparepart ke keranjang terlebih dahulu sebelum melakukan checkout.
        </p>
        <Link
          to="/products"
          className="inline-flex rounded-xl bg-[#EA580C] text-white px-5 py-3 text-sm font-bold"
        >
          Ke Katalog Produk
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7">
      <div className="mb-5">
        <h1 className="font-display text-2xl font-extrabold text-[#111318]">
          Checkout &amp; Pengiriman
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500">
          {isCustomerLoggedIn
            ? `Checkout sebagai pelanggan: ${customerUser?.name}`
            : 'Checkout sebagai Guest (atau masuk akun untuk memakai alamat tersimpan)'}
        </p>
      </div>

      <form onSubmit={handleSubmitCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Saved Addresses if Logged In */}
          {isCustomerLoggedIn && customerUser && customerUser.addresses.length > 0 && (
            <div className="rounded-2xl bg-white border border-zinc-200 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#111318]">
                  Pilih Alamat Tersimpan
                </h2>
                <Link to="/account/addresses" className="text-xs font-semibold text-[#EA580C]">
                  Kelola Alamat
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {customerUser.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr.id)}
                    className="rounded-xl border border-zinc-200 hover:border-[#EA580C] p-3 text-left transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#111318]">{addr.label}</p>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      {addr.recipientName} · {addr.phone}
                    </p>
                    <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                      {addr.district}, {addr.city}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recipient & Address Form */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-4 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#111318] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C]" /> 1. Data Penerima &amp; Alamat Tujuan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Penerima *
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Contoh: Andi Wijaya"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
                />
                {formErrors.recipientName && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.recipientName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nomor HP / WhatsApp *
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
                />
                {formErrors.recipientPhone && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.recipientPhone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Email (Opsional untuk info resi)
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Provinsi *</label>
                <select
                  value={province}
                  onChange={(e) => {
                    const nextProv = e.target.value;
                    setProvince(nextProv);
                    const nextCities =
                      INDONESIA_PROVINCE_ZONES.find((z) => z.province === nextProv)?.cities ?? [];
                    setCity(nextCities[0] ?? '');
                    setRates([]);
                    setSelectedRateId('');
                  }}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  {INDONESIA_PROVINCE_ZONES.map((z) => (
                    <option key={z.province} value={z.province}>
                      {z.province}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Kota / Kabupaten *
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setRates([]);
                    setSelectedRateId('');
                  }}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  {citiesForProvince.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Kecamatan / Area *
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Contoh: Serpong"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
                />
                {formErrors.district && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.district}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Kode Pos *</label>
                <input
                  type="text"
                  maxLength={5}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="15310"
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
                />
                {formErrors.postalCode && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.postalCode}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Alamat Lengkap *
              </label>
              <textarea
                rows={2}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, RT/RW, atau patokan bengkel"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
              />
              {formErrors.fullAddress && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.fullAddress}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Catatan untuk Kurir (Opsional)
              </label>
              <input
                type="text"
                value={courierNote}
                onChange={(e) => setCourierNote(e.target.value)}
                placeholder="Contoh: Pagar hitam samping toko cat"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EA580C]"
              />
            </div>
          </div>

          {/* Biteship Courier Rates Simulation */}
          <div className="rounded-2xl bg-white border border-zinc-200 p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#111318] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#EA580C]" /> 2. Pilih Layanan Pengiriman (Simulasi Biteship)
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Asal: {storeSettings.originDistrict}, {storeSettings.originCity} · Total Berat:{' '}
                  <strong>{formatWeight(cartTotalWeightGram)}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={handleFetchRates}
                disabled={loadingRates}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] hover:bg-[#EA580C] disabled:opacity-50 text-white px-4 py-2.5 text-xs font-bold cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
                {rates.length > 0 ? 'Muat Ulang Tarif' : 'Cek Ongkos Kirim'}
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-[11px] text-zinc-500 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateBiteshipError}
                onChange={(e) => setSimulateBiteshipError(e.target.checked)}
                className="accent-[#EA580C]"
              />
              Uji skenario error API kurir (PRD 8.3: tampilkan pesan gagal &amp; coba lagi)
            </label>

            {loadingRates && (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            )}

            {!loadingRates && ratesError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Tarif Pengiriman Belum Dapat Dimuat</p>
                    <p className="mt-0.5">{ratesError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSimulateBiteshipError(false);
                    handleFetchRates();
                  }}
                  className="rounded-lg bg-rose-700 text-white px-3 py-1.5 font-bold shrink-0 cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {!loadingRates && !ratesError && rates.length === 0 && (
              <div className="rounded-xl bg-zinc-50 border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-600">
                Tekan tombol <strong>"Cek Ongkos Kirim"</strong> setelah memilih Provinsi &amp; Kota tujuan.
              </div>
            )}

            {!loadingRates && rates.length > 0 && (
              <div className="space-y-2.5">
                {rates.map((rate) => {
                  const selected = selectedRateId === rate.id;
                  return (
                    <label
                      key={rate.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                        selected
                          ? 'border-[#EA580C] bg-orange-50/70 ring-1 ring-[#EA580C]'
                          : 'border-zinc-200 hover:border-zinc-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shippingRate"
                          checked={selected}
                          onChange={() => setSelectedRateId(rate.id)}
                          className="mt-1 accent-[#EA580C]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#111318]">
                            {rate.courierName} — {rate.serviceName}
                          </p>
                          <p className="text-xs text-zinc-500">
                            Estimasi {rate.etd} · {rate.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[#111318] tabular-nums shrink-0">
                        {formatRupiah(rate.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {formErrors.shipping && (
              <p className="text-xs text-rose-600 font-medium">{formErrors.shipping}</p>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-zinc-200 p-5 space-y-4 lg:sticky lg:top-20">
          <h2 className="font-display text-base font-extrabold text-[#111318]">
            Ringkasan Pesanan
          </h2>

          <div className="divide-y divide-zinc-100 max-h-60 overflow-y-auto pr-1">
            {cartLines.map(({ item, product, variant, unitPrice }) => (
              <div key={item.id} className="py-2.5 flex justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-[#111318] line-clamp-1">{product.name}</p>
                  <p className="text-zinc-500">
                    {variant ? `${variant.name} · ` : ''}
                    {item.quantity} × {formatRupiah(unitPrice)}
                  </p>
                </div>
                <span className="font-bold text-[#111318] tabular-nums shrink-0">
                  {formatRupiah(unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Input */}
          {storeSettings.promoCodeEnabled && (
            <div className="pt-2 border-t border-zinc-100 space-y-2">
              <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#EA580C]" /> Kode Promo (Contoh: {storeSettings.promoCode})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Masukkan kode"
                  className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-xl bg-zinc-900 text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  Pakai
                </button>
              </div>
            </div>
          )}

          {/* Totals */}
          <div className="space-y-2 text-sm border-t border-zinc-200 pt-3">
            <div className="flex justify-between text-zinc-600 text-xs">
              <span>Total Berat</span>
              <span className="inline-flex items-center gap-1 font-medium text-zinc-800">
                <Scale className="w-3.5 h-3.5" /> {formatWeight(cartTotalWeightGram)}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal Barang</span>
              <span className="font-semibold text-[#111318] tabular-nums">
                {formatRupiah(cartSubtotal)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon ({appliedPromo})</span>
                <span className="font-bold tabular-nums">-{formatRupiah(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>Ongkos Kirim</span>
              <span className="font-semibold text-[#111318] tabular-nums">
                {selectedRate ? formatRupiah(selectedRate.price) : 'Belum dipilih'}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-zinc-200">
              <span className="font-bold text-[#111318]">Total Akhir</span>
              <span className="text-xl font-extrabold text-[#EA580C] tabular-nums">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-zinc-600 cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 accent-[#EA580C]"
            />
            <span>
              Saya menyetujui{' '}
              <Link to="/policies/syarat-ketentuan" className="text-[#EA580C] underline">
                Syarat &amp; Ketentuan
              </Link>{' '}
              serta memahami bahwa di versi production total dihitung ulang di server.
            </span>
          </label>
          {formErrors.agreeTerms && (
            <p className="text-xs text-rose-600">{formErrors.agreeTerms}</p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 px-4 text-sm font-bold shadow-sm cursor-pointer transition-colors"
          >
            <CreditCard className="w-4 h-4" /> Lanjut ke Pembayaran
          </button>
        </aside>
      </form>

      {/* Midtrans Snap Simulation Modal */}
      {pendingOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white overflow-hidden shadow-2xl border border-zinc-200">
            <div className="bg-[#0F2A4A] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-sky-300 font-bold">
                  Simulasi Midtrans Snap (Sandbox Preview)
                </p>
                <h3 className="font-display font-extrabold text-lg">
                  {formatRupiah(pendingOrder.grandTotal)}
                </h3>
                <p className="text-xs text-sky-100 font-mono">
                  Order: {pendingOrder.orderCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleMidtransDecision('PENDING')}
                aria-label="Tutup modal pembayaran"
                className="p-2 rounded-lg text-sky-200 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Ini adalah <strong>simulasi antarmuka Midtrans Snap</strong>. Tidak ada uang nyata yang didebit. Pilih metode dan uji skenario hasil pembayaran di bawah:
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-600 uppercase mb-2">
                  Pilih Metode Pembayaran (Simulasi)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['QRIS', 'BCA Virtual Account', 'BRI Virtual Account', 'GoPay / E-Wallet'].map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSelectedSnapMethod(method)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold text-left cursor-pointer ${
                          selectedSnapMethod === method
                            ? 'border-[#0F2A4A] bg-sky-50 text-[#0F2A4A]'
                            : 'border-zinc-200 text-zinc-700'
                        }`}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleMidtransDecision('SETTLEMENT')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Simulasikan Bayar Berhasil (Settlement)
                </button>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleMidtransDecision('PENDING')}
                    className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMidtransDecision('FAILED')}
                    className="rounded-xl border border-rose-300 bg-rose-50 text-rose-800 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Gagal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMidtransDecision('EXPIRED')}
                    className="rounded-xl border border-zinc-300 bg-zinc-100 text-zinc-800 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Kedaluwarsa
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
