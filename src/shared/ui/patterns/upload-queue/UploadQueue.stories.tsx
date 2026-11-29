import type { Meta, StoryObj } from "@storybook/react-vite";

import { UploadQueue } from "@/shared/ui/patterns/upload-queue/UploadQueue";

const meta = {
  title: "Patterns/Special Input/Upload Queue",
  component: UploadQueue,
  args: {
    items: [
      { id: "a", name: "회의록.pdf", size: "1.2MB", progress: 100, status: "done" },
      {
        id: "b",
        name: "현장 사진.zip",
        size: "18MB",
        progress: 60,
        status: "failed",
        error: "연결이 끊겼어요",
      },
      { id: "c", name: "견적서.xlsx", size: "0.4MB", progress: 45, status: "uploading" },
    ],
    onRetry: () => {},
    labels: {
      uploading: "업로드 중",
      done: "완료",
      failed: "실패",
      retry: "다시 시도",
      retryFile: (name: string) => `${name} 다시 시도`,
      summary: ({ total, done, failed }: { total: number; done: number; failed: number }) =>
        `${total}개 중 ${done}개 완료${failed > 0 ? ` · ${failed}개 실패` : ""}`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof UploadQueue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithFailure: Story = {};
export const AllDone: Story = {
  args: {
    items: [
      { id: "a", name: "회의록.pdf", size: "1.2MB", progress: 100, status: "done" },
      { id: "c", name: "견적서.xlsx", size: "0.4MB", progress: 100, status: "done" },
    ],
  },
};
