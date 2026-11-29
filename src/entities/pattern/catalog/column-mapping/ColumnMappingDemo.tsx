import { ColumnMapping } from "@/shared/ui/patterns/column-mapping/ColumnMapping";
export function ColumnMappingDemo() {
  return (
    <section className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        고객.csv
      </h3>
      <ColumnMapping
        headers={["이름", "연락처"]}
        sample={["김민지", "010-0000-0000"]}
        extraSamples={[["박지우", "010-0000-0001"]]}
        field="휴대전화 번호"
        placeholder="원본 열 선택"
        preview="미리보기"
      />
    </section>
  );
}
