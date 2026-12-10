import { Link } from "react-router";

import { CatalogBreadcrumb } from "@/entities/pattern/ui/CatalogBreadcrumb";
import { useMessages } from "@/shared/i18n/messages";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

/** Index of the "choosing by situation" guides: each one's name and the question it answers. */
export function GuidesPage() {
  const messages = useMessages();
  const t = messages.guides;
  return (
    <article className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${t.series} · UI Pattern Atlas`}</title>
      <CatalogBreadcrumb current={t.series} />
      <h1 className="mt-8 text-display font-semibold">{t.series}</h1>
      <p className="mt-3 max-w-prose text-body text-graphite">{t.intro}</p>
      <ul className="mt-8 divide-y divide-rule border-y border-rule">
        {GUIDES.map((guide) => {
          const copy = messages[guide.messages];
          return (
            <li key={guide.path}>
              <Link to={guide.path} className="group block py-5">
                <span className="block text-title font-medium underline decoration-transparent underline-offset-4 group-hover:decoration-ink">
                  {copy.entry}
                </span>
                <span className="mt-1 block text-body text-graphite">{copy.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
