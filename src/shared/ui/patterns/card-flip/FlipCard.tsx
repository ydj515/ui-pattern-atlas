import { useId, type ReactNode } from "react";

export interface FlipCardProps {
  /** Name of the card, e.g. "단어 카드". */
  readonly label: string;
  readonly front: ReactNode;
  readonly back: ReactNode;
  readonly flipped: boolean;
  readonly onFlippedChange: (flipped: boolean) => void;
  /** Button text while the front shows, e.g. "뜻 보기". */
  readonly showBackLabel: string;
  /** Button text while the back shows, e.g. "단어 보기". */
  readonly showFrontLabel: string;
}

/**
 * Card that turns over (rotateY) to show its back. The button under the card flips it, so it
 * works from the keyboard; the hidden face is inert and aria-hidden, so it is neither read nor
 * focused. With reduced motion the card does not turn: the faces swap with a short fade.
 */
export function FlipCard({
  label,
  front,
  back,
  flipped,
  onFlippedChange,
  showBackLabel,
  showFrontLabel,
}: FlipCardProps) {
  const id = useId();
  const face =
    "absolute inset-0 backface-hidden motion-reduce:transition-opacity motion-reduce:duration-200";

  return (
    <section aria-label={label} className="space-y-3">
      <div className="h-44 perspective-[800px]">
        <div
          id={id}
          className={`relative size-full transition-transform duration-500 ease-in-out transform-3d motion-reduce:transition-none ${flipped ? "rotate-y-180 motion-reduce:transform-none" : ""}`}
        >
          <div
            aria-hidden={flipped || undefined}
            inert={flipped}
            className={`${face} ${flipped ? "motion-reduce:opacity-0" : ""}`}
          >
            {front}
          </div>
          <div
            aria-hidden={!flipped || undefined}
            inert={!flipped}
            className={`${face} rotate-y-180 motion-reduce:transform-none ${flipped ? "" : "motion-reduce:opacity-0"}`}
          >
            {back}
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-controls={id}
        onClick={() => onFlippedChange(!flipped)}
        className="mx-auto flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 5.5M13.5 2.5v3h-3M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10.5M2.5 13.5v-3h3" />
        </svg>
        {flipped ? showFrontLabel : showBackLabel}
      </button>
    </section>
  );
}
