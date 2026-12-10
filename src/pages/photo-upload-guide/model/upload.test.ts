import { describe, expect, it } from "vitest";

import {
  UPLOAD_MS,
  advanceUploads,
  countState,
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
});
