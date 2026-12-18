import { ScrollLinkedZoom } from "@/shared/ui/patterns/scroll-linked-zoom/ScrollLinkedZoom";

function Poster() {
  return (
    <div
      role="img"
      aria-label="빛과 그림자 사진전 포스터"
      className="relative h-44 w-32 overflow-hidden rounded-lg bg-slate-900 shadow-md"
    >
      <svg viewBox="0 0 128 176" aria-hidden="true" className="absolute inset-0 size-full">
        <circle cx="84" cy="52" r="30" className="fill-amber-300" />
        <path d="M0 176 0 118 128 70v106Z" className="fill-slate-700" />
        <path d="M0 176 0 140 128 104v72Z" className="fill-slate-800" />
      </svg>
      <p className="absolute bottom-3 left-3 text-white">
        <b className="block text-sm leading-tight">빛과 그림자</b>
        <span className="text-[10px] text-slate-300">사진전 · 성수</span>
      </p>
    </div>
  );
}

export function ScrollLinkedZoomDemo() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      <ScrollLinkedZoom
        label="빛과 그림자 사진전"
        from={2.4}
        to={1}
        distance={240}
        height={288}
        stageHeight={208}
        after={
          <div className="bg-white px-4 pt-3 pb-5 text-sm">
            <h3 className="text-base font-semibold text-slate-900">빛과 그림자 사진전</h3>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
              <dt className="text-slate-500">기간</dt>
              <dd className="text-slate-900">12월 20일 – 2월 28일</dd>
              <dt className="text-slate-500">장소</dt>
              <dd className="text-slate-900">성수 아트홀 2층</dd>
              <dt className="text-slate-500">관람료</dt>
              <dd className="text-slate-900">15,000원</dd>
            </dl>
            <p className="mt-3 text-slate-600">
              작가 열두 명이 서울 골목에서 찍은 빛과 그림자를 모았습니다.
            </p>
          </div>
        }
      >
        <Poster />
      </ScrollLinkedZoom>
    </div>
  );
}
