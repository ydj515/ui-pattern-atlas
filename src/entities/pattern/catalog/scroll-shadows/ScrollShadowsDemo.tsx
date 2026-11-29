import { ScrollShadows } from "@/shared/ui/patterns/scroll-shadows/ScrollShadows";
export function ScrollShadowsDemo() {
  return (
    <section className="w-full max-w-xs space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        회의 안건
      </h3>
      <ScrollShadows label="회의 안건">
        <ol>
          {["진행 상황", "일정 확인", "예산 검토", "채용 계획", "고객 의견", "다음 회의"].map(
            (item, index) => (
              <li
                className="flex items-center gap-3 border-b border-slate-100 px-3 py-3 last:border-0"
                key={item}
              >
                <time className="font-mono text-xs tabular-nums text-slate-500">
                  {["09:00", "09:10", "09:20", "09:35", "09:45", "09:55"][index]}
                </time>
                {item}
              </li>
            ),
          )}
        </ol>
      </ScrollShadows>
    </section>
  );
}
