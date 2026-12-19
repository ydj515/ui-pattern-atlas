import { useState } from "react";

import type { Pattern, PatternSource } from "@/entities/pattern/model/pattern";
import { bundleBlob, buildPatternBundle } from "@/features/download-bundle/model/patternBundle";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";

type BundleStatus = "idle" | "preparing" | "failed";

/** Hands a file to the browser's download, then lets go of it. */
function saveFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers start the download after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Downloads a pattern's implementation files and a README as one `<slug>.zip`, under a
 * `<slug>/` folder. If a file cannot be loaded nothing is downloaded and it says so; the files
 * that did load can still be copied from their tabs.
 */
export function DownloadBundleButton({
  pattern,
  sources,
}: {
  readonly pattern: Pick<Pattern, "slug" | "name" | "nameKo" | "summary">;
  readonly sources: readonly PatternSource[];
}) {
  const locale = useLocale();
  const messages = useMessages();
  const [status, setStatus] = useState<BundleStatus>("idle");

  async function download() {
    if (status === "preparing") return;
    setStatus("preparing");
    try {
      const pageUrl = window.location.href.split(/[?#]/)[0] ?? window.location.href;
      const bundle = await buildPatternBundle(pattern, sources, locale, pageUrl);
      saveFile(bundleBlob(bundle), bundle.fileName);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={download}
        aria-busy={status === "preparing"}
        aria-describedby={`${pattern.slug}-bundle-files`}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-rule px-3 text-caption text-ink hover:bg-field aria-busy:opacity-60"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M10 3a1 1 0 0 1 1 1v7.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 1.4-1.4L9 11.6V4a1 1 0 0 1 1-1ZM4 15a1 1 0 0 1 1 1h10a1 1 0 1 1 2 0 1 1 0 0 1-1 1H4a1 1 0 0 1-1-1 1 1 0 0 1 1-1Z" />
        </svg>
        {status === "preparing" ? messages.bundle.preparing : messages.bundle.download}
      </button>
      <span id={`${pattern.slug}-bundle-files`} className="text-caption text-graphite">
        {messages.bundle.contents(
          sources.map((source) => source.fileName).join(", "),
          `${pattern.slug}.zip`,
        )}
      </span>
      {status === "failed" ? (
        <span role="alert" className="w-full text-caption text-ink">
          {messages.bundle.failed}
        </span>
      ) : null}
    </div>
  );
}
