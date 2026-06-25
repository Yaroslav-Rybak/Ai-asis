"use client";

import { ArrowLeft, HelpCircle, SearchCheck } from "lucide-react";
import { ChatInput } from "@/components/assistant/chat-input";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { Button } from "@/components/ui/button";
import { assistantPrompts } from "@/lib/prompts";
import type { DemoScenario, Venue } from "@/types";

type FallbackResponseProps = {
  query: string;
  venue: Venue;
  onBack: () => void;
  onPromptSelect: (scenario: DemoScenario) => void;
  onQuerySubmit: (query: string) => void;
};

const suggestedScenarios: DemoScenario[] = [
  "revenue",
  "average-check",
  "underloaded-hours",
];

export function FallbackResponse({
  query,
  venue,
  onBack,
  onPromptSelect,
  onQuerySubmit,
}: FallbackResponseProps) {
  const suggestions = assistantPrompts.filter((prompt) => suggestedScenarios.includes(prompt.id));

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#fafafd]">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <Button className="bg-white" onClick={onBack} type="button" variant="outline">
              <ArrowLeft className="h-3.5 w-3.5" />
              До запитань
            </Button>
            <span className="rounded-md border border-[#e4e4ec] bg-white px-2 py-1 text-[12px] text-muted-foreground">
              Демо-режим
            </span>
          </div>

          <section className="rounded-lg border border-[#e5e5ec] bg-white p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f2edff] text-primary">
                <HelpCircle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium leading-5 text-primary">Запит потребує уточнення</p>
                <h2 className="mt-1 text-[24px] font-semibold leading-8 tracking-normal">
                  Я не знайшов готовий демо-сценарій
                </h2>
                <p className="mt-3 max-w-3xl text-[14px] leading-6 text-foreground">
                  Запит “{query}” не збігається з підготовленими сценаріями для {venue.name}. У демо
                  я можу допомогти з виручкою, середнім чеком, повторними гостями, топ стравами,
                  слабкими годинами, офіціантами та щотижневим дайджестом.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f1ff] text-primary">
                <SearchCheck className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="text-[13px] font-semibold leading-5">Спробуйте один із запитів</h3>
                <p className="text-[12px] leading-4 text-muted-foreground">
                  Приклади нижче відкривають повноцінні демо-відповіді
                </p>
              </div>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {suggestions.map((prompt) => (
                <button
                  className="rounded-lg border border-[#e5e5ec] bg-[#fafafd] px-3 py-3 text-left transition-colors hover:border-[#d5cbed] hover:bg-white"
                  key={prompt.id}
                  onClick={() => onPromptSelect(prompt.id)}
                  type="button"
                >
                  <span className="block text-[13px] font-semibold leading-5 text-foreground">
                    {prompt.title}
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-muted-foreground">
                    {prompt.question}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-[#ddd6ef] bg-[#fbf9ff] p-4">
            <div className="mb-2 flex items-center gap-2">
              <PixelHeart size="sm" />
              <h3 className="text-[13px] font-semibold leading-5">Що робити далі</h3>
            </div>
            <p className="text-[12px] leading-5 text-muted-foreground">
              Напишіть коротше: “виручка за 30 днів”, “середній чек”, “повторні гості”,
              “топ страви”, “слабкі години”, “офіціанти” або “щотижневий дайджест”.
              Період у фразі буде застосовано автоматично.
            </p>
          </section>
        </div>
      </div>
      <ChatInput onSubmit={onQuerySubmit} />
    </div>
  );
}
