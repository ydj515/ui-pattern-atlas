import {
  FloatingCards,
  type FloatingCard,
} from "@/shared/ui/patterns/floating-cards/FloatingCards";

const CLASSES = [
  {
    name: "성수 가죽 공방",
    when: "토 오후 2시",
    tone: "from-amber-200 to-orange-400",
    depth: 2,
    x: 24,
    y: 16,
  },
  {
    name: "망원 도자기",
    when: "일 오전 11시",
    tone: "from-stone-200 to-stone-400",
    depth: 1,
    x: 79,
    y: 14,
  },
  {
    name: "연남 드로잉",
    when: "토 오전 10시",
    tone: "from-sky-200 to-sky-400",
    depth: 0,
    x: 52,
    y: 9,
  },
  {
    name: "서촌 꽃꽂이",
    when: "일 오후 3시",
    tone: "from-rose-200 to-pink-400",
    depth: 1,
    x: 20,
    y: 80,
  },
  {
    name: "한남 향수 만들기",
    when: "토 오후 5시",
    tone: "from-violet-200 to-indigo-400",
    depth: 2,
    x: 72,
    y: 76,
  },
  {
    name: "익선 한지 공예",
    when: "일 오후 1시",
    tone: "from-lime-200 to-emerald-400",
    depth: 0,
    x: 45,
    y: 91,
  },
] as const;

const CARDS: readonly FloatingCard[] = CLASSES.map((item) => ({
  id: item.name,
  x: item.x,
  y: item.y,
  depth: item.depth,
  content: (
    <div className="flex w-40 items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
      <span className={`size-8 shrink-0 rounded-lg bg-linear-to-br ${item.tone}`} />
      <span className="min-w-0 text-left">
        <span className="block truncate text-xs font-semibold text-slate-900">{item.name}</span>
        <span className="block text-[11px] text-slate-500">{item.when}</span>
      </span>
    </div>
  ),
}));

export function FloatingCardsDemo() {
  return (
    <FloatingCards
      cards={CARDS}
      pauseLabel="움직임 멈추기"
      playLabel="움직임 재생"
      className="h-72 w-full max-w-sm rounded-2xl border border-slate-200 bg-slate-50"
    >
      <h3 className="text-2xl leading-tight font-bold text-slate-900">
        이번 주말엔
        <br />
        동네 공방에서
      </h3>
      <p className="mt-2 text-sm text-slate-600">서울 원데이 클래스 120곳</p>
    </FloatingCards>
  );
}
