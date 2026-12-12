export type Network = "fast" | "slow" | "unstable";
export type PhotoState = "queued" | "uploading" | "done" | "failed";

export interface Photo {
  /** Which of the sample photos it is, from 0. */
  readonly id: number;
  readonly state: PhotoState;
  /** How much of it has gone up, from 0 to 1. */
  readonly progress: number;
  /** How many times it has started uploading. */
  readonly tries: number;
  /** Which album picture it shows, when it is not the sample photo with its own id. */
  readonly picture?: number;
  /** A picture from the device, as an object URL. */
  readonly src?: string;
}

/** How long one photo takes to go up on each connection. */
export const UPLOAD_MS: Record<Network, number> = { fast: 400, slow: 2400, unstable: 1200 };
export const MAX_PHOTOS = 5;
/** On the unstable connection the second photo drops halfway through its first try. */
const DROPPED = { id: 1, at: 0.5 };

export const newPhoto = (id: number, picture?: number, src?: string): Photo => ({
  id,
  state: "queued",
  progress: 0,
  tries: 0,
  ...(picture === undefined ? {} : { picture }),
  ...(src === undefined ? {} : { src }),
});

/** The largest picture the listing takes, as marketplaces cap them. */
export const MAX_BYTES = 10 * 1024 * 1024;

/** The picture formats the listing takes, as the picker says: JPG, PNG and HEIC. */
const PICTURE_TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif"];
const PICTURE_NAME = /\.(jpe?g|png|heic|heif)$/i;

/** What the device picker offers; some systems give HEIC files no type, so names count too. */
export const PICTURE_ACCEPT = [...PICTURE_TYPES, ".jpg", ".jpeg", ".png", ".heic", ".heif"].join();

/** Why a picked file cannot go on the listing, if it cannot. */
export function fileProblem(file: {
  readonly type: string;
  readonly size: number;
  readonly name?: string;
}) {
  const known = PICTURE_TYPES.includes(file.type);
  if (!known && !(file.type === "" && PICTURE_NAME.test(file.name ?? ""))) return "type";
  if (file.size > MAX_BYTES) return "size";
  return null;
}

/** The photos with the one at `from` moved to `to`, clamped to the row. */
export function movePhoto(photos: readonly Photo[], from: number, to: number): Photo[] {
  const next = [...photos];
  const [photo] = next.splice(from, 1);
  if (photo) next.splice(Math.max(0, Math.min(next.length, to)), 0, photo);
  return next;
}

/** Starts these photos (all of them when none are named) from the beginning. */
export function startUploads(photos: readonly Photo[], ids?: readonly number[]): Photo[] {
  return photos.map((photo) =>
    !ids || ids.includes(photo.id)
      ? { ...photo, state: "uploading", progress: 0, tries: photo.tries + 1 }
      : photo,
  );
}

/** Moves every photo that is going up on by this much time. */
export function advanceUploads(
  photos: readonly Photo[],
  network: Network,
  elapsed: number,
): Photo[] {
  return photos.map((photo) => {
    if (photo.state !== "uploading") return photo;
    const progress = Math.min(1, photo.progress + elapsed / UPLOAD_MS[network]);
    if (
      network === "unstable" &&
      photo.id === DROPPED.id &&
      photo.tries === 1 &&
      progress >= DROPPED.at
    ) {
      return { ...photo, state: "failed", progress: DROPPED.at };
    }
    return progress >= 1 ? { ...photo, state: "done", progress: 1 } : { ...photo, progress };
  });
}

export const countState = (photos: readonly Photo[], state: PhotoState) =>
  photos.filter((photo) => photo.state === state).length;
