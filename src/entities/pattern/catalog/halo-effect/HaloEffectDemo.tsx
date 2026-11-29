import { useState } from "react";

import {
  ConceptCompare,
  DiffMark,
  ExampleCompareTabs,
} from "@/entities/pattern/catalog/ConceptCompare";

function CoupangProductExample() {
  const [balanced, setBalanced] = useState(true);

  return (
    <div className="grid w-full gap-2.5">
      <div className="min-h-48 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-800">쿠팡</span>
          <span>공식 동작을 바탕으로 재구성한 예시</span>
        </div>
        <div className="mt-2.5 flex min-h-36 flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/80 p-0.5 text-[11px]">
            <button
              type="button"
              aria-pressed={!balanced}
              onClick={() => setBalanced(false)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                !balanced ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              별점만 강조
            </button>
            <button
              type="button"
              aria-pressed={balanced}
              onClick={() => setBalanced(true)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                balanced ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              배송·반품 함께 표기
            </button>
          </div>
          <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-2.5">
            <p className="font-semibold text-slate-900">리넨 셔츠 · 39,000원</p>
            <p className="font-semibold text-amber-600">★ 4.9 (후기 1,240)</p>
            {balanced ? (
              <p className="text-[11px] text-slate-600">해외 배송 7일 소요 · 반품비 3,000원</p>
            ) : null}
          </div>
        </div>
      </div>
      <p role="status" className="text-xs text-slate-600">
        {balanced
          ? "높은 별점 옆에 배송 기간과 반품 조건을 함께 보여 주면 후광에 치우치지 않고 판단해요"
          : "별점 하나만 크게 보이면 긴 배송 기간이나 반품 비용을 놓치기 쉬워요"}
      </p>
    </div>
  );
}

export function HaloEffectDemo() {
  return (
    <ExampleCompareTabs
      name="halo-effect"
      serviceLabel="쿠팡 예시"
      serviceDemo={<CoupangProductExample />}
      compareDemo={
        <ConceptCompare
          tone="compare"
          left={{
            label: "단일 강점만 부각",
            note: "높은 별점 하나가 다른 단점(긴 배송 기간)까지 가려 보여요",
            content: (
              <DiffMark label="별점만 강조해 핵심 조건이 묻힘">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">리넨 셔츠</p>
                  <p className="font-semibold text-amber-600">★ 4.9 최고 평점</p>
                </div>
              </DiffMark>
            ),
          }}
          right={{
            label: "핵심 지표 균형 표기",
            note: "별점과 함께 배송 기간·반품 조건을 나란히 보여 객관적으로 판단해요",
            content: (
              <DiffMark label="장단점 지표를 함께 제시">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">리넨 셔츠</p>
                  <p className="text-slate-700">★ 4.9 · 배송 7일 소요 · 반품비 3,000원</p>
                </div>
              </DiffMark>
            ),
          }}
        />
      }
    />
  );
}
