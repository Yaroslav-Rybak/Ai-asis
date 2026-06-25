import { ChatInput } from "@/components/assistant/chat-input";
import { InsightCarousel } from "@/components/assistant/insight-carousel";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { PromptCards } from "@/components/assistant/prompt-cards";
import { assistantPrompts } from "@/lib/prompts";
import type { AnalyticsSummary, DemoScenario, VenueAnalyticsData } from "@/types";

type WelcomeScreenProps = {
  data: VenueAnalyticsData;
  isMobileMode?: boolean;
  onPromptSelect: (scenario: DemoScenario) => void;
  onQuerySubmit: (query: string) => void;
  summary: AnalyticsSummary;
};

export function WelcomeScreen({ data, isMobileMode = false, onPromptSelect, onQuerySubmit, summary }: WelcomeScreenProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#fafafd]">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 sm:px-5">
        <div className={isMobileMode ? "mx-auto flex min-h-full w-full max-w-[860px] flex-col items-center pb-3" : "mx-auto flex min-h-full w-full max-w-[860px] flex-col items-center"}>
          <div className={isMobileMode ? "sticky top-0 z-20 w-full bg-[#fafafd] pt-2 pb-2" : "sticky top-0 z-20 w-full bg-[#fafafd] pt-3 pb-2.5"}>
            <InsightCarousel compact={isMobileMode} data={data} summary={summary} />
          </div>

          <section className={isMobileMode ? "flex flex-col items-center justify-center py-5 text-center" : "flex flex-1 flex-col items-center justify-center pb-6 pt-2 text-center"}>
            <PixelHeart className={isMobileMode ? "mb-3" : "mb-4"} />
            <h2 className={isMobileMode ? "text-[22px] font-semibold leading-7 tracking-normal text-foreground" : "text-[30px] font-semibold leading-9 tracking-normal text-foreground"}>
              Привіт! Я твій <span className="text-primary">AI-помічник</span>
            </h2>
            <p className="mt-3 max-w-[520px] text-[13px] leading-5 text-muted-foreground sm:text-[14px] sm:leading-6">
              Запитай про {data.venue.name}: оборот, страви, гостей, офіціантів або сигнали за{" "}
              {summary.period?.label ?? "обраний період"}.
            </p>
          </section>

          <section className="w-full">
            <div className="mb-2.5 flex w-full items-center justify-between">
              <div>
                <h3 className="text-[13px] font-semibold leading-5 text-foreground">Швидкі сценарії</h3>
                <p className="text-[11.5px] leading-4 text-muted-foreground">
                  Відкрий готовий аналіз або напиши питання нижче
                </p>
              </div>
              <span className="rounded-full border border-[#e6e6ee] bg-white px-2.5 py-1 text-[11px] text-muted-foreground">
                7 сценаріїв
              </span>
            </div>

            <PromptCards compact={isMobileMode} onPromptSelect={onPromptSelect} prompts={assistantPrompts} />
          </section>
        </div>
      </div>
      <ChatInput onSubmit={onQuerySubmit} />
    </div>
  );
}
