import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "첫 화면 제목 주위에 서비스의 예시를 분위기로 보여 줄 때",
    "카드가 장식이고 같은 내용이 아래 본문에 다시 나올 때",
    "제목 둘레에 카드 몇 장을 둘 여백이 있을 때",
  ],
  whenNotToUse: [
    "카드를 눌러야 하거나 카드에만 있는 정보가 있을 때",
    "글을 오래 읽거나 입력하는 화면(움직임이 주의를 뺏음)",
    "좁은 휴대폰 화면에서 카드가 제목을 가릴 때",
  ],
  alternatives: [
    { name: "히어로 섹션", slug: "hero-section", reason: "움직임 없이 제목과 주요 행동만 둘 때" },
    { name: "패럴랙스", slug: "parallax", reason: "스크롤할 때만 깊이를 줄 때" },
  ],
  accessibility: [
    "카드는 장식이라 aria-hidden이고 제목은 움직이지 않습니다.",
    "5초 넘게 움직이므로 멈춤 버튼을 둡니다(WCAG 2.2.2).",
    "동작 줄이기에서는 카드가 제자리에 멈추고 멈춤 버튼도 숨깁니다.",
    "카드가 제목 글자를 가리지 않도록 제목 둘레에만 둡니다.",
  ],
};
