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
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [trashed, setTrashed] = useState(0);
  const [pending, setPending] = useState<{ readonly key: number; readonly ids: string[] } | null>(
    null,
  );
  const [confirming, setConfirming] = useState(false);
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
  const mails = all.filter((mail) => !removed.has(mail.id));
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
    setTrashed(0);
    setPending(null);
    setConfirming(false);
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
    if (!rules.noTrash) setTrashed((count) => count + ids.length);
    showToast((rules.noTrash ? t.deleted.gone : t.deleted.trash)(ids.length));
  }

  // The undo window closing moves the mails to the trash for good.
  const expire = useCallback(() => {
    setPending((current) => {
      if (current && !rules.noTrash) setTrashed((count) => count + current.ids.length);
      return null;
    });
  }, [rules.noTrash]);

  function deleteChosen() {
    const ids = chosen.map((mail) => mail.id);
    if (method === "dialog") {
      setConfirming(true);
      return;
    }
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

  function reset() {
    setAmount("one");
    setRules(RULES_OFF);
    setMethod("undo");
    setSelected(new Set());
    restart();
  }

  const allTicked = mails.length > 0 && chosen.length === mails.length;
  const starredChosen = chosen.filter((mail) => mail.starred).length;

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
              className="border-r border-canvas-muted/25 p-4 text-body-sm max-md:hidden"
            >
              <ul className="grid gap-0.5">
                {(
                  [
                    ["inbox", 12],
                    ["promotions", mails.length],
                    ["starred", 3],
                    ...(rules.noTrash ? [] : [["trash", trashed] as const]),
                  ] as const
                ).map(([folder, count]) => (
                  <li
                    key={folder}
                    aria-current={folder === "promotions" ? "page" : undefined}
                    className="flex min-h-9 items-center justify-between rounded-control px-2.5 aria-[current]:bg-canvas aria-[current]:font-semibold"
                  >
                    {t.folders[folder]}
                    <span className="text-caption text-canvas-muted tabular-nums">{count}</span>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="min-w-0">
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
              <ul className="h-112 overflow-y-auto md:h-108">
                {mails.map((mail) => (
                  <li key={mail.id} className="border-b border-canvas-muted/15">
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 hover:bg-canvas has-checked:bg-canvas">
                      <input
                        type="checkbox"
                        checked={selected.has(mail.id)}
                        onChange={() => {
                          const next = new Set(selected);
                          if (next.has(mail.id)) next.delete(mail.id);
                          else next.add(mail.id);
                          setSelected(next);
                        }}
                        className="size-4 shrink-0 accent-canvas-ink"
                      />
                      <svg
                        role="img"
                        aria-label={mail.starred ? t.star : undefined}
                        aria-hidden={mail.starred ? undefined : true}
                        viewBox="0 0 16 16"
                        className="size-4 shrink-0"
                      >
                        <path
                          d="m8 1.8 1.9 3.9 4.2.6-3 3 .7 4.2L8 11.5l-3.8 2 .7-4.2-3-3 4.2-.6Z"
                          className={
                            mail.starred
                              ? "fill-canvas-ink stroke-canvas-ink"
                              : "fill-none stroke-canvas-muted/60"
                          }
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="grid min-w-0 flex-1 gap-x-3 text-body-sm md:grid-cols-[8rem_1fr]">
                        <span className={`truncate ${mail.starred ? "font-semibold" : ""}`}>
                          {mail.sender}
                        </span>
                        <span className="truncate text-canvas-muted">{mail.subject}</span>
                      </span>
                      <span className="shrink-0 text-caption text-canvas-muted tabular-nums">
                        {day.format(mail.date)}
                      </span>
                    </label>
                  </li>
                ))}
                {mails.length === 0 && (
                  <li className="p-8 text-center text-body-sm text-canvas-muted">{t.empty}</li>
                )}
              </ul>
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
            {confirming && (
              <div className="absolute inset-0 z-30 grid place-items-center bg-canvas-ink/30 p-4">
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="delete-confirm-title"
                  aria-describedby="delete-confirm-body"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setConfirming(false);
                  }}
                  className="w-full max-w-sm rounded-surface bg-canvas-raised p-5 shadow-overlay"
                >
                  <h3 id="delete-confirm-title" className="text-body font-semibold">
                    {t.confirm.title(chosen.length)}
                  </h3>
                  <div id="delete-confirm-body" className="mt-2 grid gap-1 text-body-sm">
                    {starredChosen > 0 && (
                      <p className="font-semibold text-canvas-danger">
                        {t.confirm.starred(starredChosen)}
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
                      onClick={() => setConfirming(false)}
                      className="min-h-10 rounded-control px-4 text-body-sm font-medium hover:bg-canvas"
                    >
                      {t.confirm.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirming(false);
                        remove(
                          chosen.map((mail) => mail.id),
                          true,
                        );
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
