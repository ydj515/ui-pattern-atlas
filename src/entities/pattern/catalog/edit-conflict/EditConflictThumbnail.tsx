import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const FIELD =
  "absolute left-[8px] h-[12px] w-[160px] rounded-[2px] border border-slate-300 px-[4px] text-[5.5px] leading-[10px]";
const LABEL = "absolute left-[8px] text-[4.5px] text-slate-500";

/**
 * Same flow as EditConflictDemo: the title already reads 연말 니트 기획전 and is saved, but 지수
 * saved 겨울 니트 특가전 and 할인율 20% first. Only the title asks for a choice, shown side by
 * side in place of the form; 내 수정 is picked and saved, and 할인율 takes 지수's 20% on its
 * own. Base frame: the choice, with 내 수정 picked.
 */
export function EditConflictThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-conflict absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          기획전 편집 · 버전 2에서 수정 중
        </p>

        <div className="thumb-anim thumb-conflict-edit opacity-0">
          <p className={`${LABEL} top-[14px]`}>제목</p>
          <span className={`${FIELD} top-[20px]`} />
          <p className={`${FIELD} top-[20px] border-transparent`}>연말 니트 기획전</p>
          <p className={`${LABEL} top-[36px]`}>할인율</p>
          <span className={`${FIELD} top-[42px]`} />
          <p className={`thumb-anim thumb-conflict-d10 ${FIELD} top-[42px] border-transparent`}>
            10%
          </p>
          <p className={`thumb-anim thumb-conflict-d20 ${FIELD} top-[42px] border-transparent`}>
            20%
          </p>
          <p className="thumb-anim thumb-conflict-saved absolute top-[62px] left-[8px] text-[5px] text-emerald-700">
            버전 4로 저장했어요
          </p>
          <span className="absolute top-[59px] left-[146px] grid h-[11px] w-[22px] place-items-center rounded-[2.5px] bg-slate-900 text-[5.5px] font-semibold text-white">
            저장
          </span>
        </div>

        <div className="thumb-anim thumb-conflict-ask">
          <div className="absolute top-[13px] left-[8px] h-[55px] w-[160px] rounded-[3px] border border-amber-300 bg-amber-50" />
          <p className="absolute top-[16px] left-[12px] text-[5px] font-medium text-amber-900">
            {"지수"}님이 먼저 저장했어요. 겹친 칸을 골라 주세요
          </p>
          <p className="absolute top-[24px] left-[12px] text-[4.5px] text-slate-600">제목</p>
          {[
            ["내 수정", "연말 니트 기획전", 12],
            ["지수 수정", "겨울 니트 특가전", 89],
          ].map(([who, value, left]) => (
            <span
              key={who}
              className="absolute top-[30px] h-[18px] w-[75px] rounded-[2px] border border-amber-200 bg-white px-[3px] py-[2px]"
              style={{ left }}
            >
              <span className="block text-[4px] text-slate-500">{who}</span>
              <span className="block text-[5.5px] font-medium">{value}</span>
            </span>
          ))}
          <span className="thumb-anim thumb-conflict-mine absolute top-[30px] left-[12px] h-[18px] w-[75px] rounded-[2px] border border-slate-900 ring-[0.5px] ring-slate-900" />
          <p className="absolute top-[54px] left-[12px] text-[4.5px] text-slate-600">
            {"할인율"}은 {"지수"}님 수정을 반영해요
          </p>
          <span className="absolute top-[72px] left-[116px] grid h-[11px] w-[52px] place-items-center rounded-[2.5px] bg-slate-200 text-[5px] font-semibold text-slate-500">
            고른 내용으로 저장
          </span>
          <span className="thumb-anim thumb-conflict-ready absolute top-[72px] left-[116px] grid h-[11px] w-[52px] place-items-center rounded-[2.5px] bg-slate-900 text-[5px] font-semibold text-white">
            고른 내용으로 저장
          </span>
        </div>

        <ThumbCursor motion="thumb-conflict-cursor" />
      </div>
    </ThumbStage>
  );
}
