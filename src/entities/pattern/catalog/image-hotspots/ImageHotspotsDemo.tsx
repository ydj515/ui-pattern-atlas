import { ImageHotspots } from "@/shared/ui/patterns/image-hotspots/ImageHotspots";
export function ImageHotspotsDemo() {
  return (
    <section className="w-full max-w-xs space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        카메라 살펴보기
      </h3>
      <ImageHotspots
        image={
          <svg
            aria-label="카메라 정면"
            role="img"
            className="w-full bg-stone-100"
            viewBox="0 0 240 110"
          >
            <ellipse cx="121" cy="100" rx="83" ry="4" fill="#d6d3d1" />
            <rect x="28" y="28" width="184" height="72" rx="9" fill="#334155" />
            <rect x="42" y="19" width="36" height="12" rx="3" fill="#475569" />
            <path d="M96 30l9-16h32l9 16" fill="#334155" />
            <path d="M29 43h181v6H29z" fill="#64748b" />
            <rect x="169" y="34" width="27" height="12" rx="3" fill="#94a3b8" />
            <circle cx="121" cy="64" r="33" fill="#0f172a" />
            <circle cx="121" cy="64" r="29" fill="#94a3b8" />
            <circle cx="121" cy="64" r="22" fill="#0f172a" />
            <circle cx="121" cy="64" r="15" fill="#164e63" />
            <circle cx="121" cy="64" r="9" fill="#0f172a" />
            <circle cx="115" cy="59" r="4" fill="#a5f3fc" />
          </svg>
        }
        points={[
          { x: 57, y: 64, label: "렌즈", detail: "렌즈 · 초점 거리 35mm" },
          { x: 25, y: 23, label: "다이얼", detail: "다이얼 · 촬영 모드 선택" },
        ]}
      />
    </section>
  );
}
