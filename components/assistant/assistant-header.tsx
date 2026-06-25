import { Info, PanelLeft, Plus } from "lucide-react";
import { PeriodSelector } from "@/components/assistant/period-selector";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AnalyticsSummary, PeriodId, Venue } from "@/types";

type AssistantHeaderProps = {
  coverage: string;
  lastUpdated: string;
  onNewChat: () => void;
  onPeriodChange: (periodId: PeriodId) => void;
  periodId: PeriodId;
  presentationMode: boolean;
  isMobileMode?: boolean;
  venue: Venue;
  summary: AnalyticsSummary;
};

export function AssistantHeader({
  coverage,
  lastUpdated,
  onNewChat,
  onPeriodChange,
  periodId,
  presentationMode,
  isMobileMode = false,
  venue,
  summary,
}: AssistantHeaderProps) {
  const revenueChange = summary.revenueChange === null ? null : formatPercent.format(summary.revenueChange);

  return (
    <header className="border-b border-[#e5e5ec] bg-white">
      <div className={cn("flex items-center justify-between gap-2 px-5", isMobileMode ? "min-h-[58px] px-3 py-2" : "h-[56px]")}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            aria-label="Мобільне меню буде доступне після адаптації демо"
            className="lg:hidden"
            disabled
            size="icon"
            variant="ghost"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className={cn("truncate font-semibold leading-5", isMobileMode ? "text-[14px]" : "text-[16px]")}>AI-помічник</h1>
              <span className="rounded-full bg-[#f0edf8] px-1.5 py-0.5 text-[10px] font-medium uppercase leading-3 text-primary">
                beta
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] leading-4 text-muted-foreground">
              {venue.name} · {formatCurrency.format(summary.revenue)} · {summary.period?.label ?? "Період"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {revenueChange && !isMobileMode ? (
            <span className="hidden rounded-md border border-[#e5e5ec] bg-[#fbfbfd] px-2 py-1 text-[12px] leading-4 text-muted-foreground xl:inline-flex">
              {revenueChange} до бази
            </span>
          ) : null}
          <PeriodSelector compact={isMobileMode} onChange={onPeriodChange} value={periodId} />
          <Button className={cn("h-8 rounded-md bg-primary text-[13px] text-white hover:bg-primary/90", isMobileMode ? "w-8 px-0" : "px-3")} onClick={onNewChat} type="button">
            <Plus className="h-3.5 w-3.5" />
            <span className={isMobileMode ? "sr-only" : ""}>Новий чат</span>
          </Button>
        </div>
      </div>
      {!presentationMode && !isMobileMode ? (
        <div className="flex min-h-8 items-center border-t border-[#eeeef4] bg-[#fbfbfd] px-5 text-[12px] leading-4 text-muted-foreground">
          <Info className="mr-2 h-3.5 w-3.5 text-primary" />
          <span className="min-w-0 truncate">
            Демо-дані · Оновлено: {lastUpdated} · Покриття: {coverage}
          </span>
        </div>
      ) : null}
    </header>
  );
}
