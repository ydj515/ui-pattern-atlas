import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";

export interface ThumbnailMotionToggleProps {
  readonly paused: boolean;
  readonly onToggle: () => void;
}

/**
 * Icon button that pauses or resumes looping catalog card animations (WCAG 2.2.2).
 */
export function ThumbnailMotionToggle({ paused, onToggle }: ThumbnailMotionToggleProps) {
  const messages = useMessages();
  const label = paused ? messages.motion.play : messages.motion.pause;

  return (
    <Button
      variant="icon"
      onClick={onToggle}
      aria-pressed={paused}
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
        {paused ? (
          <path d="M6.3 4.8A1 1 0 0 1 7.8 4l8 5.2a1 1 0 0 1 0 1.6l-8 5.2a1 1 0 0 1-1.5-.8V4.8Z" />
        ) : (
          <path d="M6.5 4.5A1.5 1.5 0 0 1 8 6v8a1.5 1.5 0 0 1-3 0V6a1.5 1.5 0 0 1 1.5-1.5Zm7 0A1.5 1.5 0 0 1 15 6v8a1.5 1.5 0 0 1-3 0V6a1.5 1.5 0 0 1 1.5-1.5Z" />
        )}
      </svg>
    </Button>
  );
}
