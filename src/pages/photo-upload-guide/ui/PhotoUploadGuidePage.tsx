import { useEffect, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import {
  MAX_PHOTOS,
  advanceUploads,
  countState,
  newPhoto,
  startUploads,
  type Network,
  type Photo,
} from "@/pages/photo-upload-guide/model/upload";

type Method = "submit" | "instant" | "background";
const METHODS: readonly Method[] = ["submit", "instant", "background"];
const NETWORKS: readonly Network[] = ["fast", "slow", "unstable"];

/** How often the uploads move on. */
const TICK_MS = 100;

// Catalog entries for what the demo uses: picking photos, their previews, the queue of uploads
// and its progress, the notice once it is posted.
const relatedSlugs = ["file-upload", "attachment-preview", "upload-queue", "progress-bar", "toast"];

/** Where the sale is: still being written, waiting on its photos, or in the list. */
type Phase = "editing" | "posting" | "posted";

export function PhotoUploadGuidePage() {
  const t = useMessages().uploadGuide;
  const [network, setNetwork] = useState<Network>("fast");
  const [method, setMethod] = useState<Method>("submit");
  const [photos, setPhotos] = useState<readonly Photo[]>([]);
  const [phase, setPhase] = useState<Phase>("editing");
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);

  const uploading = countState(photos, "uploading");
  const failed = countState(photos, "failed");
  const done = countState(photos, "done");

  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(
      () => setPhotos((current) => advanceUploads(current, network, TICK_MS)),
      TICK_MS,
    );
    return () => clearInterval(timer);
  }, [uploading, network]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  // Posting with "submit" waits for every photo; once they are all up, the sale is posted.
  useEffect(() => {
    if (phase !== "posting" || photos.length === 0 || done < photos.length) return;
    const timer = setTimeout(() => {
      setPhase("posted");
      showToast(t.posted);
    });
    return () => clearTimeout(timer);
  }, [phase, done, photos.length, t.posted]);

  function addPhoto() {
    const photo = newPhoto(photos.length);
    const next = [...photos, photo];
    setPhotos(method === "instant" ? startUploads(next, [photo.id]) : next);
  }

  function retry(ids?: readonly number[]) {
    setPhotos((current) => startUploads(current, ids));
  }

  function post() {
    if (method === "submit") {
      setPhase("posting");
      retry();
      return;
    }
    if (method === "background") retry();
    setPhase("posted");
    showToast(t.posted);
  }

  function restart() {
    setPhotos([]);
    setPhase("editing");
  }

  function reset() {
    setNetwork("fast");
    setMethod("submit");
    setToast(null);
    restart();
  }

  const choice: Method =
    network === "fast" ? "submit" : network === "slow" ? "background" : "instant";
  const failedIds = photos.filter((photo) => photo.state === "failed").map((photo) => photo.id);
  const canPost =
    phase === "editing" && photos.length > 0 && (method !== "instant" || done === photos.length);
  const postLabel =
    photos.length === 0
      ? t.postEmpty
      : method === "instant" && failed > 0
        ? t.postFailed
        : method === "instant" && uploading > 0
          ? t.postWaiting
          : t.post;

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions legend={t.conditions} summary={[t.summary[network]]}>
          <SegmentedCondition
            label={t.network}
            options={NETWORKS.map((value) => ({ value, label: t.networkOptions[value] }))}
            value={network}
            onChange={(value) => {
              setNetwork(value);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="upload-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full max-w-3xl flex-col gap-3 md:flex-row md:justify-center md:gap-6">
            <section
              aria-labelledby="upload-sell"
              className="relative flex flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] md:w-80"
            >
              <header className="flex min-h-12 items-center gap-2 border-b border-canvas-muted/15 px-4">
                <CloseIcon />
                <h2 id="upload-sell" className="text-body font-semibold">
                  {t.sell}
                </h2>
              </header>
              <div className="flex flex-1 flex-col gap-4 p-4">
                <div role="group" aria-label={t.photos}>
                  <ul className="flex gap-2">
                    <li>
                      <button
                        type="button"
                        onClick={addPhoto}
                        disabled={phase !== "editing" || photos.length >= MAX_PHOTOS}
                        className="grid size-14 place-content-center justify-items-center rounded-control border border-canvas-muted/30 text-caption text-canvas-muted hover:border-canvas-ink hover:text-canvas-ink disabled:hover:border-canvas-muted/30 disabled:hover:text-canvas-muted"
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                          <path
                            d="M4 8h3l2-2.5h6L17 8h3v11H4Z M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="sr-only">{t.addPhoto}</span>
                        <span className="tabular-nums">
                          {t.photoCount(photos.length, MAX_PHOTOS)}
                        </span>
                      </button>
                    </li>
                    {photos.map((photo) => (
                      <PhotoTile
                        key={photo.id}
                        photo={photo}
                        onRetry={method === "instant" ? () => retry([photo.id]) : undefined}
                      />
                    ))}
                  </ul>
                </div>
                <label className="grid gap-1.5 text-body-sm font-medium">
                  {t.titleLabel}
                  <input
                    readOnly
                    value={t.itemTitle}
                    className="min-h-11 rounded-control border border-canvas-muted/30 px-3 font-normal"
                  />
                </label>
                <label className="grid gap-1.5 text-body-sm font-medium">
                  {t.priceLabel}
                  <input
                    readOnly
                    value={t.price}
                    className="min-h-11 rounded-control border border-canvas-muted/30 px-3 font-normal tabular-nums"
                  />
                </label>
                <label className="grid gap-1.5 text-body-sm font-medium">
                  {t.description}
                  <textarea
                    rows={3}
                    placeholder={t.descriptionHint}
                    disabled={phase !== "editing"}
                    className="resize-none rounded-control border border-canvas-muted/30 px-3 py-2 font-normal placeholder:text-canvas-muted/80"
                  />
                </label>
              </div>
              <div className="border-t border-canvas-muted/15 p-4 md:mt-auto">
                <button
                  type="button"
                  onClick={post}
                  disabled={!canPost}
                  className="min-h-12 w-full rounded-control bg-canvas-market px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-market/90 disabled:bg-canvas-muted/20 disabled:text-canvas-muted"
                >
                  {postLabel}
                </button>
              </div>
              {phase === "posting" && (
                <div className="absolute inset-0 z-10 grid place-content-center gap-3 bg-canvas-raised/90 px-8 text-center">
                  {uploading > 0 ? (
                    <>
                      <p role="status" className="text-body-sm font-medium tabular-nums">
                        {t.progress(done, photos.length)}
                      </p>
                      <Bar value={(done + sumProgress(photos)) / photos.length} />
                    </>
                  ) : (
                    <>
                      <p role="alert" className="text-body-sm font-medium text-canvas-danger">
                        {t.blockedFailed(failed)}
                      </p>
                      <button
                        type="button"
                        onClick={() => retry()}
                        className="mx-auto min-h-11 rounded-control bg-canvas-market px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-market/90"
                      >
                        {t.retryAll}
                      </button>
                    </>
                  )}
                </div>
              )}
            </section>
            <section
              aria-labelledby="upload-mine"
              className="flex flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] md:w-72"
            >
              <header className="flex min-h-12 items-center gap-2 px-4">
                <BackIcon />
                <h2 id="upload-mine" className="text-body font-semibold">
                  {t.myItems}
                </h2>
              </header>
              <p
                aria-hidden="true"
                className="flex border-b border-canvas-muted/15 px-4 text-body-sm font-medium"
              >
                <span className="border-b-2 border-canvas-ink pb-2">{t.tabSelling}</span>
                <span className="ml-5 pb-2 text-canvas-muted">{t.tabSold}</span>
              </p>
              <ul aria-label={t.myItems} className="grid divide-y divide-canvas-muted/15 px-4">
                {phase === "posted" && (
                  <li className="flex gap-3 py-3">
                    <ChairPicture angle={0} className="size-16 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-sm">{t.itemTitle}</p>
                      <p className="text-body-sm font-semibold tabular-nums">{t.price}</p>
                      {uploading > 0 ? (
                        <div className="mt-1">
                          <p className="text-caption text-canvas-muted tabular-nums">
                            {t.progress(done, photos.length)}
                          </p>
                          <Bar value={(done + sumProgress(photos)) / photos.length} />
                        </div>
                      ) : failed > 0 ? (
                        <p className="mt-1 text-caption text-canvas-danger">
                          {t.listingFailed(failed)}{" "}
                          <button
                            type="button"
                            onClick={() => retry(failedIds)}
                            className="min-h-9 font-medium underline underline-offset-2"
                          >
                            {t.retryAll}
                          </button>
                        </p>
                      ) : (
                        <p className="mt-1 text-caption font-medium text-canvas-success">
                          {t.selling}
                        </p>
                      )}
                    </div>
                  </li>
                )}
                <li className="flex gap-3 py-3">
                  <LampPicture className="size-16 shrink-0" />
                  <div>
                    <p className="text-body-sm">{t.soldItem}</p>
                    <p className="text-body-sm font-semibold tabular-nums">{t.soldPrice}</p>
                    <p className="mt-1 text-caption text-canvas-muted">{t.sold}</p>
                  </div>
                </li>
              </ul>
            </section>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[choice]}
        reason={t.reasons[network]}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** Photos still to go count for nothing; ones going up count for what has gone up. */
function sumProgress(photos: readonly Photo[]) {
  return photos.reduce((sum, photo) => sum + (photo.state === "uploading" ? photo.progress : 0), 0);
}

function Bar({ value }: { readonly value: number }) {
  return (
    <span
      aria-hidden="true"
      className="mt-1 block h-1.5 overflow-hidden rounded-full bg-canvas-muted/20"
    >
      <span
        className="block h-full rounded-full bg-canvas-market transition-[width] duration-100 motion-reduce:transition-none"
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </span>
  );
}

function PhotoTile({ photo, onRetry }: { readonly photo: Photo; readonly onRetry?: () => void }) {
  const t = useMessages().uploadGuide;
  const name = t.photoName(photo.id + 1);
  const failed = photo.state === "failed";
  return (
    <li
      aria-label={`${name}, ${t.photoStates[photo.state]}`}
      className={`relative size-14 overflow-hidden rounded-control ${failed ? "ring-2 ring-canvas-danger" : ""}`}
    >
      <ChairPicture angle={photo.id} className="size-full" />
      {photo.state === "uploading" && (
        <span className="absolute inset-x-1 bottom-1">
          <Bar value={photo.progress} />
        </span>
      )}
      {failed && (
        <span className="absolute inset-0 grid place-items-center bg-canvas-raised/85 text-canvas-danger">
          {onRetry ? (
            <button
              type="button"
              aria-label={t.retryPhoto(photo.id + 1)}
              onClick={onRetry}
              className="grid size-full place-content-center justify-items-center text-caption font-medium"
            >
              <RetryIcon />
              {t.retry}
            </button>
          ) : (
            <RetryIcon />
          )}
        </span>
      )}
    </li>
  );
}

function RetryIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path
        d="M19 12a7 7 0 1 1-2.05-4.95M19 4.5v3.5h-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The chair for sale: front, side, back, a close-up of the wood, and folded. */
function ChairPicture({
  angle,
  className,
}: {
  readonly angle: number;
  readonly className: string;
}) {
  const wood = "fill-canvas-warning/35 stroke-canvas-warning";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={`rounded-control bg-canvas ${className}`}
    >
      <path d="M0 52h64v12H0Z" className="fill-canvas-muted/15" />
      <g strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        {angle === 0 && (
          <>
            <path d="M22 34V12h20v22" fill="none" className="stroke-canvas-warning" />
            <path d="M22 17h20M22 22h20" className="stroke-canvas-warning" />
            <path d="M18 34h28l-3 5H21Z" className={wood} />
            <path d="M21 39v14M43 39v14M26 39v10M38 39v10" className="stroke-canvas-warning" />
          </>
        )}
        {angle === 1 && (
          <>
            <path d="M24 10l3 24" className="stroke-canvas-warning" />
            <path d="M25 34h20v4H25Z" className={wood} />
            <path d="M27 38l-4 15M43 38l4 15M30 38l12 15" className="stroke-canvas-warning" />
          </>
        )}
        {angle === 2 && (
          <>
            <path d="M20 12h24v8H20Z" className={wood} />
            <path d="M22 20v33M42 20v33M22 36h20M22 36l20 10" className="stroke-canvas-warning" />
          </>
        )}
        {angle === 3 && (
          <>
            <path d="M4 14h56v32H4Z" className={wood} />
            <path
              d="M4 22c16-4 34 4 56-2M4 31c18-5 30 5 56-1M4 40c14-3 36 3 56-1"
              fill="none"
              className="stroke-canvas-warning"
              strokeWidth="1.2"
            />
          </>
        )}
        {angle === 4 && (
          <>
            <path d="M28 10v43M36 12v41" className="stroke-canvas-warning" />
            <path d="M27 30h10v4H27Z" className={wood} />
          </>
        )}
      </g>
    </svg>
  );
}

function LampPicture({ className }: { readonly className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={`rounded-control bg-canvas ${className}`}
    >
      <path d="M22 24h20l-5-12H27Z" className="fill-canvas-muted/40" />
      <path
        d="M32 24v26M24 50h16"
        className="stroke-canvas-ink"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="-ml-1 size-6">
      <path
        d="m7 7 10 10M17 7 7 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="-ml-1 size-6">
      <path
        d="m14.5 6-6 6 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
