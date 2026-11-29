import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/repeatable-fields/initial.webp";
import frames from "@/entities/pattern/catalog/repeatable-fields/selection.webp";
import result from "@/entities/pattern/catalog/repeatable-fields/result.webp";

export function RepeatableFieldsThumbnail() {
  return <ThumbnailSequence title="견적서" initial={initial} frames={frames} result={result} />;
}
