import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const SECTIONS = [
  { label: "주문", path: "M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6" },
  { label: "상품", path: "M3 12V4h8l10 10-8 8ZM7.5 8.5h.01" },
  { label: "고객", path: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0" },
  { label: "정산", path: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

function Menu({
  title,
  links,
  motion,
  hidden = false,
}: {
  readonly title: string;
  readonly links: readonly string[];
  readonly motion: string;
  readonly hidden?: boolean;
}) {
  return (
    <div className={`thumb-anim ${motion} absolute inset-0`} style={hidden ? { opacity: 0 } : {}}>
      <p className="absolute top-[5px] left-[6px] text-[5.5px] font-semibold text-slate-500">
        {title}
      </p>
      {links.map((link, index) => (
        <p
          key={link}
          className="absolute left-[3px] h-[11px] w-[54px] px-[3px] text-[6px] leading-[11px] text-slate-700"
          style={{ top: 15 + index * 12 }}
        >
          {link}
        </p>
      ))}
    </div>
  );
}

/**
 * Same admin as TwoTierSidebarDemo: choose 상품 in the first column, the second column swaps
 * to 상품's pages, then choose 재고. Base frame is 상품 › 재고.
 */
export function TwoTierSidebarThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-two-tier-sidebar contents">
        <div className="absolute top-[6px] left-[8px] h-[100px] w-[160px] overflow-hidden rounded-md border border-slate-200 bg-slate-50">
          <div className="absolute inset-y-0 left-0 w-[28px] bg-slate-900">
            <span
              className="thumb-anim thumb-tsb-section absolute top-[3px] left-[2px] h-[20px] w-[24px] rounded-[4px] bg-slate-700"
              style={{ transform: "translateY(22px)" }}
            />
            {SECTIONS.map((section, index) => (
              <div
                key={section.label}
                className="absolute left-[2px] flex h-[20px] w-[24px] flex-col items-center justify-center gap-[1px] text-slate-300"
                style={{ top: 3 + index * 22 }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[8px] w-[8px]"
                >
                  <path d={section.path} />
                </svg>
                <p className="text-[5px] leading-none">{section.label}</p>
              </div>
            ))}
          </div>
          <div className="absolute inset-y-0 left-[28px] w-[60px] border-r border-slate-200 bg-white">
            <span
              className="thumb-anim thumb-tsb-page absolute top-[15px] left-[3px] h-[11px] w-[54px] rounded-[3px] bg-blue-50"
              style={{ transform: "translateY(12px)" }}
            />
            <Menu
              title="주문"
              links={["전체 주문", "배송 준비", "취소·반품"]}
              motion="thumb-tsb-orders"
              hidden
            />
            <Menu
              title="상품"
              links={["상품 목록", "재고", "카테고리"]}
              motion="thumb-tsb-products"
            />
          </div>
          <div className="absolute top-[8px] left-[96px] text-slate-900">
            <div className="thumb-anim thumb-tsb-main-orders absolute opacity-0">
              <p className="text-[5px] text-slate-500">주문</p>
              <p className="text-[7.5px] font-semibold whitespace-nowrap">전체 주문</p>
            </div>
            <div className="thumb-anim thumb-tsb-main-list absolute opacity-0">
              <p className="text-[5px] text-slate-500">상품</p>
              <p className="text-[7.5px] font-semibold whitespace-nowrap">상품 목록</p>
            </div>
            <div className="thumb-anim thumb-tsb-main-stock absolute">
              <p className="text-[5px] text-slate-500">상품</p>
              <p className="text-[7.5px] font-semibold whitespace-nowrap">재고</p>
            </div>
          </div>
        </div>
        <ThumbCursor motion="thumb-tsb-cursor" />
      </div>
    </ThumbStage>
  );
}
