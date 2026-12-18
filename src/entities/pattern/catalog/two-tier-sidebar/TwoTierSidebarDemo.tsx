import { useState } from "react";

import {
  TwoTierSidebar,
  type TierSection,
} from "@/shared/ui/patterns/two-tier-sidebar/TwoTierSidebar";

const icon = (path: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-full"
  >
    <path d={path} />
  </svg>
);

const SECTIONS: readonly TierSection[] = [
  {
    id: "orders",
    label: "주문",
    icon: icon("M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6"),
    links: [
      { href: "#orders", label: "전체 주문" },
      { href: "#shipping", label: "배송 준비" },
      { href: "#returns", label: "취소·반품" },
    ],
  },
  {
    id: "products",
    label: "상품",
    icon: icon("M3 12V4h8l10 10-8 8ZM7.5 8.5h.01"),
    links: [
      { href: "#products", label: "상품 목록" },
      { href: "#stock", label: "재고" },
      { href: "#categories", label: "카테고리" },
    ],
  },
  {
    id: "customers",
    label: "고객",
    icon: icon("M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0"),
    links: [
      { href: "#members", label: "회원" },
      { href: "#inquiries", label: "문의" },
      { href: "#reviews", label: "리뷰" },
    ],
  },
  {
    id: "settlement",
    label: "정산",
    icon: icon("M4 20V10M10 20V4M16 20v-7M22 20H2"),
    links: [
      { href: "#payouts", label: "정산 내역" },
      { href: "#invoices", label: "세금계산서" },
    ],
  },
];

export function TwoTierSidebarDemo() {
  const [current, setCurrent] = useState("#orders");
  const section = SECTIONS.find((item) => item.links.some((link) => link.href === current));
  const page = section?.links.find((link) => link.href === current);

  return (
    <div className="flex h-72 w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <TwoTierSidebar
        label="가게 관리"
        sections={SECTIONS}
        current={current}
        onNavigate={setCurrent}
      />
      <main className="min-w-0 flex-1 p-4">
        <p className="text-xs text-slate-500">{section?.label}</p>
        <h3 className="mt-0.5 text-base font-semibold text-slate-900">{page?.label}</h3>
      </main>
    </div>
  );
}
