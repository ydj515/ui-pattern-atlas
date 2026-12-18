import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "행과 열을 교차해 집계한다는 뜻의 cross tabulation을 줄인 이름입니다. 두 범주가 만나는 칸에 수를 세는 표는 1904년 칼 피어슨(Karl Pearson)이 분할표(contingency table)라고 불렀고, 스프레드시트의 피벗 테이블이 같은 표를 만들어 줍니다.",
  whenToUse: [
    "지점과 분기, 상품과 채널처럼 두 기준을 함께 놓고 어느 조합이 크고 작은지 볼 때",
    "행 합계와 열 합계를 같은 표에서 바로 맞춰 봐야 할 때",
    "한 지점 안의 분기별 비중과 한 분기 안의 지점별 비중을 번갈아 볼 때",
  ],
  whenNotToUse: [
    "기준이 하나뿐일 때(데이터 테이블이나 막대 그래프 사용)",
    "행이나 열이 열 개를 넘어 칸 하나하나를 읽기 어려울 때(히트맵으로 높고 낮은 패턴부터 보기)",
    "대부분의 조합이 비어 있을 때(있는 조합만 목록으로 나열)",
  ],
  alternatives: [
    {
      name: "히트맵",
      slug: "heatmap",
      reason: "칸이 많아 정확한 값보다 높고 낮은 패턴을 먼저 볼 때",
    },
    {
      name: "묶음 소계",
      slug: "group-subtotals",
      reason: "두 번째 기준이 열이 아니라 행을 묶는 단계일 때",
    },
    {
      name: "데이터 테이블",
      slug: "data-table",
      reason: "기준이 하나이고 정렬과 열 조작이 더 중요할 때",
    },
  ],
  accessibility: [
    '실제 table에 caption을 두고 분기는 th scope="col", 지점은 th scope="row"로 넣어 칸마다 지점과 분기가 함께 읽힙니다.',
    '합계 행은 tfoot에, 합계 열은 "합계" 머리글 아래에 두어 집계와 원래 값이 구분되어 읽힙니다.',
    "칸 강조는 키보드로도 됩니다. Tab 한 번으로 표 안에 들어가고 방향키, Home, End로 칸을 옮깁니다.",
    '강조한 칸의 뜻(성수 3분기 5,130만 원 · 성수 연간의 26%)을 role="status"로 알려 색을 보지 않아도 교차점을 알 수 있습니다.',
    "표시 기준 버튼은 aria-pressed로 지금 보이는 기준을 알리고, 숫자는 tabular-nums로 자릿수를 맞춥니다.",
  ],
};
