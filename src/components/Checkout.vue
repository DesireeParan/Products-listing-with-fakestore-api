<template>
  <div class="checkout page">
    <header class="page-header">
      <div>
        <router-link to="/cart" class="back"><v-icon size="18">mdi-arrow-left</v-icon> Back to cart</router-link>
        <h1>Checkout</h1>
      </div>
    </header>

    <form class="layout" novalidate @submit.prevent="submit">
      <div class="steps">
        <!-- Contact -->
        <section class="panel" aria-labelledby="contact-title">
          <h2 id="contact-title"><span>1</span> Contact</h2>
          <div class="fields">
            <div class="field field--full">
              <label for="co-name">Full name <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-name" required aria-required="true" v-model="form.name" autocomplete="name" placeholder="Juan Dela Cruz" hide-details="auto" :error-messages="err('name')" @blur="touch('name')" />
            </div>
            <div class="field">
              <label for="co-email">Email <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-email" required aria-required="true" v-model="form.email" type="email" autocomplete="email" placeholder="you@example.com" hide-details="auto" :error-messages="err('email')" @blur="touch('email')" />
            </div>
            <div class="field">
              <label for="co-phone">Phone <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-phone" required aria-required="true" v-model="form.phone" type="tel" autocomplete="tel" placeholder="0912 345 6789" hide-details="auto" :error-messages="err('phone')" @blur="touch('phone')" />
            </div>
          </div>
        </section>

        <!-- Address -->
        <section class="panel" aria-labelledby="address-title">
          <h2 id="address-title"><span>2</span> Delivery address</h2>
          <div class="fields">
            <div class="field field--full">
              <label for="co-street">Street address <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-street" required aria-required="true" v-model="form.street" autocomplete="street-address" placeholder="House no., street, barangay" hide-details="auto" :error-messages="err('street')" @blur="touch('street')" />
            </div>
            <div class="field">
              <label for="co-city">City <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-city" required aria-required="true" v-model="form.city" autocomplete="address-level2" placeholder="Manila" hide-details="auto" :error-messages="err('city')" @blur="touch('city')" />
            </div>
            <div class="field">
              <label for="co-region">Province / region <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-region" required aria-required="true" v-model="form.region" autocomplete="address-level1" placeholder="Metro Manila" hide-details="auto" :error-messages="err('region')" @blur="touch('region')" />
            </div>
            <div class="field">
              <label for="co-postal">Postal code <abbr class="req" title="Required" aria-label="required">*</abbr></label>
              <v-text-field id="co-postal" required aria-required="true" v-model="form.postal" inputmode="numeric" autocomplete="postal-code" placeholder="1000" hide-details="auto" :error-messages="err('postal')" @blur="touch('postal')" />
            </div>
          </div>
        </section>

        <!-- Payment -->
        <section class="panel" aria-labelledby="pay-title">
          <h2 id="pay-title"><span>3</span> Payment</h2>
          <div class="pay" role="radiogroup" aria-labelledby="pay-title">
            <button
              v-for="m in methods"
              :key="m.value"
              type="button"
              role="radio"
              class="pay__opt"
              :class="{ 'pay__opt--on': form.payment === m.value }"
              :aria-checked="form.payment === m.value"
              @click="form.payment = m.value"
            >
              <span class="pay__icon"><v-icon size="22">{{ m.icon }}</v-icon></span>
              <span class="pay__text"><strong>{{ m.label }}</strong><small>{{ m.hint }}</small></span>
              <span class="pay__radio" aria-hidden="true" />
            </button>
          </div>
          <p class="demo"><v-icon size="16">mdi-information-outline</v-icon> This is a demo store: no payment is taken and no card details are collected.</p>
        </section>
      </div>

      <!-- Summary -->
      <aside class="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <ul class="mini">
          <li v-for="item in cartItems" :key="item.key">
            <span class="mini__thumb"><img :src="item.image" :alt="item.title" v-fade-in /><b>{{ item.qty }}</b></span>
            <span class="mini__text">
              <strong>{{ item.title }}</strong>
              <small>{{ [item.size && `Size ${item.size}`, item.color].filter(Boolean).join(' · ') }}</small>
            </span>
            <span class="mini__price">{{ formatPHP(item.price * item.qty) }}</span>
          </li>
        </ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{{ formatPHP(subtotal) }}</dd></div>
          <div class="save"><dt>New user voucher (10%)</dt><dd>−{{ formatPHP(discount) }}</dd></div>
          <div v-if="couponDiscount > 0" class="save"><dt>Coupon {{ coupon }}</dt><dd>−{{ formatPHP(couponDiscount) }}</dd></div>
          <div><dt>Shipping</dt><dd>{{ shipping === 0 ? 'Free' : formatPHP(shipping) }}</dd></div>
        </dl>
        <div class="total"><span>Total</span><strong>{{ formatPHP(total) }}</strong></div>
        <v-btn type="submit" color="primary" size="x-large" block class="cta" :loading="placing">Place order</v-btn>
        <p v-if="submitted && hasErrors" class="fix" role="alert">Please fix the highlighted fields.</p>
      </aside>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { formatPHP } from '../assets/js/product_list.js';
import { vFadeIn } from '../directives/fadeIn';
import { cartItems, subtotal, discount, couponDiscount, coupon, shipping, total } from './cartStore';
import { placeOrder, orders, type PaymentMethod } from './orderStore';

const router = useRouter();

const methods: { value: PaymentMethod; label: string; hint: string; icon: string }[] = [
  { value: 'cod', label: 'Cash on delivery', hint: 'Pay when your order arrives', icon: 'mdi-cash' },
  { value: 'gcash', label: 'GCash', hint: 'Pay with your e-wallet', icon: 'mdi-wallet-outline' },
  { value: 'card', label: 'Credit / debit card', hint: 'Visa, Mastercard', icon: 'mdi-credit-card-outline' },
];

