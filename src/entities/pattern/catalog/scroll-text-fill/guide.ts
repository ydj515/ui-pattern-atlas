import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "브랜드 소개처럼 한두 문장을 천천히 읽게 하고 싶을 때",
    "랜딩 페이지에서 큰 글자 한 문단이 한 화면을 차지할 때",
    "읽은 만큼 채워지는 모습으로 읽는 속도를 이끌고 싶을 때",
  ],
  whenNotToUse: [
    "약관, 도움말처럼 긴 글(모든 단어가 다 채워질 때까지 기다리게 됨)",
    "검색 결과나 목록처럼 바로 훑어 읽어야 하는 내용",
    "작은 글자(채워지지 않은 글자의 대비가 부족해짐)",
  ],
  alternatives: [
    {
      name: "글자·줄 순차 등장",
      slug: "staggered-text-reveal",
      reason: "스크롤과 상관없이 한 번 차례로 나타낼 때",
    },
    {
      name: "강조 애니메이션",
      slug: "animated-highlight",
      reason: "문장 전체가 아니라 핵심 단어만 강조할 때",
    },
  ],
  accessibility: [
    "문장 전체를 sr-only 글 하나로 두고 단어 조각은 aria-hidden이라, 화면 낭독기가 끊김 없이 읽습니다.",
    "채워지기 전 글자도 배경과 3:1 이상 대비가 나도록 큰 글자(24px)와 색을 고릅니다.",
    "동작 줄이기에서는 처음부터 모든 단어를 채워 보여 줍니다.",
    "스크롤 영역은 tabIndex와 이름이 있어 키보드로 내릴 수 있습니다.",
  ],
};
