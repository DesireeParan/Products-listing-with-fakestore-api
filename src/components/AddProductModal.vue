<template>
  <v-dialog :model-value="show" max-width="560" @update:model-value="v => !v && emit('close')">
    <v-card class="pm" rounded="xl">
      <header class="pm__head">
        <span class="pm__icon"><v-icon>mdi-plus</v-icon></span>
        <div>
          <h2>Add new product</h2>
          <p>Fill in the details below.</p>
        </div>
        <button type="button" class="pm__x" aria-label="Close" @click="emit('close')"><v-icon>mdi-close</v-icon></button>
      </header>

      <v-form class="pm__form" @submit.prevent="onAddProduct">
        <div class="pm__body">
          <div class="pm__field">
            <label for="add-title">Title</label>
            <v-text-field id="add-title" v-model="form.title" placeholder="e.g. Classic leather watch" hide-details />
          </div>

          <div class="pm__row">
            <div class="pm__field">
              <label for="add-price">Price</label>
              <v-text-field id="add-price" v-model="form.price" type="number" min="0" prefix="₱" placeholder="0.00" hide-details />
            </div>
            <div class="pm__field">
              <label id="add-qty-label">Quantity</label>
              <div class="pm__stepper" role="group" aria-labelledby="add-qty-label">
                <button type="button" aria-label="Decrease quantity" :disabled="form.quantity <= 1" @click="decrementQuantity">
                  <v-icon size="20">mdi-minus</v-icon>
                </button>
                <output>{{ form.quantity }}</output>
                <button type="button" aria-label="Increase quantity" @click="incrementQuantity">
                  <v-icon size="20">mdi-plus</v-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="pm__field">
            <label id="add-cat-label">Category</label>
            <div class="pm__pills" role="radiogroup" aria-labelledby="add-cat-label">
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
            <label for="add-desc">Description</label>
            <v-textarea id="add-desc" v-model="form.description" placeholder="What makes this product great?" rows="3" no-resize hide-details />
          </div>

          <div class="pm__field">
            <label for="add-image">Image URL</label>
            <div class="pm__image">
              <div class="pm__preview">
                <img v-if="form.image && !imgFailed" :src="form.image" alt="Preview" @error="imgFailed = true" />
                <v-icon v-else size="26">mdi-image-outline</v-icon>
              </div>
              <v-text-field id="add-image" v-model="form.image" placeholder="https://…" hide-details />
            </div>
          </div>
        </div>

        <footer class="pm__foot">
          <v-btn variant="text" @click="emit('close')">Cancel</v-btn>
          <v-btn type="submit" color="primary" size="large" prepend-icon="mdi-check" :disabled="!canSubmit">Add product</v-btn>
        </footer>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useAddProductModal } from '@/assets/js/modal.js';

const props = defineProps<{ show: boolean }>();
const emit = defineEmits<{ add: [product: any]; close: [] }>();

const { form, onAddProduct, incrementQuantity, decrementQuantity, categories } = useAddProductModal(props, emit);

const canSubmit = computed(() => !!(form.value.title && form.value.price && form.value.description && form.value.category && form.value.image));

const imgFailed = ref(false);
watch(() => form.value.image, () => (imgFailed.value = false));
</script>

<style src="@/assets/css/modal.css"></style>
