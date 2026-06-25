"use client";

import { Monitor, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { LoginScreen } from "@/components/auth/login-screen";
import { DemoSection } from "@/components/layout/demo-section";
import { ChatHistory } from "@/components/layout/chat-history";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { demoUsers, getAccessibleVenueIds } from "@/data/demo-auth";
import { getAnalyticsSummary, getPeriodizedVenueData, getVenueData } from "@/lib/analytics";
import { defaultVenueId, demoData } from "@/data/demo-data";
import { assistantPrompts } from "@/lib/prompts";
import { defaultPeriodId } from "@/lib/periods";
import { parseAssistantQuery } from "@/lib/query-parser";
import { cn } from "@/lib/utils";
import type { AppSection, ChatHistoryItem, DemoScenario, DemoUser, PeriodId, VenueId } from "@/types";

export function AppShell() {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>("assistant");
  const [venueId, setVenueId] = useState<VenueId>(defaultVenueId);
  const [periodId, setPeriodId] = useState<PeriodId>(defaultPeriodId);
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario | null>(null);
  const [fallbackQuery, setFallbackQuery] = useState<string | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [historyItems, setHistoryItems] = useState<ChatHistoryItem[]>([
    {
      id: "digest-initial",
      scenario: "weekly-digest",
      title: "Щотижневий дайджест",
      subtitle: "Готовий огляд періоду",
    },
  ]);
  const rawData = useMemo(() => getVenueData(venueId), [venueId]);
  const selectedData = useMemo(() => getPeriodizedVenueData(rawData, periodId), [rawData, periodId]);
  const summary = useMemo(() => getAnalyticsSummary(selectedData), [selectedData]);
  const accessibleVenueIds = useMemo(() => (currentUser ? getAccessibleVenueIds(currentUser) : []), [currentUser]);
  const accessibleVenues = useMemo(
    () => demoData.map((item) => item.venue).filter((venue) => accessibleVenueIds.includes(venue.id)),
    [accessibleVenueIds],
  );

  function handleLogin(user: DemoUser) {
    setCurrentUser(user);
    setVenueId(user.venueIds[0]);
    setActiveSection("assistant");
    setSelectedScenario(null);
    setFallbackQuery(null);
    setActiveHistoryId(null);
  }

  function openScenario(scenario: DemoScenario, queryOverride?: string, historyPeriodId = periodId) {
    const prompt = assistantPrompts.find((item) => item.id === scenario);
    const historyId = `${scenario}-${Date.now()}`;

    setActiveSection("assistant");
    setSelectedScenario(scenario);
    setFallbackQuery(null);
    setActiveHistoryId(historyId);
    setHistoryItems((items) => [
      {
        id: historyId,
        scenario,
        periodId: historyPeriodId,
        title: prompt?.title ?? "Запит до асистента",
        subtitle: queryOverride ?? prompt?.question ?? "Демо-запит",
      },
      ...items.filter((item) => item.scenario !== scenario).slice(0, 5),
    ]);
  }

  function startNewChat() {
    setActiveSection("assistant");
    setSelectedScenario(null);
    setFallbackQuery(null);
    setActiveHistoryId(null);
  }

  function handleVenueChange(nextVenueId: VenueId) {
    if (!accessibleVenueIds.includes(nextVenueId)) {
      return;
    }

    setVenueId(nextVenueId);
    startNewChat();
  }

  function handleSectionChange(section: AppSection) {
    setActiveSection(section);
    if (section === "assistant") {
      startNewChat();
      return;
    }

    setSelectedScenario(null);
    setFallbackQuery(null);
    setActiveHistoryId(null);
  }

  function handleHistorySelect(item: ChatHistoryItem) {
    setActiveSection("assistant");
    setActiveHistoryId(item.id);

    if (item.periodId) {
      setPeriodId(item.periodId);
    }

    if (item.scenario) {
      setSelectedScenario(item.scenario);
      setFallbackQuery(null);
      return;
    }

    setSelectedScenario(null);
    setFallbackQuery(item.fallbackQuery ?? null);
  }

  function handleQuerySubmit(query: string) {
    const parsedQuery = parseAssistantQuery(query);

    if (parsedQuery.periodId) {
      setPeriodId(parsedQuery.periodId);
    }

    if (parsedQuery.command === "clear-chat") {
      setHistoryItems([]);
      startNewChat();
      return;
    }

    if (parsedQuery.command === "back-home") {
      startNewChat();
      return;
    }

    if (parsedQuery.command === "show-more") {
      openScenario("weekly-digest", query, parsedQuery.periodId ?? periodId);
      return;
    }

    if (parsedQuery.scenario) {
      openScenario(parsedQuery.scenario, query, parsedQuery.periodId ?? periodId);
      return;
    }

    const historyId = `fallback-${Date.now()}`;
    setActiveSection("assistant");
    setSelectedScenario(null);
    setFallbackQuery(query);
    setActiveHistoryId(historyId);
    setHistoryItems((items) => [
      {
        id: historyId,
        fallbackQuery: query,
        periodId: parsedQuery.periodId ?? periodId,
        title: "Уточнення запиту",
        subtitle: query,
      },
      ...items.slice(0, 5),
    ]);
  }

  function navigateScenario(direction: "previous" | "next") {
    if (!selectedScenario) {
      return;
    }

    const scenarioIds = assistantPrompts.map((prompt) => prompt.id);
    const currentIndex = scenarioIds.indexOf(selectedScenario);

    if (currentIndex === -1) {
      return;
    }

    const nextIndex =
      direction === "next"
        ? (currentIndex + 1) % scenarioIds.length
        : (currentIndex - 1 + scenarioIds.length) % scenarioIds.length;

    openScenario(scenarioIds[nextIndex], undefined, periodId);
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} users={demoUsers} />;
  }

  return (
    <main
      className={cn(
        "relative flex h-screen overflow-hidden bg-[#f6f6f9] text-foreground",
        mobilePreview && "items-center justify-center bg-[#ececf3] p-3",
      )}
    >
      <button
        className={cn(
          "fixed right-4 top-4 z-50 hidden h-9 items-center gap-2 rounded-full border border-[#dedee8] bg-white px-3 text-[12px] font-medium text-foreground shadow-sm transition-colors hover:bg-[#fafafd] lg:flex",
          mobilePreview && "right-5 top-5",
        )}
        onClick={() => setMobilePreview((value) => !value)}
        type="button"
      >
        {mobilePreview ? <Monitor className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
        {mobilePreview ? "Desktop" : "Mobile preview"}
      </button>

      <div
        className={cn(
          "flex h-full w-full flex-col overflow-hidden bg-[#f6f6f9] lg:flex-row",
          mobilePreview && "mobile-preview h-[860px] max-h-[calc(100vh-24px)] w-[390px] max-w-full flex-col rounded-[30px] border border-[#d9d9e4] bg-white shadow-2xl lg:flex-col",
        )}
      >
      {!mobilePreview ? (
        <Sidebar
          activeSection={activeSection}
          currentUser={currentUser}
          presentationMode={presentationMode}
          venues={accessibleVenues}
          selectedVenueId={venueId}
          onLogout={() => setCurrentUser(null)}
          onSectionChange={handleSectionChange}
          onTogglePresentationMode={() => setPresentationMode((value) => !value)}
          onVenueChange={handleVenueChange}
        />
      ) : null}
      {activeSection === "assistant" ? (
        <section className="flex min-h-0 min-w-0 flex-1">
          {!mobilePreview ? <ChatHistory
            activeHistoryId={activeHistoryId}
            items={historyItems}
            onClearHistory={() => {
              setHistoryItems([]);
              setActiveHistoryId(null);
            }}
            onNewChat={startNewChat}
            onSelectItem={handleHistorySelect}
            venue={selectedData.venue}
          /> : null}
          <AssistantPanel
            data={selectedData}
            fallbackQuery={fallbackQuery}
            isMobileMode={mobilePreview}
            onNavigateScenario={navigateScenario}
            onPeriodChange={setPeriodId}
            onPromptSelect={openScenario}
            onQuerySubmit={handleQuerySubmit}
            onReset={startNewChat}
            periodId={periodId}
            presentationMode={presentationMode}
            selectedScenario={selectedScenario}
            summary={summary}
          />
        </section>
      ) : (
        <DemoSection
          data={selectedData}
          currentUser={currentUser}
          section={activeSection}
          summary={summary}
          venue={selectedData.venue}
          isMobileMode={mobilePreview}
          presentationMode={presentationMode}
          onBackToAssistant={startNewChat}
        />
      )}
      <MobileNav activeSection={activeSection} forceVisible={mobilePreview} onSectionChange={handleSectionChange} />
      </div>
    </main>
  );
}
