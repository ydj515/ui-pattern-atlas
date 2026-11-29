import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["작은 패널 안에서 어느 방향으로 더 읽을 수 있는지 알릴 때"],
  whenNotToUse: ["전체 내용이 화면에 들어올 때"],
  alternatives: [
    { name: "가로 스크롤", slug: "horizontal-scroll", reason: "카드 목록을 좌우로 탐색할 때" },
  ],
  accessibility: ["스크롤 영역에 이름과 키보드 포커스를 제공하고 기본 스크롤을 유지합니다."],
};
