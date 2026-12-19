import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@/app/styles/global.css";
import "@/entities/pattern/ui/thumbnail-motion.css";

import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";
import { THUMBNAIL_MOTION_ATTRIBUTE } from "@/features/thumbnail-motion/model/thumbnailMotion";

const roots: Root[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) root.unmount();
  document.body.replaceChildren();
  document.documentElement.removeAttribute(THUMBNAIL_MOTION_ATTRIBUTE);
});

/** Mounts a thumbnail the way `ThumbnailFrame` holds it in the catalog. */
function mountInFrame(element: Parameters<Root["render"]>[0]) {
  const frame = document.createElement("div");
  frame.setAttribute("data-thumbnail-frame", "");
  frame.className = "@container grid w-[300px] place-items-center";
  document.body.append(frame);
  const root = createRoot(frame);
  roots.push(root);
  flushSync(() => root.render(element));
  return frame;
}

function opacity(element: Element, stop: Element): number {
  let value = 1;
  for (let node: Element | null = element; node && node !== stop.parentElement;) {
    const style = getComputedStyle(node);
    if (style.visibility === "hidden" || style.display === "none") return 0;
    value *= Number(style.opacity);
    node = node.parentElement;
  }
  return value;
}

function paints(element: Element): boolean {
  const style = getComputedStyle(element);
  const ownText = [...element.childNodes].some(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
  );
  return (
    ownText ||
    element instanceof SVGElement ||
    element instanceof HTMLImageElement ||
    (style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent") ||
    style.backgroundImage !== "none" ||
    Number.parseFloat(style.borderTopWidth) > 0
  );
}

/** What a paused thumbnail shows besides its pointer: elements that paint inside the stage. */
function visibleContent(frame: Element): Element[] {
  const stage = frame.querySelector(".relative.isolate") ?? frame;
  const stageBox = stage.getBoundingClientRect();
  return [...stage.querySelectorAll("*")].filter((element) => {
    if (element.closest(".thumb-cursor")) return false;
    const box = element.getBoundingClientRect();
    const inside =
      box.width > 0.5 &&
      box.height > 0.5 &&
      box.right > stageBox.left &&
      box.left < stageBox.right &&
      box.bottom > stageBox.top &&
      box.top < stageBox.bottom;
    return inside && paints(element) && opacity(element, stage) > 0.05;
  });
}

describe("visibleContent", () => {
  it("counts a stage with only a pointer or transparent layers as empty", () => {
    const empty = mountInFrame(
      <ThumbStage>
        <div className="absolute inset-4 bg-slate-100 opacity-0">숨김</div>
        <ThumbCursor motion="thumb-modal-cursor" />
      </ThumbStage>,
    );
    expect(visibleContent(empty)).toEqual([]);
    const shown = mountInFrame(
      <ThumbStage>
        <p>삭제하기</p>
      </ThumbStage>,
    );
    expect(visibleContent(shown)).toHaveLength(1);
  });
});

describe("paused catalog thumbnails", () => {
  it(
    "stop every loop and still show the scene, not an empty stage or a lone pointer",
    { timeout: 120_000 },
    async () => {
      document.documentElement.setAttribute(THUMBNAIL_MOTION_ATTRIBUTE, "paused");
      const thumbnails = await Promise.all(
        PATTERNS.map(async (pattern) => ({
          slug: pattern.slug,
          Thumbnail: await pattern.loadThumbnail(),
        })),
      );
      const frames = thumbnails.map(({ slug, Thumbnail }) => ({
        slug,
        frame: mountInFrame(createElement(Thumbnail)),
      }));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const running = document
        .getAnimations()
        .filter((animation) => animation.playState === "running");
      expect(running.length).toBe(0);
      expect(
        frames.filter(({ frame }) => visibleContent(frame).length === 0).map(({ slug }) => slug),
      ).toEqual([]);
    },
  );

  it("play again when the setting is turned back on", async () => {
    const Thumbnail = await PATTERNS.find(
      (pattern) => pattern.slug === "modal-dialog",
    )!.loadThumbnail();
    document.documentElement.setAttribute(THUMBNAIL_MOTION_ATTRIBUTE, "paused");
    const frame = mountInFrame(createElement(Thumbnail));
    const looping = () =>
      frame
        .getAnimations({ subtree: true })
        .filter((animation) => animation.playState === "running");
    expect(looping()).toEqual([]);
    document.documentElement.removeAttribute(THUMBNAIL_MOTION_ATTRIBUTE);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(looping().length).toBeGreaterThan(0);
  });
});
