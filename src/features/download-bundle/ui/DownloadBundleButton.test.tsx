import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import type { PatternSource } from "@/entities/pattern/model/pattern";
import { DownloadBundleButton } from "@/features/download-bundle/ui/DownloadBundleButton";
import { LocaleProvider, type Locale } from "@/shared/i18n/locale";
import { readZip } from "@/test/readZip";

const pattern = findPatternBySlug("dropdown-menu");
if (!pattern || pattern.kind === "concept") throw new Error("dropdown-menu has no files");
const { sources } = pattern;

function renderIn(locale: Locale, files: readonly PatternSource[] = sources) {
  render(
    <LocaleProvider locale={locale}>
      <DownloadBundleButton pattern={pattern!} sources={files} />
    </LocaleProvider>,
  );
}

/** Captures what would be downloaded: the blob and the file name on the clicked link. */
function watchDownloads() {
  const blobs: Blob[] = [];
  const names: string[] = [];
  URL.createObjectURL = vi.fn((blob: Blob) => {
    blobs.push(blob);
    return "blob:bundle";
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download);
  });
  return { blobs, names };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("DownloadBundleButton", () => {
  it("downloads the files and a README as one zip, and says what is inside", async () => {
    const user = userEvent.setup();
    const downloads = watchDownloads();
    renderIn("ko");
    const button = screen.getByRole("button", { name: "파일 묶음 받기" });
    expect(button).toHaveAccessibleDescription(
      "DropdownMenu.tsx, DropdownMenuDemo.tsx, README.md를 dropdown-menu.zip 하나로 받아요.",
    );
    await user.click(button);
    await vi.waitFor(() => expect(downloads.names).toEqual(["dropdown-menu.zip"]));
    const files = readZip(new Uint8Array(await downloads.blobs[0]!.arrayBuffer()));
    expect(files.map((file) => file.path)).toEqual([
      "dropdown-menu/DropdownMenu.tsx",
      "dropdown-menu/DropdownMenuDemo.tsx",
      "dropdown-menu/README.md",
    ]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("says so and downloads nothing when a file fails to load, then works on retry", async () => {
    const user = userEvent.setup();
    const downloads = watchDownloads();
    let online = false;
    const flaky: PatternSource[] = sources.map((source, index) =>
      index === 1
        ? { ...source, load: () => (online ? source.load() : Promise.reject(new Error("offline"))) }
        : source,
    );
    renderIn("en", flaky);
    const button = screen.getByRole("button", { name: "Download files" });
    expect(button).toHaveAccessibleDescription(
      "DropdownMenu.tsx, DropdownMenuDemo.tsx and README.md in one dropdown-menu.zip.",
    );
    await user.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't load the files, so nothing was downloaded. Try again, or copy the files that loaded from their tabs.",
    );
    expect(downloads.names).toEqual([]);

    online = true;
    await user.click(button);
    await vi.waitFor(() => expect(downloads.names).toEqual(["dropdown-menu.zip"]));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
