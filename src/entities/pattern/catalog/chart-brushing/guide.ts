import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["데이터 분포를 보면서 세부 기록의 범위를 좁힐 때"],
  whenNotToUse: ["정확한 날짜를 직접 입력하는 작업이 중심일 때"],
  alternatives: [
    { name: "기간 선택", slug: "date-range-picker", reason: "달력에서 기간을 지정할 때" },
  ],
  accessibility: ["드래그와 같은 결과를 내는 시작일과 종료일 입력을 제공합니다."],
};
