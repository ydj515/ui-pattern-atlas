import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["제품의 어느 부위를 설명하는지 위치가 중요할 때"],
  whenNotToUse: ["설명과 이미지 위치가 무관할 때"],
  alternatives: [
    { name: "이미지 갤러리", slug: "image-gallery", reason: "여러 장의 이미지를 둘러볼 때" },
  ],
  accessibility: ["각 지점에 부위 이름을 제공하고 키보드로도 설명을 열 수 있게 합니다."],
};
