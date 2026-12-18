import { useId, useState } from "react";

export interface MindMapBranch {
  readonly id: string;
  readonly label: string;
  readonly ideas: readonly string[];
}

export interface MindMapProps {
  /** The central topic. */
  readonly topic: string;
  readonly branches: readonly MindMapBranch[];
  /** Branches folded when the map opens. */
  readonly defaultFolded?: readonly string[];
  /** Text of the button that unfolds or folds every branch, e.g. "모두 펼치기" and "모두 접기". */
  readonly expandAllLabel: string;
  readonly collapseAllLabel: string;
  /** Badge on a folded branch, e.g. (count) => `+${count}`. */
  readonly hiddenCount: (count: number) => string;
}

// Layout in px: the topic on the left, branches in the middle, ideas on the right.
const ROW = 28;
const HEIGHT = 224;
const TOPIC_X = 52;
const BRANCH_X = 156;
const IDEA_X = 214;

/**
 * Mind map laid out to the right of its topic. Each branch is a button that folds or unfolds
 * its ideas; folded branches show how many ideas they hide and the map closes up around
 * them. The markup is the outline itself (topic, branch buttons with aria-expanded, nested
 * idea lists), so screen readers read the same structure the curves draw.
 */
export function MindMap({
  topic,
  branches,
  defaultFolded = [],
  expandAllLabel,
  collapseAllLabel,
  hiddenCount,
}: MindMapProps) {
  const id = useId();
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set(defaultFolded));
  const allFolded = branches.every((branch) => folded.has(branch.id));

  function toggle(branchId: string) {
    const next = new Set(folded);
    if (next.has(branchId)) next.delete(branchId);
    else next.add(branchId);
    setFolded(next);
  }

  // Each open branch takes one row per idea, a folded one a single row; centre the rows.
  const rows = branches.map((branch) => (folded.has(branch.id) ? 1 : branch.ideas.length || 1));
  const total = rows.reduce((sum, count) => sum + count, 0);
  const start = (HEIGHT - total * ROW) / 2;
  const layout = branches.map((branch, index) => {
    const top = start + rows.slice(0, index).reduce((sum, count) => sum + count, 0) * ROW;
    return {
      branch,
      y: top + (rows[index]! * ROW) / 2,
      ideaY: branch.ideas.map((_, nth) => top + nth * ROW + ROW / 2),
    };
  });
  const midY = HEIGHT / 2;
  const curve = (x1: number, y1: number, x2: number, y2: number) =>
    `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setFolded(new Set(allFolded ? [] : branches.map((branch) => branch.id)))}
          className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
        >
          {allFolded ? expandAllLabel : collapseAllLabel}
        </button>
      </div>
      <div className="relative" style={{ height: HEIGHT }}>
        <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          {layout.map(({ branch, y, ideaY }) => (
            <g key={branch.id} fill="none" strokeWidth={2} strokeLinecap="round">
              <path d={curve(TOPIC_X + 40, midY, BRANCH_X - 26, y)} className="stroke-violet-400" />
              {!folded.has(branch.id) &&
                ideaY.map((iy, nth) => (
                  <path
                    key={nth}
                    d={curve(BRANCH_X + 26, y, IDEA_X - 4, iy)}
                    strokeWidth={1.5}
                    className="stroke-slate-300"
                  />
                ))}
            </g>
          ))}
        </svg>

        <p
          id={`${id}-topic`}
          className="absolute flex w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-violet-600 px-2 py-2 text-center text-sm font-semibold text-white"
          style={{ left: TOPIC_X, top: midY }}
        >
          {topic}
        </p>
        <ul aria-labelledby={`${id}-topic`}>
          {layout.map(({ branch, y, ideaY }) => {
            const open = !folded.has(branch.id);
            const listId = `${id}-${branch.id}`;
            return (
              <li key={branch.id}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={open ? listId : undefined}
                  onClick={() => toggle(branch.id)}
                  className={`absolute flex w-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 rounded-lg border-2 border-violet-400 bg-white py-1 text-sm font-medium text-slate-900 hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 focus-visible:outline-none`}
                  style={{ left: BRANCH_X, top: y }}
                >
                  {branch.label}
                  {!open && (
                    <span className="absolute -top-2 -right-3 rounded-full bg-violet-600 px-1.5 text-[10px] leading-4 text-white">
                      {hiddenCount(branch.ideas.length)}
                    </span>
                  )}
                </button>
                {open && (
                  <ul id={listId} aria-label={branch.label}>
                    {branch.ideas.map((idea, nth) => (
                      <li
                        key={idea}
                        className={`absolute -translate-y-1/2 truncate rounded-md bg-slate-100 px-2 py-0.5 text-sm text-slate-700`}
                        style={{
                          left: IDEA_X,
                          top: ideaY[nth],
                          maxWidth: `calc(100% - ${IDEA_X}px)`,
                        }}
                      >
                        {idea}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
