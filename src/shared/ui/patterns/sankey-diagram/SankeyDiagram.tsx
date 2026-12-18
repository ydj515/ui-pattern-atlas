import { useId, useState } from "react";

export interface SankeyNode {
  readonly id: string;
  readonly label: string;
  /** 0 for the first stage, 1 for the next, and so on. */
  readonly column: number;
}

export interface SankeyLink {
  readonly source: string;
  readonly target: string;
  readonly value: number;
}

export interface SankeyLabels {
  /** Words before the incoming and outgoing flows in a node's description, e.g. "들어옴", "나감". */
  readonly incoming: string;
  readonly outgoing: string;
  /** Line under the chart while nothing is pointed at, e.g. "이번 주 주문 860건 · 취소 36건". */
  readonly idle: string;
  /** Share of a band in its source, e.g. "배달의 9%". */
  readonly share: (source: string, percent: number) => string;
  /** Table toggle and its column headers. */
  readonly table: string;
  readonly from: string;
  readonly to: string;
  readonly amount: string;
}

export interface SankeyDiagramProps {
  readonly title: string;
  readonly nodes: readonly SankeyNode[];
  readonly links: readonly SankeyLink[];
  readonly labels: SankeyLabels;
  readonly format?: (value: number) => string;
}

export interface PlacedNode extends SankeyNode {
  readonly value: number;
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

export interface PlacedLink extends SankeyLink {
  readonly index: number;
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
  readonly width: number;
}

const W = 340;
const H = 156;
const NODE = 8;
const GAP = 12;
const PAD_LEFT = 54;
const PAD_RIGHT = 48;

const total = (links: readonly SankeyLink[]) => links.reduce((sum, link) => sum + link.value, 0);

/**
 * Places nodes in their columns, each column centred and stacked in the given order, and
 * gives every link a band whose width is its value on one shared scale.
 */
export function layoutSankey(
  nodes: readonly SankeyNode[],
  links: readonly SankeyLink[],
): { readonly nodes: PlacedNode[]; readonly links: PlacedLink[] } {
  const valueOf = (id: string) =>
    Math.max(
      total(links.filter((link) => link.target === id)),
      total(links.filter((link) => link.source === id)),
    );
  const last = Math.max(...nodes.map((node) => node.column), 1);
  const columns = Array.from({ length: last + 1 }, (_, column) =>
    nodes.filter((node) => node.column === column),
  );
  const scale = Math.min(
    ...columns
      .filter((column) => column.length > 0)
      .map(
        (column) =>
          (H - GAP * (column.length - 1)) /
          Math.max(
            column.reduce((sum, node) => sum + valueOf(node.id), 0),
            1,
          ),
      ),
  );

  const placed = new Map<string, PlacedNode>();
  columns.forEach((column, index) => {
    const height = column.reduce((sum, node) => sum + valueOf(node.id) * scale, 0);
    let y = (H - height - GAP * (column.length - 1)) / 2;
    for (const node of column) {
      const value = valueOf(node.id);
      placed.set(node.id, {
        ...node,
        value,
        x: PAD_LEFT + (index / last) * (W - PAD_LEFT - PAD_RIGHT - NODE),
        y,
        height: value * scale,
      });
      y += value * scale + GAP;
    }
  });

  const out = new Map<string, number>();
  const into = new Map<string, number>();
  const yOf = (id: string) => placed.get(id)?.y ?? 0;
  const ordered = links
    .map((link, index) => ({ link, index }))
    .toSorted(
      (a, b) => yOf(a.link.source) - yOf(b.link.source) || yOf(a.link.target) - yOf(b.link.target),
    );
  const bands: PlacedLink[] = [];
  for (const { link, index } of ordered) {
    const source = placed.get(link.source);
    const target = placed.get(link.target);
    if (!source || !target) continue;
    const width = link.value * scale;
    const sourceOffset = out.get(source.id) ?? 0;
    out.set(source.id, sourceOffset + width);
    bands.push({
      ...link,
      index,
      x0: source.x + NODE,
      y0: source.y + sourceOffset + width / 2,
      x1: target.x,
      y1: 0,
      width,
    });
  }
  // Incoming bands stack on the target in the order of their sources.
  const byTarget = bands.toSorted((a, b) => yOf(a.source) - yOf(b.source));
  const ends = new Map<number, number>();
  for (const band of byTarget) {
    const offset = into.get(band.target) ?? 0;
    into.set(band.target, offset + band.width);
    ends.set(band.index, yOf(band.target) + offset + band.width / 2);
  }
  return {
    nodes: [...placed.values()],
    links: bands
      .map((band) => ({ ...band, y1: ends.get(band.index) ?? 0 }))
      .toSorted((a, b) => a.index - b.index),
  };
}

type Active = { readonly node: string } | { readonly link: number } | null;

/**
 * Sankey diagram: nodes in stages joined by bands whose width is the amount that flows
 * between them. Pointing at or focusing a node lights up its bands and writes out what comes
 * in and goes out; pointing at a band writes out that one flow. Every node is focusable with
 * the same description as its name, and a table lists every flow.
 */
export function SankeyDiagram({
  title,
  nodes,
  links,
  labels,
  format = (value) => value.toLocaleString("ko-KR"),
}: SankeyDiagramProps) {
  const id = useId();
  const [active, setActive] = useState<Active>(null);
  const layout = layoutSankey(nodes, links);
  const last = Math.max(...nodes.map((node) => node.column), 1);
  const labelOf = (nodeId: string) => nodes.find((node) => node.id === nodeId)?.label ?? nodeId;
  const flows = (list: readonly SankeyLink[], key: "source" | "target") =>
    list.map((link) => `${labelOf(link[key])} ${format(link.value)}`).join(", ");

  function describe(node: PlacedNode) {
    const incoming = links.filter((link) => link.target === node.id);
    const outgoing = links.filter((link) => link.source === node.id);
    return [
      `${node.label} ${format(node.value)}`,
      incoming.length ? `${labels.incoming} ${flows(incoming, "source")}` : "",
      outgoing.length ? `${labels.outgoing} ${flows(outgoing, "target")}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  const lit = (link: PlacedLink) =>
    active === null ||
    ("link" in active
      ? active.link === link.index
      : link.source === active.node || link.target === active.node);
  const activeNode =
    active && "node" in active ? layout.nodes.find((n) => n.id === active.node) : null;
  const activeLink = active && "link" in active ? layout.links[active.link] : undefined;
  const sourceValue = activeLink
    ? (layout.nodes.find((node) => node.id === activeLink.source)?.value ?? 1)
    : 1;
  const line = activeNode
    ? describe(activeNode)
    : activeLink
      ? `${labelOf(activeLink.source)} → ${labelOf(activeLink.target)} ${format(activeLink.value)} · ${labels.share(
          labelOf(activeLink.source),
          Math.round((activeLink.value / sourceValue) * 100),
        )}`
      : labels.idle;

  return (
    <figure aria-labelledby={`${id}-title`} className="space-y-2">
      <figcaption id={`${id}-title`} className="text-sm font-semibold text-slate-900">
        {title}
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-labelledby={`${id}-title`}
        className="w-full overflow-visible"
        onPointerLeave={() => setActive(null)}
      >
        {layout.links.map((link) => {
          const middle = (link.x0 + link.x1) / 2;
          return (
            <path
              key={link.index}
              d={`M${link.x0},${link.y0}C${middle},${link.y0} ${middle},${link.y1} ${link.x1},${link.y1}`}
              fill="none"
              strokeWidth={Math.max(link.width, 1)}
              onPointerEnter={() => setActive({ link: link.index })}
              className={`transition-[stroke] duration-150 motion-reduce:transition-none ${
                active === null
                  ? "stroke-blue-400/40"
                  : lit(link)
                    ? "stroke-blue-500/80"
                    : "stroke-slate-300/30"
              }`}
            />
          );
        })}
        {layout.nodes.map((node) => {
          const anchor = node.column === 0 ? "end" : "start";
          const tx = node.column === 0 ? node.x - 5 : node.x + NODE + 5;
          const cy = node.y + node.height / 2;
          const on = activeNode?.id === node.id;
          return (
            <g
              key={node.id}
              tabIndex={0}
              role="img"
              aria-label={describe(node)}
              onFocus={() => setActive({ node: node.id })}
              onBlur={() => setActive(null)}
              onPointerEnter={() => setActive({ node: node.id })}
              className="cursor-default outline-none"
            >
              <rect
                x={node.x}
                y={node.y}
                width={NODE}
                height={Math.max(node.height, 2)}
                rx={1.5}
                strokeWidth={2}
                className={
                  on ? "fill-blue-800 stroke-blue-800" : "fill-blue-600 stroke-transparent"
                }
              />
              <text
                x={tx}
                y={cy - 2}
                textAnchor={anchor}
                className={`fill-slate-900 stroke-white text-[11px] [paint-order:stroke] ${on ? "font-semibold" : "font-medium"}`}
                strokeWidth={node.column > 0 && node.column < last ? 3 : 0}
              >
                {node.label}
                <tspan x={tx} dy={12} className="fill-slate-500 font-normal tabular-nums">
                  {format(node.value)}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-hidden="true" className="min-h-8 text-xs text-slate-700 tabular-nums">
        {line}
      </p>
      <details className="text-xs">
        <summary className="cursor-pointer text-slate-600">{labels.table}</summary>
        <table className="mt-1 w-full text-left tabular-nums">
          <thead className="text-slate-500">
            <tr>
              <th className="py-0.5 font-normal">{labels.from}</th>
              <th className="py-0.5 font-normal">{labels.to}</th>
              <th className="py-0.5 text-right font-normal">{labels.amount}</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link) => (
              <tr key={`${link.source}-${link.target}`} className="border-t border-slate-100">
                <td className="py-0.5">{labelOf(link.source)}</td>
                <td className="py-0.5">{labelOf(link.target)}</td>
                <td className="py-0.5 text-right">{format(link.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
