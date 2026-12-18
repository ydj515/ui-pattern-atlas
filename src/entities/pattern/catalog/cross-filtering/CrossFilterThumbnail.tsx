import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Same week as CrossFilterDemo: store totals in 만 원, then each view for all stores and for 성수.
const STORES = [
  ["연남", 459],
  ["성수", 594],
  ["망원", 296],
  ["합정", 368],
] as const;
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const MENUS = ["커피", "음료", "디저트", "원두"];
const VIEWS = {
  all: {
    status: "이번 주 전체 매장 4곳",
    metrics: ["1,717만 원", "2,298건", "7,470원"],
    trend: [222, 218, 223, 234, 266, 286, 268],
    shares: [51, 19, 24, 6],
  },
  one: {
    status: "성수 매장만 보는 중 · 전체 매출의 35%",
    metrics: ["594만 원", "861건", "6,900원"],
    trend: [88, 92, 90, 94, 98, 70, 62],
    shares: [64, 20, 12, 4],
  },
} as const;

function Board({ view }: { readonly view: keyof typeof VIEWS }) {
  const { status, metrics, trend, shares } = VIEWS[view];
  const filtered = view === "one";
  const trendTop = Math.max(...trend);
  const shareTop = Math.max(...shares);
  return (
    <>
      <p className="absolute top-[4px] left-[8px] text-[6.5px] leading-[8px] font-semibold">
        매장별 매출
      </p>
      <p
        className={`absolute top-[5px] right-[8px] text-[5px] leading-[7px] ${filtered ? "text-slate-700" : "text-slate-300"}`}
      >
        전체 보기
      </p>
      {STORES.map(([store, amount], index) => {
        const muted = filtered && store !== "성수";
        return (
          <div
            key={store}
            className="absolute left-[8px] flex h-[7px] w-[160px] items-center text-[5px] leading-[7px]"
            style={{ top: 21 + index * 8 }}
          >
            <span className={`w-[14px] ${filtered && !muted ? "font-semibold" : "text-slate-600"}`}>
              {store}
            </span>
            <span
              className={`h-[5px] rounded-r-[1px] ${muted ? "bg-slate-200" : "bg-blue-600"}`}
              style={{ width: (amount / 594) * 112 }}
            />
            <span className={`ml-auto tabular-nums ${muted ? "text-slate-400" : "text-slate-900"}`}>
              {amount}만 원
            </span>
          </div>
        );
      })}
      <p className="absolute top-[12px] left-[8px] text-[5px] leading-[7px] text-slate-600">
        {status}
      </p>
      {["매출", "주문", "객단가"].map((label, index) => (
        <div
          key={label}
          className="absolute top-[56px] h-[19px] w-[52px] rounded-[3px] bg-slate-50 px-[3px] py-[2px]"
          style={{ left: 8 + index * 54 }}
        >
          <p className="text-[4.5px] leading-[6px] text-slate-500">{label}</p>
          <p className="text-[6.5px] leading-[9px] font-semibold tabular-nums">{metrics[index]}</p>
        </div>
      ))}
      <p className="absolute top-[78px] left-[8px] text-[5px] leading-[7px] font-medium text-slate-700">
        요일별 매출
      </p>
      <div className="absolute top-[86px] left-[8px] flex h-[16px] w-[74px] items-end gap-[3px]">
        {trend.map((amount, index) => (
          <span
            key={DAYS[index]}
            className="w-[8px] rounded-t-[1px] bg-blue-600"
            style={{ height: (amount / trendTop) * 16 }}
          />
        ))}
      </div>
      <div className="absolute top-[102px] left-[8px] flex w-[74px] gap-[3px] text-center text-[4.5px] leading-[6px] text-slate-500">
        {DAYS.map((day) => (
          <span key={day} className="w-[8px]">
            {day}
          </span>
        ))}
      </div>
      <p className="absolute top-[78px] left-[92px] text-[5px] leading-[7px] font-medium text-slate-700">
        메뉴별 비중
      </p>
      {MENUS.map((menu, index) => (
        <div
          key={menu}
          className="absolute left-[92px] flex h-[6px] w-[76px] items-center text-[4.5px] leading-[6px]"
          style={{ top: 86 + index * 6 }}
        >
          <span className="w-[16px] text-slate-600">{menu}</span>
          <span
            className="h-[3px] rounded-r-[1px] bg-blue-400"
            style={{ width: (shares[index]! / shareTop) * 46 }}
          />
          <span className="ml-auto tabular-nums">{shares[index]}%</span>
        </div>
      ))}
    </>
  );
}

/**
 * Same flow as CrossFilterDemo: press the 성수 bar and the status, metrics, weekday trend and
 * menu shares all narrow to 성수; press it again to see every store. Base frame is filtered.
 */
export function CrossFilterThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-cross-filtering contents">
        <div className="thumb-anim thumb-xfil-all absolute inset-0 opacity-0">
          <Board view="all" />
        </div>
        <div className="thumb-anim thumb-xfil-one absolute inset-0">
          <Board view="one" />
        </div>
        <ThumbCursor motion="thumb-xfil-cursor" />
      </div>
    </ThumbStage>
  );
}
