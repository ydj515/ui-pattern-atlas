import { useEffect, useState } from "react";

import { UploadQueue, type UploadItem } from "@/shared/ui/patterns/upload-queue/UploadQueue";

interface QueuedFile extends UploadItem {
  /** Percent added per tick. */
  readonly speed: number;
  /** The first attempt stops here and fails; a retry goes through. */
  readonly failAt?: number;
}

const FILES: readonly QueuedFile[] = [
  { id: "minutes", name: "회의록.pdf", size: "1.2MB", progress: 0, status: "uploading", speed: 20 },
  {
    id: "photos",
    name: "현장 사진.zip",
    size: "18MB",
    progress: 0,
    status: "uploading",
    speed: 10,
    failAt: 60,
  },
  { id: "quote", name: "견적서.xlsx", size: "0.4MB", progress: 0, status: "uploading", speed: 25 },
];

const TICK_MS = 250;

function advance(file: QueuedFile): QueuedFile {
  if (file.status !== "uploading") return file;
  const progress = Math.min(100, file.progress + file.speed);
  if (file.failAt !== undefined && progress >= file.failAt) {
    return { ...file, progress: file.failAt, status: "failed", error: "연결이 끊겼어요" };
  }
  return { ...file, progress, status: progress >= 100 ? "done" : "uploading" };
}

export function UploadQueueDemo() {
  const [files, setFiles] = useState(FILES);
  const isUploading = files.some((file) => file.status === "uploading");

  useEffect(() => {
    if (!isUploading) return;
    const timer = window.setInterval(() => setFiles((current) => current.map(advance)), TICK_MS);
    return () => window.clearInterval(timer);
  }, [isUploading]);

  function retry(id: string) {
    setFiles((current) =>
      current.map((file) =>
        file.id === id
          ? { ...file, progress: 0, status: "uploading", error: undefined, failAt: undefined }
          : file,
      ),
    );
  }

  return (
    <section className="w-full max-w-sm space-y-2 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-base font-semibold text-slate-900">파일 업로드</h3>
      <UploadQueue
        items={files}
        onRetry={retry}
        labels={{
          uploading: "업로드 중",
          done: "완료",
          failed: "실패",
          retry: "다시 시도",
          retryFile: (name) => `${name} 다시 시도`,
          summary: ({ total, done, failed }) =>
            `${total}개 중 ${done}개 완료${failed > 0 ? ` · ${failed}개 실패` : ""}`,
        }}
      />
    </section>
  );
}
