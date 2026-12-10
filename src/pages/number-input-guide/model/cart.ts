export type Size = "few" | "many";
export const SIZES: readonly Size[] = ["few", "many"];

export interface Rules {
  /** The canned lattes are sold only in packs of 10. */
  readonly packs: boolean;
  /** Only 30 are left on sale. */
  readonly stock: boolean;
}

export type Item = "coffee" | "nuts";
export const ITEMS: readonly Item[] = ["coffee", "nuts"];
export const PRICES: Record<Item, number> = { coffee: 900, nuts: 1_200 };
export const SHIPPING = 3_000;
export const FREE_FROM = 30_000;
export const STOCK = 30;
export const PACK = 10;
/** The most one order may hold when stock is plenty. */
const LIMIT = 999;

export type Problem = "empty" | "stock" | "pack" | null;

export const stepOf = (rules: Rules) => (rules.packs ? PACK : 1);
export const maxOf = (rules: Rules) => (rules.stock ? STOCK : LIMIT);

/** The quantity the guide asks for: two cans, or two packs, or forty for a team of 40. */
export function wantedQuantity(size: Size, rules: Rules) {
  if (size === "many") return 40;
  return rules.packs ? 2 * PACK : 2;
}

/** Why this quantity cannot go in the cart, or null. */
export function quantityProblem(quantity: number | null, rules: Rules): Problem {
  if (quantity === null || quantity < 1) return "empty";
  if (quantity > maxOf(rules)) return "stock";
  if (quantity % stepOf(rules)) return "pack";
  return null;
}

/** The quantity a rule change leaves in the cart: rounded up to a pack, then cut to the stock. */
export function fitQuantity(quantity: number, rules: Rules) {
  const step = stepOf(rules);
  const packed = Math.max(step, Math.ceil(quantity / step) * step);
  const max = maxOf(rules);
  return packed > max ? Math.floor(max / step) * step : packed;
}

/** The quick picks of the quantity list, and the number from which it asks for typing. */
export function listOptions(rules: Rules) {
  const step = stepOf(rules);
  const max = maxOf(rules);
  const options = Array.from({ length: 9 }, (_, index) => (index + 1) * step).filter(
    (option) => option <= max,
  );
  const more = 10 * step;
  return { options, more: more <= max ? more : null };
}

export const shippingOf = (subtotal: number) => (subtotal >= FREE_FROM ? 0 : SHIPPING);
