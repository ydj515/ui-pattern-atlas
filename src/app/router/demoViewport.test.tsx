import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
import { LocaleProvider, type Locale } from "@/shared/i18n/locale";

function renderIn(locale: Locale, path: string) {
  const router = createMemoryRouter(routes, {
    basename: locale === "en" ? "/en" : "/",
    initialEntries: [locale === "en" ? `/en${path}` : path],
  });
  render(
    <LocaleProvider locale={locale}>
      <RouterProvider router={router} />
    </LocaleProvider>,
  );
  return router;
}

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  return loadCatalogText("en");
});

describe("demo screen sizes", () => {
  it("starts at the page's width and switches sizes from the keyboard", async () => {
    const user = userEvent.setup();
    renderIn("ko", "/patterns/modal-dialog");
    const sizes = within(screen.getByRole("group", { name: "미리보기 화면 크기" }));
    expect(sizes.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
      "mobile",
      "tablet",
      "desktop",
      "full",
    ]);
    expect(sizes.getByRole("radio", { name: "전체" })).toBeChecked();
    expect(sizes.getByText("페이지 너비에 맞춰 보는 중")).toBeInTheDocument();
    expect(screen.queryByTitle(/미리보기, \d+px 너비/)).toBeNull();

    sizes.getByRole("radio", { name: "모바일" }).focus();
    await user.keyboard(" ");
    expect(sizes.getByRole("radio", { name: "모바일" })).toBeChecked();
    let frame = screen.getByTitle("모달 다이얼로그 미리보기, 375px 너비");
    expect(frame.tagName).toBe("IFRAME");
    expect(frame).toHaveAttribute("src", "/demo/modal-dialog");
    expect(frame).toHaveStyle({ width: "375px" });
    expect(sizes.getByText("375px 너비로 보는 중")).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(sizes.getByRole("radio", { name: "태블릿" })).toBeChecked();
    frame = screen.getByTitle("모달 다이얼로그 미리보기, 768px 너비");
    expect(frame).toHaveStyle({ width: "768px" });
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTitle("모달 다이얼로그 미리보기, 1280px 너비")).toHaveStyle({
      width: "1280px",
    });
    await user.keyboard("{ArrowRight}");
    expect(sizes.getByRole("radio", { name: "전체" })).toBeChecked();
    expect(screen.queryByTitle(/미리보기, \d+px 너비/)).toBeNull();
  });

  it("reloads the frame on start over and keeps it while the code is shown", async () => {
    const user = userEvent.setup();
    renderIn("ko", "/patterns/modal-dialog");
    await user.click(screen.getByRole("radio", { name: "모바일" }));
    const frame = screen.getByTitle("모달 다이얼로그 미리보기, 375px 너비");

    await user.click(screen.getByRole("tab", { name: "코드" }));
    expect(screen.queryByRole("group", { name: "미리보기 화면 크기" })).toBeNull();
    await user.click(screen.getByRole("tab", { name: "미리보기" }));
    expect(screen.getByRole("radio", { name: "모바일" })).toBeChecked();
    // Showing the code keeps the frame, so the demo keeps its state.
    expect(screen.getByTitle("모달 다이얼로그 미리보기, 375px 너비")).toBe(frame);

    await user.click(screen.getByRole("button", { name: "처음부터" }));
    const reloaded = screen.getByTitle("모달 다이얼로그 미리보기, 375px 너비");
    expect(reloaded).not.toBe(frame);
    expect(reloaded).toHaveAttribute("src", "/demo/modal-dialog");
  });

  it("opens the demo alone, without the site's header, footer or reset button", async () => {
    const router = renderIn("ko", "/demo/modal-dialog");
    expect(await screen.findByRole("button", { name: "삭제하기" })).toBeInTheDocument();
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.queryByRole("button", { name: "처음부터" })).toBeNull();
    await act(() => router.navigate("/demo/no-such-pattern"));
    expect(screen.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeInTheDocument();
  });

  it("labels the sizes in English and frames the English demo address", async () => {
    const user = userEvent.setup();
    renderIn("en", "/patterns/modal-dialog");
    const sizes = within(screen.getByRole("group", { name: "Preview screen size" }));
    expect(sizes.getAllByRole("radio").map((radio) => radio.closest("label")?.textContent)).toEqual(
      ["Mobile", "Tablet", "Desktop", "Full"],
    );
    await user.click(sizes.getByRole("radio", { name: "Tablet" }));
    expect(sizes.getByText("Showing 768px wide")).toBeInTheDocument();
    expect(screen.getByTitle("Modal Dialog preview, 768px wide")).toHaveAttribute(
      "src",
      "/en/demo/modal-dialog",
    );
  });
});
