<template>
  <div class="manage page">
    <!-- 1. Page header -->
    <header class="page-header">
      <div>
        <h1>Manage products</h1>
        <p class="lede">Edit details, update stock and remove listings.</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="showAddProduct = true">
        Add product
      </v-btn>
    </header>

    <!-- 2. Toolbar -->
    <section class="toolbar" aria-label="Search products">
      <v-text-field
        v-model="search"
        placeholder="Search by title"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        class="toolbar__search"
      />
      <span v-if="!busy" class="toolbar__count">{{ filteredProducts.length }} {{ filteredProducts.length === 1 ? 'product' : 'products' }}</span>
    </section>

    <!-- 3. Table -->
    <v-data-table
      :headers="headers"
      :items="filteredProducts"
      :items-per-page="8"
      :loading="busy"
      item-value="id"
      class="table"
      hover
    >
      <template #item.title="{ item }">
        <div class="product-cell">
          <div class="product-cell__thumb"><img :src="item.image" :alt="item.title" loading="lazy" v-fade-in /></div>
          <span class="product-cell__title">{{ item.title }}</span>
        </div>
      </template>
      <template #item.price="{ item }">
        <span class="price">{{ formatPHP(pricePHP(item)) }}</span>
      </template>
      <template #item.category="{ item }">
        <span class="tag">{{ item.category }}</span>
      </template>
      <template #item.available="{ item }">{{ item.available ?? '–' }}</template>
      <template #item.actions="{ item }">
        <div class="actions">
          <v-btn icon variant="text" size="small" aria-label="Edit product" @click="editProduct(item)">
            <v-icon>mdi-pencil-outline</v-icon>
          </v-btn>
          <v-btn icon variant="text" size="small" color="error" aria-label="Delete product" @click="askDelete(item)">
            <v-icon>mdi-trash-can-outline</v-icon>
          </v-btn>
        </div>
      </template>
      <template #loading>
        <div class="sk-rows" role="status" aria-label="Loading products">
          <div v-for="n in 8" :key="n" class="sk-row" aria-hidden="true">
            <span class="sk sk-row__thumb" />
            <span class="sk-row__text">
              <span class="sk sk--line" style="width: 72%" />
              <span class="sk sk--line" style="width: 40%; margin-top: 8px" />
            </span>
            <span class="sk sk--line sk-row__tag hide-sm" />
            <span class="sk sk--line sk-row__price" />
            <span class="sk sk--line sk-row__stock hide-sm" />
            <span class="sk sk-row__act" />
          </div>
        </div>
      </template>
      <template #no-data>
        <div class="empty">No products found.</div>
      </template>
    </v-data-table>

    <AddProductModal :show="showAddProduct" @add="addProductFromModal" @close="showAddProduct = false" />
    <EditProductModal :show="showEditDialog" :product="form" @update="onUpdateFromModal" @close="cancelEdit" />

    <!-- Delete confirmation -->
    <v-dialog :model-value="!!pendingDelete" max-width="420" @update:model-value="v => !v && (pendingDelete = null)">
      <v-card class="confirm" rounded="xl">
        <span class="confirm__icon"><v-icon size="28">mdi-trash-can-outline</v-icon></span>
        <h2>Delete this product?</h2>
        <p>
          <strong>{{ pendingDelete?.title }}</strong> will be removed from the store. You can undo this right after.
        </p>
        <div class="confirm__actions">
          <v-btn variant="text" @click="pendingDelete = null">Cancel</v-btn>
          <v-btn color="primary" size="large" class="confirm__danger" @click="confirmDelete">Delete</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import AddProductModal from './AddProductModal.vue';
import EditProductModal from './EditProductModal.vue';
import { formatPHP, pricePHP } from '../assets/js/product_list.js';
import {
  sharedProducts as products, loading, loaded, loadError, loadProducts, addUserProduct, updateProduct, deleteProduct, restoreProduct,
} from './productStore';
import { notify } from './cartStore';
import { vFadeIn } from '../directives/fadeIn';

const emptyForm = () => ({ id: null, title: '', price: '', description: '', category: '', image: '' });

const form = ref<any>(emptyForm());
const search = ref('');
const showAddProduct = ref(false);
const showEditDialog = ref(false);
const busy = computed(() => loading.value || (!loaded.value && !loadError.value));
const pendingDelete = ref<any>(null);

const headers = [
  { title: 'Product', key: 'title', align: 'start' as const },
  { title: 'Category', key: 'category', align: 'start' as const, headerProps: { class: 'hide-sm' }, cellProps: { class: 'hide-sm' } },
  { title: 'Price', key: 'price', align: 'end' as const, value: (item: any) => pricePHP(item) },
  { title: 'Stock', key: 'available', align: 'end' as const, headerProps: { class: 'hide-sm' }, cellProps: { class: 'hide-sm' } },
  { title: '', key: 'actions', align: 'end' as const, sortable: false },
];

