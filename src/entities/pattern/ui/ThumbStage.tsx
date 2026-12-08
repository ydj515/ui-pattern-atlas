import type { ReactNode } from "react";

/**
 * "Mini screen" every catalog thumbnail draws into.
 *
 * Thumbnails lay out a 176×112 px stage. The looping keyframes in `thumbnail-motion.css` use
 * the same px coordinates, so keep element positions and cursor targets in sync.
 *
 * The stage is enlarged with `zoom`, not a transform: zoom lays the stage out at its real size,
 * so the copy is drawn sharp at every size, including animated layers on iOS Safari. Inside a
 * card (`ThumbnailFrame`, an inline-size container) it fills about 80% of the frame width,
 * from 1.25× on the narrowest cards to 2.45× on a full-width phone card; anywhere else it is
 * 1.25× (220×140).
 */
export function ThumbStage({ children }: { readonly children: ReactNode }) {
  return (
    <div className="[zoom:1.25] @min-[290px]:[zoom:1.35] @min-[330px]:[zoom:1.55] @min-[390px]:[zoom:1.8] @min-[460px]:[zoom:2.1] @min-[540px]:[zoom:2.45]">
      <div className="relative isolate h-[112px] w-[176px] overflow-hidden rounded-lg border border-slate-200 bg-white text-[8px] leading-[1.4] text-slate-900">
        {children}
      </div>
    </div>
  );
}

/**
 * Pointer that replays the interaction. `motion` names its keyframe class;
 * the arrow tip sits on the animated translate point. Hidden when motion is off.
 */
export function ThumbCursor({ motion }: { readonly motion: string }) {
  return (
    <span className={`thumb-anim thumb-cursor ${motion}`}>
      <svg viewBox="0 0 16 16" className="size-3">
        <path
          d="M1 1l5.2 13.2 1.9-5.3 5.3-1.9L1 1Z"
          fill="#1d1f23"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
