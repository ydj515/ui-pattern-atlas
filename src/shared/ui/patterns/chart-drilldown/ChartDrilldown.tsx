import { useEffect, useId, useRef, useState } from "react";

/** One bar. A node with children can be opened to show them as the next level's bars. */
export interface DrillNode {
  readonly label: string;
  readonly value: number;
  readonly children?: readonly DrillNode[];
  /** Title of the chart its children make up, e.g. "매장별 매출". */
  readonly childrenTitle?: string;
}

export interface ChartDrilldownLabels {
  /** Name of the breadcrumb navigation, e.g. "단계". */
  readonly path: string;
  /** Hidden hint read after a bar that can be opened, e.g. "메뉴 분류별 매출 보기". */
  readonly open: (node: DrillNode) => string;
  /** Status announced after every move, e.g. "성수 · 메뉴 분류별 매출 4개". */
  readonly status: (path: readonly string[], node: DrillNode) => string;
}

export interface ChartDrilldownProps {
  readonly root: DrillNode;
  readonly labels: ChartDrilldownLabels;
  readonly format?: (value: number) => string;
}

/**
 * Horizontal bar chart you can step into. Pressing a bar that has a breakdown replaces the
 * chart with that breakdown one level down; the breadcrumb above names each level and takes
 * you back up. Focus moves to the new chart's title when you go down, and back to the bar you
 * came out of when you go up.
 */
export function ChartDrilldown({
  root,
  labels,
  format = (value) => value.toLocaleString("ko-KR"),
}: ChartDrilldownProps) {
  const id = useId();
  const [path, setPath] = useState<readonly number[]>([]);
  const focusRef = useRef<{ readonly kind: "title" } | { readonly kind: "bar"; index: number }>(
    null,
  );
  const titleRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const trail = path.reduce<DrillNode[]>(
    (nodes, index) => {
      const child = nodes.at(-1)?.children?.[index];
      return child ? [...nodes, child] : nodes;
    },
    [root],
  );
  const node = trail.at(-1) ?? root;
  const children = node.children ?? [];
  const top = Math.max(...children.map((child) => child.value), 1);

  useEffect(() => {
    const target = focusRef.current;
    focusRef.current = null;
    if (target?.kind === "title") titleRef.current?.focus();
    if (target?.kind === "bar") {
      // Leaf rows are not buttons, so find the bar by its row, not among the buttons.
      listRef.current?.children[target.index]?.querySelector("button")?.focus();
    }
  }, [path]);

  function open(index: number) {
    focusRef.current = { kind: "title" };
    setPath([...path, index]);
  }

  function backTo(depth: number) {
    const index = path[depth];
    focusRef.current = index === undefined ? null : { kind: "bar", index };
    setPath(path.slice(0, depth));
  }

  return (
    <div className="space-y-2">
      <nav aria-label={labels.path}>
        <ol className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
          {trail.map((step, depth) => {
            const current = depth === trail.length - 1;
            return (
              <li key={`${depth}-${step.label}`} className="flex items-center gap-1">
                {depth > 0 && <span aria-hidden="true">›</span>}
                {current ? (
                  <span aria-current="location" className="font-medium text-slate-900">
                    {step.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => backTo(depth)}
                    className="rounded px-0.5 text-blue-700 underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
                  >
                    {step.label}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <section aria-labelledby={`${id}-title`}>
        <div className="flex items-baseline justify-between">
          <h3
            id={`${id}-title`}
            ref={titleRef}
            tabIndex={-1}
            className="rounded-sm text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {node.childrenTitle}
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">{format(node.value)}</span>
        </div>
        <ul key={path.join("-")} ref={listRef} className="mt-2 space-y-1">
          {children.map((child, index) => {
            const row = (
              <>
                <span className="truncate text-slate-700">{child.label}</span>
                <span aria-hidden="true" className="h-5">
                  <span
                    style={{ width: `${(child.value / top) * 100}%` }}
                    className="block h-full origin-left rounded-r bg-blue-600 transition-transform duration-300 group-hover:bg-blue-500 motion-reduce:transition-none starting:scale-x-0"
                  />
                </span>
                <span className="text-right text-slate-900 tabular-nums">
                  {format(child.value)}
                </span>
              </>
            );
            const grid =
              "grid w-full grid-cols-[4.5rem_1fr_4.5rem_0.75rem] items-center gap-2 rounded-md px-1 py-1.5 text-left text-xs";
            return (
              <li key={child.label}>
                {child.children?.length ? (
                  <button
                    type="button"
                    onClick={() => open(index)}
                    className={`group ${grid} hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none`}
                  >
                    {row}
                    <span aria-hidden="true" className="text-slate-400">
                      ›
                    </span>
                    <span className="sr-only">{labels.open(child)}</span>
                  </button>
                ) : (
                  <div className={grid}>{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <p role="status" className="sr-only">
        {labels.status(
          trail.map((step) => step.label),
          node,
        )}
      </p>
    </div>
  );
}
