import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

function renderAt(path: string) {
  render(
    <LocaleProvider locale="ko">
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </LocaleProvider>,
  );
}

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describe("downloading a pattern's files", () => {
  it("sits in the code tab beside the per-file copy buttons", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
    renderAt("/patterns/dropdown-menu#implementation");
    const panel = await screen.findByRole("tabpanel", { name: "코드" });
    expect(within(panel).getByRole("button", { name: "파일 묶음 받기" })).toBeVisible();
    const copy = await within(panel).findByRole("button", { name: "DropdownMenu.tsx 코드 복사" });
    await user.click(copy);
    expect(navigator.clipboard.writeText).toHaveBeenCalledOnce();
  });

  it("is not offered for a concept without component files", async () => {
    renderAt("/patterns/ab-test");
    expect(await screen.findByRole("heading", { level: 1 })).toBeVisible();
    expect(screen.queryByRole("tab", { name: "코드" })).toBeNull();
    expect(screen.queryByRole("button", { name: "파일 묶음 받기" })).toBeNull();
  });
});
