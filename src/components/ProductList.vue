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
          <p class="price-panel__title">Minimum rating</p>
          <div class="price-panel__rates" role="group" aria-label="Minimum rating">
            <button
              v-for="r in RATING_STEPS"
              :key="r"
              class="rate"
              :class="{ 'rate--on': minRating === r }"
              :aria-pressed="minRating === r"
              @click="minRating = minRating === r ? null : r"
            >
              <v-icon size="14" class="star-ico">mdi-star</v-icon>{{ r }}+
            </button>
          </div>
          <v-btn variant="text" size="small" color="primary" :disabled="!hasPriceFilter" @click="clearPrice">Clear</v-btn>
        </v-card>
      </v-menu>
    </div>

    <!-- 2. Categories + sort -->
    <div class="filterbar">
      <div
        ref="catsEl"
        class="cats"
        :class="{ 'cats--more-start': catsMoreStart, 'cats--more-end': catsMoreEnd }"
        role="group"
        aria-label="Categories"
        @scroll.passive="syncCatsEdges"
      >
        <button
          v-for="cat in categoryOptions"
          :key="cat.value"
          class="cat"
          :class="{ 'cat--on': selectedCategory === cat.value }"
          :aria-pressed="selectedCategory === cat.value"
          :aria-label="`${cat.title}, ${cat.count} ${cat.count === 1 ? 'product' : 'products'}`"
          @click="selectedCategory = cat.value"
        >
          <v-icon size="18">{{ cat.icon }}</v-icon>
          <span class="cat__label">{{ cat.title }}</span>
          <b v-if="cat.count" class="cat__count">{{ cat.count }}</b>
        </button>
        <!-- Categories arrive with the products -->
        <span v-for="n in busy ? 4 : 0" :key="`sk${n}`" class="cat cat--sk" aria-hidden="true">
          <span class="sk sk--line cat__sk-label" />
        </span>
      </div>

      <div class="filterbar__end">
        <p v-if="!busy" class="filterbar__count" aria-live="polite">
          <strong>{{ filteredProducts.length }}</strong>
          {{ filteredProducts.length === 1 ? 'item' : 'items' }}
        </p>
        <v-select v-model="sortOption" :items="sortOptions" hide-details density="compact" variant="plain" class="sort sort--bar" aria-label="Sort products" />
      </div>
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
          class="banner grainy"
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
        </h2>
        <div class="section__tools">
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
              <h3 class="card__title">
                <router-link :to="`/product/${product.id}`" @click.stop>{{ product.title }}</router-link>
              </h3>
              <p class="card__sub">
                <template v-if="product.rating?.rate">
                  <v-icon size="14" class="star-ico">mdi-star</v-icon>{{ product.rating.rate }} ·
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

    <!-- 5. Recently viewed -->
    <section v-if="recentProducts.length > 1" class="section" aria-labelledby="recent-title">
      <div class="section__head">
        <h2 id="recent-title" class="section__title">Recently viewed</h2>
        <v-btn variant="text" size="small" color="primary" @click="clearRecent">Clear</v-btn>
      </div>
      <!-- A scrolling strip: it is a secondary shelf, so it never pushes the grid down -->
      <ul class="recent">
        <li v-for="product in recentProducts" :key="product.id">
          <button class="recent__item" @click="openProduct(product)">
            <span class="recent__media"><img :src="product.image" :alt="product.title" loading="lazy" v-fade-in /></span>
            <span class="recent__body">
              <span class="recent__title">{{ product.title }}</span>
              <span class="recent__price">{{ formatPHP(pricePHP(product)) }}</span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <ProductDetailsModal :show="showModal" :product="selectedProduct" :colors="availableColors" @close="showModal = false" />
    <AddProductModal :show="showAddProduct" @add="addProductFromModal" @close="showAddProduct = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  sharedProducts as products, categories, loading, loaded, loadError, loadProducts, addUserProduct,
} from './productStore';
import { vFadeIn } from '../directives/fadeIn';
import { favourites, isFavourite, toggleFavourite } from './favouritesStore';
import { recentIds, markViewed, clearRecent } from './recentStore';
import { notify } from './cartStore';
import AddProductModal from './AddProductModal.vue';
import ProductDetailsModal from './ProductDetailsModal.vue';
import { formatSold, formatPHP, pricePHP, colorsFor } from '../assets/js/product_list.js';
import type { Product } from './types';

