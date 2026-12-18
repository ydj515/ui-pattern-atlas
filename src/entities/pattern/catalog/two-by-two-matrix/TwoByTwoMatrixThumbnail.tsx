import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CHIP =
  "absolute h-[9px] rounded-[2px] border border-slate-300 bg-white px-[3px] text-[5.5px] leading-[8px] font-medium whitespace-nowrap text-slate-800";
const CELL = "absolute h-[37px] w-[74px] rounded-[3px] border p-[2px]";

/**
 * Same board as TwoByTwoMatrixDemo: 알림 끄기 설정 is dragged from 미루기 to 바로 하기, the
 * target quadrant lights up on the way, and the status line reports the move. Base frame is
 * the item in its new quadrant.
 */
export function TwoByTwoMatrixThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-two-by-two-matrix contents">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          다음 분기 개선 과제
        </p>

        <span className="absolute top-[13px] left-[8px] text-[4.5px] text-slate-500">높음</span>
        <span className="absolute top-[44px] left-[3px] origin-center -rotate-90 text-[4.5px] font-medium text-slate-700">
          영향도
        </span>
        <span className="absolute top-[82px] left-[8px] text-[4.5px] text-slate-500">낮음</span>

        <div className={`${CELL} top-[13px] left-[18px] border-emerald-200 bg-emerald-50`}>
          <span className="thumb-anim thumb-mtx-over absolute -inset-px rounded-[3px] border border-blue-500 bg-blue-50 opacity-0" />
          <b className="relative text-[5.5px] text-slate-700">바로 하기</b>
        </div>
        <div className={`${CELL} top-[13px] left-[94px] border-slate-200 bg-slate-50`}>
          <b className="text-[5.5px] text-slate-700">계획하기</b>
        </div>
        <div className={`${CELL} top-[52px] left-[18px] border-slate-200 bg-slate-50`}>
          <b className="text-[5.5px] text-slate-700">틈틈이</b>
        </div>
        <div className={`${CELL} top-[52px] left-[94px] border-slate-200 bg-slate-50`}>
          <b className="text-[5.5px] text-slate-700">미루기</b>
        </div>

        <span className={`${CHIP} top-[26px] left-[21px]`}>결제 오류 수정</span>
        <span className={`${CHIP} top-[26px] left-[97px]`}>검색 속도 개선</span>
        <span className={`${CHIP} top-[65px] left-[21px]`}>앱 아이콘 교체</span>
        <span className={`${CHIP} top-[65px] left-[97px]`}>다크 모드</span>
        <span className={`${CHIP} thumb-anim thumb-mtx-chip top-[37px] left-[21px] z-10`}>
          알림 끄기 설정
        </span>

        <p className="absolute top-[91px] right-[8px] left-[18px] flex justify-between text-[4.5px] text-slate-500">
          <span>적음</span>
          <span className="font-medium text-slate-700">노력</span>
          <span>많음</span>
        </p>
        <p className="thumb-anim thumb-mtx-status absolute top-[100px] left-[8px] text-[5.5px] text-slate-700">
          알림 끄기 설정 → 바로 하기
        </p>

        <ThumbCursor motion="thumb-mtx-cursor" />
      </div>
    </ThumbStage>
  );
}
