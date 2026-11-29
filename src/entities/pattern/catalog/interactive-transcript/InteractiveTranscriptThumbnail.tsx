import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CUES = [
  ["0:00", "안녕하세요, 오늘은 화면 설계 이야기를 나눠 볼게요."],
  ["0:06", "처음 맡았던 프로젝트는 예약 앱이었어요."],
  ["0:12", "사람들이 날짜를 고르다 자꾸 멈추더라고요."],
  ["0:18", "그래서 가격을 달력에 바로 보여 주기로 했죠."],
  ["0:25", "빈 시간이 없을 때의 화면도 다시 만들었어요."],
] as const;
// Transcript lines are 14px tall from y 32.
const lineY = (index: number) => 32 + index * 14;
const TIMES = ["0:00", "0:04", "0:07", "0:18", "0:21"];

/**
 * Same flow as InteractiveTranscriptDemo: press 재생, the highlight follows 0:00 → 0:06,
 * then pressing the 0:18 sentence jumps playback and the highlight there.
 * Base frame: playing at the 0:18 sentence.
 */
export function InteractiveTranscriptThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-trs absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">디자이너 인터뷰</p>

        <span className="absolute top-[14px] left-[8px] grid size-[13px] place-items-center rounded-full bg-slate-900 text-[5px] text-white">
          <span className="thumb-anim thumb-trs-play absolute opacity-0">▶</span>
          <span className="thumb-anim thumb-trs-pause absolute">❚❚</span>
        </span>
        <span className="absolute top-[20px] left-[26px] h-[1.5px] w-[104px] overflow-hidden rounded-full bg-slate-200">
          <span className="thumb-anim thumb-trs-bar block h-full w-full origin-left bg-slate-900" />
        </span>
        <span className="absolute top-[17px] left-[134px] text-[5px] text-slate-500 tabular-nums">
          {TIMES.map((time, index) => (
            <span
              key={time}
              className={`thumb-anim thumb-trs-t${index} absolute whitespace-nowrap ${index === 3 ? "" : "opacity-0"}`}
            >
              {time} / 0:48
            </span>
          ))}
        </span>

        <div className="absolute top-[30px] left-[8px] h-[76px] w-[160px] overflow-hidden rounded-[3px] border border-slate-200" />
        {[0, 1, 3].map((index) => (
          <span
            key={index}
            className={`thumb-anim thumb-trs-hl${index} absolute left-[10px] h-[13px] w-[156px] rounded-[2px] bg-amber-100 ${index === 3 ? "" : "opacity-0"}`}
            style={{ top: lineY(index) }}
          />
        ))}
        {CUES.map(([time, text], index) => (
          <p
            key={time}
            className="absolute left-[12px] flex w-[152px] gap-[4px] text-[5.5px] leading-[13px] text-slate-700"
            style={{ top: lineY(index) }}
          >
            <span className="w-[12px] shrink-0 text-[4.5px] text-slate-400 tabular-nums">
              {time}
            </span>
            <span className="truncate">{text}</span>
          </p>
        ))}

        <ThumbCursor motion="thumb-trs-cursor" />
      </div>
    </ThumbStage>
  );
}
