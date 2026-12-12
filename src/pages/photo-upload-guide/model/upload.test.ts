import { describe, expect, it } from "vitest";

import {
  UPLOAD_MS,
  advanceUploads,
  countState,
  fileProblem,
  movePhoto,
  newPhoto,
  startUploads,
} from "@/pages/photo-upload-guide/model/upload";

describe("photo uploads", () => {
  it("goes up in the time its connection takes", () => {
    const photos = startUploads([newPhoto(0), newPhoto(1)]);
    const half = advanceUploads(photos, "slow", UPLOAD_MS.slow / 2);
    expect(half.map((photo) => photo.progress)).toEqual([0.5, 0.5]);
    expect(countState(half, "uploading")).toBe(2);
    const done = advanceUploads(half, "slow", UPLOAD_MS.slow);
    expect(countState(done, "done")).toBe(2);
  });

  it("starts only the photos it names and leaves queued ones alone", () => {
    const photos = startUploads([newPhoto(0), newPhoto(1)], [1]);
    expect(photos.map((photo) => photo.state)).toEqual(["queued", "uploading"]);
    expect(advanceUploads(photos, "fast", 100)[0]).toEqual(newPhoto(0));
  });

  it("drops the second photo once on the unstable connection", () => {
    const photos = startUploads([newPhoto(0), newPhoto(1)]);
    const dropped = advanceUploads(photos, "unstable", UPLOAD_MS.unstable);
    expect(dropped.map((photo) => photo.state)).toEqual(["done", "failed"]);
    const retried = advanceUploads(startUploads(dropped, [1]), "unstable", UPLOAD_MS.unstable);
    expect(retried.map((photo) => photo.state)).toEqual(["done", "done"]);
  });

  it("takes pictures up to 10 MB and nothing else", () => {
    expect(fileProblem({ type: "image/jpeg", size: 2_000_000 })).toBeNull();
    expect(fileProblem({ type: "application/pdf", size: 1_000 })).toBe("type");
    expect(fileProblem({ type: "image/png", size: 11 * 1024 * 1024 })).toBe("size");
    // Only the formats the picker names: a GIF is left out, a HEIC with no type gets in.
    expect(fileProblem({ type: "image/gif", size: 1_000 })).toBe("type");
    expect(fileProblem({ type: "", size: 1_000, name: "IMG_0001.HEIC" })).toBeNull();
  });

  it("moves a photo within the row and keeps it inside", () => {
    const photos = [newPhoto(0), newPhoto(1), newPhoto(2)];
    expect(movePhoto(photos, 2, 0).map((photo) => photo.id)).toEqual([2, 0, 1]);
    expect(movePhoto(photos, 0, 9).map((photo) => photo.id)).toEqual([1, 2, 0]);
  });
});
