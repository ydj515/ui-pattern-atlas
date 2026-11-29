import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "1955년 영국의 역사학자 시릴 노스코트 파킨슨(C. Northcote Parkinson)이 이코노미스트 기고문에서 ‘일은 주어진 시간을 다 채울 때까지 늘어난다’고 풍자하며 널리 알려졌어요.",
  example: {
    commentary:
      "중고 물품 등록 시 동네와 거래 희망 장소를 미리 채워 두고 ‘약 1분 완료’ 범위를 제시하면 사용자가 세부 항목에서 망설이지 않고 금방 등록을 마쳐요.",
    sourceLabel: "당근 공식 사이트",
    sourceUrl: "https://www.daangn.com",
  },
  whenToUse: [
    "가입, 설문, 결제처럼 사용자가 미루거나 이탈하기 쉬운 다단계 작업",
    '예상 소요 시간("약 1분")과 자동 완성·기본값을 함께 제공해 완료 속도를 높일 때',
    "작은 단계로 쪼개 각 화면의 목표 범위를 분명히 제한할 때",
  ],
  whenNotToUse: [
    "긴 계약 검토나 신중한 설정처럼 시간을 충분히 들여 확인해야 하는 작업에 인위적인 카운트다운 압박을 줄 때",
    "실제 소요 시간보다 과장되게 짧은 시간을 적어 신뢰를 잃을 때",
  ],
  alternatives: [
    {
      name: "점진적 공개",
      slug: "progressive-disclosure",
      reason: "꼭 필요한 항목만 먼저 열어 인지 부담을 줄일 때",
    },
    {
      name: "힉의 법칙",
      slug: "hicks-law",
      reason: "시간 제약이 아니라 선택지 개수를 줄여 결정 속도를 높일 때",
    },
  ],
  accessibility: [
    "인위적인 시간 제한을 두는 경우 WCAG 2.2.1에 따라 연장하거나 해제할 수 있는 수단을 제공합니다.",
    "예상 시간과 단계 정보는 시각적 배지뿐 아니라 본문 흐름에서 스크린 리더가 읽을 수 있게 배치합니다.",
  ],
};
