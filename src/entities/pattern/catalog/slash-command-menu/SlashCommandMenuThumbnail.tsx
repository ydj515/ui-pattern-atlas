import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const COMMANDS = [
  ["제목", "큰 글씨 소제목"],
  ["할 일 목록", "체크 상자"],
  ["표", "행과 열"],
  ["구분선", "가로줄"],
  ["인용", "들여 쓴 문단"],
];
const ITEM = "flex h-[9px] items-center justify-between rounded-[1.5px] px-[3px]";

/**
 * Same flow as SlashCommandMenuDemo: in 주간 회의록, typing / opens the five block commands,
 * typing 표 narrows them to one, and Enter replaces the typed /표 with an empty table while the
 * input moves below it. Base frame: the list open after /.
 */
export function SlashCommandMenuThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-slash absolute inset-0">
        <p className="absolute top-[4px] left-[10px] text-[6.5px] font-semibold">주간 회의록</p>
        <p className="absolute top-[15px] left-[10px] text-[5.5px] text-slate-700">
          12월 1일 · 디자인팀
        </p>

        {/* Before: the line being typed and its menu. */}
        <span className="thumb-anim thumb-slash-focus absolute top-[26px] left-[7px] h-[11px] w-[120px] rounded-[2px] bg-slate-100" />
        <p className="thumb-anim thumb-slash-empty absolute top-[28px] left-[10px] text-[5.5px] text-slate-400 opacity-0">
          /를 입력해 블록 추가
        </p>
        <p className="thumb-anim thumb-slash-one absolute top-[28px] left-[10px] text-[5.5px]">
          /<span className="ml-px inline-block h-[6px] w-[0.6px] translate-y-[1px] bg-slate-900" />
        </p>
        <p className="thumb-anim thumb-slash-two absolute top-[28px] left-[10px] text-[5.5px] opacity-0">
          /표
          <span className="ml-px inline-block h-[6px] w-[0.6px] translate-y-[1px] bg-slate-900" />
        </p>
        <div className="thumb-anim thumb-slash-one absolute top-[40px] left-[9px] w-[72px] space-y-[0.5px] rounded-[3px] border border-slate-200 bg-white p-[1.5px] text-[5px] shadow-md">
          {COMMANDS.map(([label, hint], index) => (
            <p key={label} className={`${ITEM} ${index === 0 ? "bg-slate-100" : ""}`}>
              <span className="font-medium">{label}</span>
              <span className="text-[4px] text-slate-500">{hint}</span>
            </p>
          ))}
        </div>
        <div className="thumb-anim thumb-slash-two absolute top-[40px] left-[9px] w-[72px] rounded-[3px] border border-slate-200 bg-white p-[1.5px] text-[5px] opacity-0 shadow-md">
          <p className={`${ITEM} bg-slate-100`}>
            <span className="font-medium">표</span>
            <span className="text-[4px] text-slate-500">행과 열</span>
          </p>
        </div>

        {/* After: the table takes the line and the input moves below it. */}
        <div className="thumb-anim thumb-slash-after opacity-0">
          <span className="absolute top-[26px] left-[10px] grid h-[12px] w-[42px] grid-cols-3 border-t border-l border-slate-300 bg-white">
            {Array.from({ length: 6 }, (_, index) => (
              <span key={index} className="border-r border-b border-slate-300" />
            ))}
          </span>
          <span className="absolute top-[41px] left-[7px] h-[11px] w-[120px] rounded-[2px] bg-slate-100" />
          <p className="absolute top-[43px] left-[10px] text-[5.5px] text-slate-400">
            /를 입력해 블록 추가
          </p>
        </div>

        <ThumbCursor motion="thumb-slash-cursor" />
      </div>
    </ThumbStage>
  );
}
