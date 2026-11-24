import { ref, watch } from 'vue';

const KEY = 'favouriteProducts';

function load(): number[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export const favourites = ref<number[]>(load());

watch(
  favourites,
  (ids) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  },
  { deep: true },
);

export const isFavourite = (id: number) => favourites.value.includes(id);

export function toggleFavourite(id: number) {
  favourites.value = isFavourite(id) ? favourites.value.filter((x) => x !== id) : [...favourites.value, id];
}
