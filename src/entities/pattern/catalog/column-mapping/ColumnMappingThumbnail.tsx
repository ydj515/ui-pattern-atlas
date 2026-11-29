import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/**
 * Same flow as ColumnMappingDemo: open the 휴대전화 번호 picker, choose 연락처, and the
 * first-row preview fills in 010-2481-3579 while the progress line reaches 2개 중 2개.
 * The base frame is the mapped result.
 */
export function ColumnMappingThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[5px] right-[8px] left-[8px] flex items-baseline justify-between">
        <p className="text-[7.5px] font-semibold">고객.csv</p>
        <p className="text-[5.5px] text-slate-500">열 3개 · 248행</p>
      </div>

      <div className="absolute top-[18px] left-[8px] h-[34px] w-[160px] rounded border border-slate-200">
        <div className="flex h-[17px] items-center border-b border-slate-100 px-[5px]">
          <span className="flex-1 text-[6px] font-medium text-slate-800">고객 이름</span>
          <span className="mr-[4px] text-[6px] text-slate-400">←</span>
          <span className="flex h-[11px] w-[60px] items-center justify-between rounded-[2px] border border-slate-300 px-[3px] text-[5.5px] leading-none">
            이름<span className="text-slate-400">▾</span>
          </span>
        </div>
        <div className="flex h-[16px] items-center px-[5px]">
          <span className="flex-1 text-[6px] font-medium text-slate-800">휴대전화 번호</span>
          <span className="mr-[4px] text-[6px] text-slate-400">←</span>
          <span className="relative flex h-[11px] w-[60px] items-center justify-between rounded-[2px] border border-slate-300 px-[3px] text-[5.5px] leading-none">
            <span className="thumb-anim thumb-cmap-before absolute top-1/2 left-[3px] -translate-y-1/2 text-slate-500 opacity-0">
              열 선택
            </span>
            <span className="thumb-anim thumb-cmap-after">연락처</span>
            <span className="text-slate-400">▾</span>
          </span>
        </div>
      </div>

      <div className="absolute top-[57px] left-[8px] h-[34px] w-[160px] rounded bg-slate-50 px-[5px] pt-[3px]">
        <p className="text-[5px] font-medium text-slate-500">첫 행 미리보기</p>
        <p className="mt-[3px] flex justify-between text-[6px]">
          <span className="text-slate-500">고객 이름</span>
          <span className="font-medium">김서연</span>
        </p>
        <p className="relative mt-[2px] flex justify-between text-[6px]">
          <span className="text-slate-500">휴대전화 번호</span>
          <span className="thumb-anim thumb-cmap-before absolute right-0 text-[5.5px] text-slate-400 opacity-0">
            연결 안 됨
          </span>
          <span className="thumb-anim thumb-cmap-after font-medium tabular-nums">
            010-2481-3579
          </span>
        </p>
      </div>

      <p className="absolute top-[96px] left-[8px] text-[5.5px] text-slate-500">
        <span className="thumb-anim thumb-cmap-before absolute whitespace-nowrap opacity-0">
          2개 중 1개 연결
        </span>
        <span className="thumb-anim thumb-cmap-after whitespace-nowrap">2개 중 2개 연결</span>
      </p>

      {/* Open picker below the 휴대전화 번호 select. 이름 is taken by 고객 이름, so it is greyed. */}
      <div className="thumb-anim thumb-cmap-menu absolute top-[49px] left-[103px] z-10 w-[60px] overflow-hidden rounded-[2px] border border-slate-300 bg-white text-[5.5px] opacity-0 shadow-md">
        <p className="h-[9px] px-[3px] leading-[9px] text-slate-500">열 선택</p>
        <p className="h-[9px] px-[3px] leading-[9px] text-slate-300">이름</p>
        <p className="relative h-[9px] px-[3px] leading-[9px]">
          <span className="thumb-anim thumb-cmap-hover absolute inset-0 bg-blue-100 opacity-0" />
          <span className="relative">연락처</span>
        </p>
        <p className="h-[9px] px-[3px] leading-[9px]">가입일</p>
      </div>

      <ThumbCursor motion="thumb-cmap-cursor" />
    </ThumbStage>
  );
}
