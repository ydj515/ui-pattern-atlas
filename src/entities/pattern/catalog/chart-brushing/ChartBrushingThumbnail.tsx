import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/chart-brushing/initial.webp";
import frames from "@/entities/pattern/catalog/chart-brushing/selection.webp";
import result from "@/entities/pattern/catalog/chart-brushing/result.webp";

export function ChartBrushingThumbnail() {
  return <ThumbnailSequence title="월간 거래" initial={initial} frames={frames} result={result} />;
}
