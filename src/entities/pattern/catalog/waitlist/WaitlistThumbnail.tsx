import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const ROW =
  "absolute left-[8px] flex h-[10px] w-[160px] items-center justify-between rounded-[3px] border border-slate-300 px-[5px] text-[5px]";
const STEP =
  "absolute top-[59px] grid size-[8px] place-items-center rounded-[1.5px] border border-slate-300 text-[6px]";

/**
 * Same flow as WaitlistDemo: 12월 20일 (일) 19:00 still has seats and is offered first. For the
 * sold-out 12월 19일 (토) 19:00, seats go to 2 and 빈자리 알림 신청 shows 대기 13번째 with the
 * 30-minute payment rule; 대기 취소 leaves in one press. Base frame: on the waitlist.
 */
export function WaitlistThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-wait absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          한강 재즈 나이트 · 노들섬
        </p>
        <span className="absolute top-[12px] left-[8px] h-[12px] w-[160px] rounded-[3px] bg-emerald-50" />
        <p className="absolute top-[12px] left-[12px] text-[4.5px] leading-[12px] text-emerald-900">
          12월 20일 (일) 19:00은 3석 남았어요
        </p>
        <span className="absolute top-[14px] left-[138px] grid h-[8px] w-[26px] place-items-center rounded-[1.5px] bg-emerald-700 text-[4.5px] font-semibold text-white">
          예매하기
        </span>

        <div className="thumb-anim thumb-wait-form opacity-0">
          <p className="absolute top-[28px] left-[8px] text-[4.5px] text-slate-500">매진된 회차</p>
          <p className={`${ROW} top-[34px] border-slate-900 ring-[0.5px] ring-slate-900`}>
            <span>12월 19일 (토) 19:00</span>
            <span className="text-[4.5px] text-slate-500">매진 · 대기 12명</span>
          </p>
          <p className={`${ROW} top-[46px]`}>
            <span>12월 20일 (일) 15:00</span>
            <span className="text-[4.5px] text-slate-500">매진 · 대기 4명</span>
          </p>
          <p className="absolute top-[60px] left-[8px] text-[4.5px] text-slate-500">좌석 수</p>
          <span className={`${STEP} left-[136px]`}>−</span>
          <span className="thumb-anim thumb-wait-one absolute top-[59px] left-[146px] w-[8px] text-center text-[5.5px] leading-[8px]">
            1
          </span>
          <span className="thumb-anim thumb-wait-two absolute top-[59px] left-[146px] w-[8px] text-center text-[5.5px] leading-[8px]">
            2
          </span>
          <span className={`${STEP} left-[156px]`}>+</span>
          <span className="absolute top-[73px] left-[8px] grid h-[12px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[5.5px] font-semibold text-white">
            빈자리 알림 신청
          </span>
          <p className="thumb-anim thumb-wait-left absolute top-[90px] left-[8px] text-[5px] text-slate-600">
            대기를 취소했어요
          </p>
        </div>

        <div className="thumb-anim thumb-wait-joined">
          <span className="absolute top-[29px] left-[8px] h-[44px] w-[160px] rounded-[3px] border border-slate-200" />
          <p className="absolute top-[33px] left-[12px] text-[5.5px] font-semibold">
            12월 19일 (토) 19:00 · 2석 · 대기 13번째
          </p>
          <p className="absolute top-[42px] left-[12px] w-[150px] text-[4.5px] leading-[6px] text-slate-600">
            빈자리가 나면 알림을 보내요. 알림을 받고 30분 안에 결제하지 않으면 다음 순서로 넘어가요
          </p>
          <span className="absolute top-[58px] left-[12px] grid h-[9px] w-[24px] place-items-center rounded-[2px] border border-slate-300 text-[4.5px] text-slate-700">
            대기 취소
          </span>
        </div>

        <ThumbCursor motion="thumb-wait-cursor" />
      </div>
    </ThumbStage>
  );
}
