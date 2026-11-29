import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/rule-builder/initial.webp";
import frames from "@/entities/pattern/catalog/rule-builder/selection.webp";
import result from "@/entities/pattern/catalog/rule-builder/result.webp";

export function RuleBuilderThumbnail() {
  return <ThumbnailSequence title="고객 조건" initial={initial} frames={frames} result={result} />;
}
