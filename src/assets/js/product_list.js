// Shared product helpers

const USD_TO_PHP = 58;

const COLOR_PALETTE = ['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Purple', 'Orange', 'Gray', 'Pink'];

export function getCuriosityDescription(desc) {
  if (desc.length > 60) {
    return desc.slice(0, 60) + '...';
  }
  return desc + '...';
}

export function formatSold(sold = 0) {
  if (sold >= 1000) {
    return (sold / 1000).toFixed(sold % 1000 === 0 ? 0 : 1) + 'K';
  }
  return sold.toString();
}

/**
 * Price of a product in PHP. API products are priced in USD and converted;
 * user-added products are already entered in PHP.
 * @param {{ price: number | string, isUserAdded?: boolean }} product
 */
export function pricePHP(product) {
  const price = Number(product.price);
  return product.isUserAdded ? price : price * USD_TO_PHP;
}

/** @param {number} amount */
export function formatPHP(amount) {
  return '₱' + amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Only clothing comes in sizes. */
export function hasSizes(category = '') {
  return /clothing|apparel|shoe/i.test(category);
}

/**
 * 3-5 colours for a product. Derived from its id, so a product always shows the same
 * colours instead of a new random set every time it is opened.
 * @param {{ id: number }} product
 */
export function colorsFor(product) {
  const id = Number(product.id) || 0;
  const key = (name, i) => Math.sin((id + 1) * 12.9898 + (i + 1) * 78.233) * 43758.5453 % 1;
  const shuffled = COLOR_PALETTE.map((name, i) => ({ name, k: Math.abs(key(name, i)) }))
    .sort((a, b) => a.k - b.k)
    .map((c) => c.name);
  return shuffled.slice(0, 3 + (id % 3));
}
