import { createContext, useContext, useState, type ReactNode } from "react";

export type CompareTone = "dark-pattern" | "compare";
type SideRole = "dark" | "good" | "base" | "focus";

interface CompareContextValue {
  readonly showDiff: boolean;
  readonly role: SideRole;
}

const CompareContext = createContext<CompareContextValue>({
  showDiff: true,
  role: "base",
});

const ROLE_STYLES: Readonly<
  Record<
    SideRole,
    {
      readonly card: string;
      readonly header: string;
      readonly symbol: string;
      readonly footer: string;
      readonly diffBox: string;
      readonly diffTag: string;
      readonly diffInline: string;
    }
  >
> = {
  dark: {
    card: "border-rose-200",
    header: "border-b border-rose-100 bg-rose-50/90 text-rose-800",
    symbol: "✕",
    footer: "border-t border-rose-100 bg-rose-50/40 text-rose-900",
    diffBox: "bg-rose-50/80 ring-1 ring-rose-300",
    diffTag: "bg-rose-600 text-white",
    diffInline: "bg-rose-100 text-rose-900 ring-1 ring-rose-300",
  },
  good: {
    card: "border-emerald-200",
    header: "border-b border-emerald-100 bg-emerald-50/90 text-emerald-800",
    symbol: "✓",
    footer: "border-t border-emerald-100 bg-emerald-50/40 text-emerald-900",
    diffBox: "bg-emerald-50/80 ring-1 ring-emerald-300",
    diffTag: "bg-emerald-700 text-white",
    diffInline: "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300",
  },
  base: {
    card: "border-slate-200",
    header: "border-b border-slate-200/80 bg-slate-50 text-slate-700",
    symbol: "A",
    footer: "border-t border-slate-100 bg-slate-50/70 text-slate-600",
    diffBox: "bg-slate-100/80 ring-1 ring-slate-300",
    diffTag: "bg-slate-700 text-white",
    diffInline: "bg-slate-200/80 text-slate-900 ring-1 ring-slate-300",
  },
  focus: {
    card: "border-blue-200",
    header: "border-b border-blue-100 bg-blue-50/90 text-blue-800",
    symbol: "B",
    footer: "border-t border-blue-100 bg-blue-50/40 text-blue-900",
    diffBox: "bg-blue-50/80 ring-1 ring-blue-300",
    diffTag: "bg-blue-700 text-white",
    diffInline: "bg-blue-100 text-blue-900 ring-1 ring-blue-300",
  },
};

export interface CompareSide {
  readonly label: string;
  readonly note: string;
  readonly content: ReactNode;
}

export interface ConceptCompareProps {
  readonly tone: CompareTone;
  readonly left: CompareSide;
  readonly right: CompareSide;
}

/**
 * Side-by-side comparison frame for dark pattern and psychology demos.
 * Shows both states at once and lets readers toggle inline difference callouts.
 */
export function ConceptCompare({ tone, left, right }: ConceptCompareProps) {
  const [showDiff, setShowDiff] = useState(true);
  const leftRole: SideRole = tone === "dark-pattern" ? "dark" : "base";
  const rightRole: SideRole = tone === "dark-pattern" ? "good" : "focus";

  return (
    <div className="grid w-full max-w-2xl gap-2.5 text-slate-900">
      <div className="flex items-center justify-end">
        <button
          type="button"
          aria-pressed={showDiff}
          onClick={() => setShowDiff((current) => !current)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
            showDiff
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${showDiff ? "bg-amber-300" : "bg-slate-400"}`}
          />
          차이 강조
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <CompareColumn role={leftRole} side={left} showDiff={showDiff} />
        <CompareColumn role={rightRole} side={right} showDiff={showDiff} />
      </div>
    </div>
  );
}

function CompareColumn({
  role,
  side,
  showDiff,
}: {
  readonly role: SideRole;
  readonly side: CompareSide;
  readonly showDiff: boolean;
}) {
  const style = ROLE_STYLES[role];
  return (
    <CompareContext.Provider value={{ showDiff, role }}>
      <section
        aria-label={side.label}
        className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white ${style.card}`}
      >
        <header
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold ${style.header}`}
        >
          <span
            aria-hidden="true"
            className="grid size-4 shrink-0 place-items-center rounded-full bg-white/80 text-[10px] font-bold"
          >
            {style.symbol}
          </span>
          <h3>{side.label}</h3>
        </header>
        <div className="flex-1 p-3.5">{side.content}</div>
        <p className={`px-3.5 py-2 text-xs leading-snug ${style.footer}`}>{side.note}</p>
      </section>
    </CompareContext.Provider>
  );
}

/** Highlights a block region that differs between the two sides. */
export function DiffMark({
  label,
  className = "",
  children,
}: {
  readonly label: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  const { showDiff, role } = useContext(CompareContext);
  const style = ROLE_STYLES[role];

  return (
    <div
      data-diff-mark={showDiff ? "on" : "off"}
      className={`rounded-xl transition-colors ${
        showDiff ? `-mx-1.5 p-1.5 ${style.diffBox}` : ""
      } ${className}`}
    >
      {showDiff ? (
        <span
          className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[10px] leading-none font-semibold ${style.diffTag}`}
        >
          {label}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** Highlights specific differing words inside a sentence. */
export function DiffInline({ children }: { readonly children: ReactNode }) {
  const { showDiff, role } = useContext(CompareContext);
  const style = ROLE_STYLES[role];

  if (!showDiff) return <>{children}</>;
  return (
    <mark className={`rounded px-1 py-0.5 font-semibold ${style.diffInline}`}>{children}</mark>
  );
}

/** Marks an absent element on one side so the reader sees what the other side adds. */
export function DiffMissing({
  label,
  className = "",
}: {
  readonly label: string;
  readonly className?: string;
}) {
  const { showDiff } = useContext(CompareContext);
  if (!showDiff) return null;
  return (
    <p
      data-diff-mark="on"
      className={`rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 py-1 text-[11px] text-slate-500 ${className}`}
    >
      {label}
    </p>
  );
}

/** Two-tab switcher pairing a real-world service example with the side-by-side comparison. */
export function ExampleCompareTabs({
  name,
  serviceLabel,
  compareLabel = "원리 비교",
  serviceDemo,
  compareDemo,
}: {
  readonly name: string;
  readonly serviceLabel: string;
  readonly compareLabel?: string;
  readonly serviceDemo: ReactNode;
  readonly compareDemo: ReactNode;
}) {
  const [tab, setTab] = useState<"example" | "compare">("example");
  const tabs = [
    ["example", serviceLabel],
    ["compare", compareLabel],
  ] as const;

  return (
    <div
      className={`grid w-full justify-items-center gap-2.5 text-slate-900 ${
        tab === "compare" ? "max-w-2xl" : "max-w-xs"
      }`}
    >
      <fieldset className="flex w-full max-w-xs gap-1 rounded-lg bg-slate-100 p-1 text-xs">
        <legend className="sr-only">보기 방식</legend>
        {tabs.map(([value, label]) => (
          <label
            key={value}
            className="flex-1 cursor-pointer rounded-md py-1.5 text-center has-checked:bg-white has-checked:font-semibold has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-blue-600"
          >
            <input
              type="radio"
              name={`${name}-tab`}
              className="sr-only"
              checked={tab === value}
              onChange={() => setTab(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {tab === "example" ? serviceDemo : compareDemo}
    </div>
  );
}
