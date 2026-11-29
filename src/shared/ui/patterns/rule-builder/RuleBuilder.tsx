import { useState } from "react";
export function RuleBuilder({
  conditions,
  records,
  names,
  allLabel,
  anyLabel,
  resultLabel,
}: {
  conditions: readonly string[];
  names?: readonly string[];
  records: readonly (readonly string[])[];
  allLabel: string;
  anyLabel: string;
  resultLabel: string;
}) {
  const [active, setActive] = useState<string[]>([]);
  const [all, setAll] = useState(true);
  const matches = records
    .map((record, index) => ({ record, index }))
    .filter(
      ({ record }) =>
        active.length === 0 ||
        (all ? active.every((c) => record.includes(c)) : active.some((c) => record.includes(c))),
    );
  return (
    <div className="space-y-2">
      <select
        className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1.5 font-medium text-indigo-800"
        aria-label={allLabel + " / " + anyLabel}
        value={all ? "all" : "any"}
        onChange={(e) => setAll(e.target.value === "all")}
      >
        <option value="all">{allLabel}</option>
        <option value="any">{anyLabel}</option>
      </select>
      {conditions.map((c) => (
        <label
          key={c}
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 has-checked:border-indigo-300 has-checked:bg-indigo-50"
        >
          <input
            className="accent-indigo-600"
            type="checkbox"
            checked={active.includes(c)}
            onChange={(e) =>
              setActive(e.target.checked ? [...active, c] : active.filter((item) => item !== c))
            }
          />
          {c}
        </label>
      ))}
      <div role="status" className="space-y-2 rounded-xl bg-slate-900 p-3 text-white">
        <p className="flex items-center justify-between">
          {resultLabel}
          <strong className="text-xl tabular-nums">{matches.length}</strong>
        </p>
        {names && (
          <ul className="flex flex-wrap gap-1">
            {matches.map(({ index }) => (
              <li className="rounded bg-slate-700 px-2 py-0.5 text-xs" key={index}>
                {names[index]}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
