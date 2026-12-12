import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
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
  PICTURE_ACCEPT,
  advanceUploads,
  countState,
  fileProblem,
  movePhoto,
  newPhoto,
  startUploads,
  type Network,
  type Photo,
} from "@/pages/photo-upload-guide/model/upload";

type Method = (typeof GUIDE_RULES.uploadGuide.methods)[number];
const METHODS = GUIDE_RULES.uploadGuide.methods;
const NETWORKS: readonly Network[] = ["fast", "slow", "unstable"];

/** How often the uploads move on. */
const TICK_MS = 100;

// Catalog entries for what the demo uses: picking photos, their previews, the queue of uploads
// and its progress, the notice once it is posted.
const relatedSlugs = GUIDE_RULES.uploadGuide.related;

/** Where the sale is: still being written, waiting on its photos, or in the list. */
type Phase = "editing" | "posting" | "posted";

/** The longest title and description the listing takes, and the highest price it shows. */
const TITLE_MAX = 40;
const DESCRIPTION_MAX = 1000;
const PRICE_DIGITS = 9;
const START_PRICE = "25000";

type Category = "furniture" | "kitchen" | "digital" | "other";
const CATEGORIES: readonly Category[] = ["furniture", "kitchen", "digital", "other"];

/** The album the picker shows: five photos of the chair, the lamp, and a video. */
const ALBUM = [0, 1, 2, 3, 4, 5];
const LAMP = 5;

/** What is written so far, as a draft keeps it. */
interface Draft {
  readonly title: string;
  readonly priceText: string;
  readonly giveaway: boolean;
  readonly offers: boolean;
  readonly description: string;
  readonly category: Category;
  readonly photos: readonly Photo[];
}

/** The sale as it was posted; it stays, with its uploads, after the form closes. */
interface Listing {
  readonly id: number;
  readonly title: string;
  readonly category: Category;
  readonly price: string;
  readonly offers: boolean;
  readonly photos: readonly Photo[];
}

