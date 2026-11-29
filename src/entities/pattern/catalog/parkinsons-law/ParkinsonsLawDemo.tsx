import { useState } from "react";

import {
  ConceptCompare,
  DiffMark,
  ExampleCompareTabs,
} from "@/entities/pattern/catalog/ConceptCompare";

function KarrotListingExample() {
  const [preset, setPreset] = useState(true);

  return (
    <div className="grid w-full gap-2.5">
      <div className="min-h-48 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-800">당근</span>
          <span>공식 동작을 바탕으로 재구성한 예시</span>
        </div>
        <div className="mt-2.5 flex min-h-36 flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/80 p-0.5 text-[11px]">
            <button
              type="button"
              aria-pressed={!preset}
              onClick={() => setPreset(false)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                !preset ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              직접 입력
            </button>
            <button
              type="button"
              aria-pressed={preset}
              onClick={() => setPreset(true)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                preset ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              기본값 자동 채움
            </button>
          </div>
          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">내 물건 팔기</span>
              <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                {preset ? "약 1분 완료" : "입력 6개"}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              {preset
                ? "성수동 · 거래 장소 자동 입력됨 · 제목만 쓰면 끝"
                : "동네, 카테고리, 장소, 가격을 모두 직접 입력"}
            </p>
          </div>
        </div>
      </div>
      <p role="status" className="text-xs text-slate-600">
        {preset
          ? "기본값과 짧은 예상 시간을 주면 망설임 없이 금방 등록을 마쳐요"
          : "모든 칸이 비어 있으면 작성이 길어지고 중간에 이탈하기 쉬워요"}
      </p>
    </div>
  );
}

export function ParkinsonsLawDemo() {
  return (
    <ExampleCompareTabs
      name="parkinsons-law"
      serviceLabel="당근 예시"
      serviceDemo={<KarrotListingExample />}
      compareDemo={
        <ConceptCompare
          tone="compare"
          left={{
            label: "범위·시간 안내 없음",
            note: "끝이 보이지 않는 빈 양식은 작성이 길어지고 이탈하기 쉬워요",
            content: (
              <DiffMark label="예상 시간·자동 채움 없음">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <p className="font-medium text-slate-800">프로필 작성</p>
                  <p>모든 항목을 직접 입력해 주세요.</p>
                </div>
              </DiffMark>
            ),
          }}
          right={{
            label: "짧은 목표와 기본값 제공",
            note: "예상 시간과 자동 완성을 함께 두면 작업이 그 안에 맞춰 끝나요",
            content: (
              <DiffMark label="약 1분 · 2단계 안내 + 기본값">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-900">프로필 작성</p>
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                      약 1분 · 2단계
                    </span>
                  </div>
                  <p className="text-slate-600">기본 정보가 자동으로 채워져 있어요.</p>
                </div>
              </DiffMark>
            ),
          }}
        />
      }
    />
  );
}
