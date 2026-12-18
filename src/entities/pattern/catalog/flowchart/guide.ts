import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "1921년 길브레스 부부(Frank·Lillian Gilbreth)가 미국기계학회에서 발표한 공정 흐름도(flow process chart)가 시작으로 알려져 있어요.",
  whenToUse: [
    "환불·승인·장애 대응처럼 조건에 따라 다음 단계가 갈라지는 규칙을 설명할 때",
    "상담원이나 신규 담당자가 질문에 답하며 결론까지 따라가야 할 때",
    "어떤 조건이 어느 결과로 이어지는지 한눈에 비교해야 할 때",
  ],
  whenNotToUse: [
    "갈림길 없이 순서만 있는 과정일 때(스테퍼 사용)",
    "누가 맡는지가 중요한 여러 부서의 흐름일 때(스윔레인 다이어그램 사용)",
    "갈림길이 많아 한 화면에 담기지 않을 때(질문을 하나씩 묻는 단계형 화면이 낫습니다)",
  ],
  alternatives: [
    { name: "스테퍼", slug: "stepper", reason: "갈림길 없이 정해진 순서만 보여 줄 때" },
    {
      name: "스윔레인 다이어그램",
      slug: "swimlane-diagram",
      reason: "단계마다 담당 역할과 인계 지점을 함께 보여 줄 때",
    },
    { name: "트리 뷰", slug: "tree-view", reason: "규칙을 펼쳐 보는 계층 목록으로 대신할 때" },
  ],
  accessibility: [
    "도형과 화살표는 aria-hidden으로 두고, 단계마다 예·아니오가 어디로 이어지는지 목록으로 함께 제공합니다.",
    '지금 묻는 질문과 결과를 role="status"로 알려 답할 때마다 다음 단계가 낭독되게 합니다.',
    "지나온 길은 색만이 아니라 굵은 선과 채운 도형으로 표시해 색 구분이 어려워도 보이게 합니다.",
    "답 버튼이 사라지면 처음부터 버튼으로 초점을 옮겨 키보드 사용자가 길을 잃지 않게 합니다.",
  ],
};
