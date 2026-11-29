import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const FILES = [
  { key: "r1", name: "회의록.pdf", size: "1.2MB" },
  { key: "r2", name: "현장 사진.zip", size: "18MB" },
  { key: "r3", name: "견적서.xlsx", size: "0.4MB" },
];
// Rows start at y 16 and are 26px apart: name, bar (+10), status (+15).
const rowY = (index: number) => 16 + index * 26;

/**
 * Same flow as UploadQueueDemo: three files upload, 현장 사진.zip stops at 60% and fails,
 * 다시 시도 restarts only that row while the finished files stay finished.
 * Base frame: all three done.
 */
export function UploadQueueThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-upq absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">파일 업로드</p>
        {FILES.map((file, index) => (
          <div
            key={file.key}
            className="absolute left-[8px] h-[24px] w-[160px]"
            style={{ top: rowY(index) }}
          >
            <p className="flex justify-between text-[6px] leading-[8px]">
              <span className="font-medium">{file.name}</span>
              <span className="text-[5px] text-slate-500">{file.size}</span>
            </p>
            <span className="absolute top-[10px] h-[3px] w-full rounded-full bg-slate-100" />
            <span
              className={`thumb-anim thumb-upq-${file.key}bar absolute top-[10px] h-[3px] w-full origin-left rounded-full bg-blue-600`}
            />
            {index === 1 && (
              <span className="thumb-anim thumb-upq-r2red absolute top-[10px] h-[3px] w-[60%] rounded-full bg-rose-500 opacity-0" />
            )}
            <span
              className={`thumb-anim thumb-upq-${file.key}up absolute top-[15px] text-[5px] leading-[8px] text-slate-500 opacity-0`}
            >
              업로드 중
            </span>
            <span
              className={`thumb-anim thumb-upq-${file.key}done absolute top-[15px] text-[5px] leading-[8px] text-emerald-700`}
            >
              ✓ 완료
            </span>
            {index === 1 && (
              <span className="thumb-anim thumb-upq-r2fail absolute inset-x-0 top-[14px] flex items-center justify-between opacity-0">
                <span className="text-[5px] leading-[8px] text-rose-700">
                  ! 실패 · 연결이 끊겼어요
                </span>
                <span className="rounded-[2px] border border-slate-300 px-[3px] text-[5px] leading-[8px] text-slate-700">
                  다시 시도
                </span>
              </span>
            )}
          </div>
        ))}

        <div className="absolute top-[96px] right-[8px] left-[8px] border-t border-slate-100 pt-[3px] text-[6px] text-slate-600">
          <span className="thumb-anim thumb-upq-s0 absolute opacity-0">3개 중 0개 완료</span>
          <span className="thumb-anim thumb-upq-s1 absolute opacity-0">3개 중 1개 완료</span>
          <span className="thumb-anim thumb-upq-s2 absolute opacity-0">3개 중 2개 완료</span>
          <span className="thumb-anim thumb-upq-s2f absolute opacity-0">
            3개 중 2개 완료 · 1개 실패
          </span>
          <span className="thumb-anim thumb-upq-s3 absolute">3개 중 3개 완료</span>
        </div>

        <ThumbCursor motion="thumb-upq-cursor" />
      </div>
    </ThumbStage>
  );
}
