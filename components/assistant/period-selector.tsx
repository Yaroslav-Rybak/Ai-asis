"use client";

import { CalendarDays } from "lucide-react";
import { periodOptions } from "@/lib/periods";
import { cn } from "@/lib/utils";
import type { PeriodId } from "@/types";

type PeriodSelectorProps = {
  compact?: boolean;
  value: PeriodId;
  onChange: (periodId: PeriodId) => void;
};

export function PeriodSelector({ compact = false, value, onChange }: PeriodSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <div className={compact ? "hidden" : "hidden items-center gap-1 rounded-lg border border-[#e1e1ea] bg-[#f7f7fb] p-0.5 md:flex"}>
        {periodOptions.map((option) => {
          const active = option.id === value;

          return (
            <button
              className={cn(
                "h-7 rounded-md px-2.5 text-[12px] font-medium leading-4 text-muted-foreground transition-colors hover:text-foreground",
                active && "bg-white text-primary shadow-[0_1px_4px_rgba(25,25,40,0.06)]",
              )}
              key={option.id}
              onClick={() => onChange(option.id)}
              type="button"
            >
              {option.shortLabel}
            </button>
          );
        })}
      </div>
      <label className={compact ? "relative" : "relative md:hidden"}>
        <CalendarDays className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-primary" />
        <select
          aria-label="Період аналітики"
          className={cn(
            "h-8 appearance-none rounded-lg border border-[#e1e1ea] bg-white pl-7 pr-7 text-[12px] font-medium text-foreground outline-none",
            compact && "w-[118px]",
          )}
          onChange={(event) => onChange(event.target.value as PeriodId)}
          value={value}
        >
          {periodOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
