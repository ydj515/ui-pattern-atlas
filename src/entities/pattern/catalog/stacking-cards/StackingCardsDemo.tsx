import { StackingCards } from "@/shared/ui/patterns/stacking-cards/StackingCards";

const FEATURES = [
  {
    id: "collect",
    title: "회비 자동으로 모으기",
    body: "매달 25일, 멤버 통장에서 3만 원씩 모여요.",
    figure: "이번 달 4명 · 120,000원",
    className: "bg-sky-100",
  },
  {
    id: "share",
    title: "쓴 돈 바로 공유",
    body: "결제하면 멤버 모두에게 내역이 보여요.",
    figure: "성수 저녁 모임 −86,000원",
    className: "bg-amber-100",
  },
  {
    id: "split",
    title: "남은 돈 똑같이 나누기",
    body: "모임이 끝나면 잔액을 버튼 하나로 나눠 보내요.",
    figure: "1인당 8,500원",
    className: "bg-emerald-100",
  },
  {
    id: "invite",
    title: "링크로 멤버 초대",
    body: "링크를 받은 친구는 앱에서 바로 참여해요.",
    figure: "새 멤버 2명 참여",
    className: "bg-rose-100",
  },
];

export function StackingCardsDemo() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      <StackingCards
        label="모임통장 기능 소개"
        height={288}
        cardHeight={168}
        items={FEATURES.map((feature) => ({
          id: feature.id,
          className: feature.className,
          content: (
            <div className="flex h-full flex-col justify-between p-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-1 text-sm text-slate-700">{feature.body}</p>
              </div>
              <p className="rounded-xl bg-white/80 px-3 py-2 text-sm font-semibold text-slate-900">
                {feature.figure}
              </p>
            </div>
          ),
        }))}
      />
    </div>
  );
}
