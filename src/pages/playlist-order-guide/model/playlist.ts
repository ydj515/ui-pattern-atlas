export type Size = "short" | "long";

/** The song the guide asks to move to the top, by its index in the song list. */
export const TARGET = 4;

/**
 * The playlist in each size, as indexes into the song list. The short one has the song fifth;
 * the long one has it seventeenth, below the first screen.
 */
export const ORDERS: Record<Size, readonly number[]> = {
  short: [0, 1, 2, 3, 4, 5],
  long: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 4, 17, 18, 19],
};

/** The list with the item at `from` moved to `to`, clamped to the list. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const target = Math.max(0, Math.min(list.length - 1, to));
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(target, 0, item);
  return next;
}
