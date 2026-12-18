import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const KINDS = ["전체", "패션", "음식", "전시"];
// Same popups as FilterReflowDemo, with the grid cell each one has under 전체.
const POPUPS = [
  { name: "니트 마켓", place: "성수", kind: "패션", tone: "from-rose-200 to-rose-400", slot: 0 },
  { name: "필름 사진전", place: "서울숲", kind: "전시", tone: "from-sky-200 to-sky-400", slot: 2 },
  {
    name: "스니커즈 랩",
    place: "성수",
    kind: "패션",
    tone: "from-slate-200 to-slate-400",
    slot: 3,
  },
  {
    name: "도자기 전시",
    place: "한남",
    kind: "전시",
    tone: "from-stone-200 to-orange-300",
    slot: 5,
  },
  // The two 음식 popups sit in their filtered cells; keyframes move them back under 전체.
  {
    name: "베이글 하우스",
    place: "연남",
    kind: "음식",
    tone: "from-amber-200 to-amber-400",
    slot: 0,
    motion: "thumb-frflow-bagel",
  },
  {
    name: "젤라토 바",
    place: "망원",
    kind: "음식",
    tone: "from-lime-200 to-emerald-400",
    slot: 1,
    motion: "thumb-frflow-gelato",
  },
];

const cell = (slot: number) => ({ left: 8 + (slot % 3) * 54, top: 29 + Math.floor(slot / 3) * 42 });

/**
 * Same flow as FilterReflowDemo: choosing 음식 fades out the other popups while 베이글 하우스
 * and 젤라토 바 slide into the first two cells, and 전체 slides them back. Base frame is the
 * 음식 result.
 */
export function FilterReflowThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-filter-reflow contents">
        {KINDS.map((kind, index) => (
          <span
            key={kind}
            className="absolute top-[5px] flex h-[11px] w-[20px] items-center justify-center rounded-full border border-slate-300 text-[5.5px]"
            style={{ left: 8 + index * 23 }}
          >
            {kind}
            {(kind === "전체" || kind === "음식") && (
              <span
                className={`thumb-anim absolute -inset-px flex items-center justify-center rounded-full bg-slate-900 text-white ${kind === "전체" ? "thumb-frflow-all opacity-0" : "thumb-frflow-food"}`}
              >
                {kind}
              </span>
            )}
          </span>
        ))}
        <p className="absolute top-[18px] left-[8px] h-[8px] w-[80px] text-[6px] text-slate-600">
          <span className="thumb-anim thumb-frflow-all absolute whitespace-nowrap opacity-0">
            이번 주 팝업 6곳
          </span>
          <span className="thumb-anim thumb-frflow-food absolute whitespace-nowrap">
            이번 주 팝업 2곳
          </span>
        </p>
        {POPUPS.map((popup) => (
          <div
            key={popup.name}
            className={`thumb-anim absolute h-[38px] w-[52px] overflow-hidden rounded-[4px] border border-slate-200 bg-white ${popup.motion ?? "thumb-frflow-out opacity-0"}`}
            style={cell(popup.slot)}
          >
            <div className={`h-[19px] bg-linear-to-br ${popup.tone}`} />
            <p className="px-[3px] pt-[2px] text-[5.5px] font-semibold whitespace-nowrap">
              {popup.name}
            </p>
            <p className="px-[3px] text-[4.5px] whitespace-nowrap text-slate-500">
              {popup.place} · {popup.kind}
            </p>
          </div>
        ))}
        <ThumbCursor motion="thumb-frflow-cursor" />
      </div>
    </ThumbStage>
  );
}
