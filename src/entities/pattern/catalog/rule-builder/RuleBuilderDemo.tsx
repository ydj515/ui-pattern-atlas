import { RuleBuilder } from "@/shared/ui/patterns/rule-builder/RuleBuilder";
export function RuleBuilderDemo() {
  const seoul = "서울 거주";
  const recent = "최근 30일 구매";
  return (
    <section className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        고객 조건
      </h3>
      <RuleBuilder
        conditions={[seoul, recent]}
        records={[[seoul, recent], [seoul], [recent], []]}
        names={["김민지", "박지우", "이서준", "한지수"]}
        allLabel="모두 충족"
        anyLabel="하나 이상 충족"
        resultLabel="대상 고객"
      />
    </section>
  );
}
