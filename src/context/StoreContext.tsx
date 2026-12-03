import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMER_USER,
  INITIAL_INVENTORY_MOVEMENTS,
  INITIAL_MOTORCYCLE_BRANDS,
  INITIAL_MOTORCYCLE_MODELS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
} from '../data/seedData';
import {
  advanceSimulatedTracking,
  createSimulatedBiteshipShipment,
} from '../services/simulationService';
import type {
  ActiveGarageSelection,
  Brand,
  CartItem,
  Category,
  CustomerAddress,
  CustomerUser,
  InventoryMovement,
  MotorcycleBrand,
  MotorcycleModel,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductFitment,
  ShippingRateOption,
  StoreSettings,
  SupportTicket,
} from '../types/store';
import { getAvailableStock, getEffectiveUnitPrice } from '../utils/format';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface CheckoutPayload {
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  courierNote?: string;
  selectedRate: ShippingRateOption;
  promoCode?: string;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  motorcycleBrands: MotorcycleBrand[];
  motorcycleModels: MotorcycleModel[];
  orders: Order[];
  inventoryMovements: InventoryMovement[];
  storeSettings: StoreSettings;
  supportTickets: SupportTicket[];
  cart: CartItem[];
  cartItemCount: number;
  cartSubtotal: number;
  cartTotalWeightGram: number;
  activeGarage: ActiveGarageSelection;
  setActiveGarage: (selection: ActiveGarageSelection) => void;
  clearGarage: () => void;
  customerUser: CustomerUser | null;
  isCustomerLoggedIn: boolean;
  isAdminLoggedIn: boolean;
  toasts: ToastMessage[];
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Cart actions
  addToCart: (productId: string, variantId?: string, quantity?: number) => boolean;
  updateCartQty: (cartItemId: string, nextQty: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  // Customer auth & addresses
  loginCustomerDemo: () => void;
  registerCustomerDemo: (name: string, email: string, phone: string) => void;
  logoutCustomer: () => void;
  addCustomerAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  setDefaultCustomerAddress: (addressId: string) => void;
  deleteCustomerAddress: (addressId: string) => void;

  // Checkout, Midtrans & Biteship simulations
  createOrderFromCheckout: (payload: CheckoutPayload) => { ok: boolean; order?: Order; error?: string };
  applyMidtransOutcome: (orderCode: string, outcome: PaymentStatus, method?: string) => Order | null;
  refreshOrderTracking: (orderCode: string) => Order | null;
  submitSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => void;

  // Admin auth & management
  loginAdminDemo: (email: string, password: string) => boolean;
  logoutAdmin: () => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  saveCategory: (category: Category) => void;
  toggleCategoryActive: (categoryId: string) => void;
  saveBrand: (brand: Brand) => void;
  saveMotorcycleModel: (model: MotorcycleModel) => void;
  updateProductFitments: (productId: string, isUniversal: boolean, fitments: ProductFitment[]) => void;
  adjustInventoryStock: (productId: string, delta: number, reason: string) => void;
  updateOrderStatusByAdmin: (orderCode: string, status: OrderStatus) => void;
  adminCreateShipment: (orderCode: string, simulateFailure?: boolean) => Order | null;
  updateStoreSettings: (next: StoreSettings) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'motoparts_frontend_preview_v1';

interface PersistedPreviewState {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  motorcycleBrands: MotorcycleBrand[];
  motorcycleModels: MotorcycleModel[];
  orders: Order[];
  inventoryMovements: InventoryMovement[];
  storeSettings: StoreSettings;
  supportTickets: SupportTicket[];
  cart: CartItem[];
  activeGarage: ActiveGarageSelection;
  isCustomerLoggedIn: boolean;
  customerUser: CustomerUser;
  isAdminLoggedIn: boolean;
}

function getDefaultState(): PersistedPreviewState {
  return {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    brands: INITIAL_BRANDS,
    motorcycleBrands: INITIAL_MOTORCYCLE_BRANDS,
    motorcycleModels: INITIAL_MOTORCYCLE_MODELS,
    orders: INITIAL_ORDERS,
    inventoryMovements: INITIAL_INVENTORY_MOVEMENTS,
    storeSettings: INITIAL_STORE_SETTINGS,
    supportTickets: [],
    cart: [
      { id: 'prod-1__var-1a', productId: 'prod-1', variantId: 'var-1a', quantity: 1 },
      { id: 'prod-5__var-5a', productId: 'prod-5', variantId: 'var-5a', quantity: 1 },
    ],
    activeGarage: { brandId: '', modelId: '', year: '' },
    isCustomerLoggedIn: false,
    customerUser: INITIAL_CUSTOMER_USER,
    isAdminLoggedIn: false,
  };
}

function loadInitialState(): PersistedPreviewState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedPreviewState>;
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
    };
  } catch {
    return getDefaultState();
  }
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedPreviewState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const cartStats = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let weight = 0;
    for (const item of state.cart) {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product || !product.isActive) continue;
      const variant = product.variants.find((v) => v.id === item.variantId);
      const price = getEffectiveUnitPrice(product, variant);
      count += item.quantity;
      subtotal += price * item.quantity;
      weight += product.weightGram * item.quantity;
    }
    return { count, subtotal, weight };
  }, [state.cart, state.products]);

  const setActiveGarage = (selection: ActiveGarageSelection) => {
    setState((prev) => ({ ...prev, activeGarage: selection }));
  };

  const clearGarage = () => {
    setState((prev) => ({ ...prev, activeGarage: { brandId: '', modelId: '', year: '' } }));
    showToast('Filter motor aktif dibersihkan.', 'info');
  };

  const addToCart = (productId: string, variantId?: string, quantity = 1): boolean => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || !product.isActive) {
      showToast('Produk tidak ditemukan atau sedang nonaktif.', 'error');
      return false;
    }
    if (product.variants.length > 0 && !variantId) {
      showToast('Silakan pilih varian terlebih dahulu.', 'error');
      return false;
    }
    const variant = product.variants.find((v) => v.id === variantId);
    const maxStock = getAvailableStock(product, variant);
    if (maxStock <= 0) {
      showToast('Maaf, stok produk sedang habis.', 'error');
      return false;
    }

    const cartId = variantId ? `${productId}__${variantId}` : productId;
    const existing = state.cart.find((c) => c.id === cartId);
    const nextQty = (existing?.quantity ?? 0) + quantity;
    if (nextQty > maxStock) {
      showToast(`Kuantitas melebihi stok tersedia (maks. ${maxStock}).`, 'error');
      return false;
    }

    setState((prev) => {
      const idx = prev.cart.findIndex((c) => c.id === cartId);
      if (idx >= 0) {
        const updated = [...prev.cart];
        updated[idx] = { ...updated[idx], quantity: nextQty };
        return { ...prev, cart: updated };
      }
      return {
        ...prev,
        cart: [...prev.cart, { id: cartId, productId, variantId, quantity }],
      };
    });

    showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
    return true;
  };

  const updateCartQty = (cartItemId: string, nextQty: number) => {
    if (nextQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    const item = state.cart.find((c) => c.id === cartItemId);
    if (!item) return;
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) return;
    const variant = product.variants.find((v) => v.id === item.variantId);
    const maxStock = getAvailableStock(product, variant);
    const clamped = Math.min(nextQty, maxStock);
    if (nextQty > maxStock) {
      showToast(`Stok tersedia hanya ${maxStock} unit.`, 'info');
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.id === cartItemId ? { ...c, quantity: clamped } : c)),
    }));
  };

  const removeFromCart = (cartItemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.id !== cartItemId),
    }));
    showToast('Item dihapus dari keranjang.', 'info');
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const loginCustomerDemo = () => {
    setState((prev) => ({ ...prev, isCustomerLoggedIn: true }));
    showToast(`Masuk sebagai ${state.customerUser.name}.`, 'success');
  };

  const registerCustomerDemo = (name: string, email: string, phone: string) => {
    setState((prev) => ({
      ...prev,
      isCustomerLoggedIn: true,
      customerUser: {
        id: `cust-${Date.now()}`,
        name,
        email,
        phone,
        addresses: prev.customerUser.addresses,
      },
    }));
    showToast('Akun pelanggan demo berhasil dibuat & masuk.', 'success');
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, isCustomerLoggedIn: false }));
    showToast('Anda telah keluar dari akun pelanggan.', 'info');
  };

  const addCustomerAddress = (address: Omit<CustomerAddress, 'id'>) => {
    const newAddr: CustomerAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setState((prev) => {
      const existing = address.isDefault
        ? prev.customerUser.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.customerUser.addresses;
      return {
        ...prev,
        customerUser: {
          ...prev.customerUser,
          addresses: [newAddr, ...existing],
        },
      };
    });
    showToast('Alamat pengiriman disimpan.', 'success');
  };

  const setDefaultCustomerAddress = (addressId: string) => {
    setState((prev) => ({
      ...prev,
      customerUser: {
        ...prev.customerUser,
        addresses: prev.customerUser.addresses.map((a) => ({
          ...a,
          isDefault: a.id === addressId,
        })),
      },
    }));
    showToast('Alamat utama diperbarui.', 'success');
  };

  const deleteCustomerAddress = (addressId: string) => {
    setState((prev) => ({
      ...prev,
      customerUser: {
        ...prev.customerUser,
        addresses: prev.customerUser.addresses.filter((a) => a.id !== addressId),
      },
    }));
    showToast('Alamat dihapus.', 'info');
  };

  const createOrderFromCheckout = (payload: CheckoutPayload) => {
    if (state.cart.length === 0) {
      return { ok: false, error: 'Keranjang belanja masih kosong.' };
    }

    const snapshots: OrderItemSnapshot[] = [];
    let subtotal = 0;
    let totalWeightGram = 0;

    // Validasi ulang stok & harga berdasarkan katalog saat ini (PRD 5.1.D/E)
    for (const cartItem of state.cart) {
      const product = state.products.find((p) => p.id === cartItem.productId);
      if (!product || !product.isActive) {
        return { ok: false, error: 'Salah satu produk tidak lagi tersedia.' };
      }
      const variant = product.variants.find((v) => v.id === cartItem.variantId);
      const avail = getAvailableStock(product, variant);
      if (cartItem.quantity > avail) {
        return {
          ok: false,
          error: `Stok "${product.name}" tidak mencukupi (tersedia ${avail}).`,
        };
      }
      const unitPrice = getEffectiveUnitPrice(product, variant);
      subtotal += unitPrice * cartItem.quantity;
      totalWeightGram += product.weightGram * cartItem.quantity;
      snapshots.push({
        productId: product.id,
        variantId: variant?.id,
        productName: product.name,
        variantName: variant?.name,
        sku: variant ? `${product.sku}-${variant.skuSuffix}` : product.sku,
        unitPrice,
        quantity: cartItem.quantity,
        weightGram: product.weightGram,
        visualKey: product.images[0]?.visualKey ?? 'tools',
        accentColor: product.images[0]?.accentColor ?? '#EA580C',
      });
    }

    let discountAmount = 0;
    let promoCodeUsed: string | undefined;
    if (
      payload.promoCode &&
      state.storeSettings.promoCodeEnabled &&
      payload.promoCode.trim().toUpperCase() === state.storeSettings.promoCode.toUpperCase() &&
      subtotal >= state.storeSettings.promoMinSubtotal
    ) {
      discountAmount = Math.round((subtotal * state.storeSettings.promoDiscountPercent) / 100);
      promoCodeUsed = state.storeSettings.promoCode.toUpperCase();
    }

    const grandTotal = Math.max(0, subtotal - discountAmount + payload.selectedRate.price);
    const now = new Date();
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const seq = String(state.orders.length + 1).padStart(3, '0');
    const orderCode = `MP-${dateStamp}-${seq}`;
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

    const newOrder: Order = {
      orderCode,
      customerUserId: state.isCustomerLoggedIn ? state.customerUser.id : undefined,
      isGuest: !state.isCustomerLoggedIn,
      recipientName: payload.recipientName.trim(),
      recipientPhone: payload.recipientPhone.trim(),
      recipientEmail: payload.recipientEmail?.trim() || undefined,
      shippingAddress: {
        province: payload.province,
        city: payload.city,
        district: payload.district.trim(),
        postalCode: payload.postalCode.trim(),
        fullAddress: payload.fullAddress.trim(),
        courierNote: payload.courierNote?.trim() || undefined,
      },
      items: snapshots,
      totalWeightGram,
      subtotal,
      discountAmount,
      promoCodeUsed,
      shippingCost: payload.selectedRate.price,
      grandTotal,
      orderStatus: 'PENDING_PAYMENT',
      payment: {
        provider: 'Midtrans Snap (Simulasi)',
        transactionId: `MID-SIM-${Date.now().toString().slice(-6)}`,
        snapToken: `snap-sim-${Date.now().toString(36)}`,
        status: 'PENDING',
        grossAmount: grandTotal,
        expiresAt,
      },
      shipment: {
        provider: 'Biteship (Simulasi)',
        courierCode: payload.selectedRate.courierCode,
        courierName: payload.selectedRate.courierName,
        serviceName: payload.selectedRate.serviceName,
        shippingCost: payload.selectedRate.price,
        status: 'NOT_CREATED',
        history: [],
      },
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    // Reserve stock sementara & catat inventory movement
    const movements: InventoryMovement[] = [];
    const updatedProducts = state.products.map((prod) => {
      const relevant = snapshots.filter((s) => s.productId === prod.id);
      if (relevant.length === 0) return prod;
      const qtySum = relevant.reduce((sum, s) => sum + s.quantity, 0);
      const nextVariants = prod.variants.map((v) => {
        const vOrder = relevant.find((r) => r.variantId === v.id);
        return vOrder ? { ...v, stock: Math.max(0, v.stock - vOrder.quantity) } : v;
      });
      movements.push({
        id: `mov-${Date.now()}-${prod.id}`,
        productId: prod.id,
        productName: prod.name,
        delta: -qtySum,
        stockAfter: Math.max(0, prod.stock - (prod.reservedStock + qtySum)),
        type: 'RESERVE',
        reason: `Reservasi sementara order ${orderCode} (PENDING_PAYMENT)`,
        actor: 'Checkout Simulasi',
        createdAt: now.toISOString(),
      });
      return {
        ...prod,
        reservedStock: prod.reservedStock + qtySum,
        variants: nextVariants,
      };
    });

    setState((prev) => ({
      ...prev,
      products: updatedProducts,
      orders: [newOrder, ...prev.orders],
      inventoryMovements: [...movements, ...prev.inventoryMovements],
      cart: [],
    }));

    return { ok: true, order: newOrder };
  };

  const applyMidtransOutcome = (
    orderCode: string,
    outcome: PaymentStatus,
    method = 'QRIS / Virtual Account'
  ): Order | null => {
    let updatedOrder: Order | null = null;
    const now = new Date().toISOString();

    setState((prev) => {
      const target = prev.orders.find((o) => o.orderCode === orderCode);
      if (!target) return prev;

      // Idempotency check (PRD 5.1.F & 8.2): jangan konfirmasi/lepaskan stok dua kali
      if (target.payment.status === 'SETTLEMENT' && outcome === 'SETTLEMENT') {
        updatedOrder = target;
        return prev;
      }
      if (
        (target.payment.status === 'EXPIRED' ||
          target.payment.status === 'FAILED' ||
          target.payment.status === 'CANCELLED') &&
        (outcome === 'EXPIRED' || outcome === 'FAILED' || outcome === 'CANCELLED')
      ) {
        updatedOrder = target;
        return prev;
      }

      const isFinalFail = outcome === 'FAILED' || outcome === 'EXPIRED' || outcome === 'CANCELLED';
      const nextOrderStatus: OrderStatus =
        outcome === 'SETTLEMENT'
          ? 'PAID'
          : isFinalFail
          ? 'CANCELLED'
          : 'PENDING_PAYMENT';

      const newMovements: InventoryMovement[] = [];
      let nextProducts = prev.products;

      if (outcome === 'SETTLEMENT' && target.payment.status === 'PENDING') {
        nextProducts = prev.products.map((prod) => {
          const items = target.items.filter((i) => i.productId === prod.id);
          if (items.length === 0) return prod;
          const qtySum = items.reduce((s, i) => s + i.quantity, 0);
          const nextStock = Math.max(0, prod.stock - qtySum);
          const nextReserved = Math.max(0, prod.reservedStock - qtySum);
          newMovements.push({
            id: `mov-sold-${Date.now()}-${prod.id}`,
            productId: prod.id,
            productName: prod.name,
            delta: -qtySum,
            stockAfter: Math.max(0, nextStock - nextReserved),
            type: 'SOLD',
            reason: `Webhook Settlement ${orderCode} (Midtrans Simulasi)`,
            actor: 'Webhook Simulasi',
            createdAt: now,
          });
          return {
            ...prod,
            stock: nextStock,
            reservedStock: nextReserved,
            soldCount: prod.soldCount + qtySum,
          };
        });
      } else if (isFinalFail && target.payment.status === 'PENDING') {
        nextProducts = prev.products.map((prod) => {
          const items = target.items.filter((i) => i.productId === prod.id);
          if (items.length === 0) return prod;
          const qtySum = items.reduce((s, i) => s + i.quantity, 0);
          const nextReserved = Math.max(0, prod.reservedStock - qtySum);
          const nextVariants = prod.variants.map((v) => {
            const vItem = items.find((i) => i.variantId === v.id);
            return vItem ? { ...v, stock: v.stock + vItem.quantity } : v;
          });
          newMovements.push({
            id: `mov-rel-${Date.now()}-${prod.id}`,
            productId: prod.id,
            productName: prod.name,
            delta: qtySum,
            stockAfter: Math.max(0, prod.stock - nextReserved),
            type: 'RELEASE',
            reason: `Pelepasan reservasi ${orderCode} (${outcome})`,
            actor: 'Webhook Simulasi',
            createdAt: now,
          });
          return {
            ...prod,
            reservedStock: nextReserved,
            variants: nextVariants,
          };
        });
      }

      updatedOrder = {
        ...target,
        orderStatus: nextOrderStatus,
        updatedAt: now,
        payment: {
          ...target.payment,
          method,
          status: outcome,
          paidAt: outcome === 'SETTLEMENT' ? now : target.payment.paidAt,
          lastWebhookNote: `Simulasi notifikasi Midtrans status ${outcome} (idempotent check active).`,
        },
      };

      return {
        ...prev,
        products: nextProducts,
        inventoryMovements: [...newMovements, ...prev.inventoryMovements],
        orders: prev.orders.map((o) => (o.orderCode === orderCode ? updatedOrder! : o)),
      };
    });

    return updatedOrder;
  };

  const adminCreateShipment = (orderCode: string, simulateFailure = false): Order | null => {
    let result: Order | null = null;
    const now = new Date().toISOString();

    setState((prev) => {
      const target = prev.orders.find((o) => o.orderCode === orderCode);
      if (!target) return prev;
      if (target.payment.status !== 'SETTLEMENT') {
        showToast('Pengiriman hanya bisa dibuat setelah pembayaran lunas (SETTLEMENT).', 'error');
        return prev;
      }
      const nextShipment = createSimulatedBiteshipShipment(target.shipment, orderCode, simulateFailure);
      result = {
        ...target,
        orderStatus: simulateFailure ? 'NEEDS_ADMIN_REVIEW' : 'PROCESSING',
        shipment: nextShipment,
        updatedAt: now,
      };
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.orderCode === orderCode ? result! : o)),
      };
    });

    if (simulateFailure) {
      showToast('Simulasi gagal membuat shipment Biteship — status pembayaran tetap PAID.', 'error');
    } else if (result) {
      showToast('Booking pengiriman & nomor resi berhasil dibuat (Simulasi).', 'success');
    }
    return result;
  };

  const refreshOrderTracking = (orderCode: string): Order | null => {
    let updated: Order | null = null;
    setState((prev) => {
      const target = prev.orders.find((o) => o.orderCode === orderCode);
      if (!target) return prev;
      const nextShipment = advanceSimulatedTracking(target);
      const nextOrderStatus: OrderStatus =
        nextShipment.status === 'DELIVERED'
          ? 'COMPLETED'
          : nextShipment.status === 'PICKED_UP' || nextShipment.status === 'IN_TRANSIT'
          ? 'SHIPPED'
          : target.orderStatus;
      updated = {
        ...target,
        orderStatus: nextOrderStatus,
        shipment: nextShipment,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.orderCode === orderCode ? updated! : o)),
      };
    });
    return updated;
  };

  const submitSupportTicket = (ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>) => {
    const entry: SupportTicket = {
      ...ticket,
      id: `TKT-${Date.now().toString().slice(-6)}`,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [entry, ...prev.supportTickets],
    }));
    showToast('Pesan bantuan tercatat di pratinjau lokal.', 'success');
  };

  const loginAdminDemo = (email: string, password: string): boolean => {
    if (!email.trim() || !password.trim()) {
      showToast('Masukkan email dan kata sandi admin demo.', 'error');
      return false;
    }
    setState((prev) => ({ ...prev, isAdminLoggedIn: true }));
    showToast('Masuk ke Dashboard Admin Demo.', 'success');
    return true;
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, isAdminLoggedIn: false }));
    showToast('Keluar dari Dashboard Admin.', 'info');
  };

  const saveProduct = (product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const nextProducts = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];
      return { ...prev, products: nextProducts };
    });
    showToast(`Produk "${product.name}" disimpan.`, 'success');
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    showToast('Produk dihapus dari katalog simulasi.', 'info');
  };

  const saveCategory = (category: Category) => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      const next = exists
        ? prev.categories.map((c) => (c.id === category.id ? category : c))
        : [...prev.categories, category];
      return { ...prev, categories: next.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    showToast(`Kategori "${category.name}" disimpan.`, 'success');
  };

  const toggleCategoryActive = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId ? { ...c, isActive: !c.isActive } : c
      ),
    }));
  };

  const saveBrand = (brand: Brand) => {
    setState((prev) => {
      const exists = prev.brands.some((b) => b.id === brand.id);
      return {
        ...prev,
        brands: exists
          ? prev.brands.map((b) => (b.id === brand.id ? brand : b))
          : [...prev.brands, brand],
      };
    });
    showToast(`Merek "${brand.name}" disimpan.`, 'success');
  };

  const saveMotorcycleModel = (model: MotorcycleModel) => {
    setState((prev) => {
      const exists = prev.motorcycleModels.some((m) => m.id === model.id);
      return {
        ...prev,
        motorcycleModels: exists
          ? prev.motorcycleModels.map((m) => (m.id === model.id ? model : m))
          : [...prev.motorcycleModels, model],
      };
    });
    showToast(`Model motor "${model.name}" disimpan.`, 'success');
  };

  const updateProductFitments = (
    productId: string,
    isUniversal: boolean,
    fitments: ProductFitment[]
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? { ...p, isUniversal, fitments, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
    showToast('Data kompatibilitas motor diperbarui.', 'success');
  };

  const adjustInventoryStock = (productId: string, delta: number, reason: string) => {
    if (delta === 0) return;
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      if (!target) return prev;
      const nextStock = Math.max(target.reservedStock, target.stock + delta);
      const actualDelta = nextStock - target.stock;
      const movement: InventoryMovement = {
        id: `mov-adj-${Date.now()}`,
        productId,
        productName: target.name,
        delta: actualDelta,
        stockAfter: Math.max(0, nextStock - target.reservedStock),
        type: actualDelta > 0 ? 'RESTOCK' : 'MANUAL_ADJUSTMENT',
        reason: reason.trim() || 'Penyesuaian stok manual oleh admin',
        actor: 'Admin Demo',
        createdAt: now,
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, stock: nextStock, updatedAt: now } : p
        ),
        inventoryMovements: [movement, ...prev.inventoryMovements],
      };
    });
    showToast('Stok dan riwayat mutasi inventori diperbarui.', 'success');
  };

  const updateOrderStatusByAdmin = (orderCode: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.orderCode === orderCode ? { ...o, orderStatus: status, updatedAt: new Date().toISOString() } : o
      ),
    }));
    showToast(`Status pesanan ${orderCode} diubah menjadi ${status}.`, 'success');
  };

  const updateStoreSettings = (next: StoreSettings) => {
    setState((prev) => ({ ...prev, storeSettings: next }));
    showToast('Pengaturan toko dan konten kebijakan disimpan.', 'success');
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    sessionStorage.removeItem(STORAGE_KEY);
    showToast('Data simulasi dikembalikan ke kondisi awal.', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        products: state.products,
        categories: state.categories,
        brands: state.brands,
        motorcycleBrands: state.motorcycleBrands,
        motorcycleModels: state.motorcycleModels,
        orders: state.orders,
        inventoryMovements: state.inventoryMovements,
        storeSettings: state.storeSettings,
        supportTickets: state.supportTickets,
        cart: state.cart,
        cartItemCount: cartStats.count,
        cartSubtotal: cartStats.subtotal,
        cartTotalWeightGram: cartStats.weight,
        activeGarage: state.activeGarage,
        setActiveGarage,
        clearGarage,
        customerUser: state.customerUser,
        isCustomerLoggedIn: state.isCustomerLoggedIn,
        isAdminLoggedIn: state.isAdminLoggedIn,
        toasts,
        showToast,
        dismissToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        loginCustomerDemo,
        registerCustomerDemo,
        logoutCustomer,
        addCustomerAddress,
        setDefaultCustomerAddress,
        deleteCustomerAddress,
        createOrderFromCheckout,
        applyMidtransOutcome,
        refreshOrderTracking,
        submitSupportTicket,
        loginAdminDemo,
        logoutAdmin,
        saveProduct,
        deleteProduct,
        saveCategory,
        toggleCategoryActive,
        saveBrand,
        saveMotorcycleModel,
        updateProductFitments,
        adjustInventoryStock,
        updateOrderStatusByAdmin,
        adminCreateShipment,
        updateStoreSettings,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus digunakan di dalam StoreProvider.');
  return ctx;
}
