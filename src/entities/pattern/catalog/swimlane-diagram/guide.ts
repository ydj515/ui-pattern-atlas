import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "수영장 레인처럼 칸을 나눈 모양에서 이름이 왔고, 1990년 럼러(Rummler)와 브라시(Brache)의 책 《Improving Performance》가 부서 사이 업무 흐름을 그리는 방법으로 널리 알렸어요.",
  whenToUse: [
    "주문·배송·승인처럼 여러 역할이 번갈아 맡는 과정을 설명할 때",
    "일이 어디서 다른 담당자에게 넘어가는지, 그 인계가 몇 번인지 보여야 할 때",
    "지연이나 누락이 생기는 지점을 담당 역할과 함께 찾을 때",
  ],
  whenNotToUse: [
    "한 사람이 처음부터 끝까지 맡는 과정일 때(스테퍼 사용)",
    "누가 맡는지보다 조건에 따른 갈림길이 중요할 때(플로우 차트 사용)",
    "단계마다 기간과 일정이 중요할 때(간트 차트 사용)",
  ],
  alternatives: [
    {
      name: "플로우 차트",
      slug: "flowchart",
      reason: "담당 역할 없이 조건에 따라 갈라지는 흐름만 그릴 때",
    },
    { name: "간트 차트", slug: "gantt-chart", reason: "단계의 순서보다 기간과 겹침을 보여 줄 때" },
    {
      name: "사용자 여정 지도",
      slug: "user-journey-map",
      reason: "내부 담당보다 고객이 겪는 단계와 감정을 정리할 때",
    },
  ],
  accessibility: [
    "레인과 화살표는 aria-hidden으로 두고, 단계마다 담당 역할을 붙인 순서 목록(ol)을 함께 제공합니다.",
    '현재 단계는 목록에서 aria-current="step"으로, 화면에서는 role="status" 문장으로 알리고 어느 역할에서 넘어왔는지도 함께 읽어 줍니다.',
    "인계 화살표는 색만이 아니라 레인을 가로지르는 꺾인 선으로 구분해 색 구분이 어려워도 보이게 합니다.",
    "처음이나 끝에서 버튼이 비활성화되면 다른 버튼으로 초점을 옮겨 키보드 초점이 사라지지 않게 합니다.",
  ],
};