const PAGE_SIZE = 12;
const RATING_STEPS = [3, 4, 4.5];

// Skeletons show from the first paint until the products have arrived (or failed)
const busy = computed(() => loading.value || (!loaded.value && !loadError.value));

const sortOptions = [
  { title: 'Popular', value: 'popular' },
  { title: 'Price: low to high', value: 'price-asc' },
  { title: 'Price: high to low', value: 'price-desc' },
  { title: 'Top rated', value: 'rating' },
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
const minRating = ref<number | null>(num(route.query.rate));

function applyQuery(q: Record<string, unknown>) {
  search.value = str(q.q);
  selectedCategory.value = str(q.cat) || 'all';
  sortOption.value = SORT_VALUES.includes(str(q.sort)) ? str(q.sort) : 'popular';
  minPrice.value = num(q.min);
  maxPrice.value = num(q.max);
  minRating.value = num(q.rate);
}
// Links such as "Favourites" in the footer change the query while this page is open
watch(() => route.query, (q) => {
  const next = JSON.stringify(buildQuery());
  const incoming = JSON.stringify(buildQuery({ q: str(q.q), cat: str(q.cat) || 'all', sort: SORT_VALUES.includes(str(q.sort)) ? str(q.sort) : 'popular', min: num(q.min), max: num(q.max), rate: num(q.rate) }));
  if (next !== incoming) applyQuery(q);
});

function buildQuery(v = { q: search.value, cat: selectedCategory.value, sort: sortOption.value, min: minPrice.value, max: maxPrice.value, rate: minRating.value }) {
  const query: Record<string, string> = {};
  if (v.q?.trim()) query.q = v.q.trim();
  if (v.cat && v.cat !== 'all') query.cat = v.cat;
  if (v.sort !== 'popular') query.sort = v.sort;
  if (v.min) query.min = String(v.min);
  if (v.max) query.max = String(v.max);
  if (v.rate) query.rate = String(v.rate);
  return query;
}

let queryTimer: ReturnType<typeof setTimeout> | undefined;
watch([search, selectedCategory, sortOption, minPrice, maxPrice, minRating], () => {
  clearTimeout(queryTimer);
  queryTimer = setTimeout(() => router.replace({ query: buildQuery() }), 250);
});
onUnmounted(() => clearTimeout(queryTimer));

// --- Category row: fade an edge only when it actually scrolls ---
const catsEl = ref<HTMLElement | null>(null);
const catsMoreStart = ref(false);
const catsMoreEnd = ref(false);

function syncCatsEdges() {
  const el = catsEl.value;
  if (!el) return;
  // 1px of slack: fractional scroll widths otherwise leave the end fade stuck on
  const max = el.scrollWidth - el.clientWidth;
  catsMoreStart.value = el.scrollLeft > 1;
  catsMoreEnd.value = el.scrollLeft < max - 1;
}

let catsObserver: ResizeObserver | undefined;
onMounted(() => {
  if (!catsEl.value) return;
  catsObserver = new ResizeObserver(syncCatsEdges);
  catsObserver.observe(catsEl.value);
});
onUnmounted(() => catsObserver?.disconnect());

// --- Modal state ---
const showModal = ref(false);
const showAddProduct = ref(false);
const selectedProduct = ref<any>(null);
const availableColors = ref<string[]>([]);

const onFavourites = computed(() => selectedCategory.value === 'favourites');

/** Shorter, correctly spelled names; the API's own strings stay the filter values. */
const categoryLabels: Record<string, string> = {
  jewelery: 'Jewellery',
  "men's clothing": "Men's",
  "women's clothing": "Women's",
};

const categoryOptions = computed(() => [
  { title: 'All', value: 'all', icon: categoryIcons.all, count: products.value.length },
  { title: 'Favourites', value: 'favourites', icon: categoryIcons.favourites, count: favourites.value.length },
  ...categories.value.map((c) => ({
    title: categoryLabels[c] ?? c.replace(/^./, (ch) => ch.toUpperCase()),
    value: c,
    icon: categoryIcons[c] ?? 'mdi-tag-outline',
    count: products.value.filter((p) => p.category === c).length,
  })),
]);

watch(categoryOptions, () => nextTick(syncCatsEdges), { flush: 'post' });

const hasPriceFilter = computed(() => !!minPrice.value || !!maxPrice.value || !!minRating.value);

function clearPrice() {
  minPrice.value = null;
  maxPrice.value = null;
  minRating.value = null;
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
    // Products with no rating (user-added) are hidden once a minimum is asked for
    if (minRating.value && (p.rating?.rate ?? 0) < minRating.value) return false;
    return true;
  });

  const sorters: Record<string, (a: any, b: any) => number> = {
    popular: (a, b) => (b.sold ?? 0) - (a.sold ?? 0),
    'price-asc': (a, b) => pricePHP(a) - pricePHP(b),
    'price-desc': (a, b) => pricePHP(b) - pricePHP(a),
    rating: (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0) || (b.rating?.count ?? 0) - (a.rating?.count ?? 0),
  };
  return [...list].sort(sorters[sortOption.value]);
});

