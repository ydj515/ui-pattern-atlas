import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same pop-up plan as MindMapDemo, laid out with the demo's rules on the 176×112 stage.
const BRANCHES = [
  ["장소", ["연무장길 1층", "40평 단독 매장"]],
  ["일정", ["12월 6일 오픈", "2주 운영"]],
  ["홍보", ["사전 예약 300명", "방문 굿즈 증정"]],
  ["예산", ["임대 900만 원", "제작 300만 원"]],
] as const;
const ROW = 14;
const TOP = 17;
const HEIGHT = 92;
const MID = TOP + HEIGHT / 2;

const curve = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;

function Screen({ open }: { readonly open: readonly string[] }) {
  const rows = BRANCHES.map(([label, ideas]) => (open.includes(label) ? ideas.length : 1));
  const sum = (counts: readonly number[]) => counts.reduce((total, count) => total + count, 0);
  const start = TOP + (HEIGHT - sum(rows) * ROW) / 2;
  const layout = BRANCHES.map(([label, ideas], index) => {
    const top = start + sum(rows.slice(0, index)) * ROW;
    return { label, ideas, isOpen: open.includes(label), y: top + (rows[index]! * ROW) / 2, top };
  });
  return (
    <>
      <span className="absolute top-[4px] right-[8px] rounded-[2px] px-[3px] py-[1px] text-[5.5px] font-medium text-slate-600 ring-[0.5px] ring-slate-200">
        {open.length ? "모두 접기" : "모두 펼치기"}
      </span>
      <svg viewBox="0 0 176 112" className="absolute inset-0 size-full" fill="none">
        {layout.map(({ label, ideas, isOpen, y, top }) => (
          <g key={label}>
            <path d={curve(50, MID, 64, y)} strokeWidth={1} className="stroke-violet-400" />
            {isOpen &&
              ideas.map((idea, nth) => (
                <path
                  key={idea}
                  d={curve(88, y, 100, top + nth * ROW + ROW / 2)}
                  strokeWidth={0.7}
                  className="stroke-slate-300"
                />
              ))}
          </g>
        ))}
      </svg>
      <span
        className="absolute left-[8px] flex h-[26px] w-[42px] -translate-y-1/2 items-center justify-center rounded-[5px] bg-violet-600 text-center text-[7px] leading-[1.2] font-semibold text-white"
        style={{ top: MID }}
      >
        성수 팝업 기획
      </span>
      {layout.map(({ label, ideas, isOpen, y, top }) => (
        <div key={label}>
          <span
            className="absolute left-[64px] flex h-[11px] w-[24px] -translate-y-1/2 items-center justify-center rounded-[3px] border border-violet-400 bg-white text-[6.5px] font-medium"
            style={{ top: y }}
          >
            {label}
            {!isOpen && (
              <span className="absolute -top-[4px] -right-[6px] rounded-full bg-violet-600 px-[2px] text-[5px] leading-[6px] text-white">
                +{ideas.length}
              </span>
            )}
          </span>
          {isOpen &&
            ideas.map((idea, nth) => (
              <span
                key={idea}
                className="absolute left-[100px] -translate-y-1/2 rounded-[2px] bg-slate-100 px-[3px] py-[1px] text-[6.5px] whitespace-nowrap text-slate-700"
                style={{ top: top + nth * ROW + ROW / 2 }}
              >
                {idea}
              </span>
            ))}
        </div>
      ))}
    </>
  );
}

/**
 * Same moves as MindMapDemo: from a folded map, 일정 and then 홍보 unfold their ideas and the
 * map makes room for them; 모두 접기 folds every branch back to its +2 badge. Rests with two
 * branches open and two folded.
 */
export function MindMapThumbnail() {
  return (
    <ThumbnailSequence
      rest={2}
      frames={[
        { screen: <Screen open={[]} />, target: [76, 57] },
        { screen: <Screen open={["일정"]} />, target: [76, 78] },
        { screen: <Screen open={["일정", "홍보"]} />, target: [154, 10] },
      ]}
    />
  );
}
