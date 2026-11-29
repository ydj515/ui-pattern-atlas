import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";

import { LanguageSwitcher } from "@/features/switch-language/ui/LanguageSwitcher";
import { LOCALE_STORAGE_KEY, LocaleProvider } from "@/shared/i18n/locale";

afterEach(() => {
  window.localStorage.clear();
});

describe("LanguageSwitcher", () => {
  it("stores the selected locale when a language link is clicked", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/patterns/toast?q=modal"]}>
        <LocaleProvider locale="en">
          <LanguageSwitcher />
        </LocaleProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Language: English" }));
    const koreanLink = screen.getByRole("link", { name: "한국어" });
    expect(koreanLink).toHaveAttribute("href", "/patterns/toast?q=modal");

    // Prevent jsdom navigation error while keeping the React onClick handler running.
    koreanLink.addEventListener("click", (event) => event.preventDefault());
    await user.click(koreanLink);

    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("ko");
  });
});