// --- "Load more": show a page at a time, start over when the filters change ---
const visibleCount = ref(PAGE_SIZE);
watch([search, selectedCategory, sortOption, minPrice, maxPrice, minRating], () => (visibleCount.value = PAGE_SIZE));
const visibleProducts = computed(() => filteredProducts.value.slice(0, visibleCount.value));
const hasMore = computed(() => visibleCount.value < filteredProducts.value.length);

/** Recently viewed, in view order; ids whose product is gone are dropped. */
const recentProducts = computed(() =>
  recentIds.value
    .map((id) => products.value.find((p) => p.id === id))
    .filter((p): p is any => !!p),
);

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
  markViewed(product.id);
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
.price-panel__rates {
  justify-self: stretch;
  display: flex;
  gap: 8px;
}
.rate {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 8px 0;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-mid);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: background var(--t-fast) var(--ease), color var(--t-fast) var(--ease),
    border-color var(--t-fast) var(--ease);
}
.rate:hover {
  border-color: var(--accent);
  color: var(--ink);
}
.rate--on {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}
.rate--on .star-ico {
  color: #fff;
}
.rate:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Recently viewed — a horizontal shelf below the grid */
.recent {
  display: flex;
  gap: 20px;
  margin: 0;
  /* Top/side padding leaves room for the tile's 4px hover lift and focus ring */
  padding: 6px 4px 14px;
  list-style: none;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}
.recent li {
  flex: none;
  scroll-snap-align: start;
}
/* Same visual language as .card in the grid, at a smaller scale:
   borderless, square tile, title clamped to two lines, price below. */
.recent__item {
  width: 160px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  outline: none;
}
.recent__media {
  --pad: 22px;
  position: relative;
  flex: none;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: var(--tile);
  border-radius: var(--radius);
  transition: box-shadow var(--t-base) var(--ease), transform var(--t-base) var(--ease);
}
.recent__media img {
  position: absolute;
  inset: var(--pad);
  width: calc(100% - var(--pad) * 2);
  height: calc(100% - var(--pad) * 2);
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: opacity var(--t-slow) var(--ease), transform var(--t-slow) var(--ease);
}
.recent__item:hover .recent__media,
.recent__item:focus-visible .recent__media {
  transform: translateY(-4px);
  box-shadow: 0 18px 34px var(--shadow-strong);
}
.recent__item:active .recent__media {
  transform: translateY(-1px) scale(0.985);
  transition-duration: var(--t-fast);
}
.recent__item:hover .recent__media img {
  transform: scale(1.05);
}
.recent__item:focus-visible .recent__media {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.recent__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 12px 4px 0;
}
.recent__title {
  min-width: 0;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.4;
  min-height: 2.8em;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card__title a {
  color: inherit;
  text-decoration: none;
}
.card__title a:hover {
  text-decoration: underline;
}
.card__title a:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}
.recent__price {
  margin-top: auto;
  padding-top: 8px;
  font-size: 0.98rem;
  font-weight: 800;
  line-height: 1.2;
  color: var(--accent-text);
}

