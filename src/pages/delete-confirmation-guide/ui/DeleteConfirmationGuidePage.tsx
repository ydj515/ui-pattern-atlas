import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { guideNotes, recommend } from "@/entities/flow-guide/model/rules";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { UndoBar } from "@/shared/ui/patterns/undo/UndoBar";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

type Amount = "one" | "all";
const AMOUNTS: readonly Amount[] = ["one", "all"];

type Method = (typeof GUIDE_RULES.deleteGuide.methods)[number];
const METHODS = GUIDE_RULES.deleteGuide.methods;

interface Rules {
  /** Deleted mail is gone at once instead of waiting in the trash. */
  readonly noTrash: boolean;
  /** A starred mail sits among the promos, so selecting them all takes it too. */
  readonly starred: boolean;
}

// Catalog entries for what the demo uses: the ways to confirm, the trash, picking many mails at
// once, and the notices.
const relatedSlugs = GUIDE_RULES.deleteGuide.related;

type Folder = "inbox" | "promotions" | "starred" | "archive" | "trash";
const FOLDERS: readonly Folder[] = ["inbox", "promotions", "starred", "archive", "trash"];

const RULES_OFF: Rules = { noTrash: false, starred: false };
const PROMOS = 30;
const STARRED = "star";
// Mail not opened yet when the demo starts: the newest promos and the newest inbox mail.
const UNREAD: ReadonlySet<string> = new Set(["m0", "m1", "m2", "m3", "m4", "m5", "i0"]);

interface Mail {
  readonly id: string;
  readonly sender: string;
  readonly subject: string;
  readonly date: Date;
  readonly starred: boolean;
}

