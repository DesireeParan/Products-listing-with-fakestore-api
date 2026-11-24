import { ref, watch } from 'vue';
import {
  cartItems, subtotal, discount, couponDiscount, coupon, shipping, total, clearCart,
  type CartItem,
} from './cartStore';

export type PaymentMethod = 'cod' | 'gcash' | 'card';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on delivery',
  gcash: 'GCash',
  card: 'Credit / debit card',
};

export interface OrderDetails {
  customer: { name: string; email: string; phone: string };
  address: { street: string; city: string; region: string; postal: string };
  payment: PaymentMethod;
}

export interface Order extends OrderDetails {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponDiscount: number;
  coupon: string;
  shipping: number;
  total: number;
}

const KEY = 'orders';

function load(): Order[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export const orders = ref<Order[]>(load());

watch(
  orders,
  (list) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
  },
  { deep: true },
);

/** Snapshots the cart into an order, then empties the cart. There is no payment backend: this is a demo. */
export function placeOrder(details: OrderDetails): Order {
  const order: Order = {
    ...details,
    id: 'MDP-' + Date.now().toString(36).toUpperCase(),
    date: new Date().toISOString(),
    items: cartItems.value.map((i) => ({ ...i })),
    subtotal: subtotal.value,
    discount: discount.value,
    couponDiscount: couponDiscount.value,
    coupon: coupon.value,
    shipping: shipping.value,
    total: total.value,
  };
  orders.value.unshift(order);
  clearCart();
  return order;
}

export const getOrder = (id: string) => orders.value.find((o) => o.id === id);
