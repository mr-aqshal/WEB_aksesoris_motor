import type { Order, ShipmentRecord, ShippingRateOption } from '../types/store';

export const INDONESIA_PROVINCE_ZONES: Array<{
  province: string;
  cities: string[];
  zoneMultiplier: number;
  isSameMetro: boolean;
}> = [
  {
    province: 'Banten',
    cities: ['Kota Tangerang Selatan', 'Kota Tangerang', 'Kab. Tangerang', 'Kota Serang'],
    zoneMultiplier: 1.0,
    isSameMetro: true,
  },
  {
    province: 'DKI Jakarta',
    cities: ['Jakarta Selatan', 'Jakarta Barat', 'Jakarta Timur', 'Jakarta Pusat', 'Jakarta Utara'],
    zoneMultiplier: 1.0,
    isSameMetro: true,
  },
  {
    province: 'Jawa Barat',
    cities: ['Kota Bandung', 'Kota Bekasi', 'Kota Depok', 'Kota Bogor', 'Kab. Karawang', 'Kota Cirebon'],
    zoneMultiplier: 1.25,
    isSameMetro: false,
  },
  {
    province: 'Jawa Tengah',
    cities: ['Kota Semarang', 'Kota Surakarta (Solo)', 'Kab. Banyumas (Purwokerto)', 'Kota Tegal'],
    zoneMultiplier: 1.65,
    isSameMetro: false,
  },
  {
    province: 'DI Yogyakarta',
    cities: ['Kota Yogyakarta', 'Kab. Sleman', 'Kab. Bantul'],
    zoneMultiplier: 1.65,
    isSameMetro: false,
  },
  {
    province: 'Jawa Timur',
    cities: ['Kota Surabaya', 'Kota Malang', 'Kab. Sidoarjo', 'Kota Kediri'],
    zoneMultiplier: 1.9,
    isSameMetro: false,
  },
  {
    province: 'Sumatera Utara',
    cities: ['Kota Medan', 'Kota Binjai', 'Kota Pematangsiantar'],
    zoneMultiplier: 2.8,
    isSameMetro: false,
  },
  {
    province: 'Sumatera Selatan',
    cities: ['Kota Palembang', 'Kota Lubuklinggau'],
    zoneMultiplier: 2.4,
    isSameMetro: false,
  },
  {
    province: 'Bali',
    cities: ['Kota Denpasar', 'Kab. Badung', 'Kab. Gianyar'],
    zoneMultiplier: 2.3,
    isSameMetro: false,
  },
  {
    province: 'Kalimantan Timur',
    cities: ['Kota Balikpapan', 'Kota Samarinda'],
    zoneMultiplier: 3.1,
    isSameMetro: false,
  },
  {
    province: 'Sulawesi Selatan',
    cities: ['Kota Makassar', 'Kota Parepare'],
    zoneMultiplier: 3.3,
    isSameMetro: false,
  },
];

