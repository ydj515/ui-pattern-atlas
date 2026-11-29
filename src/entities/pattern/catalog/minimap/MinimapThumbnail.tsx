import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// The demo's canvas at its starting zoom (0.6) and half size: canvas px × 0.3.
const NODES = [
  { label: "장바구니", x: 40, y: 60, width: 120 },
  { label: "주문서", x: 220, y: 60, width: 120 },
  { label: "결제", x: 400, y: 60, width: 120 },
  { label: "완료", x: 580, y: 60, width: 120 },
  { label: "환불 처리", x: 520, y: 400, width: 140 },
];
const K = 0.3;
const MINI = 60 / 900;

/**
 * Same flow as MinimapDemo: drag the minimap rectangle to the bottom-right corner so the
 * view pans to 환불 처리, then press + and the rectangle shrinks as the view zooms in.
 * Base frame (motion off): the starting view.
 */
export function MinimapThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-mini absolute inset-0">
        <div className="absolute top-[6px] left-[8px] h-[100px] w-[160px] overflow-hidden rounded-md border border-slate-200 bg-slate-50">
          <div className="thumb-anim thumb-mini-canvas absolute top-0 left-0 origin-top-left">
            <svg className="absolute top-0 left-0 overflow-visible" width={270} height={168}>
              {NODES.slice(1).map((node, index) => {
                const from = NODES[index]!;
                return (
                  <line
                    key={node.label}
                    x1={(from.x + from.width / 2) * K}
                    y1={(from.y + 22) * K}
                    x2={(node.x + node.width / 2) * K}
                    y2={(node.y + 22) * K}
                    className="stroke-slate-300"
                    strokeWidth={1}
                  />
                );
              })}
            </svg>
            {NODES.map((node) => (
              <span
                key={node.label}
                className="absolute grid h-[13.2px] place-items-center rounded-[2px] border border-slate-300 bg-white text-[6px] font-medium text-slate-800"
                style={{ left: node.x * K, top: node.y * K, width: node.width * K }}
              >
                {node.label}
              </span>
            ))}
          </div>

          <span className="absolute top-[4px] right-[4px] flex w-[14px] flex-col rounded-[2px] border border-slate-200 bg-white text-center text-[7px] leading-[13px] text-slate-700">
            <span>+</span>
            <span className="border-t border-slate-200">−</span>
          </span>

          <div className="absolute right-[4px] bottom-[4px] h-[37.3px] w-[60px] rounded-[2px] border border-slate-300 bg-white/90">
            {NODES.map((node) => (
              <span
                key={node.label}
                className="absolute h-[2.9px] rounded-[0.5px] bg-slate-300"
                style={{ left: node.x * MINI, top: node.y * MINI, width: node.width * MINI }}
              />
            ))}
            <span className="thumb-anim thumb-mini-rect absolute top-0 left-0 h-[22.2px] w-[35.6px] origin-top-left border border-blue-600 bg-blue-500/10" />
          </div>
        </div>
        <ThumbCursor motion="thumb-mini-cursor" />
      </div>
    </ThumbStage>
  );
}