/* Categories */
/* Category pills + sort.
   Pills sit left and scroll on their own; the count and sort stay pinned right. */
.filterbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}
.filterbar__end {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.filterbar__count {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
}
.filterbar__count strong {
  color: var(--ink);
  font-weight: 800;
}

.cats {
  min-width: 0;
  display: flex;
  gap: 8px;
  padding: 2px 0 6px;
  overflow-x: auto;
  scrollbar-width: none;
  scroll-snap-type: x proximity;
}
/* Only fade an edge there is actually more content past: an unconditional
   mask dims the last pill even when the row fits. */
.cats--more-end {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent);
  mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent);
}
.cats--more-start {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 32px);
  mask-image: linear-gradient(90deg, transparent, #000 32px);
}
.cats--more-start.cats--more-end {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 32px, #000 calc(100% - 32px), transparent);
  mask-image: linear-gradient(90deg, transparent, #000 32px, #000 calc(100% - 32px), transparent);
}
.cats::-webkit-scrollbar {
  display: none;
}

.cat {
  flex: none;
  scroll-snap-align: start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-mid);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--t-fast) var(--ease), color var(--t-fast) var(--ease),
    border-color var(--t-fast) var(--ease), transform var(--t-fast) var(--ease);
}
.cat:hover {
  border-color: var(--accent);
  color: var(--ink);
}
.cat:active {
  transform: scale(0.96);
}
.cat:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.cat--on {
  border-color: transparent;
  background: var(--accent);
  color: #fff;
}
.cat--on:hover {
  color: #fff;
}

.cat__label {
  line-height: 1;
}
/* The count rides inside the pill, dimmed so the label leads */
/* The count sits in its own chip so it reads as a separate token rather than
   trailing digits, and keeps that contrast once the pill fills with accent. */
.cat__count {
  min-width: 20px;
  height: 20px;
  display: inline-grid;
  place-items: center;
  margin-right: -4px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--tint);
  color: var(--ink-mid);
  font-size: 0.7rem;
  font-weight: 800;
  line-height: 1;
  transition: background var(--t-fast) var(--ease), color var(--t-fast) var(--ease);
}
.cat:hover .cat__count {
  background: var(--accent-soft);
  color: var(--accent-text);
}
/* Solid white on the filled pill: a translucent chip would muddy the accent */
.cat--on .cat__count,
.cat--on:hover .cat__count {
  background: #fff;
  color: var(--accent-text);
}

.cat--sk {
  width: 104px;
  cursor: default;
  border-color: transparent;
  background: none;
  padding: 0;
}
.cat__sk-label {
  width: 100%;
  height: 38px;
  border-radius: 999px;
}

/* Sort, pinned to the right of the filter bar */
.sort--bar {
  width: 164px;
  flex: none;
}
/* The tint is painted by .v-field, so the inset has to live there: padding on
   the inner input leaves the pill flush against the text and the chevron. */
.sort--bar :deep(.v-field) {
  padding: 0 6px 0 14px;
  border-radius: 999px;
}
.sort--bar :deep(.v-field__input) {
  padding: 0;
  min-height: 38px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink);
}
.sort--bar :deep(.v-field__append-inner) {
  padding-top: 0;
  align-items: center;
}

