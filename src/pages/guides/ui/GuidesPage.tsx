import { Navigate } from "react-router";

import { catalogCategoryHref, FLOWS_TAB } from "@/entities/pattern/catalog/roadmap";

/** The user flows are listed under their catalog tab; the old index address leads there. */
export function GuidesPage() {
  return <Navigate to={catalogCategoryHref(FLOWS_TAB)} replace />;
}
