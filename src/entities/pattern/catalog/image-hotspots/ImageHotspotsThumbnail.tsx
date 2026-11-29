import { ThumbnailSequence } from "@/entities/pattern/ui/ThumbnailSequence";
import initial from "@/entities/pattern/catalog/image-hotspots/initial.webp";
import frames from "@/entities/pattern/catalog/image-hotspots/selection.webp";
import result from "@/entities/pattern/catalog/image-hotspots/result.webp";

export function ImageHotspotsThumbnail() {
  return (
    <ThumbnailSequence title="카메라 살펴보기" initial={initial} frames={frames} result={result} />
  );
}
