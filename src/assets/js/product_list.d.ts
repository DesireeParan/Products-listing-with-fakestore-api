export function getCuriosityDescription(desc: string): string;
export function formatSold(sold?: number): string;
export function pricePHP(product: { price: number | string; isUserAdded?: boolean }): number;
export function formatPHP(amount: number): string;
export function hasSizes(category?: string): boolean;
export function colorsFor(product: { id: number }): string[];
