import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Dropbox personal file accumulation in EndowmentEffectDemo. */
export function EndowmentEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">드롭박스</span>
        <span>내 파일 올리기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-hm-endowment-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <div className="flex justify-between">
              <b className="text-slate-900">내 저장소 (무료 2GB)</b>
              <b className="text-blue-700">1개 보관 중</b>
            </div>
            <span className="mt-[4px] block rounded bg-white px-[4px] py-[2px] text-[5.5px] text-slate-700">
              여행 사진.zip
            </span>
          </div>
          <span className="block rounded bg-blue-600 py-[3px] text-center font-semibold text-white">
            내 파일 올리기
          </span>
        </div>
        <div className="thumb-anim thumb-hm-endowment-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <div className="flex justify-between">
              <b className="text-slate-900">내 저장소 (무료 2GB)</b>
              <b className="text-blue-700">3개 보관 중</b>
            </div>
            <span className="mt-[3px] block rounded bg-white px-[4px] py-[1.5px] text-[5px] text-slate-700">
              여행 사진.zip
            </span>
            <span className="mt-[2px] block rounded bg-white px-[4px] py-[1.5px] text-[5px] text-slate-700">
              발표 자료.pdf
            </span>
            <span className="mt-[2px] block rounded bg-white px-[4px] py-[1.5px] text-[5px] text-slate-700">
              계약서.pdf
            </span>
          </div>
          <span className="block rounded bg-blue-600 py-[3px] text-center font-semibold text-white">
            내 파일 올리기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-hm-endowment-cursor" />
    </ThumbStage>
  );
}
