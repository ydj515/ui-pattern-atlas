import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const candlestickChartPattern: Pattern = {
  slug: "candlestick-chart",
  name: "Candlestick Chart",
  nameKo: "캔들스틱 차트",
  aliases: ["봉차트", "캔들 차트", "일봉", "주가 차트", "candlestick chart", "ohlc chart"],
  category: "data-viz",
  summary: "하루의 시가·고가·저가·종가를 봉 하나로 그리기",
  description:
    "캔들스틱 차트는 기간마다 시가와 종가를 몸통으로, 고가와 저가를 꼬리로 그려 가격이 얼마나 움직였는지 보여 줍니다. 한국은 상승을 빨강, 하락을 파랑으로 쓰고 해외는 상승을 초록으로 쓰므로, 색만이 아니라 속이 빈 봉과 찬 봉, 문장으로도 방향을 알려야 합니다.",
  tags: [...BASE_TAGS, "Finance", "Price ranges"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/candlestick-chart/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/candlestick-chart/CandlestickChartDemo").then(
      (m) => m.CandlestickChartDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/candlestick-chart/CandlestickChartThumbnail").then(
      (m) => m.CandlestickChartThumbnail,
    ),
  sources: [
    {
      fileName: "CandlestickChart.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/candlestick-chart/CandlestickChart.tsx?raw"),
    },
    {
      fileName: "CandlestickChartDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/candlestick-chart/CandlestickChartDemo.tsx?raw"),
    },
  ],
};
