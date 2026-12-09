<template>
  <div class="cart page">
    <header class="page-header">
      <div>
        <h1>Cart</h1>
        <p v-if="cartCount" class="lede">{{ cartCount }} {{ cartCount === 1 ? 'item' : 'items' }} in your cart</p>
      </div>
      <v-btn v-if="cartItems.length" variant="text" color="primary" prepend-icon="mdi-trash-can-outline" @click="clearCart">
        Clear cart
      </v-btn>
    </header>

    <!-- Empty -->
    <div v-if="!cartItems.length" class="empty">
      <span class="empty__icon"><v-icon size="40">mdi-cart-outline</v-icon></span>
      <h2>Your cart is empty</h2>
      <p>Browse the shop and add something you like.</p>
      <v-btn color="primary" size="large" to="/">Start shopping</v-btn>
    </div>

    <div v-else class="layout">
      <!-- Items -->
      <ul class="items" aria-label="Cart items">
        <li v-for="item in cartItems" :key="item.key" class="item">
          <div class="item__thumb"><img :src="item.image" :alt="item.title" v-fade-in /></div>

          <div class="item__info">
            <h3 class="item__title">{{ item.title }}</h3>
            <p class="item__meta">
              <span v-if="item.size">Size {{ item.size }}</span>
              <span v-if="item.color" class="item__color">
                <i :style="{ backgroundColor: item.color.toLowerCase() }" />{{ item.color }}
              </span>
              <span v-if="item.max <= 10" class="item__stock">Only {{ item.max }} in stock</span>
            </p>
            <span class="item__unit">{{ formatPHP(item.price) }} each</span>
          </div>

          <div class="item__side">
            <button type="button" class="item__remove" :aria-label="`Remove ${item.title}`" @click="removeFromCart(item.key)">
              <v-icon size="20">mdi-trash-can-outline</v-icon>
            </button>
            <div class="qty" role="group" :aria-label="`Quantity of ${item.title}`">
              <button type="button" aria-label="Decrease quantity" :disabled="item.qty <= 1" @click="setQty(item.key, item.qty - 1)">
                <v-icon size="18">mdi-minus</v-icon>
              </button>
              <output>{{ item.qty }}</output>
              <button type="button" aria-label="Increase quantity" :disabled="item.qty >= item.max" @click="setQty(item.key, item.qty + 1)">
                <v-icon size="18">mdi-plus</v-icon>
              </button>
            </div>
            <strong class="item__total">{{ formatPHP(item.price * item.qty) }}</strong>
          </div>
        </li>
      </ul>

      <!-- Summary -->
      <aside class="summary" aria-label="Order summary">
        <h2>Order summary</h2>

        <!-- Free shipping progress -->
        <div class="ship">
          <p v-if="freeShipping">
            <v-icon size="18">mdi-truck-delivery-outline</v-icon> You've unlocked <strong>free shipping</strong>
          </p>
          <p v-else>
            <v-icon size="18">mdi-truck-delivery-outline</v-icon> Add <strong>{{ formatPHP(toFreeShipping) }}</strong> more for free shipping
          </p>
          <v-progress-linear :model-value="shipProgress" color="primary" bg-color="surface-variant" rounded height="8" aria-label="Progress to free shipping" />
        </div>

        <!-- Coupon -->
        <form class="coupon" @submit.prevent="submitCoupon">
          <v-text-field
            v-model="code"
            placeholder="Coupon code"
            hide-details="auto"
            :error-messages="couponError"
            aria-label="Coupon code"
            @update:model-value="couponError = ''"
          />
          <v-btn type="submit" variant="flat" class="coupon__apply" :disabled="!code.trim()">Apply</v-btn>
        </form>
        <p v-if="coupon" class="coupon__applied">
          <v-icon size="16">mdi-ticket-percent-outline</v-icon>
          <strong>{{ coupon }}</strong> · {{ COUPONS[coupon] }}
          <button type="button" aria-label="Remove coupon" @click="removeCoupon"><v-icon size="16">mdi-close</v-icon></button>
        </p>
        <p v-else class="coupon__hint">Try <strong>EXTRA5</strong> or <strong>FREESHIP</strong></p>

        <dl>
          <div><dt>Subtotal</dt><dd>{{ formatPHP(subtotal) }}</dd></div>
          <div class="summary__save">
            <dt><v-icon size="16">mdi-ticket-percent-outline</v-icon> New user voucher (10%)</dt>
            <dd>−{{ formatPHP(discount) }}</dd>
          </div>
          <div v-if="couponDiscount > 0" class="summary__save">
            <dt><v-icon size="16">mdi-ticket-percent-outline</v-icon> Coupon {{ coupon }}</dt>
            <dd>−{{ formatPHP(couponDiscount) }}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{{ shipping === 0 ? 'Free' : formatPHP(shipping) }}</dd>
          </div>
        </dl>
        <div class="summary__total">
          <span>Total</span>
          <strong>{{ formatPHP(total) }}</strong>
        </div>
        <v-btn color="primary" size="x-large" block class="summary__cta" to="/checkout">Checkout</v-btn>
        <v-btn variant="text" block to="/">Continue shopping</v-btn>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatPHP } from '../assets/js/product_list.js';
