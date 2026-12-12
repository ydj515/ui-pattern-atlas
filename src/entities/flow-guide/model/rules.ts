/**
 * A user flow guide's recommendation as data: the conditions it varies, the methods it compares
 * and the rules that pick one. The guide page and the MCP catalog read the same table, so the
 * site and MCP cannot recommend different things.
 */

type FactValue = string | number | boolean;

/** Each condition and the values it can take, e.g. `{ noTrash: [false, true] }`. */
export type FactSpace = Readonly<Record<string, readonly FactValue[]>>;

/** One value for every condition. */
export type FactsOf<S extends FactSpace> = { readonly [K in keyof S]: S[K][number] };

/**
 * Where a condition's text lives in the guide's copy: `label` names the condition, and `values`
 * names a map or a function that names each value. A condition without `values` is a yes/no
 * checkbox.
 */
export interface ConditionCopy {
  readonly label: string;
  readonly values?: string;
}

/** Picks `choose` for `reason` when every condition in `when` holds; an empty `when` always does. */
export interface GuideRule<S extends FactSpace, C extends string, R extends string> {
  readonly when: Partial<FactsOf<S>>;
  readonly choose: C;
  readonly reason: R;
}

/** A note shown with the choice when every condition in `when` holds. */
export interface GuideNote<S extends FactSpace, N extends string> {
  readonly when: Partial<FactsOf<S>>;
  readonly note: N;
}

export interface GuideRules<
  S extends FactSpace,
  C extends string,
  R extends string,
  N extends string,
  AC extends string,
  AR extends string,
> {
  readonly facts: S;
  /** The copy keys that name each condition and its values, for text outside the page. */
  readonly conditions: { readonly [K in keyof S]: ConditionCopy };
  /** The methods the guide compares, in the order of its tabs. */
  readonly methods: readonly C[];
  /** Read in order; the first rule whose conditions all hold is the recommendation. */
  readonly rules: readonly GuideRule<S, C, R>[];
  readonly notes?: readonly GuideNote<S, N>[];
  /** A second recommendation some guides make, such as how to show the results. */
  readonly also?: readonly GuideRule<S, AC, AR>[];
  /** Slugs of the patterns the guide links to. */
  readonly related: readonly string[];
}

/** Any guide's table, for code that reads them all, such as tests and the MCP catalog. */
export type AnyGuideRules = GuideRules<FactSpace, string, string, string, string, string>;

export function defineGuideRules<
  const S extends FactSpace,
  const C extends string,
  const R extends string,
  const N extends string = never,
  const AC extends string = never,
  const AR extends string = never,
>(spec: GuideRules<S, C, R, N, AC, AR>): GuideRules<S, C, R, N, AC, AR> {
  return spec;
}

function holds<S extends FactSpace>(when: Partial<FactsOf<S>>, facts: FactsOf<S>): boolean {
  return Object.entries(when).every(([key, value]) => facts[key] === value);
}

function firstMatch<S extends FactSpace, C extends string, R extends string>(
  rules: readonly GuideRule<S, C, R>[],
  facts: FactsOf<S>,
): GuideRule<S, C, R> | undefined {
  return rules.find((rule) => holds(rule.when, facts));
}

/** The recommendation for these conditions. */
export function recommend<S extends FactSpace, C extends string, R extends string>(
  spec: GuideRules<S, C, R, string, string, string>,
  facts: FactsOf<S>,
): GuideRule<S, C, R> {
  const rule = firstMatch(spec.rules, facts);
  if (!rule) throw new Error(`No guide rule matches ${JSON.stringify(facts)}.`);
  return rule;
}

/** The notes that apply to these conditions, in table order. */
export function guideNotes<S extends FactSpace, N extends string>(
  spec: GuideRules<S, string, string, N, string, string>,
  facts: FactsOf<S>,
): readonly N[] {
  return (spec.notes ?? []).filter((note) => holds(note.when, facts)).map((note) => note.note);
}

/** The second recommendation for these conditions, when the guide makes one. */
export function alsoRecommend<S extends FactSpace, AC extends string, AR extends string>(
  spec: GuideRules<S, string, string, string, AC, AR>,
  facts: FactsOf<S>,
): GuideRule<S, AC, AR> | undefined {
  return spec.also && firstMatch(spec.also, facts);
}

/** Every combination of condition values, for checking that the rules cover them all. */
export function factCombinations<S extends FactSpace>(space: S): FactsOf<S>[] {
  return Object.entries(space).reduce<Record<string, FactValue>[]>(
    (combos, [key, values]) =>
      combos.flatMap((combo) => values.map((value) => ({ ...combo, [key]: value }))),
    [{}],
  ) as FactsOf<S>[];
}
