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

/** How long each song runs, in seconds, by its index in the song list. */
export const DURATIONS: readonly number[] = [
  214, 187, 242, 198, 231, 263, 205, 179, 252, 224, 196, 238, 211, 183, 247, 202, 269, 191, 226,
  215,
];

/** A song's length as minutes and seconds, such as 3:34. */
export function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** The whole playlist's length in minutes, rounded. */
export function totalMinutes(songs: readonly number[]) {
  return Math.round(songs.reduce((sum, song) => sum + (DURATIONS[song] ?? 0), 0) / 60);
}

/** The list with the item at `from` moved to `to`, clamped to the list. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const target = Math.max(0, Math.min(list.length - 1, to));
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(target, 0, item);
  return next;
}
