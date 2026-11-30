import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const ITEMS = [
  ["러닝화", " · 270", "129,000원"],
  ["러닝 양말 3팩", "", "15,000원"],
  ["러닝 캡", "", "29,000원"],
];
const rowY = (index: number) => 13 + index * 13;
const LINE = "thumb-anim absolute text-[5px] leading-[11px]";

/**
 * Same flow as ReturnExchangeDemo: only 러닝화 is ticked, 280 is chosen for the exchange, and
 * the reason 사이즈가 맞지 않아요 shows 왕복 배송비 6,000원 · 고객 부담; switching to 상품에
 * 문제가 있어요 changes it to 배송비 무료 · 판매자 부담. Base frame: the defect reason.
 */
export function ReturnExchangeThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-return absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          12월 1일 주문 · 교환·반품 신청
        </p>
        <span className="absolute top-[13px] left-[8px] h-[39px] w-[160px] rounded-[3px] border border-slate-200" />
        {ITEMS.map(([name, option, price], index) => (
          <div key={name}>
            <span
              className="absolute left-[12px] size-[5px] rounded-[1px] border border-slate-400"
              style={{ top: rowY(index) + 4 }}
            />
            <p
              className="absolute left-[21px] text-[5.5px] leading-[13px]"
              style={{ top: rowY(index) }}
            >
              {name}
              <span className="text-[4.5px] text-slate-500">{option}</span>
            </p>
            <p
              className={`${index === 0 ? "thumb-anim thumb-return-price opacity-0" : ""} absolute right-[12px] text-[4.5px] leading-[13px] text-slate-500 tabular-nums`}
              style={{ top: rowY(index) }}
            >
              {price}
            </p>
          </div>
        ))}
        <span className="thumb-anim thumb-return-check absolute top-[17px] left-[12px] grid size-[5px] place-items-center rounded-[1px] bg-slate-900 text-[4px] leading-none text-white">
          ✓
        </span>
        <span className="thumb-anim thumb-return-check absolute top-[16px] left-[140px] h-[7px] w-[24px] rounded-[1.5px] border border-slate-300" />
        <p
          className={`${LINE} thumb-return-size top-[14px] left-[143px] text-[4.5px] leading-[9px] opacity-0`}
        >
          사이즈
        </p>
        <p
          className={`${LINE} thumb-return-size280 top-[14px] left-[143px] text-[4.5px] leading-[9px]`}
        >
          280
        </p>

        <span className="absolute top-[56px] left-[8px] flex h-[11px] w-[42px] rounded-[2.5px] bg-slate-100 p-[1px] text-[5px]">
          <span className="grid flex-1 place-items-center rounded-[2px] bg-white font-semibold shadow-sm">
            교환
          </span>
          <span className="grid flex-1 place-items-center text-slate-600">반품</span>
        </span>
        <span className="absolute top-[56px] left-[54px] h-[11px] w-[114px] rounded-[2.5px] border border-slate-300" />
        <p className={`${LINE} thumb-return-r0 top-[56px] left-[58px] opacity-0`}>사유 선택</p>
        <p className={`${LINE} thumb-return-r1 top-[56px] left-[58px] opacity-0`}>
          사이즈가 맞지 않아요
        </p>
        <p className={`${LINE} thumb-return-r2 top-[56px] left-[58px]`}>상품에 문제가 있어요</p>

        <span className="absolute top-[71px] left-[8px] h-[12px] w-[160px] rounded-[3px] bg-slate-50" />
        <p className={`${LINE} thumb-return-s0 top-[71.5px] left-[12px] opacity-0`}>
          교환하거나 반품할 상품을 고르세요
        </p>
        <p className={`${LINE} thumb-return-s1 top-[71.5px] left-[12px] opacity-0`}>
          사유를 고르면 배송비를 알려 드려요
        </p>
        <p className={`${LINE} thumb-return-s2 top-[71.5px] left-[12px] opacity-0`}>
          왕복 배송비 6,000원 · 고객 부담
        </p>
        <p className={`${LINE} thumb-return-s3 top-[71.5px] left-[12px]`}>
          배송비 무료 · 판매자 부담
        </p>

        <span className="thumb-anim thumb-return-b0 absolute top-[88px] left-[8px] grid h-[13px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[5.5px] font-semibold text-slate-500 opacity-0">
          상품을 고르세요
        </span>
        <span className="thumb-anim thumb-return-b1 absolute top-[88px] left-[8px] grid h-[13px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[5.5px] font-semibold text-slate-500 opacity-0">
          교환 신청 · 1개
        </span>
        <span className="thumb-anim thumb-return-b2 absolute top-[88px] left-[8px] grid h-[13px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[5.5px] font-semibold text-white">
          교환 신청 · 1개
        </span>

        <ThumbCursor motion="thumb-return-cursor" />
      </div>
    </ThumbStage>
  );
}
