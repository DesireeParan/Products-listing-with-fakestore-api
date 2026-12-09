<template>
  <div class="history page">
    <header class="page-header">
      <div>
        <router-link to="/" class="back"><v-icon size="18">mdi-arrow-left</v-icon> Continue shopping</router-link>
        <h1>My orders <small v-if="orders.length">{{ orders.length }}</small></h1>
      </div>
    </header>

    <!-- Nothing ordered yet -->
    <div v-if="!orders.length" class="empty">
      <span class="empty__icon"><v-icon size="40" color="white">mdi-receipt-text-outline</v-icon></span>
      <h2>No orders yet</h2>
      <p>Once you place an order it will show up here, with everything you bought.</p>
      <v-btn color="primary" size="large" to="/">Start shopping</v-btn>
    </div>

    <ul v-else class="orders">
      <li v-for="order in orders" :key="order.id" class="order">
        <div class="order__head">
          <div class="order__id">
            <strong>{{ order.id }}</strong>
            <small>{{ formatDate(order.date) }}</small>
          </div>
          <div class="order__meta">
            <span class="pill">{{ PAYMENT_LABELS[order.payment] }}</span>
            <span class="order__total">{{ formatPHP(order.total) }}</span>
          </div>
        </div>

        <!-- Thumbnails: a glance at what was in the order -->
        <div class="order__thumbs">
          <span v-for="item in order.items.slice(0, THUMBS)" :key="item.key" class="order__thumb">
            <img :src="item.image" :alt="item.title" loading="lazy" v-fade-in />
            <b v-if="item.qty > 1">{{ item.qty }}</b>
          </span>
          <span v-if="order.items.length > THUMBS" class="order__more">+{{ order.items.length - THUMBS }}</span>
          <span class="order__count">{{ itemCount(order) }} {{ itemCount(order) === 1 ? 'item' : 'items' }}</span>
        </div>

        <div class="order__foot">
          <v-btn variant="text" color="primary" :to="`/order/${order.id}`">View details</v-btn>
          <v-btn variant="outlined" :disabled="!reorderable(order)" @click="reorder(order)">Buy again</v-btn>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { formatPHP } from '../assets/js/product_list.js';
import { vFadeIn } from '../directives/fadeIn';
import { orders, PAYMENT_LABELS, type Order } from './orderStore';
import { addToCart, notify } from './cartStore';
import { sharedProducts } from './productStore';

const THUMBS = 4;

const router = useRouter();

const itemCount = (order: Order) => order.items.reduce((n, i) => n + i.qty, 0);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

/** Only offer "Buy again" while at least one line is still a product in the shop. */
const reorderable = (order: Order) =>
  order.items.some((i) => sharedProducts.value.some((p) => p.id === i.id));

/**
 * Puts the order's lines back in the cart. Products that have since been deleted
 * are skipped, and stock may cap the quantity, so the shopper is told what landed.
 */
function reorder(order: Order) {
  let added = 0;
  let skipped = 0;
  for (const item of order.items) {
    if (!sharedProducts.value.some((p) => p.id === item.id)) {
      skipped++;
      continue;
    }
    const { key, qty, ...rest } = item;
    added += addToCart(rest, qty);
  }
  if (!added) {
    notify('Nothing could be added', undefined, 'These products are no longer available.');
    return;
  }
  notify(
    `${added} ${added === 1 ? 'item' : 'items'} back in your cart`,
    { label: 'View cart', to: '/cart' },
    skipped ? `${skipped} no longer available` : undefined,
  );
  router.push('/cart');
}
</script>

<style scoped>
.page {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px var(--gutter) 56px;
}
.page-header {
  margin-bottom: 28px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  color: var(--ink-soft);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 700;
}
.back:hover {
  color: var(--accent-text);
}
.page-header h1 {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: clamp(1.5rem, 4vw, 2rem);
  font-weight: 800;
}
.page-header h1 small {
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--tint);
  color: var(--ink-soft);
  font-size: 0.85rem;
  font-weight: 700;
}

/* Empty state */
.empty {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 56px 0;
  text-align: center;
}
.empty__icon {
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  border-radius: 50%;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  box-shadow: 0 14px 28px oklch(58.4% 0.195 34 / 0.35);
}
.empty h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
}
.empty p {
  margin: 0 0 14px;
  max-width: 420px;
  color: var(--ink-mid);
  font-weight: 600;
  line-height: 1.6;
}

/* Order cards */
.orders {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.order {
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  transition: box-shadow var(--t-base) var(--ease), transform var(--t-base) var(--ease);
}
.order:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px var(--shadow);
}
.order__head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}
.order__id {
  display: grid;
}
.order__id strong {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.01em;
}
.order__id small {
  color: var(--ink-soft);
  font-size: 0.82rem;
  font-weight: 600;
}
.order__meta {
  display: flex;
  align-items: center;
  gap: 12px;
}
.pill {
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 0.78rem;
  font-weight: 700;
}
.order__total {
  font-size: 1.05rem;
  font-weight: 800;
}

/* Thumbnails */
.order__thumbs {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 0;
}
.order__thumb {
  position: relative;
  width: 56px;
  height: 56px;
  flex: none;
  display: grid;
  place-items: center;
  padding: 6px;
  border-radius: 14px;
  background: var(--tile);
}
.order__thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.order__thumb b {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
}
.order__more {
  width: 56px;
  height: 56px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: var(--tint);
  color: var(--ink-soft);
  font-size: 0.85rem;
  font-weight: 800;
}
.order__count {
  margin-left: auto;
  color: var(--ink-soft);
  font-size: 0.85rem;
  font-weight: 700;
}

.order__foot {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 600px) {
  .order {
    padding: 16px;
  }
  .order__count {
    display: none;
  }
  .order__foot .v-btn {
    flex: 1;
  }
}
</style>
