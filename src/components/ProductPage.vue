<template>
  <div class="pp page">
    <header class="pp__bar">
      <router-link to="/" class="back"><v-icon size="18">mdi-arrow-left</v-icon> Back to shop</router-link>
      <v-btn variant="text" color="primary" prepend-icon="mdi-share-variant-outline" @click="share = true">Share</v-btn>
    </header>

    <!-- Deep link: the products may still be arriving -->
    <div v-if="busy" class="pp__load" aria-live="polite">
      <div class="sk pp__load-img" />
      <div class="pp__load-text">
        <span class="sk sk--line" style="width: 70%" />
        <span class="sk sk--line" style="width: 40%" />
        <span class="sk sk--line" style="width: 55%" />
      </div>
    </div>

    <!-- Loaded, but there is no such product (stale link, or it was deleted) -->
    <div v-else-if="!product" class="pp__empty">
      <span class="pp__empty-icon"><v-icon size="40" color="white">mdi-package-variant-closed-remove</v-icon></span>
      <h1>Product not found</h1>
      <p>This product may have been removed, or the link is no longer valid.</p>
      <v-btn color="primary" size="large" to="/">Browse the shop</v-btn>
    </div>

    <ProductDetails v-else :product="product" :colors="colors" />

    <!-- Share: the QR encodes this page's own URL -->
    <v-dialog v-model="share" max-width="380">
      <v-card rounded="xl" class="share">
        <h2 class="share__title">Share this product</h2>
        <QrCode v-if="share" :value="url" :label="`QR code linking to ${product?.title ?? 'this product'}`">
          Scan to open this product on another device
        </QrCode>
        <div class="share__link">
          <input :value="url" readonly aria-label="Product link" @focus="(e) => (e.target as HTMLInputElement).select()" />
          <v-btn variant="tonal" color="primary" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</v-btn>
        </div>
        <v-btn variant="text" block @click="share = false">Close</v-btn>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import ProductDetails from './ProductDetails.vue';
import QrCode from './QrCode.vue';
import { sharedProducts, loading, loaded, loadError, loadProducts } from './productStore';
import { markViewed } from './recentStore';
import { colorsFor } from '../assets/js/product_list.js';
import { notify } from './cartStore';

const route = useRoute();
const id = computed(() => Number(route.params.id));

// Skeletons until the products have arrived (or failed), as on the shop page
const busy = computed(() => loading.value || (!loaded.value && !loadError.value));

const product = computed(() => sharedProducts.value.find((p) => p.id === id.value) ?? null);
const colors = computed(() => (product.value ? colorsFor(product.value) : []));

const share = ref(false);
const copied = ref(false);
const url = computed(() => new URL(`/product/${id.value}`, window.location.origin).href);

onMounted(loadProducts);

// Counts as a view once it actually resolves, and again if the id changes
watch(product, (p) => p && markViewed(p.id), { immediate: true });
watch(share, (open) => open && (copied.value = false));

async function copy() {
  try {
    await navigator.clipboard.writeText(url.value);
    copied.value = true;
  } catch {
    // Clipboard blocked (insecure origin, or the user said no): the field is selectable
    notify('Copy the link from the box above');
  }
}
</script>

<style scoped>
.page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px var(--gutter) 56px;
}
.pp__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--ink-soft);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 700;
}
.back:hover {
  color: var(--accent-text);
}

/* Loading */
.pp__load {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 28px;
  padding: 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
.pp__load-img {
  height: 260px;
  border-radius: 16px;
}
.pp__load-text {
  display: grid;
  gap: 14px;
  align-content: start;
  padding-top: 12px;
}

/* Not found */
.pp__empty {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 56px 0;
  text-align: center;
}
.pp__empty-icon {
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  border-radius: 50%;
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  box-shadow: 0 14px 28px oklch(58.4% 0.195 34 / 0.35);
}
.pp__empty h1 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
}
.pp__empty p {
  margin: 0 0 14px;
  max-width: 420px;
  color: var(--ink-mid);
  font-weight: 600;
  line-height: 1.6;
}

/* Share dialog */
.share {
  display: grid;
  gap: 16px;
  padding: 22px;
  text-align: center;
}
.share__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
}
.share__link {
  display: flex;
  gap: 8px;
}
.share__link input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--tint);
  color: var(--ink-mid);
  font-family: var(--font);
  font-size: 0.82rem;
  font-weight: 600;
}
.share__link input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

@media (max-width: 700px) {
  .pp__load {
    grid-template-columns: minmax(0, 1fr);
  }
  .pp__load-img {
    height: 200px;
  }
}
</style>
