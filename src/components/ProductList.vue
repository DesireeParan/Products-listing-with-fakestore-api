<template>
  <div class="shop page">
    <h1 class="sr-only">Shop</h1>

    <!-- 1. Search + price filter -->
    <div class="searchrow">
      <v-text-field
        v-model="search"
        placeholder="Search products"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        class="searchrow__field"
        aria-label="Search products"
      />
      <v-menu :close-on-content-click="false" location="bottom end">
        <template #activator="{ props }">
          <button v-bind="props" class="round-btn searchrow__filter" :class="{ 'round-btn--active': hasPriceFilter }" aria-label="Filter by price">
            <v-icon>mdi-tune-variant</v-icon>
          </button>
        </template>
        <v-card class="price-panel" min-width="290" rounded="xl">
          <p class="price-panel__title">Price range (₱)</p>
          <div class="price-panel__row">
            <v-text-field v-model.number="minPrice" placeholder="Min" type="number" hide-details aria-label="Minimum price" />
            <span class="price-panel__dash">–</span>
            <v-text-field v-model.number="maxPrice" placeholder="Max" type="number" hide-details aria-label="Maximum price" />
          </div>
          <v-btn variant="text" size="small" color="primary" :disabled="!hasPriceFilter" @click="clearPrice">Clear</v-btn>
        </v-card>
      </v-menu>
    </div>

    <!-- 2. Categories -->
    <div class="cats" role="group" aria-label="Categories">
      <button
        v-for="cat in categoryOptions"
        :key="cat.value"
        class="cat"
        :class="{ 'cat--on': selectedCategory === cat.value }"
        :aria-pressed="selectedCategory === cat.value"
        @click="selectedCategory = cat.value"
      >
        <span class="cat__icon"><v-icon size="24">{{ cat.icon }}</v-icon></span>
        <span class="cat__label">{{ cat.title }}</span>
      </button>
      <!-- Categories arrive with the products -->
      <span v-for="n in busy ? 4 : 0" :key="`sk${n}`" class="cat cat--sk" aria-hidden="true">
        <span class="cat__icon sk" />
        <span class="sk sk--line cat__sk-label" />
      </span>
    </div>

    <!-- 3. Special offers -->
    <section v-if="busy" class="section" aria-hidden="true">
      <div class="sk-head"><div class="sk sk--line sk--title" /></div>
      <div class="banners">
        <div class="banner-sk sk" />
        <div class="banner-sk sk" />
      </div>
    </section>
    <section v-else-if="showFeatured" class="section" aria-labelledby="offers-title">
      <h2 id="offers-title" class="section__title">Special offers</h2>
      <div class="banners">
        <article
          v-for="(item, i) in featured"
          :key="item.id"
          class="banner"
          :class="i === 0 ? 'banner--accent' : 'banner--dark'"
          tabindex="0"
          @click="openProduct(item)"
          @keydown.enter="openProduct(item)"
        >
          <div class="banner__text">
            <span class="banner__tag">{{ i === 0 ? 'Best seller' : 'Trending' }}</span>
            <h3>{{ item.title }}</h3>
            <span class="banner__price">{{ formatPHP(pricePHP(item)) }}</span>
          </div>
          <div class="banner__img"><img :src="item.image" :alt="item.title" v-fade-in /></div>
        </article>
      </div>
    </section>

    <!-- 4. Recommended -->
    <section class="section" aria-labelledby="rec-title">
      <div class="section__head">
        <h2 id="rec-title" class="section__title">
          {{ selectedCategory === 'favourites' ? 'Favourites' : 'Recommended' }}
          <small v-if="!busy" aria-live="polite">{{ filteredProducts.length }}</small>
        </h2>
        <div class="section__tools">
          <v-select v-model="sortOption" :items="sortOptions" hide-details class="sort" aria-label="Sort products" />
          <v-btn color="primary" prepend-icon="mdi-plus" @click="showAddProduct = true">Add</v-btn>
        </div>
      </div>

      <div v-if="busy" class="grid" role="status" aria-label="Loading products">
        <div v-for="n in PAGE_SIZE" :key="n" class="card card--sk" aria-hidden="true">
          <div class="card__media sk" />
          <div class="card__body">
            <div class="sk-title">
              <span class="sk sk--line" style="width: 92%" />
              <span class="sk sk--line" style="width: 64%" />
            </div>
            <p class="card__sub"><span class="sk sk--line sk-sub" /></p>
            <div class="card__foot">
              <span class="sk sk--line" style="width: 42%; height: 18px" />
              <span class="sk" style="width: 30px; height: 30px; border-radius: 10px" />
            </div>
          </div>
        </div>
      </div>

      <v-alert v-else-if="loadError" type="error" variant="tonal" rounded="xl" class="state">
        We couldn't load products. <a href="#" @click.prevent="retry">Try again</a>
      </v-alert>

      <div v-else-if="filteredProducts.length === 0" class="state state--empty">
        <span class="state__icon"><v-icon size="36">{{ onFavourites && !search ? 'mdi-heart-outline' : 'mdi-magnify-close' }}</v-icon></span>
        <template v-if="onFavourites && !search">
          <h3>No favourites yet</h3>
          <p>Tap the heart on a product to save it here.</p>
          <v-btn color="primary" @click="resetFilters">Browse all products</v-btn>
        </template>
        <template v-else>
          <h3>No products found</h3>
          <p>Try a different search or clear your filters.</p>
          <v-btn color="primary" @click="resetFilters">Reset filters</v-btn>
        </template>
      </div>

      <template v-else>
        <div class="grid">
          <article
            v-for="product in visibleProducts"
            :key="product.id"
            class="card"
            tabindex="0"
            @click="openProduct(product)"
            @keydown.enter="openProduct(product)"
          >
            <div class="card__media">
              <img :src="product.image" :alt="product.title" loading="lazy" v-fade-in />
              <button
                class="card__like"
                :class="{ 'card__like--on': isFavourite(product.id) }"
                :aria-label="isFavourite(product.id) ? 'Remove from favourites' : 'Add to favourites'"
                :aria-pressed="isFavourite(product.id)"
                @click.stop="toggleFavourite(product.id)"
                @keydown.enter.stop
              >
                <v-icon size="20">{{ isFavourite(product.id) ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
              </button>
            </div>
            <div class="card__body">
              <h3 class="card__title">{{ product.title }}</h3>
              <p class="card__sub">
                <template v-if="product.rating?.rate">
                  <v-icon size="14" color="#f5a524">mdi-star</v-icon>{{ product.rating.rate }} ·
                </template>
                {{ formatSold(product.sold) }} sold
              </p>
              <div class="card__foot">
                <span class="card__price">{{ formatPHP(pricePHP(product)) }}</span>
                <span class="card__add" aria-hidden="true"><v-icon size="18" color="white">mdi-plus</v-icon></span>
              </div>
            </div>
          </article>
        </div>

        <div class="more">
          <p>Showing {{ visibleProducts.length }} of {{ filteredProducts.length }}</p>
          <v-btn v-if="hasMore" variant="outlined" size="large" class="more__btn" @click="visibleCount += PAGE_SIZE">Load more</v-btn>
        </div>
      </template>
    </section>

    <ProductDetailsModal :show="showModal" :product="selectedProduct" :colors="availableColors" @close="showModal = false" />
    <AddProductModal :show="showAddProduct" @add="addProductFromModal" @close="showAddProduct = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  sharedProducts as products, categories, loading, loaded, loadError, loadProducts, addUserProduct,
} from './productStore';
import { vFadeIn } from '../directives/fadeIn';
import { favourites, isFavourite, toggleFavourite } from './favouritesStore';
import { notify } from './cartStore';
import AddProductModal from './AddProductModal.vue';
import ProductDetailsModal from './ProductDetailsModal.vue';
import { formatSold, formatPHP, pricePHP, colorsFor } from '../assets/js/product_list.js';
import type { Product } from './types';

const PAGE_SIZE = 12;

// Skeletons show from the first paint until the products have arrived (or failed)
const busy = computed(() => loading.value || (!loaded.value && !loadError.value));

const sortOptions = [
  { title: 'Popular', value: 'popular' },
  { title: 'Price: low to high', value: 'price-asc' },
  { title: 'Price: high to low', value: 'price-desc' },
];
const SORT_VALUES = sortOptions.map((o) => o.value);

const categoryIcons: Record<string, string> = {
  all: 'mdi-view-grid-outline',
  favourites: 'mdi-heart-outline',
  electronics: 'mdi-laptop',
  jewelery: 'mdi-diamond-stone',
  "men's clothing": 'mdi-tshirt-crew-outline',
  "women's clothing": 'mdi-hanger',
};

// --- Filter state, kept in the URL so reload / back / shared links keep it ---
const route = useRoute();
const router = useRouter();

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (str(v) !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

const search = ref(str(route.query.q));
const selectedCategory = ref(str(route.query.cat) || 'all');
const sortOption = ref(SORT_VALUES.includes(str(route.query.sort)) ? str(route.query.sort) : 'popular');
const minPrice = ref<number | null>(num(route.query.min));
const maxPrice = ref<number | null>(num(route.query.max));

function applyQuery(q: Record<string, unknown>) {
  search.value = str(q.q);
  selectedCategory.value = str(q.cat) || 'all';
  sortOption.value = SORT_VALUES.includes(str(q.sort)) ? str(q.sort) : 'popular';
  minPrice.value = num(q.min);
  maxPrice.value = num(q.max);
}
// Links such as "Favourites" in the footer change the query while this page is open
watch(() => route.query, (q) => {
  const next = JSON.stringify(buildQuery());
  const incoming = JSON.stringify(buildQuery({ q: str(q.q), cat: str(q.cat) || 'all', sort: SORT_VALUES.includes(str(q.sort)) ? str(q.sort) : 'popular', min: num(q.min), max: num(q.max) }));
  if (next !== incoming) applyQuery(q);
});

function buildQuery(v = { q: search.value, cat: selectedCategory.value, sort: sortOption.value, min: minPrice.value, max: maxPrice.value }) {
  const query: Record<string, string> = {};
  if (v.q?.trim()) query.q = v.q.trim();
  if (v.cat && v.cat !== 'all') query.cat = v.cat;
  if (v.sort !== 'popular') query.sort = v.sort;
  if (v.min) query.min = String(v.min);
  if (v.max) query.max = String(v.max);
  return query;
}

let queryTimer: ReturnType<typeof setTimeout> | undefined;
watch([search, selectedCategory, sortOption, minPrice, maxPrice], () => {
  clearTimeout(queryTimer);
  queryTimer = setTimeout(() => router.replace({ query: buildQuery() }), 250);
});
onUnmounted(() => clearTimeout(queryTimer));

// --- Modal state ---
const showModal = ref(false);
const showAddProduct = ref(false);
const selectedProduct = ref<any>(null);
const availableColors = ref<string[]>([]);

const onFavourites = computed(() => selectedCategory.value === 'favourites');

const categoryOptions = computed(() => [
  { title: 'All', value: 'all', icon: categoryIcons.all },
  { title: 'Favourites', value: 'favourites', icon: categoryIcons.favourites },
  ...categories.value.map((c) => ({
    title: c.replace(/ clothing$/, '').replace(/^./, (ch) => ch.toUpperCase()),
    value: c,
    icon: categoryIcons[c] ?? 'mdi-tag-outline',
  })),
]);

const hasPriceFilter = computed(() => !!minPrice.value || !!maxPrice.value);

function clearPrice() {
  minPrice.value = null;
  maxPrice.value = null;
}

function resetFilters() {
  search.value = '';
  selectedCategory.value = 'all';
  clearPrice();
}

const filteredProducts = computed(() => {
  const q = search.value?.trim().toLowerCase();
  const min = minPrice.value || null;
  const max = maxPrice.value || null;

  const list = products.value.filter((p) => {
    if (q && !(p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))) return false;
    if (selectedCategory.value === 'favourites') {
      if (!favourites.value.includes(p.id)) return false;
    } else if (selectedCategory.value !== 'all' && p.category !== selectedCategory.value) return false;
    const price = pricePHP(p);
    if (min !== null && price < min) return false;
    if (max !== null && price > max) return false;
    return true;
  });

  const sorters: Record<string, (a: any, b: any) => number> = {
    popular: (a, b) => (b.sold ?? 0) - (a.sold ?? 0),
    'price-asc': (a, b) => pricePHP(a) - pricePHP(b),
    'price-desc': (a, b) => pricePHP(b) - pricePHP(a),
  };
  return [...list].sort(sorters[sortOption.value]);
});

// --- "Load more": show a page at a time, start over when the filters change ---
const visibleCount = ref(PAGE_SIZE);
watch([search, selectedCategory, sortOption, minPrice, maxPrice], () => (visibleCount.value = PAGE_SIZE));
const visibleProducts = computed(() => filteredProducts.value.slice(0, visibleCount.value));
const hasMore = computed(() => visibleCount.value < filteredProducts.value.length);

// Promo banners: the two best sellers, shown only on the unfiltered view
const featured = computed(() => [...products.value].sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0)).slice(0, 2));
const showFeatured = computed(
  () => !loading.value && !loadError.value && featured.value.length === 2 &&
    !search.value && selectedCategory.value === 'all' && !hasPriceFilter.value,
);


