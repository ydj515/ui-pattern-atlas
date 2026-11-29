import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const toolApprovalPattern: Pattern = {
  slug: "tool-approval",

  name: "Tool Approval",
  nameKo: "도구 실행 승인",
  aliases: [
    "에이전트 승인",
    "실행 확인",
    "human in the loop",
    "HITL",
    "agent confirmation",
    "AI가 작업 실행 전 허락받기",
  ],
  category: "ai",
  summary: "AI 에이전트가 외부 작업을 실행하기 전 사용자 승인을 받는 카드",
  description:
    "AI 에이전트가 메일 발송, 파일 수정, 외부 API 호출처럼 부작용이 있는 도구를 실행하기 전에 대상과 내용을 요약해 보여 주고 명시적인 승인이나 거절을 받는 패턴입니다.",
  tags: [...BASE_TAGS, "Human-in-the-loop", "Agent safety"],
  loadGuide: () => import("@/entities/pattern/catalog/tool-approval/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/tool-approval/ToolApprovalDemo").then(
      (m) => m.ToolApprovalDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/tool-approval/ToolApprovalThumbnail").then(
      (m) => m.ToolApprovalThumbnail,
    ),
  sources: [
    {
      fileName: "ToolApproval.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/tool-approval/ToolApproval.tsx?raw"),
    },
    {
      fileName: "ToolApprovalDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/tool-approval/ToolApprovalDemo.tsx?raw"),
    },
  ],
};
