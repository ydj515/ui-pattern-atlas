import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const splitBillPattern: Pattern = {
  slug: "split-bill",
  name: "Split Bill",
  nameKo: "비용 나누기",
  aliases: ["더치페이", "N빵", "정산", "분담금", "split bill", "split the bill", "expense split"],
  category: "checkout",
  summary: "총액을 여러 명에게 합계가 맞게 나누고 수정 시 남은 금액 표시",
  description:
    "함께 쓴 비용을 여러 사람에게 나누는 패턴입니다. 처음부터 1원 단위까지 합계가 맞게 나누고, 한 사람의 부담액을 고치면 남거나 넘친 금액을 바로 보여 주며, 나머지 사람에게 다시 나눌 수 있게 합니다.",
  tags: [...BASE_TAGS, "Payments", "Rounding"],
  loadGuide: () => import("@/entities/pattern/catalog/split-bill/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/split-bill/SplitBillDemo").then((m) => m.SplitBillDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/split-bill/SplitBillThumbnail").then(
      (m) => m.SplitBillThumbnail,
    ),
  sources: [
    {
      fileName: "SplitBill.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/split-bill/SplitBill.tsx?raw"),
    },
    {
      fileName: "SplitBillDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/split-bill/SplitBillDemo.tsx?raw"),
    },
  ],
};