// --- Data ---
onMounted(loadProducts);
function retry() {
  loadProducts();
}

// --- Actions ---
function openProduct(product: Product) {
  selectedProduct.value = product;
  availableColors.value = colorsFor(product);
  showModal.value = true;
}

function addProductFromModal(input: any) {
  const product = addUserProduct(input);
  showAddProduct.value = false;
  notify('Product added', undefined, product.title);
}
</script>

<style scoped>
.page {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 28px var(--gutter) 48px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* Search row */
.searchrow {
  display: flex;
  align-items: center;
  gap: 12px;
}
.searchrow__field {
  flex: 1;
}
.searchrow__field :deep(.v-field) {
  background: var(--tint);
  box-shadow: none;
}
.searchrow__filter {
  width: 48px;
  height: 48px;
  flex: none;
}
.price-panel {
  padding: 20px;
  display: grid;
  gap: 12px;
  justify-items: end;
  box-shadow: 0 16px 40px var(--shadow) !important;
}
.price-panel__title {
  justify-self: start;
  margin: 0;
  font-weight: 800;
}
.price-panel__row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.price-panel__dash {
  color: var(--ink-soft);
}

/* Categories */
.cats {
  display: flex;
  gap: 8px;
  margin: 24px calc(var(--gutter) * -1) 0;
  padding: 0 var(--gutter) 4px;
  overflow-x: auto;
  scrollbar-width: none;
}
.cats::-webkit-scrollbar {
  display: none;
}
.cat {
  flex: none;
  width: 84px;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink-soft);
  font: inherit;
  cursor: pointer;
}
.cat__icon {
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  border-radius: 20px;
  background: var(--tint);
  color: var(--ink);
  transition: background 0.2s, color 0.2s, transform 0.2s;
}
.cat:hover .cat__icon {
  transform: translateY(-2px);
}
.cat--on .cat__icon {
  background: var(--accent);
  color: #fff;
  box-shadow: 0 10px 20px rgba(214, 61, 24, 0.3);
}
.cat__label {
  font-size: 0.78rem;
  font-weight: 700;
}
.cat--on .cat__label {
  color: var(--ink);
}
.cat:focus-visible .cat__icon {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Sections */
.section {
  margin-top: 36px;
}
.section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.section__title {
  margin: 0 0 18px;
  font-size: 1.2rem;
  font-weight: 800;
}
.section__head .section__title {
  margin: 0;
}
.section__title small {
  margin-left: 6px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--tint);
  color: var(--ink-soft);
  font-size: 0.75rem;
  font-weight: 700;
  vertical-align: middle;
}
.section__tools {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sort {
  width: 190px;
}
.sort :deep(.v-field) {
  background: var(--tint);
  box-shadow: none;
}

/* Banners: gradient ends are dark enough for white text (4:1+) */
.banners {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 170px;
  padding: 24px 24px 24px 28px;
  border-radius: 28px;
  color: #fff;
  overflow: hidden;
  cursor: pointer;
  outline: none;
  transition: transform 0.25s, box-shadow 0.25s;
}
.banner:hover,
.banner:focus-visible {
  transform: translateY(-3px);
  box-shadow: 0 18px 36px var(--shadow);
}
.banner--accent {
  background: linear-gradient(135deg, #c9360f 0%, #de4a1d 100%);
}
.banner--dark {
  background: linear-gradient(135deg, #1f2230 0%, #3a3f55 100%);
}
.banner__text {
  min-width: 0;
  display: grid;
  gap: 10px;
  justify-items: start;
}
.banner__tag {
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.banner h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.banner__price {
  font-size: 1.25rem;
  font-weight: 800;
}
.banner__img {
  flex: none;
  width: 124px;
  height: 124px;
  padding: 14px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #fff;
}
.banner__img img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

/* Grid + cards */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 28px 20px;
}
.card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  cursor: pointer;
  outline: none;
}
.card__media {
  --pad: 32px;
  position: relative;
  flex: none;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: var(--tile);
  border-radius: var(--radius);
  transition: box-shadow 0.25s, transform 0.25s;
}
/* Absolutely positioned so the image's own size can never stretch the tile */
.card__media img {
  position: absolute;
  inset: var(--pad);
  width: calc(100% - var(--pad) * 2);
  height: calc(100% - var(--pad) * 2);
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: opacity 0.4s ease, transform 0.35s;
}
.card:hover .card__media,
.card:focus-visible .card__media {
  transform: translateY(-3px);
  box-shadow: 0 16px 32px var(--shadow);
}
.card:hover .card__media img {
  transform: scale(1.05);
}
.card:focus-visible .card__media {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.card__like {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: #fff;
  color: #666c7c;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(31, 34, 48, 0.1);
  transition: color 0.15s, transform 0.15s;
}
.card__like:hover {
  transform: scale(1.1);
}
.card__like--on {
  color: var(--accent);
}
.card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 14px 4px 0;
}
.card__title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.8em;
}
.card__sub {
  margin: 4px 0 0;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.card__sub .v-icon {
  margin: -2px 3px 0 0;
}
.card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 10px;
}
.card__price {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--accent-text);
}
.card__add {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--accent);
  transition: transform 0.15s;
}
.card:hover .card__add {
  transform: scale(1.1);
}

