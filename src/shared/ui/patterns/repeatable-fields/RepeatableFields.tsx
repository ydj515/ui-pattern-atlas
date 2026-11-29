import { useRef, useState } from "react";
export function RepeatableFields({
  initialItem,
  addLabel,
  removeLabel,
  itemLabel,
  quantityLabel,
}: {
  initialItem: string;
  addLabel: string;
  removeLabel: string;
  itemLabel: string;
  quantityLabel: string;
}) {
  const [ids, setIds] = useState([0]);
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  return (
    <div className="space-y-2">
      <p className="text-right text-xs tabular-nums text-slate-500">
        {itemLabel} · {ids.length}
      </p>
      {ids.map((id, index) => (
        <fieldset
          key={id}
          className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
        >
          <legend className="sr-only">
            {itemLabel} {index + 1}
          </legend>
          <label className="min-w-0 flex-1 text-xs font-medium text-slate-600">
            {itemLabel}
            <input
              autoFocus={id !== 0}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus:border-indigo-600"
              defaultValue={id === 0 ? initialItem : ""}
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            {quantityLabel}
            <input
              className="mt-1 block w-12 rounded-md border border-slate-300 bg-white p-1.5 text-sm tabular-nums text-slate-900"
              type="number"
              min={1}
              defaultValue={1}
            />
          </label>
          <button
            type="button"
            className="rounded-md px-1.5 py-2 text-xs text-slate-500 hover:bg-rose-50 hover:text-rose-700"
            aria-label={removeLabel + " " + (index + 1)}
            onClick={() => {
              setIds(ids.filter((row) => row !== id));
              addButton.current?.focus();
            }}
          >
            {removeLabel}
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        ref={addButton}
        className="w-full rounded-lg border border-dashed border-indigo-300 py-2 font-semibold text-indigo-700 hover:bg-indigo-50"
        onClick={() => {
          const id = nextId.current++;
          setIds([...ids, id]);
        }}
      >
        <span aria-hidden="true">＋ </span>
        {addLabel}
      </button>
    </div>
  );
}
