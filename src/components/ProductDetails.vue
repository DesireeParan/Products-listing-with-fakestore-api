<!--
  The product detail view: hero, options, and the buy footer.

  Rendered in two places and deliberately unaware of both: ProductDetailsModal
  wraps it in a dialog, and ProductPage renders it at /product/:id. Keeping it
  here means the two can never drift apart.
-->
<template>
  <article v-if="product" class="pd">
    <button v-if="dismissable" type="button" class="pd__close" aria-label="Close" @click="emit('close')">
      <v-icon>mdi-close</v-icon>
    </button>

    <!-- Hero -->
    <section class="pd__hero">
      <div class="pd__intro">
        <h2 class="pd__title">{{ product.title }}</h2>
        <p class="pd__category">{{ product.category }}</p>
        <div class="pd__rating">
          <v-rating
            :model-value="rating"
            active-color="#fff"
            color="rgba(255,255,255,0.45)"
            half-increments
            readonly
            density="compact"
            size="18"
          />
          <span>{{ rating }} ({{ reviews }} reviews)</span>
        </div>
      </div>

      <div class="pd__image">
        <img :key="product.id" :src="product.image" :alt="product.title" v-fade-in />
        <button
          type="button"
          class="pd__heart"
          :class="{ 'pd__heart--on': fav }"
          :aria-pressed="fav"
          :aria-label="fav ? 'Remove from favourites' : 'Add to favourites'"
          @click="toggleFavourite(product.id)"
        >
          <v-icon size="22">{{ fav ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
        </button>
      </div>
    </section>

    <!-- Sheet -->
    <section class="pd__sheet">
      <div class="pd__body">
        <div class="pd__block">
          <h3>Description</h3>
          <p class="pd__desc">{{ product.description }}</p>
        </div>

        <div class="pd__options">
          <div v-if="showSizes" class="pd__block">
            <h3 id="pd-size">Size</h3>
            <div class="pd__sizes" role="radiogroup" aria-labelledby="pd-size">
              <button
                v-for="s in sizes"
                :key="s"
                type="button"
                role="radio"
                class="pd__size"
                :class="{ 'pd__size--on': selectedSize === s }"
                :aria-checked="selectedSize === s"
                @click="selectedSize = s"
              >
                {{ s }}
              </button>
            </div>
          </div>

          <div v-if="colors.length" class="pd__block">
            <h3 id="pd-color">Color</h3>
            <div class="pd__colors" role="radiogroup" aria-labelledby="pd-color">
              <button
                v-for="c in colors"
                :key="c"
                type="button"
                role="radio"
                class="pd__color"
                :class="{ 'pd__color--on': selectedColor === c }"
                :style="{ backgroundColor: c.toLowerCase() }"
                :title="c"
                :aria-label="c"
                :aria-checked="selectedColor === c"
                @click="selectedColor = c"
              >
                <v-icon v-if="selectedColor === c" size="16" :color="getContrastColor(c)">mdi-check</v-icon>
              </button>
            </div>
          </div>
        </div>

        <div class="pd__perk">
          <v-icon size="20">mdi-ticket-percent-outline</v-icon>
          <span>New user voucher <strong>10% off</strong> applied</span>
        </div>

        <div class="pd__ship">
          <div class="pd__ship-info">
            <v-icon size="20">mdi-truck-delivery-outline</v-icon>
            <span>Shipping <strong>{{ shippingFeeLabel }}</strong> · 100% delivery or money back</span>
          </div>
          <div class="pd__ship-to">
            <v-select v-model="selectedCountry" :items="countries" placeholder="Country" hide-details aria-label="Country" />
            <v-select v-model="selectedCity" :items="filteredCities" placeholder="City" hide-details :disabled="!selectedCountry" aria-label="City" />
          </div>
        </div>
      </div>

      <footer class="pd__foot">
        <div class="pd__buy">
          <div class="pd__price">
            <strong>{{ formatPHP(total) }}</strong>
            <s>{{ formatPHP(originalTotal) }}</s>
            <small v-if="lowStock" class="pd__stock">Only {{ maxQty }} left</small>
          </div>
          <div class="pd__qty" role="group" aria-label="Quantity">
            <button type="button" aria-label="Decrease quantity" :disabled="quantity <= 1" @click="decrementQuantity">
              <v-icon size="20">mdi-minus</v-icon>
            </button>
            <output>{{ quantity }}</output>
            <button type="button" aria-label="Increase quantity" :disabled="quantity >= maxQty" @click="increase">
              <v-icon size="20">mdi-plus</v-icon>
            </button>
          </div>
        </div>
        <div class="pd__actions">
          <v-btn class="pd__cart" variant="outlined" size="x-large" prepend-icon="mdi-cart-outline" @click="addCurrent(false)">Add to cart</v-btn>
          <v-btn class="pd__now" color="primary" size="x-large" @click="addCurrent(true)">Buy now</v-btn>
        </div>
      </footer>
    </section>
  </article>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { addToCart, notify, toast } from './cartStore';
import { isFavourite, toggleFavourite } from './favouritesStore';
// @ts-ignore
import { useProductDetailsModal } from '@/assets/js/product_details.js';
import { formatPHP, pricePHP, hasSizes } from '@/assets/js/product_list.js';
import { vFadeIn } from '@/directives/fadeIn';

const props = withDefaults(
  defineProps<{
    product?: any;
    colors?: string[];
    /** Shows the corner close button; the modal sets it, the page does not. */
    dismissable?: boolean;
  }>(),
  { product: null, colors: () => [], dismissable: false },
);
const emit = defineEmits<{ close: [] }>();

const {
  sizes, quantity, decrementQuantity, getContrastColor,
  conversionRate, countries, selectedCountry, selectedCity, filteredCities,
} = useProductDetailsModal(props);

const DISCOUNT = 0.1;
const SHIPPING_USD = 4.99;

const rating = computed(() => props.product?.rating?.rate || 4.5);
const reviews = computed(() => props.product?.rating?.count || 120);

const unitPrice = computed(() => (props.product ? pricePHP(props.product) : 0));
const originalTotal = computed(() => unitPrice.value * quantity.value);
const total = computed(() => originalTotal.value * (1 - DISCOUNT));
const shippingFeeLabel = formatPHP(SHIPPING_USD * conversionRate);

const showSizes = computed(() => hasSizes(props.product?.category));
const fav = computed(() => (props.product ? isFavourite(props.product.id) : false));

// Stock: the quantity can't exceed what is available
const maxQty = computed(() => Math.max(1, props.product?.available ?? 99));
const lowStock = computed(() => maxQty.value <= 10);
function increase() {
  if (quantity.value < maxQty.value) quantity.value++;
}

// Per-product selections reset each time a product is opened
const selectedSize = ref('M');
const selectedColor = ref('');
watch(
  () => props.product,
  () => {
    selectedSize.value = 'M';
    quantity.value = 1;
  },
);
watch(
  () => props.colors,
  (c) => (selectedColor.value = c[0] ?? ''),
  { immediate: true },
);
// Add the current selection to the cart; "Buy now" then goes straight to checkout
const router = useRouter();
function addCurrent(goToCart: boolean) {
  const p = props.product;
  if (!p) return;
  const added = addToCart(
    {
      id: p.id, title: p.title, image: p.image, price: unitPrice.value,
      size: showSizes.value ? selectedSize.value : '', color: selectedColor.value, max: maxQty.value,
    },
    quantity.value,
  );
  emit('close');
  if (goToCart) {
    toast.value.show = false;
    router.push('/cart');
  } else if (added === 0) {
    notify('Already at maximum stock', { label: 'View cart', to: '/cart' }, p.title);
  } else {
    notify('Added to cart', { label: 'View cart', to: '/cart' }, p.title);
  }
}

watch(selectedCountry, () => {
  selectedCity.value = filteredCities.value[0] ?? '';
});
</script>

<style src="@/assets/css/product_details.css"></style>
