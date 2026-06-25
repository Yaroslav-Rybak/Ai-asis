import { AssistantResponse } from "@/components/response/assistant-response";
import { FallbackResponse } from "@/components/assistant/fallback-response";
import { AssistantHeader } from "@/components/assistant/assistant-header";
import { WelcomeScreen } from "@/components/assistant/welcome-screen";
import { buildAssistantResponse } from "@/lib/analytics";
import { formatDate } from "@/lib/format";
import type { AnalyticsSummary, DemoScenario, PeriodId, VenueAnalyticsData } from "@/types";

type AssistantPanelProps = {
  data: VenueAnalyticsData;
  fallbackQuery: string | null;
  isMobileMode?: boolean;
  onNavigateScenario: (direction: "previous" | "next") => void;
  onPromptSelect: (scenario: DemoScenario) => void;
  onPeriodChange: (periodId: PeriodId) => void;
  onQuerySubmit: (query: string) => void;
  onReset: () => void;
  periodId: PeriodId;
  presentationMode: boolean;
  selectedScenario: DemoScenario | null;
  summary: AnalyticsSummary;
};

export function AssistantPanel({
  data,
  fallbackQuery,
  isMobileMode = false,
  onNavigateScenario,
  onPromptSelect,
  onPeriodChange,
  onQuerySubmit,
  onReset,
  periodId,
  presentationMode,
  selectedScenario,
  summary,
}: AssistantPanelProps) {
  const response = selectedScenario ? buildAssistantResponse(selectedScenario, data) : null;
  const lastDay = data.daily[data.daily.length - 1];

  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <AssistantHeader
        coverage={`${data.daily.length} днів · ${data.menuItems.length} позицій меню`}
        lastUpdated={formatDate(lastDay.date)}
        onNewChat={onReset}
        onPeriodChange={onPeriodChange}
        periodId={periodId}
        presentationMode={presentationMode}
        isMobileMode={isMobileMode}
        venue={data.venue}
        summary={summary}
      />
      {response ? (
        <AssistantResponse
          isMobileMode={isMobileMode}
          onBack={onReset}
          onNavigateScenario={onNavigateScenario}
          onQuerySubmit={onQuerySubmit}
          response={response}
        />
      ) : fallbackQuery ? (
        <FallbackResponse
          onBack={onReset}
          onPromptSelect={onPromptSelect}
          onQuerySubmit={onQuerySubmit}
          query={fallbackQuery}
          venue={data.venue}
        />
      ) : (
        <WelcomeScreen
          data={data}
          isMobileMode={isMobileMode}
          onPromptSelect={onPromptSelect}
          onQuerySubmit={onQuerySubmit}
          summary={summary}
        />
      )}
    </section>
  );
}
