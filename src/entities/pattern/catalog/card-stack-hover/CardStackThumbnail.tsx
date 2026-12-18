import type { CSSProperties, ReactNode } from "react";

import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Back left, back right, front, in stage px (the demo fans by 22% of the photo width).
const REST = ["rotate(-5deg)", "rotate(4deg)", "none"];
const SPREAD = [
  "translateX(-10px) rotate(-10deg)",
  "translateX(10px) rotate(10deg)",
  "translateY(-3px)",
];

const ALBUMS: readonly {
  title: string;
  meta: string;
  left: number;
  motion: string;
  spread: boolean;
  photos: readonly [string, string, ReactNode];
}[] = [
  {
    title: "서울숲 산책",
    meta: "사진 24장",
    left: 8,
    motion: "thumb-cstack-first",
    spread: true,
    photos: [
      "bg-linear-to-b from-amber-100 to-lime-300",
      "bg-linear-to-b from-sky-200 to-emerald-200",
      <svg
        key="trees"
        viewBox="0 0 100 70"
        className="size-full bg-linear-to-b from-sky-200 to-emerald-300"
      >
        <path
          d="M18 60 L30 22 L42 60Z M44 60 L58 14 L72 60Z M70 60 L80 32 L90 60Z"
          fill="#15803d"
        />
        <rect y="60" width="100" height="10" fill="#4d7c0f" />
      </svg>,
    ],
  },
  {
    title: "한강 야경",
    meta: "사진 18장",
    left: 92,
    motion: "thumb-cstack-second",
    spread: false,
    photos: [
      "bg-linear-to-b from-indigo-950 to-violet-800",
      "bg-linear-to-b from-slate-900 to-indigo-800",
      <svg
        key="city"
        viewBox="0 0 100 70"
        className="size-full bg-linear-to-b from-indigo-900 to-slate-800"
      >
        <path
          d="M8 50V28h12v22M24 50V16h14v34M42 50V30h10v20M56 50V20h16v30M76 50V34h14v16"
          fill="#1e293b"
        />
        <path
          d="M27 22h3M33 22h3M27 30h3M59 26h3M65 26h3M59 34h3"
          stroke="#fde68a"
          strokeWidth="2"
        />
        <rect y="50" width="100" height="20" fill="#1e40af" />
      </svg>,
    ],
  },
];

/**
 * Same albums as CardStackDemo: the pointer rests on 서울숲 산책 and its three photos fan out,
 * then on 한강 야경, and each stack closes when the pointer leaves. Base frame is 서울숲 산책
 * fanned out.
 */
export function CardStackThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-card-stack-hover contents">
        {ALBUMS.map((album) => (
          <div
            key={album.title}
            className="absolute top-[8px] h-[96px] w-[76px] rounded-[8px] border border-slate-200 bg-white"
            style={{ left: album.left }}
          >
            {album.photos.map((photo, index) => (
              <div
                key={index}
                className={`thumb-anim ${album.motion} absolute top-[12px] left-[14px] h-[38px] w-[48px] origin-bottom overflow-hidden rounded-[4px] shadow-md ring-1 ring-white ${typeof photo === "string" ? photo : ""}`}
                style={
                  {
                    transform: (album.spread ? SPREAD : REST)[index],
                    "--cstack-rest": REST[index],
                    "--cstack-spread": SPREAD[index],
                  } as CSSProperties
                }
              >
                {typeof photo === "string" ? null : photo}
              </div>
            ))}
            <p className="absolute top-[64px] left-[6px] text-[7px] font-semibold whitespace-nowrap">
              {album.title}
            </p>
            <p className="absolute top-[78px] left-[6px] text-[5.5px] whitespace-nowrap text-slate-500">
              {album.meta}
            </p>
            <span className="absolute top-[76px] right-[6px] flex h-[10px] w-[24px] items-center justify-center rounded-full border border-slate-300 text-[5.5px] whitespace-nowrap text-slate-600">
              펼치기
            </span>
          </div>
        ))}
        <ThumbCursor motion="thumb-cstack-cursor" />
      </div>
    </ThumbStage>
  );
}
