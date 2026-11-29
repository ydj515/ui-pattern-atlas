import { type Pattern } from "@/entities/pattern/model/pattern";

export const dohertyThresholdPattern: Pattern = {
  slug: "doherty-threshold",

  kind: "concept",
  name: "Doherty Threshold",
  nameKo: "도허티 임계",
  aliases: ["400ms 법칙", "반응 속도", "슬랙", "Slack", "doherty threshold", "400ms"],
  category: "ux-laws",
  example: {
    service: "슬랙",
    title: "전송 즉시 대화창에 메시지 반영",
  },
  summary: "0.4초 안에 반응해야 몰입이 끊기지 않는다",
  description:
    "사용자 입력에 시스템이 400ms 이내로 반응할 때 생산성과 몰입이 급격히 높아진다는 원리입니다. 서버 응답이 걸리는 작업도 낙관적 업데이트나 즉시 피드백으로 체감 지연을 줄입니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/doherty-threshold/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/doherty-threshold/DohertyThresholdDemo").then(
      (m) => m.DohertyThresholdDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/doherty-threshold/DohertyThresholdThumbnail").then(
      (m) => m.DohertyThresholdThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/doherty-threshold/DohertyThresholdDemo.tsx?raw"),
};
