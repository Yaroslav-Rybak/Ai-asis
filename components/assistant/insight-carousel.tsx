"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { buildAssistantInsights } from "@/lib/insight-carousel";
import { cn } from "@/lib/utils";
import type { AnalyticsSummary, VenueAnalyticsData } from "@/types";

type InsightCarouselProps = {
  compact?: boolean;
  data: VenueAnalyticsData;
  summary: AnalyticsSummary;
};

const autoplayDelayMs = 5600;

export function InsightCarousel({ compact = false, data, summary }: InsightCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const insights = useMemo(() => buildAssistantInsights(data, summary), [data, summary]);
  const activeInsight = insights[activeIndex] ?? insights[0];
  const total = insights.length;

  useEffect(() => {
    setActiveIndex(0);
    setTimerResetKey((key) => key + 1);
  }, [data.venue.id, summary.period?.id]);

  useEffect(() => {
    if (isPaused || total <= 1) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % total);
    }, autoplayDelayMs);

    return () => window.clearTimeout(timeout);
  }, [activeIndex, isPaused, timerResetKey, total]);

  function goToPrevious() {
    setActiveIndex((index) => (index === 0 ? total - 1 : index - 1));
    setTimerResetKey((key) => key + 1);
  }

  function goToNext() {
    setActiveIndex((index) => (index + 1) % total);
    setTimerResetKey((key) => key + 1);
  }

  function goToIndex(index: number) {
    setActiveIndex(index);
    setTimerResetKey((key) => key + 1);
  }

  return (
    <section
      className={cn(
        "w-full rounded-xl border border-[#e6e4ed] bg-white shadow-[0_1px_4px_rgba(25,25,40,0.03)]",
        compact ? "px-3 py-2" : "px-3 py-2.5",
      )}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={cn("flex gap-3", compact ? "items-start" : "items-center")}>
        <span className={cn("flex shrink-0 items-center justify-center rounded-lg bg-[#f1ecff] leading-none", compact ? "h-8 w-8 text-[16px]" : "h-9 w-9 text-[18px]")}>
          {activeInsight?.icon}
        </span>

        <p className={cn("min-w-0 flex-1 text-foreground transition-opacity duration-300", compact ? "line-clamp-3 text-[12px] leading-4" : "text-[13px] leading-5")}>
          {activeInsight?.parts.map((part, index) =>
            part.strong ? (
              <strong className="font-semibold text-foreground" key={`${part.text}-${index}`}>
                {part.text}
              </strong>
            ) : (
              <span key={`${part.text}-${index}`}>{part.text}</span>
            ),
          )}
        </p>

        <div className={cn("shrink-0 items-center gap-2", compact ? "hidden" : "flex")}>
          <span className="hidden min-w-9 text-center text-[12px] font-medium leading-4 text-muted-foreground sm:inline-block">
            {activeIndex + 1} / {total}
          </span>
          <div className="hidden items-center gap-1 md:flex">
            {insights.map((insight, index) => (
              <button
                aria-label={`Показати рекомендацію ${index + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === activeIndex ? "w-4 bg-primary" : "w-1.5 bg-[#dedbe8]",
                )}
                key={insight.id}
                onClick={() => goToIndex(index)}
                type="button"
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              aria-label="Попередня рекомендація"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e0ea] bg-white text-muted-foreground transition-colors hover:bg-[#f7f5fb] hover:text-foreground"
              onClick={goToPrevious}
              type="button"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              aria-label="Наступна рекомендація"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e0ea] bg-white text-muted-foreground transition-colors hover:bg-[#f7f5fb] hover:text-foreground"
              onClick={goToNext}
              type="button"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      {compact ? (
        <div className="mt-2 flex items-center justify-between gap-2 pl-10">
          <span className="text-[11px] font-medium leading-4 text-muted-foreground">
            {activeIndex + 1} / {total}
          </span>
          <div className="flex items-center gap-1">
            <button
              aria-label="Попередня рекомендація"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e0ea] bg-white text-muted-foreground"
              onClick={goToPrevious}
              type="button"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              aria-label="Наступна рекомендація"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e0ea] bg-white text-muted-foreground"
              onClick={goToNext}
              type="button"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
