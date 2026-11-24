<template>
  <v-dialog :model-value="show" max-width="560" @update:model-value="v => !v && emit('close')">
    <v-card class="pm" rounded="xl">
      <header class="pm__head">
        <span class="pm__icon"><v-icon>mdi-pencil-outline</v-icon></span>
        <div>
          <h2>Edit product</h2>
          <p>Update the details and save.</p>
        </div>
        <button type="button" class="pm__x" aria-label="Close" @click="emit('close')"><v-icon>mdi-close</v-icon></button>
      </header>

      <v-form class="pm__form" @submit.prevent="onUpdate">
        <div class="pm__body">
          <div class="pm__field">
            <label for="edit-title">Title</label>
            <v-text-field id="edit-title" v-model="form.title" placeholder="Product title" hide-details />
          </div>

          <div class="pm__row">
            <div class="pm__field">
              <label for="edit-price">Price</label>
              <v-text-field id="edit-price" :model-value="priceLabel" readonly hide-details class="pm__readonly" />
            </div>
            <div class="pm__field">
              <label for="edit-stock">Stock</label>
              <v-text-field id="edit-stock" v-model.number="form.available" type="number" min="0" placeholder="0" hide-details />
            </div>
          </div>

          <div class="pm__field">
            <label id="edit-cat-label">Category</label>
            <div class="pm__pills" role="radiogroup" aria-labelledby="edit-cat-label">
              <button
                v-for="cat in categories"
                :key="cat"
                type="button"
                role="radio"
                class="pm__pill"
                :class="{ 'pm__pill--on': form.category === cat }"
                :aria-checked="form.category === cat"
                @click="form.category = cat"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <div class="pm__field">
            <label for="edit-desc">Description</label>
            <v-textarea id="edit-desc" v-model="form.description" placeholder="Product description" rows="3" no-resize hide-details />
          </div>

          <div class="pm__field">
            <label for="edit-image">Image URL</label>
            <div class="pm__image">
              <div class="pm__preview">
                <img v-if="form.image && !imgFailed" :src="form.image" alt="Preview" @error="imgFailed = true" />
                <v-icon v-else size="26">mdi-image-outline</v-icon>
              </div>
              <v-text-field id="edit-image" v-model="form.image" placeholder="https://…" hide-details />
            </div>
          </div>
        </div>

        <footer class="pm__foot">
          <v-btn variant="text" @click="emit('close')">Cancel</v-btn>
          <v-btn type="submit" color="primary" size="large" prepend-icon="mdi-check">Save changes</v-btn>
        </footer>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useEditProductModal } from '@/assets/js/modal.js';
import { formatPHP, pricePHP } from '@/assets/js/product_list.js';

const props = withDefaults(defineProps<{ show: boolean; product?: any }>(), { product: () => ({}) });
const emit = defineEmits<{ update: [product: any]; close: [] }>();

const { form, onUpdate, categories } = useEditProductModal(props, emit);

const priceLabel = computed(() => (form.value.price === undefined || form.value.price === null || form.value.price === '' ? '' : formatPHP(pricePHP(form.value))));

const imgFailed = ref(false);
watch(() => form.value.image, () => (imgFailed.value = false));
</script>

<style src="@/assets/css/modal.css"></style>
