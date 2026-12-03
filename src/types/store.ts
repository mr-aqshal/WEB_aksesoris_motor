export type ProductCondition = 'Baru' | 'Bekas';

export type ProductType = 'original' | 'aftermarket' | 'universal';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NEEDS_ADMIN_REVIEW';

export type PaymentStatus =
  | 'PENDING'
  | 'SETTLEMENT'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'REFUNDED';

export type ShipmentStatus =
  | 'NOT_CREATED'
  | 'READY_TO_SHIP'
  | 'BOOKED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED'
  | 'RETURNED';

export type CategoryIconKey =
  | 'oil'
  | 'battery'
  | 'brake'
  | 'chain'
  | 'tire'
  | 'light'
  | 'mirror'
  | 'body'
  | 'touring'
  | 'tools';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconKey: CategoryIconKey;
  sortOrder: number;
  isActive: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  country: string;
  isActive: boolean;
}

export interface MotorcycleBrand {
  id: string;
  name: string;
  slug: string;
}

export interface MotorcycleModel {
  id: string;
  brandId: string;
  name: string;
  segment: 'Matic' | 'Sport' | 'Bebek' | 'Trail' | 'Retro';
  yearStart: number;
  yearEnd: number;
}

export interface ProductFitment {
  motorcycleModelId: string;
  yearStart: number;
  yearEnd: number;
  notes?: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  skuSuffix: string;
  priceDelta: number;
  stock: number;
}

export interface ProductImage {
  id: string;
  label: string;
  angle: 'utama' | 'detail' | 'kemasan' | 'terpasang';
  visualKey: CategoryIconKey;
  accentColor: string;
  customUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  brandId: string;
  partNumber?: string;
  description: string;
  specifications: Record<string, string>;
  condition: ProductCondition;
  productType: ProductType;
  purchasePrice: number;
  sellingPrice: number;
  salePrice?: number;
  stock: number;
  reservedStock: number;
  weightGram: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  warrantyInformation: string;
  isActive: boolean;
  isFeatured: boolean;
  soldCount: number;
  variants: ProductVariant[];
  isUniversal: boolean;
  fitments: ProductFitment[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface CustomerAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  courierNote?: string;
  isDefault: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: CustomerAddress[];
}

export interface ShippingRateOption {
  id: string;
  courierCode: string;
  courierName: string;
  serviceCode: string;
  serviceName: string;
  description: string;
  etd: string;
  price: number;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId?: string;
  productName: string;
  variantName?: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  weightGram: number;
  visualKey: CategoryIconKey;
  accentColor: string;
}

export interface PaymentRecord {
  provider: 'Midtrans Snap (Simulasi)';
  transactionId: string;
  snapToken: string;
  method?: string;
  status: PaymentStatus;
  grossAmount: number;
  paidAt?: string;
  expiresAt: string;
  lastWebhookNote?: string;
}

export interface TrackingEvent {
  timestamp: string;
  statusLabel: string;
  description: string;
  location: string;
}

export interface ShipmentRecord {
  provider: 'Biteship (Simulasi)';
  shipmentId?: string;
  courierCode: string;
  courierName: string;
  serviceName: string;
  shippingCost: number;
  trackingNumber?: string;
  status: ShipmentStatus;
  lastError?: string;
  lastSyncedAt?: string;
  history: TrackingEvent[];
}

export interface Order {
  orderCode: string;
  customerUserId?: string;
  isGuest: boolean;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  shippingAddress: {
    province: string;
    city: string;
    district: string;
    postalCode: string;
    fullAddress: string;
    courierNote?: string;
  };
  items: OrderItemSnapshot[];
  totalWeightGram: number;
  subtotal: number;
  discountAmount: number;
  promoCodeUsed?: string;
  shippingCost: number;
  grandTotal: number;
  orderStatus: OrderStatus;
  payment: PaymentRecord;
  shipment: ShipmentRecord;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  variantId?: string;
  productName: string;
  delta: number;
  stockAfter: number;
  type: 'INITIAL' | 'RESERVE' | 'RELEASE' | 'SOLD' | 'MANUAL_ADJUSTMENT' | 'RESTOCK';
  reason: string;
  actor: string;
  createdAt: string;
}

export interface PromoBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetPath: string;
  theme: 'dark' | 'accent' | 'steel';
  isActive: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  originCity: string;
  originDistrict: string;
  originPostalCode: string;
  originAddress: string;
  operatingHours: string;
  promoCodeEnabled: boolean;
  promoCode: string;
  promoDiscountPercent: number;
  promoMinSubtotal: number;
  banners: PromoBanner[];
  policies: Record<
    'cara-pemesanan' | 'pengiriman' | 'retur' | 'syarat-ketentuan' | 'privasi',
    {
      title: string;
      updatedAt: string;
      sections: Array<{ heading: string; body: string }>;
    }
  >;
}

export interface SupportTicket {
  id: string;
  orderCode?: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface ActiveGarageSelection {
  brandId: string;
  modelId: string;
  year: string;
}
