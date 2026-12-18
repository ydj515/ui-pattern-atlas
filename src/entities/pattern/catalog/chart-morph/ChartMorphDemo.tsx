import { useState } from "react";

import { ChartMorph, type ChartShape } from "@/shared/ui/patterns/chart-morph/ChartMorph";

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const VISITORS = [180, 140, 210, 260, 390, 520, 460];

export function ChartMorphDemo() {
  const [shape, setShape] = useState<ChartShape>("line");

  return (
    <section className="w-80 max-w-full rounded-xl border border-slate-200 bg-white p-4">
      <ChartMorph
        title="성수 팝업 방문자"
        labels={DAYS}
        values={VISITORS}
        shape={shape}
        onShapeChange={setShape}
        shapeLegend="차트 모양"
        shapeLabels={{ line: "선", bar: "막대" }}
        format={(value) => `${value}명`}
      />
    </section>
  );
}
