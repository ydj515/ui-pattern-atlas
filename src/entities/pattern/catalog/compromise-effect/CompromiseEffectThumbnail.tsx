import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CUPS = [
  { id: "tall", name: "Tall", volume: "355ml", price: "4,500원" },
  { id: "grande", name: "Grande", volume: "473ml", price: "5,000원" },
  { id: "venti", name: "Venti", volume: "591ml", price: "5,500원" },
] as const;

/** Replays the Starbucks Tall · Grande · Venti cup size lineup in CompromiseEffectDemo. */
export function CompromiseEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">스타벅스</span>
        <span className="relative pl-[9px] text-slate-700">
          <span className="absolute left-0">□</span>
          <span className="thumb-anim thumb-compromise-third absolute left-0 bg-white text-emerald-700">
            ✓
          </span>
          Venti(큰 크기) 포함
        </span>
      </div>
      <div className="absolute top-[22px] left-[12px] h-[82px] w-[152px] rounded-[10px] border border-slate-200 bg-slate-50 p-[6px]">
        <div className="grid grid-cols-3 gap-[4px] text-[6px]">
          {CUPS.map((cup) => (
            <div
              key={cup.id}
              className={
                cup.id === "venti"
                  ? "thumb-anim thumb-compromise-third rounded-md border border-slate-200 bg-white p-[4px]"
                  : cup.id === "grande"
                    ? "rounded-md border border-emerald-700 bg-emerald-50 p-[4px] text-emerald-950"
                    : "rounded-md border border-slate-200 bg-white p-[4px]"
              }
            >
              <b className="block text-[6.5px]">{cup.name}</b>
              <span className="block text-[5px] text-slate-500">{cup.volume}</span>
              <span className="mt-[4px] block font-semibold">{cup.price}</span>
            </div>
          ))}
        </div>
        <p className="thumb-anim thumb-compromise-before mt-[6px] text-[5.5px] text-slate-600">
          두 크기만 있으면 Grande가 가장 큰 옵션으로 느껴져요
        </p>
        <p className="thumb-anim thumb-compromise-third -mt-[8px] text-[5.5px] font-medium text-emerald-800">
          Venti가 더해지면 Grande가 양 끝 사이의 무난한 중간 크기로 느껴져요
        </p>
      </div>
      <ThumbCursor motion="thumb-compromise-cursor" />
    </ThumbStage>
  );
}