import { vFadeIn } from '../directives/fadeIn';
import {
  cartItems, cartCount, subtotal, discount, couponDiscount, shipping, total, coupon, freeShipping,
  toFreeShipping, discountedSubtotal, FREE_SHIPPING_MIN, COUPONS,
  setQty, removeFromCart, clearCart, applyCoupon, removeCoupon,
} from './cartStore';

const shipProgress = computed(() => Math.min(100, (discountedSubtotal.value / FREE_SHIPPING_MIN) * 100));

const code = ref('');
const couponError = ref('');
function submitCoupon() {
  if (applyCoupon(code.value)) {
    code.value = '';
    couponError.value = '';
  } else {
    couponError.value = 'That code isn\'t valid';
  }
}
</script>

<style scoped>
.page {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 28px var(--gutter) 48px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}
.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.2;
}
.lede {
  margin: 4px 0 0;
  color: var(--ink-soft);
  font-weight: 600;
}

/* Empty state */
.empty {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 80px 0;
  text-align: center;
  color: var(--ink-soft);
}
.empty__icon {
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-text);
}
.empty h2 {
  margin: 14px 0 0;
  color: var(--ink);
  font-size: 1.25rem;
  font-weight: 800;
}
.empty p {
  margin: 0 0 14px;
}

/* Layout */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 32px;
  align-items: start;
}

/* Items */
.items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}
.item {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  gap: 18px;
  align-items: center;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.item__thumb {
  position: relative;
  width: 96px;
  height: 96px;
  border-radius: 16px;
  background: var(--tile);
  overflow: hidden;
}
.item__thumb img {
  position: absolute;
  inset: 12px;
  width: calc(100% - 24px);
  height: calc(100% - 24px);
  object-fit: contain;
  mix-blend-mode: multiply;
}
.item__title {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 6px 0 0;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-soft);
}
.item__color {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.item__color i {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  outline: 1.5px solid var(--line);
}
.item__stock {
  color: var(--accent-text);
}
.item__unit {
  display: block;
  margin-top: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.item__side {
  display: grid;
  grid-template-columns: auto auto;
  grid-template-areas:
    'remove remove'
    'qty    total';
  justify-items: end;
  align-items: center;
  gap: 12px 18px;
}
.item__remove {
  grid-area: remove;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--ink-soft);
  cursor: pointer;
  transition: background var(--t-fast) var(--ease), color var(--t-fast) var(--ease), transform var(--t-fast) var(--ease);
}
.item__remove:hover {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.item__remove:active {
  transform: scale(0.9);
}
.item__total {
  grid-area: total;
  min-width: 96px;
  text-align: right;
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--accent-text);
  white-space: nowrap;
}
.qty {
  grid-area: qty;
  display: flex;
  align-items: center;
  gap: 12px;
}
.qty button {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  color: #fff;
  cursor: pointer;
  transition: background var(--t-fast) var(--ease), transform var(--t-fast) var(--ease-spring);
}
.qty button:active:not(:disabled) {
  transform: scale(0.88);
}
.qty button:hover:not(:disabled) {
  background: var(--accent-hover);
}
.qty button:disabled {
  background: var(--accent-soft);
  color: var(--ink-faint);
  cursor: not-allowed;
}
.qty output {
  min-width: 20px;
  text-align: center;
  font-weight: 800;
}
.item__remove:focus-visible,
.qty button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Summary */
.summary {
  position: sticky;
  top: 96px;
  padding: 24px;
  border-radius: 24px;
  background: var(--tint);
}
.summary h2 {
  margin: 0 0 16px;
  font-size: 1.1rem;
  font-weight: 800;
}

.ship {
  margin-bottom: 18px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink-mid);
}
.ship p {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
}
.ship .v-icon {
  color: var(--accent-text);
}
.ship strong {
  color: var(--ink);
}

