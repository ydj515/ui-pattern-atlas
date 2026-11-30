import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CARD =
  "absolute left-[8px] flex h-[12px] w-[160px] items-center justify-between rounded-[3px] border border-slate-300 px-[5px] text-[5.5px]";
const RING =
  "absolute left-[8px] h-[12px] w-[160px] rounded-[3px] border border-slate-900 ring-[0.5px] ring-slate-900";
const CHIP =
  "absolute top-[46px] grid h-[7px] w-[11px] place-items-center rounded-full border text-[4px]";
const BUTTON =
  "absolute left-[8px] grid h-[12px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[5.5px] font-semibold text-white";

/**
 * Same flow as SubscribeAndSaveDemo: from 한 번 구매 (18,000원), 정기 배송 (16,200원, 10% 할인)
 * is chosen and shows the 2주 schedule; switching to 4주 updates the next three delivery dates
 * and the four-week cost at once, with the skip and cancel terms above the button. Base frame:
 * 정기 배송 every 2주.
 */
export function SubscribeAndSaveThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-sub absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          성수 로스터리 원두 500g
        </p>
        <p className={`${CARD} top-[13px]`}>
          <span className="font-medium">한 번 구매</span>
          <span className="tabular-nums">18,000원</span>
        </p>
        <p className={`${CARD} top-[28px]`}>
          <span className="font-medium">정기 배송</span>
          <span className="tabular-nums">
            <span className="font-semibold">16,200원</span>{" "}
            <span className="text-[4.5px] text-rose-600">10% 할인</span>
          </span>
        </p>
        <span className={`thumb-anim thumb-sub-once ${RING} top-[13px] opacity-0`} />
        <span className={`thumb-anim thumb-sub-subscribed ${RING} top-[28px]`} />
        <span className={`thumb-anim thumb-sub-once ${BUTTON} top-[44px] opacity-0`}>
          구매하기 · 18,000원
        </span>

        <div className="thumb-anim thumb-sub-subscribed">
          <span className="absolute top-[43px] left-[8px] h-[44px] w-[160px] rounded-[3px] bg-slate-50" />
          <p className="absolute top-[47px] left-[12px] text-[4.5px] leading-[5px] text-slate-500">
            배송 주기
          </p>
          {["1주", "2주", "4주"].map((label, index) => (
            <span
              key={label}
              className={`${CHIP} border-slate-300 bg-white`}
              style={{ left: 34 + index * 13 }}
            >
              {label}
            </span>
          ))}
          <span
            className={`thumb-anim thumb-sub-w2 ${CHIP} border-slate-900 bg-slate-900 text-white`}
            style={{ left: 47 }}
          >
            2주
          </span>
          <span
            className={`thumb-anim thumb-sub-w4 ${CHIP} border-slate-900 bg-slate-900 text-white opacity-0`}
            style={{ left: 60 }}
          >
            4주
          </span>
          <p className="thumb-anim thumb-sub-w2 absolute top-[47px] right-[12px] text-[4.5px] leading-[5px] text-slate-500 tabular-nums">
            4주에 32,400원
          </p>
          <p className="thumb-anim thumb-sub-w4 absolute top-[47px] right-[12px] text-[4.5px] leading-[5px] text-slate-500 tabular-nums opacity-0">
            4주에 16,200원
          </p>
          <p className="thumb-anim thumb-sub-w2 absolute top-[57px] left-[12px] w-[150px] text-[5px] leading-[6.5px] text-slate-700">
            다음 배송 12월 3일 (목), 12월 17일 (목), 12월 31일 (목)
          </p>
          <p className="thumb-anim thumb-sub-w4 absolute top-[57px] left-[12px] w-[150px] text-[5px] leading-[6.5px] text-slate-700 opacity-0">
            다음 배송 12월 3일 (목), 12월 31일 (목), 1월 28일 (목)
          </p>
          <p className="absolute top-[74px] left-[12px] text-[4.5px] text-slate-500">
            배송 3일 전까지 건너뛰거나 해지할 수 있어요
          </p>
          <span className={`${BUTTON} top-[93px]`}>정기 배송 시작 · 16,200원</span>
        </div>

        <ThumbCursor motion="thumb-sub-cursor" />
      </div>
    </ThumbStage>
  );
}
