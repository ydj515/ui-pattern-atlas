import { RepeatableFields } from "@/shared/ui/patterns/repeatable-fields/RepeatableFields";
export function RepeatableFieldsDemo() {
  return (
    <section className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">견적서</h3>
      <RepeatableFields
        initialItem="노트"
        addLabel="품목 추가"
        removeLabel="삭제"
        itemLabel="품명"
        quantityLabel="수량"
      />
    </section>
  );
}
