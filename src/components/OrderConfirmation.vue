<template>
  <div v-if="order" class="done page">
    <div class="hero">
      <span class="hero__icon grainy"><v-icon size="40" color="white">mdi-check</v-icon></span>
      <h1>Thank you, {{ firstName }}!</h1>
      <p>Your order <strong>{{ order.id }}</strong> has been placed. We'll send updates to <strong>{{ order.customer.email }}</strong>.</p>
      <p class="hero__date">{{ placedOn }}</p>
    </div>

    <div class="grid">
      <section class="card items-card" aria-labelledby="items-title">
        <h2 id="items-title">Items</h2>
        <ul class="items">
          <li v-for="item in order.items" :key="item.key">
            <span class="items__thumb"><img :src="item.image" :alt="item.title" v-fade-in /></span>
            <span class="items__text">
              <strong>{{ item.title }}</strong>
              <small>
                {{ [item.size && `Size ${item.size}`, item.color, `Qty ${item.qty}`].filter(Boolean).join(' · ') }}
              </small>
            </span>
            <span class="items__price">{{ formatPHP(item.price * item.qty) }}</span>
          </li>
        </ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{{ formatPHP(order.subtotal) }}</dd></div>
          <div class="save"><dt>New user voucher (10%)</dt><dd>−{{ formatPHP(order.discount) }}</dd></div>
          <div v-if="order.couponDiscount > 0" class="save"><dt>Coupon {{ order.coupon }}</dt><dd>−{{ formatPHP(order.couponDiscount) }}</dd></div>
          <div><dt>Shipping</dt><dd>{{ order.shipping === 0 ? 'Free' : formatPHP(order.shipping) }}</dd></div>
        </dl>
        <div class="total"><span>Total</span><strong>{{ formatPHP(order.total) }}</strong></div>
      </section>

      <div class="side">
        <section class="card" aria-labelledby="ship-title">
          <h2 id="ship-title"><v-icon size="20">mdi-truck-delivery-outline</v-icon> Delivery address</h2>
          <address>
            <strong>{{ order.customer.name }}</strong><br />
            {{ order.address.street }}<br />
            {{ order.address.city }}, {{ order.address.region }} {{ order.address.postal }}<br />
            {{ order.customer.phone }}
          </address>
        </section>
        <section class="card" aria-labelledby="pay-title">
          <h2 id="pay-title"><v-icon size="20">mdi-wallet-outline</v-icon> Payment</h2>
          <p class="pay">{{ PAYMENT_LABELS[order.payment] }}</p>
        </section>
        <!-- Sits with the other detail panels in the right column -->
        <section class="card" aria-labelledby="qr-title">
          <h2 id="qr-title"><v-icon size="20">mdi-qrcode</v-icon> Order code</h2>
          <div class="qr-row">
            <QrCode :value="orderUrl" :size="112" :label="`QR code for order ${order.id}`" />
            <p class="qr-note">Scan to reopen this receipt. Saved in this browser only.</p>
          </div>
        </section>
      </div>
    </div>

    <div class="actions">
      <v-btn color="primary" size="large" to="/">Continue shopping</v-btn>
      <v-btn variant="outlined" size="large" to="/orders">My orders</v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { formatPHP } from '../assets/js/product_list.js';
import { vFadeIn } from '../directives/fadeIn';
import { getOrder, PAYMENT_LABELS } from './orderStore';
import QrCode from './QrCode.vue';

const route = useRoute();
const router = useRouter();

const order = computed(() => getOrder(String(route.params.id)));

// Unknown order number (e.g. a stale link): back to the shop
watchEffect(() => {
  if (!order.value) router.replace('/');
});

const orderUrl = computed(() => new URL(`/order/${route.params.id}`, window.location.origin).href);

const firstName = computed(() => order.value?.customer.name.trim().split(/\s+/)[0] ?? '');
const placedOn = computed(() =>
  order.value ? new Date(order.value.date).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }) : '',
);
</script>

<style scoped>
.page {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px var(--gutter) 56px;
}
.hero {
  display: grid;
  justify-items: center;
  gap: 6px;
  margin-bottom: 36px;
  text-align: center;
}
.hero__icon {
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  margin-bottom: 12px;
  border-radius: 50%;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  box-shadow: 0 14px 28px oklch(58.4% 0.195 34 / 0.35);
}
.hero h1 {
  margin: 0;
  font-size: clamp(1.5rem, 4vw, 2rem);
  font-weight: 800;
}
.hero p {
  margin: 0;
  max-width: 520px;
  color: var(--ink-mid);
  font-weight: 600;
  line-height: 1.6;
}
.hero p strong {
  color: var(--ink);
}
.hero__date {
  font-size: 0.85rem;
  color: var(--ink-soft) !important;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 20px;
  align-items: stretch;
}
.side {
  display: grid;
  gap: 20px;
  align-content: start;
}
/* Items fills the row height so both columns end flush */
.items-card {
  display: flex;
  flex-direction: column;
}
/* Soaks up the leftover height, keeping the totals pinned to the bottom */
.items-card dl {
  margin-top: auto;
}
.card {
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.card h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  font-size: 1rem;
  font-weight: 800;
}
.card h2 .v-icon {
  color: var(--accent-text);
}
.items {
  list-style: none;
  margin: 0 0 18px;
  padding: 0 0 18px;
  border-bottom: 1px dashed var(--line);
  display: grid;
  gap: 14px;
}
.items li {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
}
.items__thumb {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--tile);
}
.items__thumb img {
  position: absolute;
  inset: 7px;
  width: calc(100% - 14px);
  height: calc(100% - 14px);
  object-fit: contain;
  mix-blend-mode: multiply;
}
.items__text {
  display: grid;
  min-width: 0;
}
.items__text strong {
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.items__text small {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.items__price {
  font-weight: 800;
  white-space: nowrap;
}
dl {
  margin: 0;
  display: grid;
  gap: 10px;
}
dl > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink-soft);
}
dd {
  margin: 0;
  color: var(--ink);
  font-weight: 700;
}
.save,
.save dd {
  color: var(--accent-text);
}
.total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--line);
  font-weight: 800;
}
.total strong {
  font-size: 1.35rem;
  color: var(--accent-text);
}
address {
  font-style: normal;
  font-weight: 600;
  line-height: 1.7;
  color: var(--ink-mid);
}
address strong {
  color: var(--ink);
}
.qr-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.qr-note {
  flex: 1 1 140px;
  min-width: 0;
  max-width: 34ch;
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.5;
  color: var(--ink-soft);
}
.pay {
  margin: 0;
  font-weight: 700;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  margin-top: 32px;
}
.actions .v-btn {
  min-width: 220px;
  font-weight: 800;
}
@media (max-width: 520px) {
  .actions .v-btn {
    min-width: 0;
    flex: 1 1 100%;
  }
}

@media (max-width: 800px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 560px) {
  .page {
    padding-top: 24px;
  }
}
</style>
