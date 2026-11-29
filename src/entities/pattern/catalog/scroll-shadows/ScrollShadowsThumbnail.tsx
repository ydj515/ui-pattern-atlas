import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/scroll-shadows/initial.webp";
import frames from "@/entities/pattern/catalog/scroll-shadows/selection.webp";
import result from "@/entities/pattern/catalog/scroll-shadows/result.webp";

export function ScrollShadowsThumbnail() {
  return <ThumbnailSequence title="회의 안건" initial={initial} frames={frames} result={result} />;
}