.coupon {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.coupon :deep(.v-field) {
  background: var(--surface);
  border: 1px solid oklch(88% 0.008 286);
  border-radius: 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.coupon :deep(.v-field:hover) {
  border-color: oklch(80% 0.012 286);
}
.coupon :deep(.v-field.v-field--focused) {
  border-color: var(--ink-mid);
  box-shadow: 0 0 0 3px oklch(88% 0.008 286 / 0.35);
}
.coupon :deep(.v-field--error) {
  border-color: rgb(var(--v-theme-error));
}
.coupon :deep(.v-field__outline) {
  display: none;
}
.coupon :deep(input::placeholder) {
  color: var(--ink-soft);
  opacity: 1;
}
.coupon .v-btn.coupon__apply {
  height: 48px;
  font-weight: 800;
  border-radius: 12px;
  background: oklch(90% 0.006 286);
  color: var(--ink-mid);
  box-shadow: none;
}
.coupon .v-btn.coupon__apply:hover {
  background: oklch(85% 0.008 286);
  color: var(--ink);
}
.coupon .v-btn.coupon__apply.v-btn--disabled {
  background: oklch(93% 0.004 286) !important;
  color: var(--ink-faint) !important;
  opacity: 1;
}
.coupon__hint,
.coupon__applied {
  margin: 8px 4px 18px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.coupon__applied {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--accent-text);
}
.coupon__applied button {
  margin-left: auto;
  display: grid;
  place-items: center;
  border: 0;
  background: none;
  color: var(--ink-soft);
  cursor: pointer;
}

.summary dl {
  margin: 0;
  display: grid;
  gap: 12px;
}
.summary dl > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.summary dt {
  display: flex;
  align-items: center;
  gap: 6px;
}
.summary dd {
  margin: 0;
  color: var(--ink);
  font-weight: 700;
  white-space: nowrap;
}
.summary__save dt .v-icon,
.summary__save dd {
  color: var(--accent-text);
}
.summary__total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 18px 0 20px;
  padding-top: 18px;
  border-top: 1px dashed var(--ink-faint);
  font-weight: 800;
}
.summary__total strong {
  font-size: 1.5rem;
  color: var(--accent-text);
}
.summary__cta {
  margin-bottom: 4px;
  font-weight: 800;
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .summary {
    position: static;
  }
}
@media (max-width: 560px) {
  .page {
    padding-top: 16px;
  }
  .item {
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 12px 14px;
    padding: 12px;
  }
  .item__thumb {
    width: 72px;
    height: 72px;
  }
  .item__thumb img {
    inset: 8px;
    width: calc(100% - 16px);
    height: calc(100% - 16px);
  }
  .item__side {
    grid-column: 1 / -1;
    grid-template-columns: auto 1fr auto;
    grid-template-areas: 'qty total remove';
    justify-items: stretch;
    gap: 12px;
  }
  .item__total {
    text-align: right;
  }
  .item__remove {
    justify-self: end;
  }
}
</style>
