import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const PEOPLE = ["나", "민지", "도윤"];
// Share inputs are 108×13 at x 32, rows y 18 / 34 / 50.
const rowY = (index: number) => 18 + index * 16;

function Amount({
  value,
  motion,
  faded = false,
}: {
  value: string;
  motion: string;
  faded?: boolean;
}) {
  return (
    <span
      className={`thumb-anim ${motion} absolute right-[12px] text-[6px] leading-[13px] tabular-nums ${faded ? "opacity-0" : ""}`}
    >
      {value}
    </span>
  );
}

/**
 * Same flow as SplitBillDemo: 50,000원 starts as 16,667 + 16,667 + 16,666; 민지's share is
 * changed to 20,000, the balance shows 3,333원 초과, and 나머지 다시 나누기 gives the other two
 * 15,000 each. Base frame: the re-split, balanced shares.
 */
export function SplitBillThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-split absolute inset-0">
        <p className="absolute top-[4px] left-[8px] text-[7px] font-semibold">저녁 식사</p>
        <p className="absolute top-[5px] right-[8px] text-[5.5px] text-slate-700 tabular-nums">
          50,000원 · 3명
        </p>
        {PEOPLE.map((person, index) => (
          <div key={person}>
            <span
              className="absolute left-[8px] text-[6px] leading-[13px] text-slate-700"
              style={{ top: rowY(index) }}
            >
              {person}
            </span>
            <span
              className="absolute left-[32px] h-[13px] w-[108px] rounded-[2px] border border-slate-300"
              style={{ top: rowY(index) }}
            >
              <span className="absolute right-[4px] text-[5.5px] leading-[13px] text-slate-400">
                원
              </span>
              {index === 1 ? (
                <>
                  <span className="thumb-anim thumb-split-focus absolute -inset-px rounded-[2px] border border-blue-600 opacity-0 ring-2 ring-blue-600/30" />
                  <Amount value="16,667" motion="thumb-split-old1" faded />
                  <Amount value="20,000" motion="thumb-split-new1" />
                </>
              ) : (
                <>
                  <Amount
                    value={index === 0 ? "16,667" : "16,666"}
                    motion="thumb-split-old"
                    faded
                  />
                  <Amount value="15,000" motion="thumb-split-new" />
                </>
              )}
            </span>
          </div>
        ))}
        <span className="thumb-anim thumb-split-new1 absolute top-[34px] left-[144px] text-[5px] leading-[13px] text-slate-500">
          수정함
        </span>

        <div className="absolute top-[67px] left-[8px] h-[15px] w-[160px] rounded-[3px] bg-slate-50 text-[6px] leading-[15px]">
          <span className="thumb-anim thumb-split-ok absolute left-[5px] text-emerald-700">
            ✓ 합계가 맞아요
          </span>
          <span className="thumb-anim thumb-split-over absolute left-[5px] font-medium text-rose-700 opacity-0">
            ! 3,333원 초과
          </span>
          <span className="thumb-anim thumb-split-over absolute top-[2px] right-[4px] rounded-[2px] border border-slate-300 bg-white px-[3px] text-[5px] leading-[9px] text-slate-700 opacity-0">
            나머지 다시 나누기
          </span>
        </div>

        <span className="thumb-anim thumb-split-ok absolute top-[88px] left-[8px] grid h-[16px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[6.5px] font-semibold text-white">
          정산 요청 보내기
        </span>
        <span className="thumb-anim thumb-split-over absolute top-[88px] left-[8px] grid h-[16px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[6.5px] font-semibold text-slate-500 opacity-0">
          정산 요청 보내기
        </span>

        <ThumbCursor motion="thumb-split-cursor" />
      </div>
    </ThumbStage>
  );
}
