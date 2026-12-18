import type { ReactNode } from "react";

export interface TierLink {
  readonly href: string;
  readonly label: string;
}

export interface TierSection {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** The section opens on its first link. */
  readonly links: readonly [TierLink, ...TierLink[]];
}

export interface TwoTierSidebarProps {
  /** Name of the first column, e.g. "주요 메뉴". */
  readonly label: string;
  readonly sections: readonly TierSection[];
  /** href of the current page. */
  readonly current: string;
  readonly onNavigate: (href: string) => void;
}

/**
 * Sidebar in two columns. The narrow first column lists the top-level sections as icons
 * with short labels; choosing one opens its first page, and the second column lists the
 * pages of the section that holds the current page. The current section has
 * aria-current="true" and the current page aria-current="page".
 */
export function TwoTierSidebar({ label, sections, current, onNavigate }: TwoTierSidebarProps) {
  const active =
    sections.find((section) => section.links.some((link) => link.href === current)) ?? sections[0];

  const follow = (href: string) => (event: { preventDefault: () => void }) => {
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="flex h-full shrink-0">
      <nav
        aria-label={label}
        className="w-16 shrink-0 border-r border-slate-800 bg-slate-900 p-1.5"
      >
        <ul className="space-y-1">
          {sections.map((section) => {
            const isActive = section === active;
            return (
              <li key={section.id}>
                <a
                  href={section.links[0].href}
                  aria-current={isActive ? "true" : undefined}
                  onClick={follow(section.links[0].href)}
                  className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 ${isActive ? "bg-slate-700 font-medium text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                >
                  <span aria-hidden="true" className="size-5">
                    {section.icon}
                  </span>
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      {active && (
        <nav
          aria-label={active.label}
          className="w-36 shrink-0 border-r border-slate-200 bg-white p-2"
        >
          <p className="px-2 pt-1 pb-2 text-xs font-semibold text-slate-500">{active.label}</p>
          <ul className="space-y-0.5">
            {active.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.href === current ? "page" : undefined}
                  onClick={follow(link.href)}
                  className="block rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 aria-[current=page]:bg-blue-50 aria-[current=page]:font-medium aria-[current=page]:text-blue-700"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
