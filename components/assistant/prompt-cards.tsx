"use client";

import type { DemoScenario, PromptCard } from "@/types";

type PromptCardsProps = {
  compact?: boolean;
  onPromptSelect: (scenario: DemoScenario) => void;
  prompts: PromptCard[];
};

const promptIcons: Record<DemoScenario, string> = {
  revenue: "💰",
  "average-check": "📈",
  "repeat-guests": "👥",
  "top-items": "🍜",
  "underloaded-hours": "⏰",
  "waiter-ranking": "🏆",
  "weekly-digest": "🗓️",
  "shift-changes": "🌙",
};

export function PromptCards({ compact = false, onPromptSelect, prompts }: PromptCardsProps) {
  return (
    <div className={compact ? "grid w-full gap-2" : "grid w-full gap-2.5 md:grid-cols-2"}>
      {prompts.map((prompt) => {
        const icon = promptIcons[prompt.id];

        return (
          <button
            className={compact ? "group flex min-h-[64px] items-center gap-2.5 rounded-xl border border-[#e6e4ed] bg-white px-3 py-2.5 text-left transition-colors hover:border-[#d7cdeb] hover:bg-[#fffafd]" : "group flex min-h-[76px] items-center gap-3 rounded-xl border border-[#e6e4ed] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#d7cdeb] hover:bg-[#fffafd]"}
            key={prompt.id}
            onClick={() => onPromptSelect(prompt.id)}
            type="button"
          >
            <div className="shrink-0 text-[22px] leading-6" aria-hidden="true">
              {icon}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-[13.5px] font-semibold leading-5 text-foreground">{prompt.title}</h3>
              <p className="mt-0.5 line-clamp-2 text-[12px] leading-4 text-muted-foreground">
                {prompt.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
