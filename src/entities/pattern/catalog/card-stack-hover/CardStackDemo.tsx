import { useState, type ReactNode } from "react";

import { CardStack } from "@/shared/ui/patterns/card-stack-hover/CardStack";

function Photo({ tone, children }: { readonly tone: string; readonly children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" className={`size-full ${tone}`}>
      {children}
    </svg>
  );
}

const ALBUMS = [
  {
    href: "#seoul-forest",
    title: "서울숲 산책",
    meta: "사진 24장",
    photos: [
      <Photo key="path" tone="bg-linear-to-b from-amber-100 to-lime-300">
        <path d="M30 70 Q50 40 70 30" stroke="#fef3c7" strokeWidth="8" fill="none" />
        <circle cx="20" cy="30" r="14" fill="#65a30d" />
      </Photo>,
      <Photo key="pond" tone="bg-linear-to-b from-sky-200 to-emerald-200">
        <ellipse cx="50" cy="55" rx="40" ry="10" fill="#7dd3fc" />
        <circle cx="80" cy="30" r="16" fill="#16a34a" />
      </Photo>,
      <Photo key="trees" tone="bg-linear-to-b from-sky-200 to-emerald-300">
        <path
          d="M18 60 L30 22 L42 60Z M44 60 L58 14 L72 60Z M70 60 L80 32 L90 60Z"
          fill="#15803d"
        />
        <rect y="60" width="100" height="10" fill="#4d7c0f" />
      </Photo>,
    ],
  },
  {
    href: "#han-river",
    title: "한강 야경",
    meta: "사진 18장",
    photos: [
      <Photo key="moon" tone="bg-linear-to-b from-indigo-950 to-violet-800">
        <circle cx="72" cy="22" r="9" fill="#fef9c3" />
        <rect y="52" width="100" height="18" fill="#312e81" />
      </Photo>,
      <Photo key="bridge" tone="bg-linear-to-b from-slate-900 to-indigo-800">
        <path d="M0 44 Q25 24 50 44 Q75 24 100 44" stroke="#fbbf24" strokeWidth="2" fill="none" />
        <rect y="44" width="100" height="3" fill="#fbbf24" />
        <rect y="50" width="100" height="20" fill="#1e3a8a" />
      </Photo>,
      <Photo key="city" tone="bg-linear-to-b from-indigo-900 to-slate-800">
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
      </Photo>,
    ],
  },
] as const;

export function CardStackDemo() {
  const [opened, setOpened] = useState("");

  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {ALBUMS.map((album) => (
          <CardStack
            key={album.href}
            href={album.href}
            title={album.title}
            meta={album.meta}
            photos={album.photos}
            spreadLabel="펼치기"
            onOpen={() => setOpened(album.title)}
          />
        ))}
      </div>
      <p role="status" className="min-h-4 text-center text-xs text-slate-600">
        {opened ? `‘${opened}’ 앨범을 열었어요` : ""}
      </p>
    </div>
  );
}
