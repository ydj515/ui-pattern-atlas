import { useParams } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { NotFoundView } from "@/shared/ui/feedback/NotFoundView";
import { PatternPreview } from "@/widgets/pattern-detail/ui/PatternPreview";

/**
 * A pattern's live demo alone, with no site chrome, filling the window. The detail page opens it
 * in a frame of a chosen width, so the demo's media queries and fixed-position overlays respond to
 * that width as they would in a phone, tablet or desktop window of the same size.
 */
export function DemoFramePage() {
  const { slug } = useParams();
  const pattern = slug ? findPatternBySlug(slug) : undefined;
  if (!pattern) return <NotFoundView />;
  return (
    <>
      <title>{`${pattern.name} · UI Pattern Atlas`}</title>
      <meta name="robots" content="noindex" />
      {/* The detail page around the frame has the reset button; here it reloads the frame. */}
      <PatternPreview loadPreview={pattern.loadPreview} resetKey={0} stage="frame" />
    </>
  );
}
