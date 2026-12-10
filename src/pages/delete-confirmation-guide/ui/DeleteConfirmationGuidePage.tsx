import { useCallback, useEffect, useState } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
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

type Method = "none" | "undo" | "dialog";
const METHODS: readonly Method[] = ["none", "undo", "dialog"];

interface Rules {
  /** Deleted mail is gone at once instead of waiting in the trash. */
  readonly noTrash: boolean;
  /** A starred mail sits among the promos, so selecting them all takes it too. */
  readonly starred: boolean;
}

// Catalog entries for what the demo uses: the ways to confirm, the trash, picking many mails at
// once, and the notices.
const relatedSlugs = ["undo", "confirmation-dialog", "trash", "bulk-actions", "checkbox", "toast"];

type Folder = "inbox" | "promotions" | "starred" | "trash";

const RULES_OFF: Rules = { noTrash: false, starred: false };
const PROMOS = 30;
const STARRED = "star";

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

  // The starred mail only gets mixed in when the promos go all at once.
  const starred = amount === "all" && rules.starred;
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
  const mails = withStars.filter((mail) => !removed.has(mail.id));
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
  const chosen = mails.filter((mail) => selected.has(mail.id));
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
    setPending((current) => {
      if (current && !rules.noTrash) setTrash((list) => [...current.ids, ...list]);
      return null;
    });
  }, [rules.noTrash]);

  function deleteChosen() {
    deleteIds(chosen.map((mail) => mail.id));
  }

  /** Deletes these mails the way the chosen method does, from the list or an open mail. */
  function deleteIds(ids: string[]) {
    if (method === "dialog") {
      setConfirmIds(ids);
      return;
    }
    setReading(null);
    if (method === "none") {
      remove(ids, true);
      return;
    }
    if (pending) expire();
    remove(ids, false);
    setPending({ key: (pending?.key ?? 0) + 1, ids });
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

  const allTicked = mails.length > 0 && chosen.length === mails.length;
  const asked = (confirmIds ?? []).map(byId);
  const starredAsked = asked.filter((mail) => mail.starred).length;
  const starredList = mails.filter((mail) => mail.starred);
  const folderMails: Record<Folder, readonly Mail[]> = {
    inbox,
    promotions: mails,
    starred: starredList,
    trash: trash.map(byId),
  };
  const open = reading ? byId(reading) : null;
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
              aria-label={t.mailbox}
              className="border-b border-canvas-muted/25 p-2 text-body-sm md:border-r md:border-b-0 md:p-4"
            >
              <ul className="flex gap-0.5 overflow-x-auto md:grid">
                {(["inbox", "promotions", "starred", "trash"] as const)
                  .filter((item) => item !== "trash" || !rules.noTrash)
                  .map((item) => (
                    <li key={item} className="shrink-0">
                      <button
                        type="button"
                        aria-current={folder === item ? "page" : undefined}
                        onClick={() => openFolder(item)}
                        className="flex min-h-9 w-full items-center justify-between gap-3 rounded-control px-2.5 hover:bg-canvas aria-[current]:bg-canvas aria-[current]:font-semibold"
                      >
                        {t.folders[item]}
                        <span className="text-caption font-normal text-canvas-muted tabular-nums">
                          {folderMails[item].length}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </nav>
            <div className="min-w-0">
              {open ? (
                <article aria-labelledby="mail-subject" className="flex h-112 flex-col md:h-122">
                  <div className="flex min-h-14 items-center gap-1 border-b border-canvas-muted/25 px-2">
                    <button
                      type="button"
                      aria-label={t.backToList}
                      onClick={() => setReading(null)}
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
                    <h2 id="mail-subject" className="text-title font-medium">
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
                      <span className="ml-auto text-caption text-canvas-muted">
                        {day.format(open.date)}
                      </span>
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
                          setSelected(allTicked ? new Set() : new Set(mails.map((mail) => mail.id)))
                        }
                        className="size-4 accent-canvas-ink"
                      />
                      {chosen.length ? t.selected(chosen.length) : t.selectAll}
                    </label>
                    <button
                      type="button"
                      disabled={!chosen.length}
                      onClick={deleteChosen}
                      className="ml-auto min-h-9 rounded-control border border-canvas-muted/50 px-3 text-body-sm font-medium hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                      {t.delete}
                    </button>
                  </div>
                  <h2 className="sr-only">{t.folders.promotions}</h2>
                  <ul className="h-98 overflow-y-auto md:h-108">
                    {mails.map((mail) => (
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
                        <MailLine
                          mail={mail}
                          date={day.format(mail.date)}
                          onOpen={() => setReading(mail.id)}
                        />
                      </li>
                    ))}
                    {mails.length === 0 && (
                      <li className="p-8 text-center text-body-sm text-canvas-muted">{t.empty}</li>
                    )}
                  </ul>
                </>
              ) : (
                <>
                  <div className="flex min-h-14 items-center border-b border-canvas-muted/25 px-4">
                    <h2 className="text-body-sm font-semibold">{t.folders[folder]}</h2>
                    {folder === "trash" && (
                      <span className="ml-auto text-caption text-canvas-muted">{t.trashNote}</span>
                    )}
                  </div>
                  <ul className="h-98 overflow-y-auto md:h-108">
                    {folderMails[folder].map((mail) => (
                      <li
                        key={mail.id}
                        className="relative flex min-h-12 items-center gap-3 border-b border-canvas-muted/15 px-4 py-2 hover:bg-canvas"
                      >
                        {folder === "starred" && star(mail)}
                        <MailLine
                          mail={mail}
                          date={day.format(mail.date)}
                          onOpen={() => setReading(mail.id)}
                        />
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
                    {folderMails[folder].length === 0 && (
                      <li className="p-8 text-center text-body-sm text-canvas-muted">
                        {t.emptyFolder[folder === "trash" ? "trash" : "starred"]}
                      </li>
                    )}
                  </ul>
                </>
              )}
            </div>
            {pending && (
              <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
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
              <div className="absolute inset-0 z-30 grid place-items-center bg-canvas-ink/30 p-4">
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="delete-confirm-title"
                  aria-describedby="delete-confirm-body"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setConfirmIds(null);
                  }}
                  className="w-full max-w-sm rounded-surface bg-canvas-raised p-5 shadow-overlay"
                >
                  <h3 id="delete-confirm-title" className="text-body font-semibold">
                    {t.confirm.title(asked.length)}
                  </h3>
                  <div id="delete-confirm-body" className="mt-2 grid gap-1 text-body-sm">
                    {starredAsked > 0 && (
                      <p className="font-semibold text-canvas-danger">
                        {t.confirm.starred(starredAsked)}
                      </p>
                    )}
                    <p className="text-canvas-muted">
                      {rules.noTrash ? t.confirm.gone : t.confirm.trash}
                    </p>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      // The safe choice gets the focus, so Enter does not delete.
                      autoFocus
                      onClick={() => setConfirmIds(null)}
                      className="min-h-10 rounded-control px-4 text-body-sm font-medium hover:bg-canvas"
                    >
                      {t.confirm.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        remove([...confirmIds], true);
                        setConfirmIds(null);
                        setReading(null);
                      }}
                      className="min-h-10 rounded-control bg-canvas-danger px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-danger/85"
                    >
                      {t.confirm.delete}
                    </button>
                  </div>
                </div>
              </div>
            )}
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[starred || rules.noTrash ? "dialog" : "undo"]}
        reason={t.reasons[starred ? "starred" : rules.noTrash ? "noTrash" : "undo"]}
        note={amount === "one" ? t.oneNote : undefined}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** Who sent a mail and what about; pressing it opens the mail. */
function MailLine({
  mail,
  date,
  onOpen,
}: {
  readonly mail: Mail;
  readonly date: string;
  readonly onOpen: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        className="grid min-w-0 flex-1 gap-x-3 text-left text-body-sm after:absolute after:inset-0 md:grid-cols-[8rem_1fr]"
      >
        <span className={`truncate ${mail.starred ? "font-semibold" : ""}`}>{mail.sender}</span>{" "}
        <span className="truncate text-canvas-muted">{mail.subject}</span>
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