onMounted(loadProducts);

const filteredProducts = computed(() => {
  const q = search.value?.trim().toLowerCase();
  return q ? products.value.filter((p) => p.title.toLowerCase().includes(q)) : products.value;
});

function addProductFromModal(input: any) {
  const product = addUserProduct(input);
  showAddProduct.value = false;
  notify('Product added', undefined, product.title);
}

function editProduct(item: any) {
  form.value = { ...item };
  showEditDialog.value = true;
}

function onUpdateFromModal(updated: any) {
  updateProduct(updated);
  cancelEdit();
  notify('Product updated', undefined, updated.title);
}

function cancelEdit() {
  showEditDialog.value = false;
  form.value = emptyForm();
}

function askDelete(item: any) {
  pendingDelete.value = item;
}

function confirmDelete() {
  const target = pendingDelete.value;
  pendingDelete.value = null;
  if (!target) return;
  const removed = deleteProduct(target.id);
  if (removed) {
    notify('Product deleted', { label: 'Undo', run: () => restoreProduct(removed.item, removed.index) }, target.title);
  }
}
</script>

<style scoped>
.page {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: 28px var(--gutter) 48px;
}

/* Header */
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

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.toolbar__search {
  max-width: 440px;
}
.toolbar__search :deep(.v-field) {
  background: var(--tint);
  box-shadow: none;
}
.toolbar__count {
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--tint);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-soft);
  white-space: nowrap;
}

/* Table */
.table {
  background: var(--surface) !important;
  border: 1px solid var(--line);
  border-radius: var(--radius) !important;
  overflow: hidden;
  color: var(--ink);
}
.table :deep(th) {
  font-size: 0.72rem !important;
  font-weight: 800 !important;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-soft) !important;
  background: var(--tint);
  white-space: nowrap;
}
.table :deep(td) {
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  border-bottom-color: var(--line) !important;
}
.table :deep(.v-data-table-footer) {
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
}

/* Loading skeleton rows (same columns as the table) */
/* The skeleton rows replace Vuetify's own loading bar */
.table :deep(.v-data-table-progress),
.table :deep(.v-data-table__progress) {
  display: none;
}
.table :deep(.v-data-table-rows-loading td) {
  padding: 0 !important;
}
.sk-rows {
  display: grid;
}
.sk-row {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 120px 110px 60px 64px;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
}
.sk-row__thumb {
  width: 52px;
  height: 52px;
  border-radius: 14px;
}
.sk-row__tag {
  height: 22px;
  border-radius: 999px;
}
.sk-row__price {
  width: 80px;
  justify-self: end;
}
.sk-row__stock {
  width: 28px;
  justify-self: end;
}
.sk-row__act {
  width: 56px;
  height: 28px;
  justify-self: end;
  border-radius: 14px;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 240px;
}
.product-cell__thumb {
  flex: none;
  width: 52px;
  height: 52px;
  padding: 8px;
  display: grid;
  place-items: center;
  background: var(--tile);
  border-radius: 14px;
}
.product-cell__thumb img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.product-cell__title {
  max-width: 340px;
  font-weight: 700;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.price {
  font-weight: 800;
  color: var(--accent-text);
  white-space: nowrap;
}
.tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: capitalize;
  white-space: nowrap;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}
.empty {
  padding: 48px 0;
  color: var(--ink-soft);
}

@media (max-width: 720px) {
  .table :deep(.hide-sm),
  .sk-row .hide-sm {
    display: none !important;
  }
  .sk-row {
    grid-template-columns: 44px minmax(0, 1fr) 76px 56px;
    gap: 10px;
    padding: 12px 8px;
  }
  .sk-row__thumb {
    width: 44px;
    height: 44px;
  }
  .table :deep(th),
  .table :deep(td) {
    padding-left: 12px !important;
    padding-right: 12px !important;
  }
  .product-cell {
    min-width: 0;
    gap: 10px;
  }
  .product-cell__thumb {
    width: 44px;
    height: 44px;
  }
  .page {
    padding-top: 16px;
  }
  .page-header .v-btn {
    min-width: 0;
  }
  .lede,
  .toolbar__count {
    display: none;
  }
  .toolbar__search {
    max-width: none;
  }
}

@media (max-width: 480px) {
  .table :deep(th),
  .table :deep(td) {
    padding-left: 8px !important;
    padding-right: 8px !important;
  }
  .price {
    font-size: 0.85rem;
  }
  .actions {
    gap: 0;
  }
  .actions .v-btn {
    width: 32px;
    height: 32px;
  }
}
</style>
