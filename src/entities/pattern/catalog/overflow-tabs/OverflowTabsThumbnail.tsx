import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/overflow-tabs/initial.webp";
import frames from "@/entities/pattern/catalog/overflow-tabs/selection.webp";
import result from "@/entities/pattern/catalog/overflow-tabs/result.webp";

export function OverflowTabsThumbnail() {
  return <ThumbnailSequence title="프로젝트" initial={initial} frames={frames} result={result} />;
}
