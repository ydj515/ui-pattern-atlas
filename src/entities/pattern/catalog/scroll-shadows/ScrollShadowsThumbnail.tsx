import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const NOTICES = [
  ["연말 휴무 일정 안내", "11월 24일"],
  ["사내 카페 메뉴 변경", "11월 25일"],
  ["보안 교육 신청 마감", "11월 26일"],
  ["주차장 도색 공사", "11월 27일"],
  ["복지 포인트 지급", "11월 27일"],
  ["엘리베이터 점검", "11월 28일"],
  ["송년회 장소 투표", "11월 28일"],
  ["새 회의실 예약 방법", "11월 29일"],
] as const;

/**
 * Same flow as ScrollShadowsDemo: 이번 주 공지 opens with a shade only at the bottom, shows
 * both shades halfway down, and keeps only the top shade at the end. The list is 128px tall
 * in an 88px window; the base frame is the halfway point, with both shades.
 */
export function ScrollShadowsThumbnail() {
  return (
    <ThumbStage>
      <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">이번 주 공지</p>
      <div className="absolute top-[16px] left-[8px] h-[88px] w-[160px] overflow-hidden rounded-md border border-slate-200">
        <ul className="thumb-anim thumb-shadow-list absolute top-[-20px] right-0 left-0 divide-y divide-slate-100">
          {NOTICES.map(([title, date]) => (
            <li
              key={title}
              className="flex h-[16px] items-center justify-between px-[6px] text-[6px]"
            >
              <span className="text-slate-800">{title}</span>
              <span className="text-slate-400">{date}</span>
            </li>
          ))}
        </ul>
        <span className="thumb-anim thumb-shadow-top absolute inset-x-0 top-0 h-[8px] bg-linear-to-b from-slate-900/20 to-transparent" />
        <span className="thumb-anim thumb-shadow-bottom absolute inset-x-0 bottom-0 h-[8px] bg-linear-to-t from-slate-900/20 to-transparent" />
        <span className="thumb-anim thumb-shadow-bar absolute top-[14px] right-[1px] h-[60px] w-[2px] rounded-full bg-slate-300" />
      </div>
      <ThumbCursor motion="thumb-shadow-cursor" />
    </ThumbStage>
  );
}
