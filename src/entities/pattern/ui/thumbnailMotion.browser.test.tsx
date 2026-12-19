import "@/entities/pattern/ui/thumbnail-motion.css";

import { createElement, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { COMPARISON_THUMBNAILS } from "@/entities/pattern/catalog/comparisons/ComparisonThumbnails";

/**
 * Motion classes a thumbnail renders with no rule on purpose: the state that stays as drawn
 * while its siblings animate. Each must still be rendered.
 */
const STILL = [
  "thumb-cmp-ar-clip", // the clipped text; only the fade over it moves
  "thumb-cmp-rc-none", // the unchecked radio that never turns on
  "thumb-cmq-fn-all", // the notification option that is never picked
  "thumb-cmq-se-csv", // the export format already selected
  "thumb-cmq-se-pdf", // the export format that is never picked
  "thumb-co-pm-none", // the payment method that is never picked
  "thumb-gl-pin3", // grouped list headers past the scroll: never pinned
  "thumb-gl-pin4",
  "thumb-ig-p3", // the gallery photo the loop never reaches
];

const roots: Root[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) root.unmount();
  document.body.replaceChildren();
});

function mount(Thumbnail: ComponentType) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  flushSync(() => root.render(createElement(Thumbnail)));
}

/** Classes named in the selectors of every loaded style sheet, inside @media included. */
function classesWithRules(): Set<string> {
  const classes = new Set<string>();
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        for (const [, name = ""] of rule.selectorText.matchAll(/\.([\w-]+)/g)) classes.add(name);
      } else if (rule instanceof CSSGroupingRule) walk(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules);
  return classes;
}

describe("thumbnail motion classes", () => {
  it("have a rule for every thumb- class a thumbnail renders", { timeout: 60_000 }, async () => {
    const thumbnails = await Promise.all(PATTERNS.map((pattern) => pattern.loadThumbnail()));
    for (const Thumbnail of [...thumbnails, ...Object.values(COMPARISON_THUMBNAILS)]) {
      mount(Thumbnail);
    }

    const rendered = new Set<string>();
    for (const element of document.body.querySelectorAll("[class*='thumb-']")) {
      for (const name of element.classList) if (name.startsWith("thumb-")) rendered.add(name);
    }
    const ruled = classesWithRules();

    expect(rendered.size).toBeGreaterThan(1000);
    expect([...rendered].filter((name) => !ruled.has(name) && !STILL.includes(name))).toEqual([]);
    // A stale entry would quietly allow the next class that lost its rule.
    expect(STILL.filter((name) => !rendered.has(name) || ruled.has(name))).toEqual([]);
  });
});
