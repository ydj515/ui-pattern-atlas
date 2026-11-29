import { ChartBrushing } from "@/shared/ui/patterns/chart-brushing/ChartBrushing";
export function ChartBrushingDemo() {
  return (
    <section className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        월간 거래
      </h3>
      <ChartBrushing
        values={[
          3, 5, 8, 4, 9, 6, 7, 5, 3, 8, 9, 4, 6, 7, 4, 5, 9, 7, 5, 8, 4, 6, 7, 3, 5, 8, 6, 7, 5, 4,
        ]}
        summaryLabel="선택 기간 거래 합계"
        startLabel="시작일"
        endLabel="종료일"
        unit="건"
      />
    </section>
  );
}
