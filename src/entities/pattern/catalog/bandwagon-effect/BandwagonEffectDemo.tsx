import { useState } from "react";

import {
  ConceptCompare,
  DiffMark,
  ExampleCompareTabs,
} from "@/entities/pattern/catalog/ConceptCompare";

function MusinsaRankingExample() {
  const [filtered, setFiltered] = useState(true);

  return (
    <div className="grid w-full gap-2.5">
      <div className="min-h-48 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-800">무신사</span>
          <span>공식 동작을 바탕으로 재구성한 예시</span>
        </div>
        <div className="mt-2.5 flex min-h-36 flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/80 p-0.5 text-[11px]">
            <button
              type="button"
              aria-pressed={!filtered}
              onClick={() => setFiltered(false)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                !filtered ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              전체 랭킹
            </button>
            <button
              type="button"
              aria-pressed={filtered}
              onClick={() => setFiltered(true)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                filtered ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              내 체형 기준
            </button>
          </div>
          <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-2.5">
            <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800">
              {filtered ? "175cm · 20대 1위" : "실시간 전체 1위"}
            </span>
            <p className="font-semibold text-slate-900">오버핏 코튼 셔츠</p>
            <p className="text-[11px] text-slate-500">
              {filtered ? "비슷한 체형 구매자 78%가 L 사이즈 선택" : "오늘 2,400명 구매"}
            </p>
          </div>
        </div>
      </div>
      <p role="status" className="text-xs text-slate-600">
        {filtered
          ? "인기 순위에 내 조건(연령·체형)을 겹쳐 보여 주면 대세 추종에 따른 실패를 줄여요"
          : "전체 1위라는 문구만 보면 내 체형과 맞는지 따지지 않고 따라 사기 쉬워요"}
      </p>
    </div>
  );
}

export function BandwagonEffectDemo() {
  return (
    <ExampleCompareTabs
      name="bandwagon-effect"
      serviceLabel="무신사 예시"
      serviceDemo={<MusinsaRankingExample />}
      compareDemo={
        <ConceptCompare
          tone="compare"
          left={{
            label: "인기 문구만 강조",
            note: "남들이 많이 고른다는 이유만으로 내 조건에 안 맞는 옵션을 택하기 쉬워요",
            content: (
              <DiffMark label="조건 없이 인기 순위만 강조">
                <div className="space-y-1 text-xs">
                  <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                    가장 많이 선택
                  </span>
                  <p className="font-medium text-slate-900">프로 요금제 · 월 29,000원</p>
                </div>
              </DiffMark>
            ),
          }}
          right={{
            label: "인기와 적합 기준 함께 표기",
            note: "누구에게 맞는 옵션인지 기준을 함께 알려 주면 후회 없는 선택을 도와요",
            content: (
              <DiffMark label="대상 기준을 함께 안내">
                <div className="space-y-1 text-xs">
                  <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800">
                    팀 5인 이상에서 가장 많이 선택
                  </span>
                  <p className="font-medium text-slate-900">프로 요금제 · 월 29,000원</p>
                  <p className="text-[11px] text-slate-500">개인 사용자는 스타터로 충분해요</p>
                </div>
              </DiffMark>
            ),
          }}
        />
      }
    />
  );
}
