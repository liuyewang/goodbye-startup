import type { ReactNode } from "react";

export default function ComparisonTable({
  columns,
  rows,
  paired = false,
  caption,
}: {
  columns:
    | readonly [string, string, string]
    | readonly [string, string, string, string];
  rows: readonly (readonly [string, ReactNode, ReactNode, ReactNode?])[];
  paired?: boolean;
  caption?: string;
}): React.JSX.Element {
  return (
    <table
      className={`${paired ? "paired-table" : ""} w-full table-fixed text-left text-sm [overflow-wrap:anywhere] ${columns.length > 3 ? "min-w-[26rem]" : ""}`}
    >
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead>
        <tr className="border-b border-dark-200 align-top">
          {columns.map((column, index) => (
            <th
              key={column}
              scope="col"
              className={index === 0 ? "w-1/4 pr-2 pb-2" : "px-2 pb-2"}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...values]) => (
          <tr
            key={label}
            className="border-b border-dark-200 align-top last:border-0"
          >
            <th scope="row" className="py-3 pr-2 font-medium">
              {label}
            </th>
            {values.map((value, index) => (
              <td key={columns[index + 1]} className="px-2 py-3">
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
