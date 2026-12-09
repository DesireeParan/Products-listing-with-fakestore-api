<!-- Dialog wrapper. The view itself lives in ProductDetails.vue, shared with /product/:id. -->
<template>
  <v-dialog :model-value="show" max-width="980" @update:model-value="v => !v && emit('close')">
    <ProductDetails :product="product" :colors="colors" dismissable @close="emit('close')" />
  </v-dialog>
</template>

<script setup lang="ts">
import ProductDetails from './ProductDetails.vue';

withDefaults(defineProps<{ show: boolean; product?: any; colors?: string[] }>(), {
  product: null,
  colors: () => [],
});
const emit = defineEmits<{ close: [] }>();
</script>
