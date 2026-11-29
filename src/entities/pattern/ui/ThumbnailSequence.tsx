import { ThumbStage } from "@/entities/pattern/ui/ThumbStage";

export function ThumbnailSequence({
  title,
  initial,
  frames,
  result,
}: {
  title: string;
  initial: string;
  frames: string;
  result: string;
}) {
  return (
    <ThumbStage>
      <div className="absolute inset-1 overflow-hidden rounded">
        <p className="px-2 pt-1 font-semibold">{title}</p>
        <div className="relative aspect-[15/8] overflow-hidden" aria-hidden="true">
          <img src={initial} alt="" className="absolute size-full" />
          <div
            className="thumb-anim thumb-replay-sheet absolute inset-0 opacity-0"
            style={{ backgroundImage: `url("${frames}")` }}
          />
          <img
            src={result}
            alt=""
            className="thumb-anim thumb-replay-result absolute size-full opacity-0"
          />
        </div>
      </div>
    </ThumbStage>
  );
}