@media (max-width: 700px) {
  /* Stacks so the pills keep full width to scroll in */
  .filterbar {
    flex-wrap: wrap;
    gap: 4px;
  }
  .cats {
    order: 2;
    width: 100%;
    margin: 0 calc(var(--gutter) * -1);
    padding: 2px var(--gutter) 6px;
  }
  /* Full-bleed here, so the start fade clears the gutter it scrolls under */
  .cats--more-start {
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--gutter));
    mask-image: linear-gradient(90deg, transparent, #000 var(--gutter));
  }
  .cats--more-start.cats--more-end {
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--gutter), #000 calc(100% - 32px), transparent);
    mask-image: linear-gradient(90deg, transparent, #000 var(--gutter), #000 calc(100% - 32px), transparent);
  }
  .filterbar__end {
    order: 1;
    width: 100%;
    margin-left: 0;
    padding-left: 0;
    justify-content: space-between;
  }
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
.section__tools {
  display: flex;
  align-items: center;
  gap: 10px;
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
  transition: transform var(--t-base) var(--ease), box-shadow var(--t-base) var(--ease);
}
.banner:hover,
.banner:focus-visible {
  transform: translateY(-4px) scale(1.012);
  box-shadow: 0 20px 40px var(--shadow-strong);
}
.banner:active {
  transform: translateY(-1px) scale(0.995);
  transition-duration: var(--t-fast);
}
.banner--accent {
  background:
    radial-gradient(120% 140% at 12% 0%, oklch(66% 0.19 44 / 0.85) 0%, transparent 60%),
    linear-gradient(135deg, oklch(55.4% 0.189 34) 0%, oklch(61.1% 0.192 36) 100%);
}
.banner--dark {
  background:
    radial-gradient(120% 140% at 12% 0%, oklch(46% 0.06 278 / 0.9) 0%, transparent 60%),
    linear-gradient(135deg, oklch(25.5% 0.027 275) 0%, oklch(37.2% 0.038 274) 100%);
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
  background: oklch(100% 0 0 / 0.22);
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
  background: var(--surface);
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
  transition: box-shadow var(--t-base) var(--ease), transform var(--t-base) var(--ease);
}
/* Absolutely positioned so the image's own size can never stretch the tile */
.card__media img {
  position: absolute;
  inset: var(--pad);
  width: calc(100% - var(--pad) * 2);
  height: calc(100% - var(--pad) * 2);
  object-fit: contain;
  mix-blend-mode: multiply;
  transition: opacity var(--t-slow) var(--ease), transform var(--t-slow) var(--ease);
}
.card:hover .card__media,
.card:focus-visible .card__media {
  transform: translateY(-4px);
  box-shadow: 0 18px 34px var(--shadow-strong);
}
.card:active .card__media {
  transform: translateY(-1px) scale(0.985);
  transition-duration: var(--t-fast);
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
  background: var(--surface);
  color: var(--ink-soft);
  cursor: pointer;
  box-shadow: 0 4px 10px var(--shadow);
  transition: color var(--t-fast) var(--ease), transform var(--t-fast) var(--ease-spring),
    box-shadow var(--t-fast) var(--ease);
}
/* Invisible 44px target around the 34px button — Fitts's law without
   changing how it looks. */
.card__like::before {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: 50%;
}
.card__like:hover {
  transform: scale(1.12);
  box-shadow: 0 6px 14px var(--shadow-strong);
}
.card__like:active {
  transform: scale(0.9);
}
.card__like--on {
  color: var(--accent);
}
/* Exaggerated confirmation the moment a favourite is set */
.card__like--on .v-icon {
  animation: pop 320ms var(--ease-spring);
}
@keyframes pop {
  0% { transform: scale(0.6); }
  45% { transform: scale(1.3); }
  100% { transform: scale(1); }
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
.star-ico {
  color: var(--star);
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
  background: linear-gradient(140deg, var(--accent) 0%, oklch(63% 0.19 42) 100%);
  transition: transform var(--t-fast) var(--ease-spring);
}
.card:hover .card__add {
  transform: scale(1.12) rotate(90deg);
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
  .sort--bar {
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