/* Skeletons: same geometry as the real cards, categories and banners, so nothing jumps on load */
.card--sk {
  cursor: default;
}
.card--sk .card__foot {
  align-items: center;
}
.cat--sk {
  cursor: default;
}
.cat--sk .cat__icon {
  box-shadow: none;
}
.cat__sk-label {
  width: 48px;
}
/* Same box model as the real title / rating lines, so the card is the same height */
.sk-title {
  display: grid;
  align-content: start;
  gap: 8px;
  padding-top: 4px;
  font-size: 0.95rem;
  min-height: 2.8em;
}
.sk-sub {
  display: inline-block;
  width: 38%;
  height: 10px;
  vertical-align: middle;
}
/* Section heading is 29px tall + 18px gap in the real page */
.sk-head {
  padding: 5px 0 22px;
}
.sk--title {
  width: 150px;
  height: 20px;
}
.banner-sk {
  min-height: 172px;
  border-radius: 28px;
}

/* Load more */
.more {
  display: grid;
  justify-items: center;
  gap: 12px;
  margin-top: 36px;
}
.more p {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.more__btn {
  min-width: 200px;
  font-weight: 800;
}

/* Empty / error */
.state {
  margin-top: 24px;
}
.state--empty {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 64px 0;
  text-align: center;
  color: var(--ink-soft);
}
.state__icon {
  width: 80px;
  height: 80px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-text);
}
.state--empty h3 {
  margin: 12px 0 0;
  color: var(--ink);
  font-size: 1.15rem;
  font-weight: 800;
}
.state--empty p {
  margin: 0 0 12px;
}

@media (max-width: 960px) {
  .banners {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: 86%;
    margin: 0 calc(var(--gutter) * -1);
    padding: 0 var(--gutter) 8px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .banner {
    scroll-snap-align: start;
  }
}
@media (max-width: 720px) {
  .page {
    padding-top: 16px;
  }
  .section__head {
    flex-wrap: wrap;
  }
  .sort {
    width: 150px;
  }
  .grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px 12px;
  }
  .card__media {
    --pad: 20px;
  }
}
</style>