export function PhotoUploadGuidePage() {
  const t = useMessages().uploadGuide;
  const [network, setNetwork] = useState<Network>("fast");
  const [method, setMethod] = useState<Method>("submit");
  const [photos, setPhotos] = useState<readonly Photo[]>([]);
  const [phase, setPhase] = useState<Phase>("editing");
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  // Each photo keeps its own number, so removing one does not rename the rest.
  const [nextId, setNextId] = useState(0);
  const [title, setTitle] = useState(t.itemTitle);
  const [priceText, setPriceText] = useState(START_PRICE);
  const [giveaway, setGiveaway] = useState(false);
  const [offers, setOffers] = useState(false);
  const [description, setDescription] = useState("");
  const [tried, setTried] = useState(false);
  const [category, setCategory] = useState<Category>("furniture");
  const [picking, setPicking] = useState(false);
  const [photoError, setPhotoError] = useState("");
  // The photo chosen to move, and what the last move did, for screen readers.
  const [chosen, setChosen] = useState<number | null>(null);
  const [moved, setMoved] = useState("");
  // A draft kept for later, whether the form is closed, and the question on closing it.
  const [draft, setDraft] = useState<Draft | null>(null);
  const [closed, setClosed] = useState(false);
  // Posted sales, newest first; each keeps its own uploads.
  const [listings, setListings] = useState<readonly Listing[]>([]);
  const [askingClose, setAskingClose] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const writeButton = useRef<HTMLButtonElement>(null);
  const current: Draft = { title, priceText, giveaway, offers, description, category, photos };
  const blank: Draft = {
    title: t.itemTitle,
    priceText: START_PRICE,
    giveaway: false,
    offers: false,
    description: "",
    category: "furniture",
    photos: [],
  };
  const base = draft ?? blank;
  const dirty =
    phase === "editing" &&
    (Object.keys(blank) as (keyof Draft)[]).some((key) =>
      key === "photos"
        ? photos.map((photo) => photo.id).join() !== base.photos.map((photo) => photo.id).join()
        : current[key] !== base[key],
    );
  const titleMissing = title.trim() === "";
  const priceMissing = !giveaway && priceText === "";

  const uploading = countState(photos, "uploading");
  const failed = countState(photos, "failed");
  const done = countState(photos, "done");
  // Once posted, the form shows the listing's photos; closing the form leaves the listing.
  const shown = phase === "posted" && listings[0] ? listings[0].photos : photos;
  // While the picker or the close question is open, everything behind it is out of reach.
  const covered = picking || askingClose;
  const listedUploading = listings.reduce(
    (sum, listing) => sum + countState(listing.photos, "uploading"),
    0,
  );

  useEffect(() => {
    if (!uploading && !listedUploading) return;
    const timer = setInterval(() => {
      setPhotos((current) => advanceUploads(current, network, TICK_MS));
      setListings((current) =>
        current.map((listing) => ({
          ...listing,
          photos: advanceUploads(listing.photos, network, TICK_MS),
        })),
      );
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [uploading, listedUploading, network]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  // Device pictures are shown through addresses made for them; an address is let go once no
  // photo in the form, the saved draft or the posted sale uses it, and all of them on leaving.
  const pictureUrls = useRef(new Set<string>());
  useEffect(() => {
    const used = new Set(
      [...photos, ...(draft?.photos ?? []), ...listings.flatMap((listing) => listing.photos)].map(
        (photo) => photo.src,
      ),
    );
    for (const src of pictureUrls.current) {
      if (used.has(src)) continue;
      URL.revokeObjectURL(src);
      pictureUrls.current.delete(src);
    }
  }, [photos, draft, listings]);
  useEffect(() => {
    const urls = pictureUrls.current;
    return () => urls.forEach((src) => URL.revokeObjectURL(src));
  }, []);

  // Posting with "submit" waits for every photo; once they are all up, the sale is posted.
  useEffect(() => {
    if (phase !== "posting" || photos.length === 0 || done < photos.length) return;
    const timer = setTimeout(() => {
      addListing(photos);
      setDraft(null);
      setPhase("posted");
      showToast(t.posted);
    });
    return () => clearTimeout(timer);
  });

  /** Adds the picked photos in the order picked; "instant" starts each one at once. */
  function addPhotos(picked: readonly { readonly picture?: number; readonly src?: string }[]) {
    const added = picked.map((item, at) => newPhoto(nextId + at, item.picture, item.src));
    const next = [...photos, ...added];
    setNextId(nextId + added.length);
    setPhotos(
      method === "instant"
        ? startUploads(
            next,
            added.map((photo) => photo.id),
          )
        : next,
    );
    closePicker();
  }

  /** Files from the device: pictures up to 10 MB, as many as there is room for. */
  function addFiles(files: readonly File[]) {
    const room = MAX_PHOTOS - photos.length;
    const good = files.filter((file) => fileProblem(file) === null);
    // Every reason a file was left out is said, once each.
    const notPicture = files.find((file) => fileProblem(file) === "type");
    const tooBig = files.find((file) => fileProblem(file) === "size");
    const problems = [
      notPicture && t.notImage(notPicture.name),
      tooBig && t.tooBig(tooBig.name),
      good.length > room && t.tooMany(MAX_PHOTOS),
    ].filter(Boolean);
    setPhotoError(problems.join(" "));
    const canShow = typeof URL.createObjectURL === "function";
    addPhotos(
      good.slice(0, room).map((file) => {
        if (!canShow) return {};
        const src = URL.createObjectURL(file);
        pictureUrls.current.add(src);
        return { src };
      }),
    );
  }

  function closePicker() {
    setPicking(false);
    // Only when the picker has not opened again in the meantime.
    requestAnimationFrame(() => {
      if (document.getElementById("upload-picker-title")) return;
      // With every photo slot taken the add button is off, so the first photo takes the focus.
      const add = form.current?.querySelector<HTMLButtonElement>("[data-add]");
      const next = add && !add.disabled ? add : form.current?.querySelector("[data-remove]");
      (next instanceof HTMLElement ? next : closeButton.current)?.focus();
    });
  }

  /** Keeps writing; the focus goes back to the close button once the form is in reach again. */
  function stayInForm() {
    setAskingClose(false);
    requestAnimationFrame(() => closeButton.current?.focus());
  }

  /** Moves the chosen photo; the first place makes it the cover. */
  function moveChosen(to: number) {
    const from = photos.findIndex((photo) => photo.id === chosen);
    if (from < 0) return;
    const next = movePhoto(photos, from, to);
    setPhotos(next);
    const at = next.findIndex((photo) => photo.id === chosen);
    setMoved(at === 0 ? t.madeCover : t.movedTo(at + 1));
  }

  /** Takes a photo out, stopping its upload; the next one becomes the cover if it was first. */
  function removePhoto(id: number, index: number) {
    if (chosen === id) setChosen(null);
    setPhotos((current) => current.filter((photo) => photo.id !== id));
    requestAnimationFrame(() => {
      const buttons = form.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
      const next = buttons?.[Math.min(index, buttons.length - 1)];
      (next ?? form.current?.querySelector<HTMLButtonElement>("[data-add]"))?.focus();
    });
  }

  function retry(ids?: readonly number[]) {
    setPhotos((current) => startUploads(current, ids));
  }

  /** Starts the failed photos of one posted sale again. */
  function retryListing(id: number) {
    setListings((current) =>
      current.map((listing) =>
        listing.id === id
          ? {
              ...listing,
              photos: startUploads(
                listing.photos,
                listing.photos.filter((photo) => photo.state === "failed").map((photo) => photo.id),
              ),
            }
          : listing,
      ),
    );
  }

  /** Posts the form as a new sale above the ones posted before. */
  function addListing(from: readonly Photo[]) {
    setListings((current) => [
      {
        id: (current[0]?.id ?? 0) + 1,
        title: title.trim(),
        category,
        price: priceShown,
        offers,
        photos: from,
      },
      ...current,
    ]);
  }

  function post() {
    setTried(true);
    if (titleMissing || priceMissing) {
      form.current
        ?.querySelector<HTMLInputElement>(`[name="${titleMissing ? "title" : "price"}"]`)
        ?.focus();
      return;
    }
    if (method === "submit") {
      setPhase("posting");
      retry();
      return;
    }
    addListing(method === "background" ? startUploads(photos) : photos);
    setDraft(null);
    setPhase("posted");
    showToast(t.posted);
  }

  function fill(from: Draft) {
    setTitle(from.title);
    setPriceText(from.priceText);
    setGiveaway(from.giveaway);
    setOffers(from.offers);
    setDescription(from.description);
    setCategory(from.category);
    setPhotos(from.photos);
  }

  function saveDraft() {
    // A draft keeps the photos, but uploads start again when it is opened.
    setDraft({
      ...current,
      photos: photos.map((photo) =>
        photo.state === "done" ? photo : { ...photo, state: "queued", progress: 0 },
      ),
    });
    showToast(t.draftSaved);
  }

  function tryClose() {
    if (dirty) setAskingClose(true);
    else closeForm();
  }

  function closeForm(keep = false) {
    if (keep) saveDraft();
    setAskingClose(false);
    setClosed(true);
    setPicking(false);
    setChosen(null);
    setPhotoError("");
    setTried(false);
    setPhase("editing");
    fill(blank);
    requestAnimationFrame(() => writeButton.current?.focus());
  }

  /** Opens the form again, with the draft if there is one. */
  function write() {
    setClosed(false);
    if (draft) {
      fill(draft);
      const waiting = draft.photos
        .filter((photo) => photo.state !== "done")
        .map((photo) => photo.id);
      if (method === "instant" && waiting.length) setPhotos(startUploads(draft.photos, waiting));
      showToast(t.draftLoaded);
    }
    requestAnimationFrame(() => closeButton.current?.focus());
  }

  function restart() {
    setPhotos([]);
    setPhase("editing");
    setNextId(0);
    setTried(false);
    setPicking(false);
    setPhotoError("");
    setChosen(null);
    setMoved("");
    setDraft(null);
    setClosed(false);
    setAskingClose(false);
    setListings([]);
  }

  function reset() {
    setNetwork("fast");
    setMethod("submit");
    setToast(null);
    setTitle(t.itemTitle);
    setPriceText(START_PRICE);
    setGiveaway(false);
    setOffers(false);
    setDescription("");
    setCategory("furniture");
    restart();
  }

  const priceShown = giveaway ? t.giveaway : t.won(Number(priceText));
  const chosenIndex = photos.findIndex((photo) => photo.id === chosen);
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

  const facts = { network };
  const recommendation = recommend(GUIDE_RULES.uploadGuide, facts);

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
              if (value === network) return;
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
              <header
                inert={covered}
                className="flex min-h-12 items-center gap-1 border-b border-canvas-muted/15 px-2"
              >
                {!closed && (
                  <button
                    ref={closeButton}
                    type="button"
                    aria-label={t.closeForm}
                    disabled={phase === "posting"}
                    onClick={() => (phase === "posted" ? closeForm() : tryClose())}
                    className="grid size-10 place-items-center rounded-control hover:bg-canvas disabled:text-canvas-muted/50"
                  >
                    <CloseIcon />
                  </button>
                )}
                <h2
                  id="upload-sell"
                  className={`flex-1 text-body font-semibold ${closed ? "px-2" : ""}`}
                >
                  {t.sell}
                </h2>
                {!closed && phase === "editing" && (
                  <button
                    type="button"
                    disabled={!dirty}
                    onClick={saveDraft}
                    className="min-h-10 rounded-control px-2 text-body-sm font-medium hover:bg-canvas disabled:text-canvas-muted/60 disabled:hover:bg-transparent"
                  >
                    {t.saveDraft}
                  </button>
                )}
              </header>
              {closed ? (
                <div
                  inert={covered}
                  className="grid flex-1 content-center justify-items-center gap-2 px-6 py-12 text-center"
                >
                  <p className="text-body-sm font-medium">{t.closedTitle}</p>
                  <p className="text-caption text-canvas-muted">
                    {draft ? t.draftWaiting : t.closedBody}
                  </p>
                  <button
                    ref={writeButton}
                    type="button"
                    onClick={write}
                    className="mt-2 min-h-11 rounded-control bg-canvas-market px-5 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-market/90"
                  >
                    {draft ? t.continueDraft : t.write}
                  </button>
                </div>
              ) : (
                <>
                  <div
                    ref={form}
                    inert={covered}
                    className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 max-md:max-h-96"
                  >
                    <div role="group" aria-label={t.photos}>
                      <ul className="-mx-1 -mt-2 flex gap-2 overflow-x-auto px-1 pt-2 pr-2">
                        <li className="shrink-0">
                          <button
                            type="button"
                            data-add
                            onClick={() => {
                              setPhotoError("");
                              setPicking(true);
                            }}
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
                        {shown.map((photo, index) => (
                          <PhotoTile
                            key={photo.id}
                            photo={photo}
                            index={index}
                            chosen={chosen === photo.id}
                            onChoose={
                              phase === "editing" && photos.length > 1
                                ? () => {
                                    setMoved("");
                                    setChosen(chosen === photo.id ? null : photo.id);
                                  }
                                : undefined
                            }
                            onRetry={method === "instant" ? () => retry([photo.id]) : undefined}
                            onRemove={
                              phase === "editing" ? () => removePhoto(photo.id, index) : undefined
                            }
                          />
                        ))}
                      </ul>
                      {chosenIndex >= 0 && phase === "editing" && (
                        <div
                          role="toolbar"
                          aria-label={t.photoTools(chosenIndex + 1)}
                          className="mt-2 flex flex-wrap gap-1 text-caption"
                        >
                          {[
                            { label: t.moveEarlier, to: chosenIndex - 1, off: chosenIndex === 0 },
                            {
                              label: t.moveLater,
                              to: chosenIndex + 1,
                              off: chosenIndex === photos.length - 1,
                            },
                            { label: t.makeCover, to: 0, off: chosenIndex === 0 },
                          ].map((action) => (
                            <button
                              key={action.label}
                              type="button"
                              disabled={action.off}
                              onClick={() => moveChosen(action.to)}
                              className="min-h-9 rounded-control bg-canvas px-3 font-medium hover:bg-canvas-muted/20 disabled:text-canvas-muted/50 disabled:hover:bg-canvas"
                            >
                              {action.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setChosen(null)}
                            className="min-h-9 rounded-control px-3 font-medium text-canvas-muted hover:bg-canvas"
                          >
                            {t.doneMoving}
                          </button>
                        </div>
                      )}
                      <p aria-live="polite" className="sr-only">
                        {moved}
                      </p>
                      {photoError && (
                        <p role="alert" className="mt-2 text-caption text-canvas-danger">
                          {photoError}
                        </p>
                      )}
                    </div>
                    <label className="grid gap-1.5 text-body-sm font-medium">
                      {t.categoryLabel}
                      <select
                        value={category}
                        disabled={phase !== "editing"}
                        onChange={(event) => setCategory(event.target.value as Category)}
                        className="min-h-11 rounded-control border border-canvas-muted/30 bg-canvas-raised px-2 font-normal"
                      >
                        {CATEGORIES.map((item) => (
                          <option key={item} value={item}>
                            {t.categories[item]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="grid gap-1">
                      <label className="grid gap-1.5 text-body-sm font-medium">
                        {t.titleLabel}
                        <input
                          name="title"
                          value={title}
                          maxLength={TITLE_MAX}
                          disabled={phase !== "editing"}
                          aria-invalid={tried && titleMissing ? true : undefined}
                          aria-describedby="upload-title-error"
                          onChange={(event) => setTitle(event.target.value)}
                          className="min-h-11 rounded-control border border-canvas-muted/30 px-3 font-normal aria-invalid:border-canvas-danger"
                        />
                      </label>
                      <p
                        id="upload-title-error"
                        className="text-caption text-canvas-danger empty:hidden"
                      >
                        {tried && titleMissing ? t.titleMissing : ""}
                      </p>
                    </div>
                    <div className="grid gap-1">
                      <div className="flex items-center justify-between">
                        <label htmlFor="upload-price" className="text-body-sm font-medium">
                          {t.priceLabel}
                        </label>
                        <label className="flex min-h-9 items-center gap-1.5 text-caption">
                          <input
                            type="checkbox"
                            checked={giveaway}
                            disabled={phase !== "editing"}
                            onChange={(event) => {
                              setGiveaway(event.target.checked);
                              if (event.target.checked) setOffers(false);
                            }}
                            className="size-4 accent-canvas-market"
                          />
                          {t.giveawayLabel}
                        </label>
                      </div>
                      <div className="relative">
                        <input
                          id="upload-price"
                          name="price"
                          inputMode="numeric"
                          autoComplete="off"
                          value={
                            giveaway || priceText === ""
                              ? ""
                              : Number(priceText).toLocaleString("en-US")
                          }
                          placeholder={giveaway ? t.giveaway : t.pricePlaceholder}
                          disabled={giveaway || phase !== "editing"}
                          aria-invalid={tried && priceMissing ? true : undefined}
                          aria-describedby="upload-price-error"
                          onChange={(event) =>
                            setPriceText(
                              event.target.value
                                .replace(/\D/g, "")
                                .replace(/^0+/, "")
                                .slice(0, PRICE_DIGITS),
                            )
                          }
                          className="min-h-11 w-full rounded-control border border-canvas-muted/30 px-3 pr-10 tabular-nums disabled:bg-canvas aria-invalid:border-canvas-danger"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-body-sm text-canvas-muted"
                        >
                          {t.currency}
                        </span>
                      </div>
                      <p
                        id="upload-price-error"
                        className="text-caption text-canvas-danger empty:hidden"
                      >
                        {tried && priceMissing ? t.priceMissing : ""}
                      </p>
                      <label className="flex min-h-9 items-center gap-1.5 text-caption">
                        <input
                          type="checkbox"
                          checked={offers}
                          disabled={giveaway || phase !== "editing"}
                          onChange={(event) => setOffers(event.target.checked)}
                          className="size-4 accent-canvas-market"
                        />
                        {t.offersLabel}
                      </label>
                    </div>
                    <div className="grid gap-1">
                      <label className="grid gap-1.5 text-body-sm font-medium">
                        {t.description}
                        <textarea
                          rows={2}
                          value={description}
                          maxLength={DESCRIPTION_MAX}
                          placeholder={t.descriptionHint}
                          disabled={phase !== "editing"}
                          aria-describedby="upload-description-count"
                          onChange={(event) => setDescription(event.target.value)}
                          className="resize-none rounded-control border border-canvas-muted/30 px-3 py-2 font-normal placeholder:text-canvas-muted/80"
                        />
                      </label>
                      <p
                        id="upload-description-count"
                        className="text-right text-caption text-canvas-muted tabular-nums"
                      >
                        {t.count(description.length, DESCRIPTION_MAX)}
                      </p>
                    </div>
                  </div>
                  <div inert={covered} className="border-t border-canvas-muted/15 p-4 md:mt-auto">
                    <button
                      type="button"
                      onClick={post}
                      disabled={!canPost}
                      className="min-h-12 w-full rounded-control bg-canvas-market px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-market/90 disabled:bg-canvas-muted/20 disabled:text-canvas-muted"
                    >
                      {postLabel}
                    </button>
                  </div>
                </>
              )}
              {picking && (
                <PhotoPicker
                  room={MAX_PHOTOS - photos.length}
                  onDone={(pictures) => addPhotos(pictures.map((picture) => ({ picture })))}
                  onFiles={addFiles}
                  onCancel={closePicker}
                />
              )}
              {askingClose && (
                <div className="absolute inset-0 z-30 grid place-items-center bg-canvas-ink/30 p-4">
                  <div
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="upload-close-title"
                    aria-describedby="upload-close-body"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") stayInForm();
                      keepTabInside(event);
                    }}
                    className="w-full rounded-surface bg-canvas-raised p-5 shadow-overlay"
                  >
                    <h3 id="upload-close-title" className="text-body font-semibold">
                      {t.closeTitle}
                    </h3>
                    <p id="upload-close-body" className="mt-2 text-body-sm text-canvas-muted">
                      {t.closeBody}
                    </p>
                    <div className="mt-4 grid gap-2">
                      <button
                        type="button"
                        autoFocus
                        onClick={() => closeForm(true)}
                        className="min-h-11 rounded-control bg-canvas-market px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-market/90"
                      >
                        {t.closeKeep}
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => closeForm()}
                          className="min-h-11 rounded-control px-3 text-body-sm font-medium text-canvas-danger hover:bg-canvas"
                        >
                          {t.closeDiscard}
                        </button>
                        <button
                          type="button"
                          onClick={stayInForm}
                          className="min-h-11 rounded-control px-3 text-body-sm font-medium hover:bg-canvas"
                        >
                          {t.closeStay}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {phase === "posting" && (
                <div className="absolute inset-0 z-10 grid place-content-center gap-3 bg-canvas-raised/90 px-8 text-center">
                  {uploading > 0 || failed === 0 ? (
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
                        onClick={() =>
                          retry(
                            photos
                              .filter((photo) => photo.state === "failed")
                              .map((photo) => photo.id),
                          )
                        }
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
              inert={covered}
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
              <ul
                aria-label={t.myItems}
                className="grid min-h-0 flex-1 content-start divide-y divide-canvas-muted/15 overflow-y-auto px-4"
              >
                {listings.map((listing) => (
                  <PostedListing key={listing.id} listing={listing} onRetry={retryListing} />
                ))}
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
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** A posted sale in the seller's list, with how its photos are getting on. */
function PostedListing({
  listing,
  onRetry,
}: {
  readonly listing: Listing;
  readonly onRetry: (id: number) => void;
}) {
  const t = useMessages().uploadGuide;
  const listed = listing.photos;
  const listedUploading = countState(listed, "uploading");
  const listedFailed = countState(listed, "failed");
  const listedDone = countState(listed, "done");
  return (
    <li className="flex gap-3 py-3">
      <span className="size-16 shrink-0">{listed[0] && <PhotoPicture photo={listed[0]} />}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-sm">{listing.title}</p>
        <p className="text-caption text-canvas-muted">
          {t.categories[listing.category]} · {t.justNow}
        </p>
        <p className="text-body-sm font-semibold tabular-nums">
          {listing.price}
          {listing.offers && (
            <span className="ml-1.5 text-caption font-normal text-canvas-muted">{t.offers}</span>
          )}
        </p>
        {listedUploading > 0 ? (
          <div className="mt-1">
            <p className="text-caption text-canvas-muted tabular-nums">
              {t.progress(listedDone, listed.length)}
            </p>
            <Bar value={(listedDone + sumProgress(listed)) / listed.length} />
          </div>
        ) : listedFailed > 0 ? (
          <p className="mt-1 text-caption text-canvas-danger">
            {t.listingFailed(listedFailed)}{" "}
            <button
              type="button"
              onClick={() => onRetry(listing.id)}
              className="min-h-9 font-medium underline underline-offset-2"
            >
              {t.retryAll}
            </button>
          </p>
        ) : (
          <p className="mt-1 text-caption font-medium text-canvas-success">{t.selling}</p>
        )}
      </div>
    </li>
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

/** The photo itself: a picture from the device, or one from the sample album. */
function PhotoPicture({ photo }: { readonly photo: Photo }) {
  if (photo.src) {
    return <img src={photo.src} alt="" className="size-full rounded-control object-cover" />;
  }
  const picture = photo.picture ?? photo.id % MAX_PHOTOS;
  return picture === LAMP ? (
    <LampPicture className="size-full" />
  ) : (
    <ChairPicture angle={picture} className="size-full" />
  );
}

/** The album, as a selling app shows it: pick several in order, or pick files instead. */
function PhotoPicker({
  room,
  onDone,
  onFiles,
  onCancel,
}: {
  readonly room: number;
  readonly onDone: (pictures: readonly number[]) => void;
  readonly onFiles: (files: readonly File[]) => void;
  readonly onCancel: () => void;
}) {
  const t = useMessages().uploadGuide;
  const [picked, setPicked] = useState<readonly number[]>([]);
  const [problem, setProblem] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  function toggle(picture: number) {
    if (picked.includes(picture)) {
      setPicked(picked.filter((other) => other !== picture));
      setProblem("");
    } else if (picked.length >= room) {
      setProblem(t.tooMany(MAX_PHOTOS));
    } else {
      setPicked([...picked, picture]);
      setProblem("");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-picker-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
        keepTabInside(event);
      }}
      className="absolute inset-0 z-20 flex flex-col bg-canvas-raised"
    >
      <header className="flex min-h-12 items-center gap-1 border-b border-canvas-muted/15 px-2">
        <button
          type="button"
          aria-label={t.closePicker}
          onClick={onCancel}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <CloseIcon />
        </button>
        <h3
          id="upload-picker-title"
          ref={heading}
          tabIndex={-1}
          className="flex-1 text-body font-semibold outline-none"
        >
          {t.pickerTitle}
        </h3>
        <button
          type="button"
          disabled={picked.length === 0}
          onClick={() => onDone(picked)}
          className="min-h-10 rounded-control px-3 text-body-sm font-semibold text-canvas-market tabular-nums hover:bg-canvas disabled:text-canvas-muted/60 disabled:hover:bg-transparent"
        >
          {t.pickerDone(picked.length)}
        </button>
      </header>
      <div className="flex-1 overflow-y-auto p-1">
        <ul className="grid grid-cols-3 gap-1">
          {ALBUM.map((picture) => {
            const order = picked.indexOf(picture);
            return (
              <li key={picture} className="relative aspect-square">
                <button
                  type="button"
                  aria-label={t.albumPhoto(picture + 1)}
                  aria-pressed={order >= 0}
                  onClick={() => toggle(picture)}
                  className="block size-full rounded-control aria-pressed:ring-2 aria-pressed:ring-canvas-market aria-pressed:ring-inset"
                >
                  <PhotoPicture photo={newPhoto(picture, picture)} />
                </button>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full border text-caption font-semibold tabular-nums ${order >= 0 ? "border-canvas-market bg-canvas-market text-canvas-raised" : "border-canvas-raised bg-canvas-ink/20"}`}
                >
                  {order >= 0 ? order + 1 : ""}
                </span>
              </li>
            );
          })}
          <li className="relative aspect-square">
            <button
              type="button"
              aria-label={t.albumVideo}
              onClick={() => setProblem(t.noVideo)}
              className="grid size-full place-items-center rounded-control bg-canvas-ink/80 text-canvas-raised"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
                <path d="M9 7v10l8-5Z" fill="currentColor" />
              </svg>
              <span className="absolute right-1.5 bottom-1 text-micro tabular-nums">0:12</span>
            </button>
          </li>
        </ul>
      </div>
      <p role="alert" className="px-4 pt-2 text-caption text-canvas-danger empty:hidden">
        {problem}
      </p>
      <div className="border-t border-canvas-muted/15 p-3">
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-canvas-muted/30 text-body-sm font-medium hover:bg-canvas has-focus-visible:outline-2">
          <input
            type="file"
            accept={PICTURE_ACCEPT}
            multiple
            onChange={(event) => onFiles(Array.from(event.target.files ?? []))}
            className="sr-only"
          />
          {t.fromDevice}
        </label>
        <p className="mt-1.5 text-center text-micro text-canvas-muted">{t.fileRules}</p>
      </div>
    </div>
  );
}

function PhotoTile({
  photo,
  index,
  chosen = false,
  onChoose,
  onRetry,
  onRemove,
}: {
  readonly photo: Photo;
  readonly index: number;
  readonly chosen?: boolean;
  readonly onChoose?: () => void;
  readonly onRetry?: () => void;
  readonly onRemove?: () => void;
}) {
  const t = useMessages().uploadGuide;
  const name = t.photoName(index + 1);
  const failed = photo.state === "failed";
  return (
    <li
      aria-label={`${name}${index === 0 ? ` (${t.cover})` : ""}, ${t.photoStates[photo.state]}`}
      className={`relative size-14 shrink-0 rounded-control ${failed ? "ring-2 ring-canvas-danger" : chosen ? "ring-2 ring-canvas-market" : ""}`}
    >
      {onChoose ? (
        <button
          type="button"
          aria-label={t.choosePhoto(index + 1)}
          aria-pressed={chosen}
          onClick={onChoose}
          className="block size-full rounded-control"
        >
          <PhotoPicture photo={photo} />
        </button>
      ) : (
        <PhotoPicture photo={photo} />
      )}
      {index === 0 && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 rounded-b-control bg-canvas-ink/70 text-center text-micro text-canvas-raised"
        >
          {t.cover}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          data-remove
          aria-label={t.removePhoto(index + 1)}
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 z-10 grid size-6 place-items-center rounded-full bg-canvas-ink text-canvas-raised hover:bg-canvas-ink/85"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
            <path
              d="m4 4 8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
      {photo.state === "uploading" && (
        <span className="absolute inset-x-1 bottom-1">
          <Bar value={photo.progress} />
        </span>
      )}
      {failed && (
        <span className="absolute inset-0 grid place-items-center rounded-control bg-canvas-raised/85 text-canvas-danger">
          {onRetry ? (
            <button
              type="button"
              aria-label={t.retryPhoto(index + 1)}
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
