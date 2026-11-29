import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/**
 * Same flow as RuleBuilderDemo: add 서울 거주 (12명 → 6명), add 최근 30일 구매 (3명), then
 * switch 모두 충족 to 하나 이상 충족 (8명). The base frame is the final union.
 */
export function RuleBuilderThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-rule absolute inset-0">
        <p className="absolute top-[5px] left-[8px] text-[7.5px] font-semibold">쿠폰 받을 고객</p>
        <p className="absolute top-[17px] left-[8px] text-[5px] font-medium text-slate-500">
          조건 충족 방식
        </p>

        <div className="absolute top-[24px] left-[8px] h-[13px] w-[90px] rounded-[3px] bg-slate-100">
          <span className="thumb-anim thumb-rule-mode-all absolute top-[1px] left-[1px] h-[11px] w-[36px] rounded-[2px] bg-white opacity-0 shadow-sm" />
          <span className="thumb-anim thumb-rule-mode-any absolute top-[1px] left-[37px] h-[11px] w-[52px] rounded-[2px] bg-white shadow-sm" />
          <span className="absolute top-0 left-[1px] w-[36px] text-center text-[5.5px] leading-[13px] text-slate-700">
            모두 충족
          </span>
          <span className="absolute top-0 left-[37px] w-[52px] text-center text-[5.5px] leading-[13px] text-slate-700">
            하나 이상 충족
          </span>
        </div>

        <span className="thumb-anim thumb-rule-chip1 absolute top-[42px] left-[8px] flex h-[11px] w-[40px] items-center justify-between rounded-full border border-blue-200 bg-blue-50 pr-[3px] pl-[5px] text-[5.5px] text-blue-900">
          서울 거주<span className="text-blue-700">×</span>
        </span>
        <span className="thumb-anim thumb-rule-and absolute top-[42px] left-[51px] text-[5px] leading-[11px] text-slate-400 opacity-0">
          그리고
        </span>
        <span className="thumb-anim thumb-rule-or absolute top-[42px] left-[54px] text-[5px] leading-[11px] text-slate-400">
          또는
        </span>
        <span className="thumb-anim thumb-rule-chip2 absolute top-[42px] left-[66px] flex h-[11px] w-[56px] items-center justify-between rounded-full border border-blue-200 bg-blue-50 pr-[3px] pl-[5px] text-[5.5px] text-blue-900">
          최근 30일 구매<span className="text-blue-700">×</span>
        </span>

        <span className="absolute top-[58px] left-[8px] flex h-[12px] w-[40px] items-center justify-center gap-[2px] rounded-[3px] border border-dashed border-slate-300 text-[5.5px] text-slate-700">
          + 조건 추가
        </span>

        <div className="absolute top-[100px] left-[8px] text-[6px] whitespace-nowrap text-slate-700">
          <span className="thumb-anim thumb-rule-n12 absolute opacity-0">
            대상 고객 <strong>12명</strong> · 전체 12명
          </span>
          <span className="thumb-anim thumb-rule-n6 absolute opacity-0">
            대상 고객 <strong>6명</strong> · 전체 12명
          </span>
          <span className="thumb-anim thumb-rule-n3 absolute opacity-0">
            대상 고객 <strong>3명</strong> · 전체 12명
          </span>
          <span className="thumb-anim thumb-rule-n8 absolute">
            대상 고객 <strong>8명</strong> · 전체 12명
          </span>
        </div>

        {/* First open: every rule. Second open: the two rules not added yet. */}
        <div className="thumb-anim thumb-rule-menu1 absolute top-[72px] left-[8px] z-10 w-[64px] rounded-[3px] border border-slate-200 bg-white py-[1px] text-[5.5px] text-slate-700 opacity-0 shadow-md">
          <p className="relative h-[9px] px-[4px] leading-[9px]">
            <span className="thumb-anim thumb-rule-hover1 absolute inset-0 bg-slate-100 opacity-0" />
            <span className="relative">서울 거주</span>
          </p>
          <p className="h-[9px] px-[4px] leading-[9px]">최근 30일 구매</p>
          <p className="h-[9px] px-[4px] leading-[9px]">알림 수신 동의</p>
        </div>
        <div className="thumb-anim thumb-rule-menu2 absolute top-[72px] left-[8px] z-10 w-[64px] rounded-[3px] border border-slate-200 bg-white py-[1px] text-[5.5px] text-slate-700 opacity-0 shadow-md">
          <p className="relative h-[9px] px-[4px] leading-[9px]">
            <span className="thumb-anim thumb-rule-hover2 absolute inset-0 bg-slate-100 opacity-0" />
            <span className="relative">최근 30일 구매</span>
          </p>
          <p className="h-[9px] px-[4px] leading-[9px]">알림 수신 동의</p>
        </div>

        <ThumbCursor motion="thumb-rule-cursor" />
      </div>
    </ThumbStage>
  );
}