const form = reactive({
  name: '', email: '', phone: '', street: '', city: '', region: '', postal: '',
  payment: 'cod' as PaymentMethod,
});

// Prefill from the last order on this device
const last = orders.value[0];
if (last) {
  Object.assign(form, last.customer, last.address, { payment: last.payment });
}

onMounted(() => {
  if (!cartItems.value.length) router.replace('/cart');
});

// --- Validation: shown after a field is left, or after a submit attempt ---
type Field = 'name' | 'email' | 'phone' | 'street' | 'city' | 'region' | 'postal';
const touched = reactive<Record<string, boolean>>({});
const submitted = ref(false);
const touch = (f: Field) => (touched[f] = true);

const rules: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Enter your full name'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address'),
  phone: (v) => (v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a valid phone number'),
  street: (v) => (v.trim().length >= 4 ? '' : 'Enter your street address'),
  city: (v) => (v.trim() ? '' : 'Enter your city'),
  region: (v) => (v.trim() ? '' : 'Enter your province or region'),
  postal: (v) => (/^\d{4}$/.test(v.trim()) ? '' : 'Enter a 4-digit postal code'),
};
const errors = computed(() => Object.fromEntries((Object.keys(rules) as Field[]).map((f) => [f, rules[f](form[f])])));
const hasErrors = computed(() => Object.values(errors.value).some(Boolean));
const err = (f: Field) => (touched[f] || submitted.value ? errors.value[f] : '');

const placing = ref(false);
function submit() {
  submitted.value = true;
  if (hasErrors.value || !cartItems.value.length) {
    document.querySelector('.v-input--error input')?.scrollIntoView({ block: 'center' });
    (document.querySelector('.v-input--error input') as HTMLElement | null)?.focus();
    return;
  }
  placing.value = true;
  const order = placeOrder({
    customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
    address: { street: form.street.trim(), city: form.city.trim(), region: form.region.trim(), postal: form.postal.trim() },
    payment: form.payment,
  });
  router.push(`/order/${order.id}`);
}
</script>

<style scoped>
.page {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 28px var(--gutter) 48px;
}
.page-header {
  margin-bottom: 24px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink-soft);
  text-decoration: none;
}
.back:hover {
  color: var(--accent-text);
}
.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.2;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 32px;
  align-items: start;
}
.steps {
  display: grid;
  gap: 20px;
}

/* Panels */
.panel {
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.panel h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 20px;
  font-size: 1.05rem;
  font-weight: 800;
}
.panel h2 span {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  color: #fff;
  font-size: 0.8rem;
}
.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 16px;
}
.field--full {
  grid-column: 1 / -1;
}
.field label {
  display: block;
  margin: 0 0 8px 4px;
  font-size: 0.8rem;
  font-weight: 800;
}
.req {
  color: #d32f2f;
  text-decoration: none;
  font-weight: 800;
  cursor: help;
}
.field :deep(.v-field) {
  background: var(--tint);
  box-shadow: none;
}
.field :deep(.v-field__input) {
  min-height: 52px;
}

/* Payment options */
.pay {
  display: grid;
  gap: 10px;
}
.pay__opt {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px 16px;
  border: 1.5px solid var(--line);
  border-radius: 16px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color var(--t-fast) var(--ease), background var(--t-fast) var(--ease), transform var(--t-fast) var(--ease);
}
.pay__opt:hover {
  border-color: var(--accent);
}
.pay__opt:active {
  transform: scale(0.99);
}
.pay__opt--on {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.pay__opt:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.pay__icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: var(--tint);
  color: var(--accent-text);
}
.pay__opt--on .pay__icon {
  background: var(--surface);
}
.pay__text {
  display: grid;
  min-width: 0;
}
.pay__text strong {
  font-size: 0.95rem;
  font-weight: 800;
}
.pay__text small {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.pay__radio {
  margin-left: auto;
  flex: none;
  width: 20px;
  height: 20px;
  border: 2px solid var(--ink-faint);
  border-radius: 50%;
}
.pay__opt--on .pay__radio {
  border: 6px solid var(--accent);
}
.demo {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 16px 2px 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.demo .v-icon {
  margin-top: 2px;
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
.mini {
  list-style: none;
  margin: 0 0 18px;
  padding: 0 0 18px;
  border-bottom: 1px dashed var(--ink-faint);
  display: grid;
  gap: 14px;
  max-height: 280px;
  overflow-y: auto;
}
.mini li {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
}
.mini__thumb {
  position: relative;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--tile);
}
.mini__thumb img {
  position: absolute;
  inset: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 12px);
  object-fit: contain;
  mix-blend-mode: multiply;
}
.mini__thumb b {
  position: absolute;
  top: -6px;
  left: -6px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  color: #fff;
  font-size: 0.7rem;
}
.mini__text {
  display: grid;
  min-width: 0;
}
.mini__text strong {
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.mini__text small {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.mini__price {
  font-size: 0.85rem;
  font-weight: 800;
  white-space: nowrap;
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
.summary dd {
  margin: 0;
  color: var(--ink);
  font-weight: 700;
  white-space: nowrap;
}
.summary .save,
.summary .save dd {
  color: var(--accent-text);
}
.total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 18px 0 20px;
  padding-top: 18px;
  border-top: 1px dashed var(--ink-faint);
  font-weight: 800;
}
.total strong {
  font-size: 1.5rem;
  color: var(--accent-text);
}
.cta {
  font-weight: 800;
}
.fix {
  margin: 12px 0 0;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent-text);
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
  .panel {
    padding: 18px 16px;
  }
  .fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
