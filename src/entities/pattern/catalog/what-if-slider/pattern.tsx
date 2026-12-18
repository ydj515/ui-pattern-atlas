import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const whatIfSliderPattern: Pattern = {
  slug: "what-if-slider",
  name: "What-if Slider",
  nameKo: "왓이프 슬라이더",
  aliases: [
    "시나리오 슬라이더",
    "가정 분석",
    "매출 시뮬레이션",
    "민감도 분석",
    "what if analysis",
    "scenario slider",
    "forecast simulator",
  ],
  category: "data-viz",
  summary: "가정 값을 슬라이더로 바꾸면 예상 결과를 기준과 나란히 다시 계산",
  description:
    "하루 주문 수와 객단가를 슬라이더로 바꾸면 다음 달 예상 매출이 바로 다시 계산되고, 지금 그대로일 때의 막대 옆에 바꾼 가정의 막대가 그려지는 패턴입니다. 차이와 계산식을 글로도 적어 주고, 되돌리기로 처음 가정으로 돌아갑니다.",
  tags: [...BASE_TAGS, "input[type=range]", "Scenario"],
  loadGuide: () => import("@/entities/pattern/catalog/what-if-slider/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/what-if-slider/WhatIfSliderDemo").then(
      (m) => m.WhatIfSliderDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/what-if-slider/WhatIfSliderThumbnail").then(
      (m) => m.WhatIfSliderThumbnail,
    ),
  sources: [
    {
      fileName: "WhatIfSlider.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/what-if-slider/WhatIfSlider.tsx?raw"),
    },
    {
      fileName: "WhatIfSliderDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/what-if-slider/WhatIfSliderDemo.tsx?raw"),
    },
  ],
};