export function DeleteConfirmationGuidePage() {
  const t = useMessages().deleteGuide;
  const locale = useLocale();
  const tag = locale === "en" ? "en-US" : "ko-KR";
  const [amount, setAmount] = useState<Amount>("one");
  const [rules, setRules] = useState<Rules>(RULES_OFF);
  const [method, setMethod] = useState<Method>("undo");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // Mails with a star: the mixed-in booking mail, and any the person stars.
  const [stars, setStars] = useState<ReadonlySet<string>>(new Set([STARRED]));
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  // Mails in the trash, newest first.
  const [trash, setTrash] = useState<readonly string[]>([]);
  const [folder, setFolder] = useState<Folder>("promotions");
  // The mail open for reading, if any.
  const [reading, setReading] = useState<string | null>(null);
  const [pending, setPending] = useState<{ readonly key: number; readonly ids: string[] } | null>(
    null,
  );
  // The mails the confirmation dialog asks about.
  const [confirmIds, setConfirmIds] = useState<readonly string[] | null>(null);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const [unread, setUnread] = useState<ReadonlySet<string>>(UNREAD);
  const [query, setQuery] = useState("");
  // Senders whose promos the person stopped, and whether emptying the trash is being asked.
  const [unsubscribed, setUnsubscribed] = useState<ReadonlySet<string>>(new Set());
  const [askEmpty, setAskEmpty] = useState(false);
  // Promos moved out of Promotions, to the inbox or the archive, in the order they moved.
  const [moved, setMoved] = useState<ReadonlyMap<string, "inbox" | "archive">>(new Map());
  /** What an empty search says, with a way to clear it. */
  const noResults = (
    <>
      {t.noResults(query.trim())}{" "}
      <button
        type="button"
        onClick={() => {
          setQuery("");
          setSelected(new Set());
        }}
        className="font-medium text-canvas-ink underline underline-offset-2"
      >
        {t.clearSearch}
      </button>
    </>
  );
  const emptyButton = useRef<HTMLButtonElement>(null);
  // Where the focus goes back to when a confirmation closes, and where it lands when that is gone.
  const opener = useRef<HTMLElement | null>(null);
  const folderHeading = useRef<HTMLHeadingElement>(null);

  // The starred mail only gets mixed in when the promos go all at once.
  const starred = amount === "all" && rules.starred;
  // While a confirmation is open, the mailbox behind it is out of reach.
  const asking = confirmIds !== null || askEmpty;
  const day = new Intl.DateTimeFormat(tag, { month: "short", day: "numeric" });
  const promos: Mail[] = Array.from({ length: PROMOS }, (_, index) => ({
    id: `m${index}`,
    sender: t.senders[index % t.senders.length]!,
    subject: t.subjects[(index + Math.floor(index / t.senders.length)) % t.subjects.length]!,
    // Two a day, counting back from the demo's today, 10 December 2026.
    date: new Date(2026, 11, 10 - Math.floor(index / 2)),
    starred: false,
  }));
  const all = starred
    ? [
        ...promos.slice(0, 2),
        { id: STARRED, ...t.starredMail, date: promos[2]!.date, starred: true },
        ...promos.slice(2),
      ]
    : promos;
  const withStars = all.map((mail) => ({ ...mail, starred: stars.has(mail.id) }));
  const mails = withStars.filter((mail) => !removed.has(mail.id) && !moved.has(mail.id));
  const inbox: Mail[] = t.inbox.map((mail, index) => ({
    id: `i${index}`,
    sender: mail.sender,
    subject: mail.subject,
    date: new Date(2026, 11, 10 - index),
    starred: false,
  }));
  const byId = (id: string) =>
    withStars.find((mail) => mail.id === id) ?? inbox.find((mail) => mail.id === id)!;
  const bodyOf = (id: string) =>
    id === STARRED
      ? t.starredBody
      : id.startsWith("i")
        ? t.inbox[Number(id.slice(1))]!.body
        : t.promoBody;
  const needle = query.trim().toLowerCase();
  const found = (list: readonly Mail[]) =>
    needle
      ? list.filter((mail) => `${mail.sender} ${mail.subject}`.toLowerCase().includes(needle))
      : list;
  // The promos the list shows: all of them, or those the search finds.
  const shown = found(mails);
  const chosen = shown.filter((mail) => selected.has(mail.id));
  const chosenUnread = chosen.filter((mail) => unread.has(mail.id));
  // The one mail the guide asks to delete.
  const target = promos[1]!;

  // A toast stays for a moment; a newer one restarts the wait.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  /** Conditions and controls start the mailbox over; ticked mails stay ticked. */
  function restart() {
    setRemoved(new Set());
    setTrash([]);
    setPending(null);
    setConfirmIds(null);
    setReading(null);
    setFolder("promotions");
    setToast(null);
    setUnread(UNREAD);
    setQuery("");
    setUnsubscribed(new Set());
    setAskEmpty(false);
    setMoved(new Map());
  }

  function changeRules(next: Partial<Rules>) {
    setRules({ ...rules, ...next });
    restart();
  }

  function remove(ids: string[], announce: boolean) {
    setRemoved((current) => new Set([...current, ...ids]));
    setSelected(new Set());
    if (!announce) return;
    if (!rules.noTrash) setTrash((current) => [...ids, ...current]);
    showToast((rules.noTrash ? t.deleted.gone : t.deleted.trash)(ids.length));
  }

  // The undo window closing moves the mails to the trash for good.
  const expire = useCallback(() => {
    if (!pending) return;
    if (!rules.noTrash) setTrash((list) => [...pending.ids, ...list]);
    setPending(null);
  }, [pending, rules.noTrash]);

  /** Gives the focus back to what opened a confirmation, or to the folder when that is gone. */
  function focusBack(control: HTMLElement | null) {
    requestAnimationFrame(() => {
      const usable = control?.isConnected && !control.matches(":disabled");
      (usable ? control : folderHeading.current)?.focus();
    });
  }

  function closeConfirm() {
    setConfirmIds(null);
    focusBack(opener.current);
  }

  function deleteChosen() {
    deleteIds(chosen.map((mail) => mail.id));
  }

  /** Deletes these mails the way the chosen method does, from the list or an open mail. */
  function deleteIds(ids: string[]) {
    if (method === "dialog") {
      opener.current = document.activeElement as HTMLElement | null;
      setConfirmIds(ids);
      return;
    }
    setReading(null);
    if (method === "none") {
      remove(ids, true);
      return;
    }
    // A deletion inside another's undo window joins it, so Undo brings back both.
    remove(ids, false);
    setPending({ key: (pending?.key ?? 0) + 1, ids: [...ids, ...(pending?.ids ?? [])] });
  }

  function undo() {
    if (!pending) return;
    setRemoved((current) => new Set([...current].filter((id) => !pending.ids.includes(id))));
    showToast(t.undone(pending.ids.length));
    setPending(null);
  }

  /** Takes a mail out of the trash and back to where it was. */
  function restore(id: string) {
    setTrash((current) => current.filter((item) => item !== id));
    setRemoved((current) => new Set([...current].filter((item) => item !== id)));
    showToast(t.undone(1));
  }

  function openFolder(next: Folder) {
    setFolder(next);
    setReading(null);
    setQuery("");
  }

  /** Opens a mail to read, which marks it read. */
  function openMail(id: string) {
    setReading(id);
    // The pressed row goes away with the list, so the mail takes the focus.
    requestAnimationFrame(() => document.getElementById("mail-subject")?.focus());
    setUnread((current) => new Set([...current].filter((item) => item !== id)));
  }

  function markRead() {
    const ids = new Set(chosenUnread.map((mail) => mail.id));
    setUnread((current) => new Set([...current].filter((item) => !ids.has(item))));
    setSelected(new Set());
    showToast(t.markedRead(ids.size));
  }

  /** Moves mails out of Promotions, to the inbox or the archive. */
  function moveTo(ids: readonly string[], to: "inbox" | "archive") {
    setMoved((current) => {
      const next = new Map(current);
      for (const id of ids) {
        next.delete(id);
        next.set(id, to);
      }
      return next;
    });
    setSelected(new Set());
    setReading(null);
    showToast(to === "archive" ? t.archived(ids.length) : t.movedToInbox);
  }

  /** Puts an archived mail back in Promotions. */
  function moveBack(id: string) {
    setMoved((current) => new Map([...current].filter(([item]) => item !== id)));
    showToast(t.movedBack(1));
  }

  /** Finds every promo from this sender and ticks them, to archive or delete together. */
  function pickSender(sender: string) {
    const ids = mails.filter((mail) => mail.sender === sender).map((mail) => mail.id);
    setReading(null);
    setFolder("promotions");
    setQuery(sender);
    setSelected(new Set(ids));
    showToast(t.senderPicked(sender, ids.length));
  }

  function closeEmpty() {
    setAskEmpty(false);
    focusBack(emptyButton.current);
  }

  function reset() {
    setAmount("one");
    setRules(RULES_OFF);
    setMethod("undo");
    setSelected(new Set());
    setStars(new Set([STARRED]));
    restart();
  }

  function toggleStar(id: string) {
    const next = new Set(stars);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setStars(next);
  }

  const allTicked = shown.length > 0 && chosen.length === shown.length;
  const asked = (confirmIds ?? []).map(byId);
  const starredAsked = asked.filter((mail) => mail.starred).length;
  const starredList = withStars.filter((mail) => mail.starred && !removed.has(mail.id));
  const movedTo = (to: "inbox" | "archive") =>
    [...moved]
      .filter(([id, place]) => place === to && !removed.has(id))
      .map(([id]) => byId(id))
      .reverse();
  const folderMails: Record<Folder, readonly Mail[]> = {
    inbox: [...movedTo("inbox"), ...inbox],
    promotions: mails,
    starred: starredList,
    archive: movedTo("archive"),
    trash: trash.map(byId),
  };
  const open = reading ? byId(reading) : null;
  /** Mails in a folder that are not read yet, which is what the folder list counts. */
  const unreadIn = (list: readonly Mail[]) => list.filter((mail) => unread.has(mail.id)).length;
  const counts: Record<Folder, number> = {
    inbox: unreadIn(folderMails.inbox),
    promotions: unreadIn(mails),
    starred: starredList.length,
    archive: 0,
    trash: trash.length,
  };
  const listed = folder === "promotions" ? shown : found(folderMails[folder]);
  const isPromo = (mail: Mail) => !mail.id.startsWith("i") && mail.id !== STARRED;
  const line = (mail: Mail) => (
    <MailLine
      mail={mail}
      unread={unread.has(mail.id)}
      unreadLabel={t.unread}
      date={day.format(mail.date)}
      onOpen={() => openMail(mail.id)}
    />
  );
  const star = (mail: Mail) => (
    <button
      type="button"
      aria-label={t.starMail(mail.sender)}
      aria-pressed={mail.starred}
      onClick={() => toggleStar(mail.id)}
      className="relative z-10 -m-2 grid size-8 shrink-0 place-items-center rounded-control hover:bg-canvas-muted/15"
    >
      <StarIcon on={mail.starred} />
    </button>
  );

  const facts = { amount, ...rules };
  const recommendation = recommend(GUIDE_RULES.deleteGuide, facts);
  const notes = guideNotes(GUIDE_RULES.deleteGuide, facts).map((note) => t[note]);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            amount === "one" ? t.summary.one(target.sender, target.subject) : t.summary.all,
            rules.noTrash ? t.summary.noTrash : t.summary.trash,
            starred ? t.summary.starred : t.summary.clean,
          ]}
        >
          <SegmentedCondition
            label={t.amount}
            options={AMOUNTS.map((item) => ({ value: item, label: t.amounts[item] }))}
            value={amount}
            onChange={(next) => {
              if (next === amount) return;
              setAmount(next);
              restart();
            }}
          />
          <CheckboxCondition
            label={t.noTrash}
            checked={rules.noTrash}
            onChange={(checked) => changeRules({ noTrash: checked })}
          />
          <CheckboxCondition
            label={t.starred}
            checked={starred}
            disabled={amount === "one"}
            onChange={(checked) => changeRules({ starred: checked })}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="delete-method"
          options={METHODS.map((item) => ({ value: item, label: t[item] }))}
          value={method}
          onChange={(next) => {
            setMethod(next);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div
            role="region"
            aria-label={t.mailbox}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:grid-cols-[11rem_1fr]"
          >
            <nav
              inert={asking}
              aria-label={t.mailbox}
              className="border-b border-canvas-muted/25 p-2 text-body-sm md:border-r md:border-b-0 md:p-4"
            >
              <ul className="flex gap-0.5 overflow-x-auto md:grid">
                {FOLDERS.filter((item) => item !== "trash" || !rules.noTrash).map((item) => (
                  <li key={item} className="shrink-0">
                    <button
                      type="button"
                      aria-current={folder === item ? "page" : undefined}
                      onClick={() => openFolder(item)}
                      className="flex min-h-9 w-full items-center justify-between gap-3 rounded-control px-2.5 hover:bg-canvas aria-[current]:bg-canvas aria-[current]:font-semibold"
                    >
                      {t.folders[item]}
                      <span className="text-caption font-normal text-canvas-muted tabular-nums">
                        {counts[item] || ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <div inert={asking} className="min-w-0">
              <search className="border-b border-canvas-muted/25 px-4 py-2">
                <input
                  type="search"
                  aria-label={t.search}
                  placeholder={t.searchPlaceholder}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setReading(null);
                    // A new search starts the choice over, so nothing hidden stays chosen.
                    setSelected(new Set());
                  }}
                  className="h-9 w-full rounded-control bg-canvas px-3 text-body-sm placeholder:text-canvas-muted"
                />
                <p role="status" className="sr-only">
                  {needle && !open ? t.results(listed.length) : ""}
                </p>
              </search>
              {open ? (
                <article aria-labelledby="mail-subject" className="flex h-99 flex-col md:h-109">
                  <div className="flex min-h-14 items-center gap-1 border-b border-canvas-muted/25 px-2">
                    <button
                      type="button"
                      aria-label={t.backToList}
                      onClick={() => {
                        const id = reading;
                        setReading(null);
                        // Back on the list, the mail that was open takes the focus again.
                        requestAnimationFrame(() =>
                          focusBack(document.querySelector<HTMLElement>(`[data-mail="${id}"]`)),
                        );
                      }}
                      className="grid size-10 place-items-center rounded-control hover:bg-canvas"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                        <path
                          d="m12.5 4-6 6 6 6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                      </svg>
                    </button>
                    <span className="ml-auto flex items-center gap-1 pr-2">
                      {!open.id.startsWith("i") && !trash.includes(open.id) && (
                        <>
                          <span className="grid size-10 place-items-center">{star(open)}</span>
                          {!moved.has(open.id) && (
                            <button
                              type="button"
                              onClick={() => moveTo([open.id], "archive")}
                              className="min-h-9 rounded-control px-3 text-body-sm font-medium hover:bg-canvas"
                            >
                              {t.archive}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteIds([open.id])}
                            className="min-h-9 rounded-control border border-canvas-muted/50 px-3 text-body-sm font-medium hover:bg-canvas"
                          >
                            {t.delete}
                          </button>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5">
                    <h2
                      id="mail-subject"
                      tabIndex={-1}
                      className="text-title font-medium outline-none"
                    >
                      {open.subject}
                    </h2>
                    <p className="mt-3 flex items-center gap-2 text-body-sm">
                      <span
                        aria-hidden="true"
                        className="grid size-8 place-items-center rounded-full bg-canvas text-caption font-semibold"
                      >
                        {open.sender.slice(0, 1)}
                      </span>
                      <span className="font-medium">{open.sender}</span>
                      {isPromo(open) && !unsubscribed.has(open.sender) && (
                        <button
                          type="button"
                          onClick={() => {
                            setUnsubscribed((current) => new Set([...current, open.sender]));
                          }}
                          className="text-caption text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                        >
                          {t.unsubscribe}
                        </button>
                      )}
                      <span className="ml-auto text-caption text-canvas-muted">
                        {day.format(open.date)}
                      </span>
                    </p>
                    {isPromo(open) && !moved.has(open.id) && !trash.includes(open.id) && (
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 pl-10 text-caption">
                        <button
                          type="button"
                          onClick={() => pickSender(open.sender)}
                          className="min-h-8 text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                        >
                          {t.fromSender(open.sender)}
                        </button>
                        <button
                          type="button"
                          onClick={() => moveTo([open.id], "inbox")}
                          className="min-h-8 text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                        >
                          {t.toInbox}
                        </button>
                      </p>
                    )}
                    <p
                      role="status"
                      className="mt-3 rounded-control bg-canvas px-3 py-2 text-caption text-canvas-muted empty:hidden"
                    >
                      {unsubscribed.has(open.sender) ? t.unsubscribed(open.sender) : ""}
                    </p>
                    <p className="mt-5 text-body-sm leading-relaxed">{bodyOf(open.id)}</p>
                  </div>
                </article>
              ) : folder === "promotions" ? (
                <>
                  <div className="flex min-h-14 items-center gap-3 border-b border-canvas-muted/25 px-4">
                    <label className="flex min-h-11 items-center gap-2 text-body-sm">
                      <input
                        type="checkbox"
                        checked={allTicked}
                        ref={(input) => {
                          if (input) input.indeterminate = chosen.length > 0 && !allTicked;
                        }}
                        onChange={() =>
                          setSelected(allTicked ? new Set() : new Set(shown.map((mail) => mail.id)))
                        }
                        className="size-4 accent-canvas-ink"
                      />
                      {chosen.length ? t.selected(chosen.length) : t.selectAll}
                    </label>
                    <button
                      type="button"
                      disabled={!chosenUnread.length}
                      onClick={markRead}
                      className="ml-auto min-h-9 rounded-control px-3 text-body-sm font-medium hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                      {t.markRead}
                    </button>
                    <button
                      type="button"
                      disabled={!chosen.length}
                      onClick={() =>
                        moveTo(
                          chosen.map((mail) => mail.id),
                          "archive",
                        )
                      }
                      className="min-h-9 rounded-control px-3 text-body-sm font-medium hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                      {t.archive}
                    </button>
                    <button
                      type="button"
                      disabled={!chosen.length}
                      onClick={deleteChosen}
                      className="min-h-9 rounded-control border border-canvas-muted/50 px-3 text-body-sm font-medium hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                      {t.delete}
                    </button>
                  </div>
                  <h2 ref={folderHeading} tabIndex={-1} className="sr-only">
                    {t.folders.promotions}
                  </h2>
                  <ul className="h-85 overflow-y-auto md:h-95">
                    {shown.map((mail) => (
                      <li
                        key={mail.id}
                        className="relative flex min-h-12 items-center gap-3 border-b border-canvas-muted/15 px-4 py-2 hover:bg-canvas has-checked:bg-canvas"
                      >
                        <input
                          type="checkbox"
                          aria-label={`${mail.sender} ${mail.subject}`}
                          checked={selected.has(mail.id)}
                          onChange={() => {
                            const next = new Set(selected);
                            if (next.has(mail.id)) next.delete(mail.id);
                            else next.add(mail.id);
                            setSelected(next);
                          }}
                          className="relative z-10 size-4 shrink-0 accent-canvas-ink"
                        />
                        {star(mail)}
                        {line(mail)}
                      </li>
                    ))}
                    {shown.length === 0 && (
                      <li className="p-8 text-center text-body-sm text-canvas-muted">
                        {needle ? noResults : t.empty}
                      </li>
                    )}
                  </ul>
                </>
              ) : (
                <>
                  <div className="flex min-h-14 items-center border-b border-canvas-muted/25 px-4">
                    <h2 ref={folderHeading} tabIndex={-1} className="text-body-sm font-semibold">
                      {t.folders[folder]}
                    </h2>
                    {folder === "trash" && (
                      <>
                        <span className="ml-auto text-caption text-canvas-muted max-sm:hidden">
                          {t.trashNote}
                        </span>
                        <button
                          ref={emptyButton}
                          type="button"
                          disabled={trash.length === 0}
                          onClick={() => setAskEmpty(true)}
                          className="ml-auto min-h-9 rounded-control px-3 text-body-sm font-medium text-canvas-danger hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent sm:ml-3"
                        >
                          {t.emptyTrash}
                        </button>
                      </>
                    )}
                  </div>
                  <ul className="h-85 overflow-y-auto md:h-95">
                    {listed.map((mail) => (
                      <li
                        key={mail.id}
                        className="relative flex min-h-12 items-center gap-3 border-b border-canvas-muted/15 px-4 py-2 hover:bg-canvas"
                      >
                        {folder === "starred" && star(mail)}
                        {line(mail)}
                        {folder === "archive" && (
                          <button
                            type="button"
                            aria-label={t.toPromotionsMail(mail.sender)}
                            onClick={() => moveBack(mail.id)}
                            className="relative z-10 min-h-9 shrink-0 rounded-control border border-canvas-muted/50 px-3 text-caption font-medium hover:bg-canvas-raised"
                          >
                            {t.toPromotions}
                          </button>
                        )}
                        {folder === "trash" && (
                          <button
                            type="button"
                            aria-label={t.restoreMail(mail.sender)}
                            onClick={() => restore(mail.id)}
                            className="relative z-10 min-h-9 shrink-0 rounded-control border border-canvas-muted/50 px-3 text-caption font-medium hover:bg-canvas-raised"
                          >
                            {t.restore}
                          </button>
                        )}
                      </li>
                    ))}
                    {listed.length === 0 && (
                      <li className="p-8 text-center text-body-sm text-canvas-muted">
                        {needle && folderMails[folder].length > 0
                          ? noResults
                          : folder === "inbox"
                            ? t.empty
                            : t.emptyFolder[folder]}
                      </li>
                    )}
                  </ul>
                </>
              )}
            </div>
            {pending && (
              <div
                inert={asking}
                className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-4"
              >
                <UndoBar
                  key={pending.key}
                  message={t.undoMessage(pending.ids.length)}
                  undoLabel={t.undo}
                  onUndo={undo}
                  onExpire={expire}
                />
              </div>
            )}
            {confirmIds && (
              <ConfirmDialog
                id="delete-confirm"
                title={t.confirm.title(asked.length)}
                body={
                  <>
                    {starredAsked > 0 && (
                      <p className="font-semibold text-canvas-danger">
                        {t.confirm.starred(starredAsked)}
                      </p>
                    )}
                    <p className="text-canvas-muted">
                      {rules.noTrash ? t.confirm.gone : t.confirm.trash}
                    </p>
                  </>
                }
                cancel={t.confirm.cancel}
                confirm={t.confirm.delete}
                onCancel={closeConfirm}
                onConfirm={() => {
                  remove([...confirmIds], true);
                  setReading(null);
                  closeConfirm();
                }}
              />
            )}
            {askEmpty && (
              <ConfirmDialog
                id="empty-confirm"
                title={t.emptyConfirm.title}
                body={<p className="text-canvas-muted">{t.emptyConfirm.body(trash.length)}</p>}
                cancel={t.confirm.cancel}
                confirm={t.emptyConfirm.confirm}
                onCancel={closeEmpty}
                onConfirm={() => {
                  setTrash([]);
                  setReading(null);
                  showToast(t.emptied(trash.length));
                  closeEmpty();
                }}
              />
            )}
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        note={notes.join(" ") || undefined}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** Asks before a delete that cannot be taken back; the safe choice holds the focus. */
function ConfirmDialog({
  id,
  title,
  body,
  cancel,
  confirm,
  onCancel,
  onConfirm,
}: {
  readonly id: string;
  readonly title: string;
  readonly body: ReactNode;
  readonly cancel: string;
  readonly confirm: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-canvas-ink/30 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-body`}
        onKeyDown={(event) => {
          if (event.key === "Escape") onCancel();
          keepTabInside(event);
        }}
        className="w-full max-w-sm rounded-surface bg-canvas-raised p-5 shadow-overlay"
      >
        <h3 id={`${id}-title`} className="text-body font-semibold">
          {title}
        </h3>
        <div id={`${id}-body`} className="mt-2 grid gap-1 text-body-sm">
          {body}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            // The safe choice gets the focus, so Enter does not delete.
            autoFocus
            onClick={onCancel}
            className="min-h-10 rounded-control px-4 text-body-sm font-medium hover:bg-canvas"
          >
            {cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-10 rounded-control bg-canvas-danger px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-danger/85"
          >
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Who sent a mail and what about, in bold until it is read; pressing it opens the mail. */
function MailLine({
  mail,
  unread,
  unreadLabel,
  date,
  onOpen,
}: {
  readonly mail: Mail;
  readonly unread: boolean;
  readonly unreadLabel: string;
  readonly date: string;
  readonly onOpen: () => void;
}) {
  return (
    <>
      {unread && <span className="sr-only">{unreadLabel}</span>}
      <button
        type="button"
        data-mail={mail.id}
        onClick={onOpen}
        className="grid min-w-0 flex-1 gap-x-3 text-left text-body-sm after:absolute after:inset-0 md:grid-cols-[8rem_1fr]"
      >
        <span className={`truncate ${unread ? "font-semibold" : ""}`}>{mail.sender}</span>{" "}
        <span className={`truncate ${unread ? "font-medium" : "text-canvas-muted"}`}>
          {mail.subject}
        </span>
      </button>
      <span className="shrink-0 text-caption text-canvas-muted tabular-nums">{date}</span>
    </>
  );
}

function StarIcon({ on }: { readonly on: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      <path
        d="m8 1.8 1.9 3.9 4.2.6-3 3 .7 4.2L8 11.5l-3.8 2 .7-4.2-3-3 4.2-.6Z"
        className={
          on ? "fill-canvas-warning stroke-canvas-warning" : "fill-none stroke-canvas-muted/60"
        }
        strokeLinejoin="round"
      />
    </svg>
  );
}
