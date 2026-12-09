import { ref, watch } from 'vue';

/**
 * The products the shopper opened, most recent first.
 * Ids only: the products themselves are already in `sharedProducts`, and an id
 * that no longer resolves (deleted product, cleared API) is simply skipped.
 */

const KEY = 'recentlyViewed';
const MAX = 8;

function load(): number[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'number').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export const recentIds = ref<number[]>(load());

watch(
  recentIds,
  (ids) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable: the list still works for this session */
    }
  },
  { deep: true },
);

/** Moves the product to the front, dropping the oldest once past MAX. */
export function markViewed(id: number) {
  recentIds.value = [id, ...recentIds.value.filter((x) => x !== id)].slice(0, MAX);
}

export function clearRecent() {
  recentIds.value = [];
}
