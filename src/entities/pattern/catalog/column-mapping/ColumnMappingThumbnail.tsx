import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/column-mapping/initial.webp";
import frames from "@/entities/pattern/catalog/column-mapping/selection.webp";
import result from "@/entities/pattern/catalog/column-mapping/result.webp";

export function ColumnMappingThumbnail() {
  return <ThumbnailSequence title="고객.csv" initial={initial} frames={frames} result={result} />;
}