export async function fetchSimulatedBiteshipRates(params: {
  province: string;
  city: string;
  totalWeightGram: number;
  simulateError?: boolean;
}): Promise<ShippingRateOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  if (params.simulateError) {
    throw new Error(
      'Layanan tarif Biteship (Simulasi) sedang tidak merespons. Silakan tekan "Muat Ulang Tarif" untuk mencoba kembali.'
    );
  }

  const zone = INDONESIA_PROVINCE_ZONES.find((item) => item.province === params.province) ?? {
    zoneMultiplier: 2.2,
    isSameMetro: false,
  };

  const chargeableKg = Math.max(1, Math.ceil(params.totalWeightGram / 1000));
  const roundTo500 = (val: number) => Math.ceil(val / 500) * 500;

  const rates: ShippingRateOption[] = [
    {
      id: 'rate-jne-reg',
      courierCode: 'jne',
      courierName: 'JNE Express',
      serviceCode: 'reg',
      serviceName: 'REG (Reguler)',
      description: 'Pengiriman standar seluruh Indonesia (Estimasi simulasi)',
      etd: zone.isSameMetro ? '1–2 hari' : zone.zoneMultiplier < 2 ? '2–3 hari' : '3–6 hari',
      price: roundTo500(11000 * zone.zoneMultiplier * chargeableKg),
    },
    {
      id: 'rate-jnt-ez',
      courierCode: 'jnt',
      courierName: 'J&T Express',
      serviceCode: 'ez',
      serviceName: 'EZ (Reguler)',
      description: 'Layanan reguler operasional setiap hari',
      etd: zone.isSameMetro ? '1–2 hari' : zone.zoneMultiplier < 2 ? '2–3 hari' : '3–5 hari',
      price: roundTo500(11500 * zone.zoneMultiplier * chargeableKg),
    },
    {
      id: 'rate-sicepat-reg',
      courierCode: 'sicepat',
      courierName: 'SiCepat',
      serviceCode: 'reg',
      serviceName: 'REG (Reguler)',
      description: 'Tarif ekonomis untuk sparepart harian',
      etd: zone.isSameMetro ? '1–2 hari' : '2–4 hari',
      price: roundTo500(10500 * zone.zoneMultiplier * chargeableKg),
    },
    {
      id: 'rate-jne-yes',
      courierCode: 'jne',
      courierName: 'JNE Express',
      serviceCode: 'yes',
      serviceName: 'YES (Yakin Esok Sampai)',
      description: 'Layanan prioritas lebih cepat',
      etd: zone.isSameMetro ? '1 hari' : '1–2 hari',
      price: roundTo500(21000 * zone.zoneMultiplier * chargeableKg),
    },
  ];

  if (zone.isSameMetro && chargeableKg <= 10) {
    rates.unshift({
      id: 'rate-gosend-sameday',
      courierCode: 'gojek',
      courierName: 'GoSend',
      serviceCode: 'same_day',
      serviceName: 'Same Day (Jabodetabek)',
      description: 'Kirim di hari yang sama untuk area Jabodetabek',
      etd: '6–8 jam',
      price: roundTo500(20000 + (chargeableKg - 1) * 2500),
    });
  }

  return rates;
}

export function createSimulatedBiteshipShipment(
  existing: ShipmentRecord,
  orderCode: string,
  simulateFailure = false
): ShipmentRecord {
  const now = new Date().toISOString();
  if (simulateFailure) {
    return {
      ...existing,
      status: 'FAILED',
      lastSyncedAt: now,
      lastError:
        'Biteship Orders API (Simulasi) gagal membuat booking pickup (timeout/kuota). Pembayaran tetap aman & lunas — admin dapat mencoba ulang.',
    };
  }

  const prefix = existing.courierCode.toUpperCase();
  const suffix = orderCode.replace(/[^0-9]/g, '').slice(-6) || '102938';

  return {
    ...existing,
    shipmentId: `BTS-ORD-${suffix}`,
    trackingNumber: `${prefix}-SIM-${Date.now().toString().slice(-8)}`,
    status: 'BOOKED',
    lastError: undefined,
    lastSyncedAt: now,
    history: [
      {
        timestamp: now,
        statusLabel: 'Booked ke Kurir',
        description: `Order pengiriman ${existing.courierName} ${existing.serviceName} dibuat melalui Biteship (Simulasi).`,
        location: 'Gudang Toko (Placeholder)',
      },
      ...existing.history,
    ],
  };
}

export function advanceSimulatedTracking(order: Order): ShipmentRecord {
  const now = new Date().toISOString();
  const current = order.shipment;

  if (current.status === 'NOT_CREATED' || current.status === 'FAILED') {
    return current;
  }

  if (current.status === 'BOOKED' || current.status === 'READY_TO_SHIP') {
    return {
      ...current,
      status: 'PICKED_UP',
      lastSyncedAt: now,
      history: [
        ...current.history,
        {
          timestamp: now,
          statusLabel: 'Picked Up',
          description: `Paket telah dijemput kurir ${current.courierName}.`,
          location: 'Hub Asal',
        },
      ],
    };
  }

  if (current.status === 'PICKED_UP') {
    return {
      ...current,
      status: 'IN_TRANSIT',
      lastSyncedAt: now,
      history: [
        ...current.history,
        {
          timestamp: now,
          statusLabel: 'In Transit',
          description: `Paket sedang menuju kota tujuan (${order.shippingAddress.city}).`,
          location: `Hub Sortir ${order.shippingAddress.province}`,
        },
      ],
    };
  }

  if (current.status === 'IN_TRANSIT') {
    return {
      ...current,
      status: 'DELIVERED',
      lastSyncedAt: now,
      history: [
        ...current.history,
        {
          timestamp: now,
          statusLabel: 'Delivered',
          description: `Paket telah diterima oleh ${order.recipientName}.`,
          location: order.shippingAddress.district,
        },
      ],
    };
  }

  return {
    ...current,
    lastSyncedAt: now,
  };
}
