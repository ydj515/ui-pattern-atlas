import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Same projection as WhatIfSliderDemo: 120건 × 객단가 × 30일, bars on a 180건 × 9,000원 scale.
const SCALE = 180 * 9000 * 30;
const BAR = 88;
const baselineWidth = ((120 * 7000 * 30) / SCALE) * BAR;
const scenarioWidth = ((120 * 8000 * 30) / SCALE) * BAR;

function Track({
  top,
  at,
  base,
  moving = false,
}: {
  readonly top: number;
  readonly at: number;
  readonly base: number;
  readonly moving?: boolean;
}) {
  const motion = moving ? "thumb-anim" : "";
  return (
    <div className="absolute left-[8px] h-[8px] w-[160px]" style={{ top }}>
      <span className="absolute top-[3px] left-0 h-[2px] w-full rounded-full bg-slate-200" />
      <span
        className={`absolute top-[3px] left-0 h-[2px] origin-left rounded-full bg-blue-600 ${motion} ${moving ? "thumb-wif-fill" : ""}`}
        style={{ width: at * 160 }}
      />
      <span className="absolute top-[5px] h-[3px] w-px bg-slate-400" style={{ left: base * 160 }} />
      <span
        className={`absolute top-0 size-[8px] rounded-full border border-blue-600 bg-white ${motion} ${moving ? "thumb-wif-knob" : ""}`}
        style={{ left: at * 160 - 4 }}
      />
    </div>
  );
}

/**
 * Same flow as WhatIfSliderDemo: drag 객단가 from 7,000원 to 8,000원 and the 바꾼 가정 bar
 * grows past 지금 그대로 with the difference written out; 되돌리기 puts it back. Base frame is
 * the changed projection.
 */
export function WhatIfSliderThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-what-if-slider contents">
        <p className="absolute top-[5px] left-[8px] text-[7px] leading-[9px] font-semibold">
          다음 달 성수 매출 예상
        </p>
        <span className="thumb-anim thumb-wif-before absolute top-[6px] right-[8px] text-[5.5px] leading-[8px] text-slate-300 opacity-0">
          되돌리기
        </span>
        <span className="thumb-anim thumb-wif-after absolute top-[6px] right-[8px] text-[5.5px] leading-[8px] text-slate-700">
          되돌리기
        </span>

        <p className="absolute top-[18px] right-[8px] left-[8px] flex justify-between text-[5.5px] leading-[8px]">
          <span className="text-slate-600">하루 주문</span>
          <b>120건</b>
        </p>
        <Track top={27} at={0.4} base={0.4} />

        <p className="absolute top-[38px] left-[8px] text-[5.5px] leading-[8px] text-slate-600">
          객단가
        </p>
        <b className="thumb-anim thumb-wif-before absolute top-[38px] right-[8px] text-[5.5px] leading-[8px] opacity-0">
          7,000원
        </b>
        <b className="thumb-anim thumb-wif-after absolute top-[38px] right-[8px] text-[5.5px] leading-[8px]">
          8,000원
        </b>
        <Track top={47} at={0.75} base={0.5} moving />

        <span className="absolute top-[59px] right-[8px] left-[8px] h-px bg-slate-100" />

        <p className="absolute top-[63px] left-[8px] flex h-[8px] w-[160px] items-center gap-[4px] text-[5.5px] leading-[8px]">
          <span className="w-[34px] text-slate-600">지금 그대로</span>
          <span className="h-[6px] rounded-r-[1px] bg-slate-400" style={{ width: baselineWidth }} />
          <b className="ml-auto font-medium">2,520만 원</b>
        </p>
        <p className="absolute top-[74px] left-[8px] flex h-[8px] w-[160px] items-center gap-[4px] text-[5.5px] leading-[8px]">
          <span className="w-[34px] text-slate-600">바꾼 가정</span>
          <span
            className="thumb-anim thumb-wif-bar h-[6px] origin-left rounded-r-[1px] bg-blue-600"
            style={{ width: scenarioWidth }}
          />
        </p>
        <b className="thumb-anim thumb-wif-before absolute top-[74px] right-[8px] text-[5.5px] leading-[8px] font-medium opacity-0">
          2,520만 원
        </b>
        <b className="thumb-anim thumb-wif-after absolute top-[74px] right-[8px] text-[5.5px] leading-[8px] font-medium">
          2,880만 원
        </b>

        <p className="thumb-anim thumb-wif-before absolute top-[87px] right-[8px] left-[8px] text-[5.5px] leading-[8px] text-slate-600 opacity-0">
          지금 그대로 · 120건 × 7,000원 × 30일
        </p>
        <p className="thumb-anim thumb-wif-after absolute top-[87px] right-[8px] left-[8px] text-[5.5px] leading-[8px] text-slate-600">
          지금보다 360만 원 많음(+14%) · 120건 × 8,000원 × 30일
        </p>

        <ThumbCursor motion="thumb-wif-cursor" />
      </div>
    </ThumbStage>
  );
}
