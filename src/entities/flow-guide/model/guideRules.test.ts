import { describe, expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { GUIDE_RULES, type GuideKey } from "@/entities/flow-guide/model/guideRules";
import {
  alsoRecommend,
  type AnyGuideRules,
  defineGuideRules,
  factCombinations,
  guideNotes,
  recommend,
} from "@/entities/flow-guide/model/rules";
import { MESSAGES } from "@/shared/i18n/messages";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

const KEYS = Object.keys(GUIDE_RULES) as GuideKey[];
const SLUGS = new Set(PATTERNS.map((pattern) => pattern.slug));

/** A guide's copy as plain records, to look up the keys the rules name. */
function copyOf(locale: "ko" | "en", key: GuideKey): Record<string, unknown> {
  return MESSAGES[locale][key] as unknown as Record<string, unknown>;
}

function isText(value: unknown): boolean {
  return typeof value === "string" && value.length > 0;
}

describe("recommend", () => {
  const spec = defineGuideRules({
    facts: { a: [false, true], b: [false, true] },
    conditions: { a: { label: "a" }, b: { label: "b" } },
    methods: ["x", "y"],
    rules: [
      { when: { a: true, b: true }, choose: "y", reason: "both" },
      { when: { a: true }, choose: "x", reason: "a" },
      { when: {}, choose: "x", reason: "none" },
    ],
    notes: [{ when: { b: true }, note: "bNote" }],
    related: [],
  });

  it("takes the first rule whose conditions all hold", () => {
    expect(recommend(spec, { a: true, b: true }).reason).toBe("both");
    expect(recommend(spec, { a: true, b: false }).reason).toBe("a");
    expect(recommend(spec, { a: false, b: true }).reason).toBe("none");
    expect(guideNotes(spec, { a: false, b: true })).toEqual(["bNote"]);
    expect(alsoRecommend(spec, { a: false, b: true })).toBeUndefined();
  });

  it("fails loudly when no rule matches", () => {
    const partial = defineGuideRules({
      facts: { a: [false, true] },
      conditions: { a: { label: "a" } },
      methods: ["x"],
      rules: [{ when: { a: true }, choose: "x", reason: "a" }],
      related: [],
    });
    expect(() => recommend(partial, { a: false })).toThrow(/No guide rule/);
  });

  it("lists every combination of conditions", () => {
    expect(factCombinations({ a: [false, true], n: [1, 2, 3] })).toHaveLength(6);
  });
});

describe("GUIDE_RULES", () => {
  it("has a table for every guide in the index", () => {
    expect(KEYS.toSorted()).toEqual(GUIDES.map((guide) => guide.messages).toSorted());
  });

  it.each(KEYS)("%s recommends one of its methods for every combination", (key) => {
    const spec: AnyGuideRules = GUIDE_RULES[key];
    for (const facts of factCombinations(spec.facts)) {
      const rule = recommend(spec, facts);
      expect(spec.methods, JSON.stringify(facts)).toContain(rule.choose);
      if (spec.also) expect(alsoRecommend(spec, facts), JSON.stringify(facts)).toBeTruthy();
    }
  });

  it.each(KEYS)("%s names copy that exists in Korean and English", (key) => {
    const spec: AnyGuideRules = GUIDE_RULES[key];
    for (const locale of ["ko", "en"] as const) {
      const copy = copyOf(locale, key);
      const reasons = (copy["reasons"] ?? {}) as Record<string, unknown>;
      for (const method of spec.methods)
        expect(isText(copy[method]), `${locale} ${method}`).toBe(true);
      for (const { reason } of spec.rules)
        expect(isText(reasons[reason] ?? copy[reason]), `${locale} ${reason}`).toBe(true);
      for (const [fact, { label, values }] of Object.entries(spec.conditions)) {
        expect(isText(copy[label]), `${locale} ${fact} label`).toBe(true);
        for (const value of spec.facts[fact] ?? []) {
          if (values === undefined) {
            expect(typeof value, `${locale} ${fact} is yes/no`).toBe("boolean");
            continue;
          }
          const named = copy[values];
          const text =
            typeof named === "function"
              ? (named as (value: unknown) => unknown)(value)
              : (named as Record<string, unknown>)[String(value)];
          expect(isText(text), `${locale} ${fact} ${String(value)}`).toBe(true);
        }
      }
      for (const { note } of spec.notes ?? [])
        expect(isText(copy[note]), `${locale} ${note}`).toBe(true);
      const views = (copy["views"] ?? {}) as Record<string, unknown>;
      const viewReasons = (copy["viewReasons"] ?? {}) as Record<string, unknown>;
      for (const { choose, reason } of spec.also ?? []) {
        expect(isText(views[choose]), `${locale} ${choose}`).toBe(true);
        expect(isText(viewReasons[reason]), `${locale} ${reason}`).toBe(true);
      }
    }
  });

  it.each(KEYS)("%s links only to patterns in the catalog", (key) => {
    for (const slug of GUIDE_RULES[key].related) expect(SLUGS.has(slug), slug).toBe(true);
  });
});
