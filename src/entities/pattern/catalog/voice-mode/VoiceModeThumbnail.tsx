import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as VoiceModeDemo: click 말하기 시작 → 듣는 중 → 말하는 중 reply. */
export function VoiceModeThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] left-[20px] flex h-[100px] w-[136px] flex-col items-center justify-between rounded-xl border border-slate-200 bg-white px-[8px] py-[8px] text-center">
        <div className="relative flex h-[24px] items-center justify-center gap-[3px]">
          <div className="thumb-anim thumb-vm-listen flex items-center gap-[3px]">
            {[8, 16, 22, 14, 18, 10].map((height, index) => (
              <span
                key={index}
                style={{ height: `${height}px` }}
                className="w-[3px] rounded-full bg-blue-600"
              />
            ))}
          </div>
          <div className="thumb-anim thumb-vm-speak absolute inset-0 flex items-center justify-center gap-[3px] opacity-0">
            {[10, 20, 14, 22, 16, 8].map((height, index) => (
              <span
                key={index}
                style={{ height: `${height}px` }}
                className="w-[3px] rounded-full bg-emerald-500"
              />
            ))}
          </div>
        </div>

        <div className="relative h-[30px] w-full rounded-md bg-slate-50 px-[5px] py-[4px]">
          <div className="thumb-anim thumb-vm-listen absolute inset-0 flex flex-col justify-center px-[5px]">
            <span className="text-[5.2px] font-semibold text-blue-700">듣는 중</span>
            <span className="text-[5.5px] text-slate-700">내일 서울 날씨 알려 줘</span>
          </div>
          <div className="thumb-anim thumb-vm-speak absolute inset-0 flex flex-col justify-center px-[5px] opacity-0">
            <span className="text-[5.2px] font-semibold text-emerald-700">말하는 중</span>
            <span className="text-[5.5px] text-slate-800">내일은 맑고 최고 18도예요.</span>
          </div>
        </div>

        <span className="rounded-full bg-slate-900 px-[9px] py-[3px] text-[5.5px] font-medium text-white">
          말하기 시작
        </span>
      </div>
      <ThumbCursor motion="thumb-vm-cursor" />
    </ThumbStage>
  );
}
