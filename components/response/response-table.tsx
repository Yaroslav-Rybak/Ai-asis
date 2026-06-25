"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResponseTable as ResponseTableType } from "@/types";

type ResponseTableProps = {
  compact?: boolean;
  table: ResponseTableType;
};

export function ResponseTable({ compact = false, table }: ResponseTableProps) {
  const [showAllRows, setShowAllRows] = useState(false);
  const visibleRows = compact && !showAllRows ? table.rows.slice(0, 5) : table.rows;

  return (
    <Card className="border-[#e5e5ec]">
      <CardHeader className="pb-2">
        <CardTitle>ДЕТАЛІЗАЦІЯ · {table.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={compact ? "grid gap-2" : "grid gap-2 sm:hidden"}>
          {visibleRows.map((row) => (
            <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={row.join("-")}>
              <p className="text-[13px] font-semibold leading-5 text-foreground">{row[0]}</p>
              <div className="mt-2 grid gap-1.5">
                {row.slice(1).map((cell, index) => (
                  <div className="flex items-center justify-between gap-3 text-[12px] leading-5" key={`${cell}-${index}`}>
                    <span className="text-muted-foreground">{table.columns[index + 1]}</span>
                    <span className="text-right font-medium text-foreground">{cell}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
          {compact && table.rows.length > visibleRows.length ? (
            <button
              className="h-9 rounded-lg border border-[#ded8ef] bg-white px-3 text-[12px] font-semibold text-primary"
              onClick={() => setShowAllRows(true)}
              type="button"
            >
              Показати ще {table.rows.length - visibleRows.length}
            </button>
          ) : null}
        </div>
        {!compact ? <DesktopTable table={table} /> : null}
      </CardContent>
    </Card>
  );
}

function DesktopTable({ table }: { table: ResponseTableType }) {
  return (
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[560px] border-separate border-spacing-0 text-[13px]">
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th
                className="border-b border-[#e9e9f0] bg-[#fafafd] px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground first:rounded-l-md last:rounded-r-md"
                key={column}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.join("-")}>
              {row.map((cell) => (
                <td className="border-b border-[#eeeef4] px-3 py-2.5 text-foreground" key={cell}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
