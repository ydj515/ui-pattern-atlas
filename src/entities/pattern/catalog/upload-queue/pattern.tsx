import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const uploadQueuePattern: Pattern = {
  slug: "upload-queue",
  name: "Upload Queue",
  nameKo: "파일 업로드 대기열",
  aliases: [
    "업로드 목록",
    "업로드 진행 목록",
    "재시도",
    "upload queue",
    "upload list",
    "multi file upload progress",
  ],
  category: "special-input",
  summary: "여러 파일의 업로드 진행을 줄마다 보여 주고 실패한 것만 다시 시도",
  description:
    "여러 파일을 올릴 때 파일마다 진행률과 결과를 한 줄씩 보여 주는 패턴입니다. 실패한 파일에는 이유와 다시 시도 버튼이 붙고, 다시 시도하면 그 줄만 처음부터 올라가며 완료된 파일은 그대로 남습니다.",
  tags: [...BASE_TAGS, "Progress", "Retry"],
  loadGuide: () => import("@/entities/pattern/catalog/upload-queue/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/upload-queue/UploadQueueDemo").then(
      (m) => m.UploadQueueDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/upload-queue/UploadQueueThumbnail").then(
      (m) => m.UploadQueueThumbnail,
    ),
  sources: [
    {
      fileName: "UploadQueue.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/upload-queue/UploadQueue.tsx?raw"),
    },
    {
      fileName: "UploadQueueDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/upload-queue/UploadQueueDemo.tsx?raw"),
    },
  ],
};
