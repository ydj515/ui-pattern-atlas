import { useState } from "react";
export function ColumnMapping({
  headers,
  sample,
  extraSamples = [],
  field,
  placeholder,
  preview,
}: {
  headers: readonly string[];
  sample: readonly string[];
  extraSamples?: readonly (readonly string[])[];
  field: string;
  placeholder: string;
  preview: string;
}) {
  const [column, setColumn] = useState("");
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {headers.map((h) => (
                <th
                  className={
                    h === column
                      ? "bg-teal-100 px-3 py-2 text-teal-900"
                      : "bg-slate-100 px-3 py-2 text-slate-600"
                  }
                  scope="col"
                  key={h}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[sample, ...extraSamples].map((row, index) => (
              <tr key={index}>
                {headers.map((h, i) => (
                  <td
                    key={h}
                    className={
                      h === column
                        ? "border-t border-teal-100 bg-teal-50 px-3 py-2"
                        : "border-t border-slate-100 px-3 py-2"
                    }
                  >
                    {row[i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <label className="flex items-center justify-between gap-2">
        {field}
        <select
          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
          value={column}
          onChange={(e) => setColumn(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {headers.map((h) => (
            <option key={h}>{h}</option>
          ))}
        </select>
      </label>
      <p
        role="status"
        className="flex items-center justify-between rounded-lg bg-teal-50 px-3 py-2 text-teal-900"
      >
        <span className="text-xs">{preview}</span>
        <strong>{sample[headers.indexOf(column)] ?? "—"}</strong>
      </p>
    </div>
  );
}
