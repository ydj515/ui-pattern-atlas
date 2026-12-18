import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "앨범, 컬렉션, 폴더처럼 여러 장을 묶은 카드",
    "열기 전에 안에 든 사진 몇 장을 미리 보여 주고 싶을 때",
    "카드가 몇 장뿐이고 펼칠 여백이 있을 때",
  ],
  whenNotToUse: [
    "펼친 사진을 눌러 바로 열어야 할 때(사진마다 링크가 필요)",
    "카드가 빽빽해 펼친 사진이 옆 카드를 가릴 때",
    "미리 볼 사진이 한 장뿐일 때",
  ],
  alternatives: [
    { name: "호버 카드", slug: "hover-card", reason: "링크 위에 별도의 요약 카드를 띄울 때" },
    { name: "이미지 갤러리", slug: "image-gallery", reason: "사진을 처음부터 모두 펼쳐 둘 때" },
  ],
  accessibility: [
    "앨범 제목이 카드 전체를 덮는 링크이고, 포커스를 받으면 사진이 펼쳐집니다.",
    "터치에는 호버가 없어 펼치기 버튼을 두고 aria-pressed로 상태를 알립니다.",
    "펼치기 버튼 이름에 앨범 제목을 넣어 카드마다 구분합니다.",
    "사진은 aria-hidden 장식이고, 동작 줄이기에서는 움직임 없이 자리만 바뀝니다.",
  ],
};
