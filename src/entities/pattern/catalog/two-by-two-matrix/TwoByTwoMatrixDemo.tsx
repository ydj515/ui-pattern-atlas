import { useState } from "react";

import {
  TwoByTwoMatrix,
  type MatrixItem,
  type Quadrant,
} from "@/shared/ui/patterns/two-by-two-matrix/TwoByTwoMatrix";

const QUADRANTS: Readonly<Record<Quadrant, string>> = {
  "top-left": "바로 하기",
  "top-right": "계획하기",
  "bottom-left": "틈틈이",
  "bottom-right": "미루기",
};

// Next quarter's app improvements, first placed by impact and effort guesses.
const ITEMS: readonly MatrixItem[] = [
  { id: "payment", label: "결제 오류 수정" },
  { id: "search", label: "검색 속도 개선" },
  { id: "icon", label: "앱 아이콘 교체" },
  { id: "dark", label: "다크 모드" },
  { id: "mute", label: "알림 끄기 설정" },
];

const START: Readonly<Record<string, Quadrant>> = {
  payment: "top-left",
  search: "top-right",
  icon: "bottom-left",
  dark: "bottom-right",
  mute: "bottom-right",
};

export function TwoByTwoMatrixDemo() {
  const [placement, setPlacement] = useState(START);
  const [moved, setMoved] = useState("");

  return (
    <section className="w-full max-w-sm space-y-1 rounded-xl border border-slate-200 bg-white px-3 py-2">
      <TwoByTwoMatrix
        title="다음 분기 개선 과제"
        xAxis={{ name: "노력", low: "적음", high: "많음" }}
        yAxis={{ name: "영향도", low: "낮음", high: "높음" }}
        quadrants={QUADRANTS}
        highlight="top-left"
        items={ITEMS}
        placement={placement}
        onMove={(id, to) => {
          setPlacement({ ...placement, [id]: to });
          const item = ITEMS.find((candidate) => candidate.id === id);
          setMoved(`${item?.label} → ${QUADRANTS[to]}`);
        }}
        moveHint="방향키로 다른 칸에 옮깁니다"
      />
      <p role="status" className="min-h-5 text-sm text-slate-700">
        {moved}
      </p>
    </section>
  );
}
