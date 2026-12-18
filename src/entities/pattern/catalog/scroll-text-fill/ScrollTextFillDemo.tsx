import { ScrollTextFill } from "@/shared/ui/patterns/scroll-text-fill/ScrollTextFill";

export function ScrollTextFillDemo() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200">
      <ScrollTextFill
        label="빵집 이야기"
        text="매일 새벽 다섯 시, 망원동 골목에서 첫 반죽을 시작합니다. 오늘 구운 빵은 오늘만 팝니다."
        fromColor="#78716c"
        toColor="#fffbeb"
        distance={360}
        height={288}
        className="bg-stone-900"
        textClassName="text-2xl leading-snug font-semibold"
        after={
          <div className="px-5 pb-6 text-sm text-stone-300">
            <h3 className="font-semibold text-amber-50">망원 작은빵집</h3>
            <p className="mt-1">화요일 – 일요일 · 오전 8시부터 빵이 떨어질 때까지</p>
          </div>
        }
      />
    </div>
  );
}
