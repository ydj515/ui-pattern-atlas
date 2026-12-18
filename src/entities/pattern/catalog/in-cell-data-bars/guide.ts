import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "엑셀 2007이 조건부 서식에 '데이터 막대(Data Bars)'를 넣으면서 널리 쓰인 이름입니다. 표 칸 안에 작은 그래프를 넣는다는 점에서 에드워드 터프티(Edward Tufte)의 스파크라인과 생각이 닮았습니다.",
  whenToUse: [
    "매출이나 재고처럼 정확한 숫자도 필요하지만 어느 행이 큰지 먼저 보여야 할 때",
    "정렬을 바꿔 가며 보는 표에서 차트를 따로 두기 어려울 때",
    "증감처럼 양수와 음수가 섞인 열에서 늘어난 행과 줄어든 행을 바로 가를 때",
  ],
  whenNotToUse: [
    "막대 길이를 다른 열과 견주게 될 때(막대는 같은 열 안에서만 비교됨)",
    "행이 두세 개뿐이라 숫자만 봐도 바로 비교될 때",
    "크기보다 순서가 중요한 값일 때(순위표 사용)",
  ],
  alternatives: [
    { name: "막대 그래프", slug: "bar-chart", reason: "숫자보다 크기 비교가 주된 목적일 때" },
    { name: "히트맵", slug: "heatmap", reason: "행과 열 두 기준 모두에서 높고 낮음을 볼 때" },
    { name: "순위표", slug: "leaderboard", reason: "값의 크기보다 몇 번째인지가 중요할 때" },
  ],
  accessibility: [
    "막대는 aria-hidden으로 숨기고 숫자는 그대로 글로 둡니다. 막대를 보지 않아도 같은 정보를 읽을 수 있습니다.",
    "감소는 붉은색만이 아니라 − 기호와 왼쪽으로 뻗는 방향으로도 구분합니다.",
    '정렬 버튼은 머리글 안에 두고 aria-sort로 방향을 알리며, 정렬 결과(연간 매출 높은 순)를 role="status"로 알립니다.',
    "숫자를 막대 위에 얹을 때는 막대를 연한 색으로 칠해 숫자가 4.5:1 이상 대비를 유지하게 합니다.",
  ],
};
