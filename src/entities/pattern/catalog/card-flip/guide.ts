import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "단어장, 퀴즈처럼 앞면을 보고 답을 떠올린 뒤 확인할 때",
    "앞뒤 두 면이 같은 크기로 짧게 끝날 때",
    "한 화면에 카드가 한두 장일 때",
  ],
  whenNotToUse: [
    "두 면을 함께 비교해야 할 때",
    "뒷면 내용이 길어 카드 밖으로 넘칠 때",
    "뒷면에 입력칸이나 버튼이 많을 때",
  ],
  alternatives: [
    {
      name: "펼침 동작",
      slug: "expand-collapse-motion",
      reason: "앞면을 그대로 두고 아래에 더 보여 줄 때",
    },
    { name: "디스클로저", slug: "disclosure", reason: "답을 접어 두었다가 펼칠 때" },
  ],
  accessibility: [
    "카드 아래 버튼으로 뒤집어 키보드로도 쓸 수 있습니다.",
    "버튼 이름이 보이는 면에 맞게 바뀌고 aria-controls로 카드를 가리킵니다.",
    "숨은 면은 inert와 aria-hidden이라 읽히거나 포커스되지 않습니다.",
    "동작 줄이기에서는 돌리지 않고 두 면을 짧은 페이드로 바꿉니다.",
  ],
};
