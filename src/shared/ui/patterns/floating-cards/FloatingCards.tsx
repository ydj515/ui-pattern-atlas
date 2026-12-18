import { useState, type CSSProperties, type ReactNode } from "react";

export interface FloatingCard {
  readonly id: string;
  readonly content: ReactNode;
  /** Resting place of the card's centre, in percent of the stage width and height. */
  readonly x: number;
  readonly y: number;
  /** 0 is far (small, faint, slow, short drift); 2 is near (full size, quicker, wider drift). */
  readonly depth: 0 | 1 | 2;
}

export interface FloatingCardsProps {
  readonly cards: readonly FloatingCard[];
  /** The headline block the cards float around. It never moves. */
  readonly children: ReactNode;
  /** Text of the pause button and of the same button while paused. */
  readonly pauseLabel: string;
  readonly playLabel: string;
  readonly className?: string;
}

const DEPTHS = [
  { scale: 0.72, opacity: 0.6, seconds: 11, drift: 4 },
  { scale: 0.86, opacity: 0.85, seconds: 8.5, drift: 7 },
  { scale: 1, opacity: 1, seconds: 6.5, drift: 11 },
] as const;

const KEYFRAMES = `
@keyframes floating-cards-drift {
  0%, 100% { translate: 0 0; rotate: -1deg; }
  33% { translate: var(--fc-drift) calc(var(--fc-drift) * -0.8); rotate: 1deg; }
  66% { translate: calc(var(--fc-drift) * -0.6) calc(var(--fc-drift) * 0.5); rotate: 0deg; }
}
@media (prefers-reduced-motion: no-preference) {
  .floating-cards-card {
    animation: floating-cards-drift var(--fc-seconds) ease-in-out var(--fc-delay) infinite;
  }
}`;

/**
 * Decorative cards that drift slowly around a headline. Depth comes from size, opacity and
 * speed: far cards are smaller, fainter and slower. The cards are aria-hidden decoration; the
 * headline stays still and readable. A button pauses the motion (WCAG 2.2.2, it runs longer
 * than five seconds), and with reduced motion the cards rest in place and the button hides.
 */
export function FloatingCards({
  cards,
  children,
  pauseLabel,
  playLabel,
  className = "",
}: FloatingCardsProps) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      <style>{KEYFRAMES}</style>
      <div aria-hidden="true" className="absolute inset-0">
        {cards.map((card, index) => {
          const depth = DEPTHS[card.depth];
          return (
            <div
              key={card.id}
              className="absolute"
              style={{
                left: `${card.x}%`,
                top: `${card.y}%`,
                zIndex: card.depth,
                transform: `translate(-50%, -50%) scale(${depth.scale})`,
                opacity: depth.opacity,
              }}
            >
              <div
                className="floating-cards-card"
                style={
                  {
                    "--fc-drift": `${depth.drift}px`,
                    "--fc-seconds": `${depth.seconds}s`,
                    "--fc-delay": `${index * -1.7}s`,
                    animationPlayState: paused ? "paused" : "running",
                  } as CSSProperties
                }
              >
                {card.content}
              </div>
            </div>
          );
        })}
      </div>
      <div className="relative z-10 flex size-full flex-col items-center justify-center text-center">
        {children}
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        className="absolute right-3 bottom-3 z-20 rounded-full border border-slate-300 bg-white/90 px-2.5 py-1 text-xs text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 motion-reduce:hidden"
      >
        {paused ? playLabel : pauseLabel}
      </button>
    </div>
  );
}
