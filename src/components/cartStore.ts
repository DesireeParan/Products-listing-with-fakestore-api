import { computed, ref, watch } from 'vue';

export interface CartItem {
  /** id + size + color: the same product in another size is a separate line */
  key: string;
  id: number;
  title: string;
  image: string;
  /** unit price in PHP, before any voucher */
  price: number;
  qty: number;
  /** empty when the product has no sizes */
  size: string;
  color: string;
  /** stock available: the quantity can't go above this */
  max: number;
}

export const VOUCHER_RATE = 0.1; // new user voucher, applied automatically
export const SHIPPING_FEE = 4.99 * 58; // flat, PHP
export const FREE_SHIPPING_MIN = 5000; // PHP, after discounts

/** Codes the shopper can type in the cart. */
export const COUPONS: Record<string, string> = {
  EXTRA5: 'Extra 5% off',
  FREESHIP: 'Free shipping',
};

const ITEMS_KEY = 'cartItems';
const COUPON_KEY = 'cartCoupon';

function load(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
    // `max` is missing from carts saved by older versions
    return Array.isArray(raw) ? raw.map((i) => ({ max: 99, size: '', color: '', ...i })) : [];
  } catch {
    return [];
  }
}
function loadCoupon(): string {
  try {
    const c = localStorage.getItem(COUPON_KEY) || '';
    return c in COUPONS ? c : '';
  } catch {
    return '';
  }
}

export const cartItems = ref<CartItem[]>(load());
export const coupon = ref(loadCoupon());

watch(
  cartItems,
  (items) => {
    try {
      localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: cart still works for this session */
    }
  },
  { deep: true },
);
watch(coupon, (c) => {
  try {
    localStorage.setItem(COUPON_KEY, c);
  } catch {
    /* ignore */
  }
});

export const cartCount = computed(() => cartItems.value.reduce((n, i) => n + i.qty, 0));
export const subtotal = computed(() => cartItems.value.reduce((sum, i) => sum + i.price * i.qty, 0));
export const discount = computed(() => subtotal.value * VOUCHER_RATE);
export const couponDiscount = computed(() => (coupon.value === 'EXTRA5' ? (subtotal.value - discount.value) * 0.05 : 0));
export const discountedSubtotal = computed(() => subtotal.value - discount.value - couponDiscount.value);
export const freeShipping = computed(() => coupon.value === 'FREESHIP' || discountedSubtotal.value >= FREE_SHIPPING_MIN);
export const shipping = computed(() => (cartItems.value.length && !freeShipping.value ? SHIPPING_FEE : 0));
export const total = computed(() => discountedSubtotal.value + shipping.value);
/** How much more to spend for free shipping (0 once reached) */
export const toFreeShipping = computed(() => Math.max(0, FREE_SHIPPING_MIN - discountedSubtotal.value));

/** Returns how many were actually added (less than asked when stock runs out). */
export function addToCart(item: Omit<CartItem, 'key' | 'qty'>, qty = 1) {
  const key = `${item.id}|${item.size}|${item.color}`;
  const existing = cartItems.value.find((i) => i.key === key);
  if (existing) {
    const before = existing.qty;
    existing.max = item.max;
    existing.qty = Math.min(existing.max, existing.qty + qty);
    return existing.qty - before;
  }
  const added = Math.min(item.max, qty);
  cartItems.value.push({ ...item, key, qty: added });
  return added;
}

export function setQty(key: string, qty: number) {
  const item = cartItems.value.find((i) => i.key === key);
  if (item) item.qty = Math.min(item.max, Math.max(1, Math.floor(qty) || 1));
}

export function removeFromCart(key: string) {
  cartItems.value = cartItems.value.filter((i) => i.key !== key);
}

export function clearCart() {
  cartItems.value = [];
  coupon.value = '';
}

/** @returns true when the code is valid */
export function applyCoupon(code: string) {
  const c = code.trim().toUpperCase();
  if (!(c in COUPONS)) return false;
  coupon.value = c;
  return true;
}
export function removeCoupon() {
  coupon.value = '';
}

// Small app-wide notification ("Added to cart", etc.), rendered once in App.vue
export interface ToastAction {
  label: string;
  /** navigate somewhere... */
  to?: string;
  /** ...or run something (e.g. Undo) */
  run?: () => void;
}
export const toast = ref<{ show: boolean; text: string; detail?: string; action?: ToastAction }>({
  show: false,
  text: '',
});
export function notify(text: string, action?: ToastAction, detail?: string) {
  toast.value = { show: true, text, detail, action };
}
