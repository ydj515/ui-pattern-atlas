import { useState } from "react";

import {
  ConceptCompare,
  DiffMark,
  ExampleCompareTabs,
} from "@/entities/pattern/catalog/ConceptCompare";

function FigmaToolbarExample() {
  const [unified, setUnified] = useState(true);

  return (
    <div className="grid w-full gap-2.5">
      <div className="min-h-48 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-800">피그마</span>
          <span>공식 동작을 바탕으로 재구성한 예시</span>
        </div>
        <div className="mt-2.5 flex min-h-36 flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/80 p-0.5 text-[11px]">
            <button
              type="button"
              aria-pressed={!unified}
              onClick={() => setUnified(false)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                !unified ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              스타일 혼용
            </button>
            <button
              type="button"
              aria-pressed={unified}
              onClick={() => setUnified(true)}
              className={`cursor-pointer rounded-md py-1 font-medium ${
                unified ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"
              }`}
            >
              역할별 통일
            </button>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-2.5">
            <span className="font-semibold text-slate-800">랜딩 시안</span>
            <div className="flex items-center gap-1.5 text-[11px]">
              <span
                className={
                  unified
                    ? "rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-700"
                    : "rounded-full bg-emerald-600 px-2 py-1 text-white"
                }
              >
                복사
              </span>
              <span
                className={
                  unified
                    ? "rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-700"
                    : "rounded border border-amber-400 bg-amber-50 px-2 py-1 text-amber-900"
                }
              >
                내보내기
              </span>
              <span className="rounded-md bg-blue-600 px-2 py-1 font-medium text-white">공유</span>
            </div>
          </div>
        </div>
      </div>
      <p role="status" className="text-xs text-slate-600">
        {unified
          ? "보조 도구(복사·내보내기)를 같은 스타일로 통일하면 핵심 버튼(공유)이 또렷해져요"
          : "보조 버튼마다 색과 모양이 다르면 어떤 버튼이 핵심인지 한눈에 파악하기 어려워요"}
      </p>
    </div>
  );
}

export function LawOfSimilarityDemo() {
  return (
    <ExampleCompareTabs
      name="law-of-similarity"
      serviceLabel="피그마 예시"
      serviceDemo={<FigmaToolbarExample />}
      compareDemo={
        <ConceptCompare
          tone="compare"
          left={{
            label: "역할과 무관한 스타일",
            note: "같은 보조 버튼인데 색과 모양이 제각각이라 우선순위가 안 보여요",
            content: (
              <DiffMark label="보조 동작 스타일이 불일치">
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-medium text-white">
                    저장
                  </span>
                  <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-white">공유</span>
                  <span className="rounded border border-amber-400 bg-amber-50 px-2.5 py-1 text-amber-900">
                    복사
                  </span>
                </div>
              </DiffMark>
            ),
          }}
          right={{
            label: "역할별로 통일한 스타일",
            note: "보조 동작을 같은 모양으로 통일하면 주요 버튼과 역할이 즉시 갈려요",
            content: (
              <DiffMark label="주요 1개 + 보조 스타일 통일">
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-medium text-white">
                    저장
                  </span>
                  <span className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700">
                    공유
                  </span>
                  <span className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700">
                    복사
                  </span>
                </div>
              </DiffMark>
            ),
          }}
        />
      }
    />
  );
}
