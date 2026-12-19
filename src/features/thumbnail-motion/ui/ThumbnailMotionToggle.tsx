import { useId } from "react";

import { useThumbnailMotion } from "@/features/thumbnail-motion/model/useThumbnailMotion";
import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";

/**
 * Pauses or plays every catalog thumbnail at once; pressed means paused. When the device asks
 * for reduced motion the thumbnails are already still, so the button shows pressed, does
 * nothing, and says why.
 */
export function ThumbnailMotionToggle({ className = "" }: { readonly className?: string }) {
  const messages = useMessages();
  const noteId = useId();
  const { motion, reducedMotion, toggle } = useThumbnailMotion();
  const paused = reducedMotion || motion === "paused";
  return (
    <>
      <Button
        aria-pressed={paused}
        aria-disabled={reducedMotion || undefined}
        aria-describedby={reducedMotion ? noteId : undefined}
        title={reducedMotion ? messages.catalog.motionReduced : undefined}
        onClick={() => {
          if (!reducedMotion) toggle();
        }}
        className={`min-h-9 border border-rule px-3 aria-disabled:opacity-60 aria-pressed:border-transparent aria-pressed:bg-marker aria-pressed:text-marker-ink ${className}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M6 4.5a1 1 0 0 1 1 1v9a1 1 0 1 1-2 0v-9a1 1 0 0 1 1-1Zm8 0a1 1 0 0 1 1 1v9a1 1 0 1 1-2 0v-9a1 1 0 0 1 1-1Z" />
        </svg>
        {messages.catalog.pauseThumbnails}
      </Button>
      {reducedMotion ? (
        <span id={noteId} className="sr-only">
          {messages.catalog.motionReduced}
        </span>
      ) : null}
    </>
  );
}
