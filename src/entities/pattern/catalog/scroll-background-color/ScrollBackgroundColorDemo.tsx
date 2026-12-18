import { ScrollBackgroundColor } from "@/shared/ui/patterns/scroll-background-color/ScrollBackgroundColor";

const DRINKS = [
  {
    id: "spring",
    name: "벚꽃 라테",
    body: "딸기 우유에 벚꽃 시럽을 더했어요.",
    price: "6,500원 · 봄 한정",
    color: "#ffe4e6",
    drink: "bg-rose-300",
  },
  {
    id: "summer",
    name: "자몽 에이드",
    body: "생자몽을 통째로 짜서 넣어요.",
    price: "6,000원 · 여름 한정",
    color: "#ffedd5",
    drink: "bg-orange-300",
  },
  {
    id: "autumn",
    name: "밤 라테",
    body: "구운 밤을 갈아 넣어 고소해요.",
    price: "6,800원 · 가을 한정",
    color: "#e7e5e4",
    drink: "bg-amber-700",
  },
  {
    id: "winter",
    name: "유자차",
    body: "직접 담근 유자청에 따뜻한 물을 부어요.",
    price: "5,500원 · 겨울 한정",
    color: "#e0f2fe",
    drink: "bg-yellow-300",
  },
];

export function ScrollBackgroundColorDemo() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200">
      <ScrollBackgroundColor
        label="계절 메뉴"
        height={288}
        className="text-slate-900"
        sections={DRINKS.map((drink) => ({
          id: drink.id,
          color: drink.color,
          content: (
            <div className="grid justify-items-center gap-4 px-6 text-center">
              <div
                aria-hidden="true"
                className="relative h-24 w-16 overflow-hidden rounded-t-md rounded-b-2xl border-2 border-slate-900/70 bg-white/60"
              >
                <span className={`absolute inset-x-0 bottom-0 h-3/4 ${drink.drink}`} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{drink.name}</h3>
                <p className="mt-1 text-sm text-slate-700">{drink.body}</p>
                <p className="mt-2 text-sm font-semibold">{drink.price}</p>
              </div>
            </div>
          ),
        }))}
      />
    </div>
  );
}
