import { computed, ref } from 'vue';
import axios from 'axios';

/**
 * One product list shared by Shop and Manage.
 *
 * - API products come from fakestoreapi.com; the user's edits and deletions to them are
 *   stored as small overlays in localStorage and re-applied on every load.
 * - Products the user adds are stored whole under `userProducts`.
 */

const API_URL = 'https://fakestoreapi.com/products';
const USER_KEY = 'userProducts';
const EDITS_KEY = 'productEdits';
const DELETED_KEY = 'deletedProductIds';
const EDITABLE = ['title', 'description', 'category', 'image', 'available'] as const;

export const sharedProducts = ref<any[]>([]);
export const loading = ref(false);
export const loadError = ref(false);
export const loaded = ref(false);
export const categories = computed(() => [...new Set(sharedProducts.value.map((p) => p.category as string))]);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}

/** Stable pseudo-random 0..1 per product, so sold / stock don't change on every reload. */
function seeded(id: number, salt: number) {
  const x = Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

let inflight: Promise<void> | null = null;

export function loadProducts(): Promise<void> {
  if (loaded.value) return Promise.resolve();
  if (inflight) return inflight;

  loading.value = true;
  loadError.value = false;
  inflight = axios
    .get(API_URL)
    .then(({ data }) => {
      const deleted = new Set(read<number[]>(DELETED_KEY, []));
      const edits = read<Record<number, any>>(EDITS_KEY, {});
      const api = (data as any[])
        .filter((p) => !deleted.has(p.id))
        .map((p) => ({
          ...p,
          sold: Math.floor(seeded(p.id, 1) * 500) + 10,
          available: Math.floor(seeded(p.id, 2) * 100) + 1,
          ...(edits[p.id] ?? {}),
        }));
      sharedProducts.value = [...read<any[]>(USER_KEY, []), ...api];
      loaded.value = true;
    })
    .catch(() => {
      loadError.value = true;
    })
    .finally(() => {
      loading.value = false;
      inflight = null;
    });
  return inflight;
}

function nextId() {
  const ids = [
    ...sharedProducts.value.map((p) => p.id),
    ...read<any[]>(USER_KEY, []).map((p) => p.id),
    ...read<number[]>(DELETED_KEY, []),
  ];
  return (ids.length ? Math.max(...ids) : 0) + 1;
}

/** Input is the Add dialog's form: price is entered in PHP. */
export function addUserProduct(input: any) {
  const product = {
    id: nextId(),
    title: input.title,
    price: parseFloat(input.price),
    description: input.description,
    category: input.category,
    image: input.image,
    available: input.quantity ?? 1,
    sold: 0,
    isUserAdded: true,
  };
  sharedProducts.value.unshift(product);
  write(USER_KEY, [product, ...read<any[]>(USER_KEY, [])]);
  return product;
}

export function updateProduct(updated: any) {
  const idx = sharedProducts.value.findIndex((p) => p.id === updated.id);
  if (idx === -1) return;
  const patch: Record<string, any> = {};
  for (const key of EDITABLE) if (updated[key] !== undefined) patch[key] = updated[key];
  sharedProducts.value[idx] = { ...sharedProducts.value[idx], ...patch };

  if (sharedProducts.value[idx].isUserAdded) {
    write(USER_KEY, read<any[]>(USER_KEY, []).map((p) => (p.id === updated.id ? { ...p, ...patch } : p)));
  } else {
    write(EDITS_KEY, { ...read<Record<number, any>>(EDITS_KEY, {}), [updated.id]: patch });
  }
}

/** Returns what was removed so the caller can offer "Undo". */
export function deleteProduct(id: number) {
  const index = sharedProducts.value.findIndex((p) => p.id === id);
  if (index === -1) return null;
  const [item] = sharedProducts.value.splice(index, 1);
  if (item.isUserAdded) write(USER_KEY, read<any[]>(USER_KEY, []).filter((p) => p.id !== id));
  else write(DELETED_KEY, [...new Set([...read<number[]>(DELETED_KEY, []), id])]);
  return { item, index };
}

export function restoreProduct(item: any, index: number) {
  sharedProducts.value.splice(Math.min(index, sharedProducts.value.length), 0, item);
  if (item.isUserAdded) write(USER_KEY, [item, ...read<any[]>(USER_KEY, []).filter((p) => p.id !== item.id)]);
  else write(DELETED_KEY, read<number[]>(DELETED_KEY, []).filter((x) => x !== item.id));
}
