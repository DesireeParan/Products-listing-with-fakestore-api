import type { Ref } from 'vue';

export function useAddProductModal(
  props: { show: boolean },
  emit: (...args: any[]) => void,
): {
  form: Ref<{ title: string; price: string; description: string; category: string; image: string; quantity: number }>;
  onAddProduct: () => void;
  incrementQuantity: () => void;
  decrementQuantity: () => void;
  categories: Ref<string[]>;
};

export function useEditProductModal(
  props: { show: boolean; product: any },
  emit: (...args: any[]) => void,
): {
  form: Ref<any>;
  onUpdate: () => void;
  categories: Ref<string[]>;
};
