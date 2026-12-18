import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same week as ChartDrilldownDemo, in 만 원: 전체 매장 → 성수 → 커피.
const LEVELS = [
  {
    path: ["전체 매장"],
    title: "매장별 매출",
    total: "1,717만 원",
    bars: [
      ["연남", 459],
      ["성수", 594],
      ["망원", 296],
      ["합정", 368],
    ],
  },
  {
    path: ["전체 매장", "성수"],
    title: "메뉴 분류별 매출",
    total: "594만 원",
    bars: [
      ["커피", 380],
      ["음료", 119],
      ["디저트", 71],
      ["원두", 24],
    ],
  },
  {
    path: ["전체 매장", "성수", "커피"],
    title: "메뉴별 매출",
    total: "380만 원",
    bars: [
      ["아메리카노", 220],
      ["라테", 114],
      ["콜드브루", 46],
    ],
  },
] as const;

function Level({ level }: { readonly level: (typeof LEVELS)[number] }) {
  const top = Math.max(...level.bars.map(([, value]) => value));
  return (
    <div className="absolute inset-x-[8px] top-[5px] bottom-[5px] rounded-[6px] border border-slate-200 px-[7px] py-[5px]">
      <p className="flex h-[8px] items-center gap-[3px] text-[5.5px] leading-[8px] text-slate-500">
        {level.path.map((step, index) => {
          const current = index === level.path.length - 1;
          return (
            <span key={step} className="flex items-center gap-[3px]">
              {index > 0 && <span>›</span>}
              <span className={current ? "font-medium text-slate-900" : "text-blue-700"}>
                {step}
              </span>
            </span>
          );
        })}
      </p>
      <p className="mt-[4px] flex h-[10px] items-baseline justify-between leading-[10px]">
        <b className="text-[7px]">{level.title}</b>
        <span className="text-[5.5px] text-slate-500">{level.total}</span>
      </p>
      <div className="mt-[4px] space-y-[3px]">
        {level.bars.map(([label, value]) => (
          <p
            key={label}
            className="flex h-[13px] items-center gap-[4px] text-[5.5px] leading-[8px]"
          >
            <span className="w-[30px] text-slate-700">{label}</span>
            <span className="h-[7px] flex-1">
              <span
                className="block h-full rounded-r-[2px] bg-blue-600"
                style={{ width: `${(value / top) * 100}%` }}
              />
            </span>
            <span className="w-[24px] text-right tabular-nums">{value}만 원</span>
            {level.path.length < 3 && <span className="w-[4px] text-slate-400">›</span>}
          </p>
        ))}
      </div>
    </div>
  );
}

/**
 * Same flow as ChartDrilldownDemo: press 성수 for its menu groups, press 커피 for its menus,
 * then 전체 매장 in the path to go back up. Rests on the 성수 level.
 */
export function ChartDrilldownThumbnail() {
  return (
    <ThumbnailSequence
      rest={1}
      frames={[
        { screen: <Level level={LEVELS[0]} />, target: [82, 59] },
        { screen: <Level level={LEVELS[1]} />, target: [82, 43] },
        { screen: <Level level={LEVELS[2]} />, target: [26, 15] },
      ]}
    />
  );
}
