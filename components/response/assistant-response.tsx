"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Copy, Lightbulb } from "lucide-react";
import { ChatInput } from "@/components/assistant/chat-input";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { ScenarioChart } from "@/components/charts/scenario-chart";
import { AlertsPanel } from "@/components/response/alerts-panel";
import { OwnerReportBrief } from "@/components/response/owner-report-brief";
import { ResponseMeta } from "@/components/response/response-meta";
import { ResponseTable } from "@/components/response/response-table";
import { WeeklyDigestCard } from "@/components/response/weekly-digest-card";
import { Button } from "@/components/ui/button";
import type { AssistantResponse as AssistantResponseType, OwnerAction } from "@/types";

type AssistantResponseProps = {
  response: AssistantResponseType;
  isMobileMode?: boolean;
  onBack: () => void;
  onNavigateScenario: (direction: "previous" | "next") => void;
  onQuerySubmit: (query: string) => void;
};

export function AssistantResponse({ response, isMobileMode = false, onBack, onNavigateScenario, onQuerySubmit }: AssistantResponseProps) {
  const responseSteps = useMemo(
    () => [
      "Аналізую запит",
      "Формую коротку відповідь",
      "Перевіряю контекст і покриття",
      "Будую графік",
      "Готую деталізацію",
      ...(response.weeklyDigest ? ["Збираю дайджест"] : []),
      "Виділяю ключові інсайти",
      "Перевіряю ризики",
      "Формую рекомендації",
      "Готую наступні дії",
    ],
    [response.weeklyDigest],
  );
  const [visibleStep, setVisibleStep] = useState(0);
  const [compactReport, setCompactReport] = useState(isMobileMode);
  const [simpleMode, setSimpleMode] = useState(isMobileMode);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [taskPrepared, setTaskPrepared] = useState(false);
  const done = visibleStep >= responseSteps.length;
  const directAnswer = simpleMode ? simplifyText(response.directAnswer) : response.directAnswer;
  const typedAnswer = useTypewriter(directAnswer, visibleStep >= 1);

  useEffect(() => {
    setVisibleStep(0);

    setCompactReport(isMobileMode);
    setSimpleMode(isMobileMode);
    setCopiedSummary(false);
    setTaskPrepared(false);

    const timer = window.setInterval(() => {
      setVisibleStep((current) => {
        if (current >= responseSteps.length) {
          window.clearInterval(timer);
          return current;
        }

        return current + 1;
      });
    }, isMobileMode ? 420 : 560);

    return () => window.clearInterval(timer);
  }, [isMobileMode, response.scenario, response.selectedPeriod, response.question, responseSteps.length]);

  async function copyReportSummary() {
    const firstAction = response.nextActions[0];
    const text = [
      `${response.title}`,
      response.directAnswer,
      `Період: ${response.selectedPeriod}`,
      firstAction ? `Дія: ${firstAction.task}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
    } catch {
      setCopiedSummary(true);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#fafafd]">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-5 sm:py-5">
        <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Button className="h-8 bg-white px-2.5" onClick={() => onNavigateScenario("previous")} type="button" variant="outline">
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className={isMobileMode ? "sr-only" : ""}>Назад</span>
              </Button>
              <Button className="h-8 bg-white px-2.5" onClick={onBack} type="button" variant="outline">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className={isMobileMode ? "sr-only" : ""}>До меню</span>
              </Button>
              <Button className="h-8 bg-white px-2.5" onClick={() => onNavigateScenario("next")} type="button" variant="outline">
                <span className={isMobileMode ? "sr-only" : ""}>Вперед</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <button
              className="h-8 rounded-md border border-[#ded8ef] bg-white px-2.5 text-[12px] font-medium text-primary"
              onClick={() => setCompactReport((value) => !value)}
              type="button"
            >
              {compactReport ? "Детально" : "Коротко"}
            </button>
            <span className="rounded-md border border-[#e4e4ec] bg-white px-2 py-1 text-[12px] text-muted-foreground">
              {response.selectedPeriod}
            </span>
          </div>

          <GeneratingStatus done={done} label={responseSteps[Math.min(visibleStep, responseSteps.length - 1)]} progress={visibleStep / responseSteps.length} />

          {visibleStep >= 1 ? (
            <section className="animate-in fade-in slide-in-from-bottom-1 rounded-lg border border-[#e5e5ec] bg-white p-4 duration-300 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f2edff] text-primary">
                  <PixelHeart size="sm" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium leading-5 text-primary">{response.question}</p>
                  <h2 className="mt-1 text-[20px] font-semibold leading-7 tracking-normal sm:text-[22px]">
                    {response.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-[#f2edff] px-2 py-1 text-[11px] font-medium leading-4 text-primary">
                      {response.selectedPeriod}
                    </span>
                    <span className="rounded-md border border-[#e6e6ee] bg-[#fafafd] px-2 py-1 text-[11px] leading-4 text-muted-foreground">
                      {response.comparisonBasis}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <p className="text-[11px] font-semibold uppercase leading-4 text-muted-foreground">
                      Пряма відповідь
                    </p>
                    <button
                      className="rounded-full border border-[#ded8ef] bg-white px-2 py-0.5 text-[10px] font-medium text-primary transition-colors hover:bg-[#f8f5ff]"
                      onClick={() => setSimpleMode((value) => !value)}
                      type="button"
                    >
                      {simpleMode ? "Показати повніше" : "Поясни простіше"}
                    </button>
                  </div>
                  <p className="mt-2 min-h-[48px] max-w-3xl text-[14px] leading-6 text-foreground">
                    {typedAnswer}
                    {typedAnswer.length < directAnswer.length ? (
                      <span className="ml-0.5 inline-block h-4 w-1 animate-pulse rounded-full bg-primary align-middle" />
                    ) : null}
                  </p>
                </div>
              </div>

              {visibleStep >= 2 ? (
                <div className="mt-4 animate-in fade-in duration-300">
                  <ResponseMeta response={response} />
                </div>
              ) : null}
            </section>
          ) : (
            <ResponseSkeleton />
          )}

          {visibleStep >= 3 ? <ScenarioChart chart={response.chart} compact={isMobileMode} /> : null}
          {!compactReport && visibleStep >= 4 ? <ResponseTable compact={isMobileMode} table={response.table} /> : null}
          {!compactReport && response.weeklyDigest && visibleStep >= 5 ? <WeeklyDigestCard response={response} /> : null}
          {!compactReport && visibleStep >= (response.weeklyDigest ? 6 : 5) ? <OwnerReportBrief response={response} /> : null}
          {visibleStep >= (response.weeklyDigest ? 7 : 6) ? <ListCard icon={Lightbulb} items={response.keyInsights.slice(0, compactReport ? 3 : response.keyInsights.length)} title="КЛЮЧОВІ ІНСАЙТИ" /> : null}
          {!compactReport && visibleStep >= (response.weeklyDigest ? 8 : 7) ? <AlertsPanel response={response} /> : null}
          {!compactReport && visibleStep >= (response.weeklyDigest ? 9 : 8) ? <ListCard icon={CheckCircle2} items={response.recommendations} title="РЕКОМЕНДАЦІЇ" /> : null}
          {visibleStep >= (response.weeklyDigest ? 10 : 9) ? <ActionBlock items={response.nextActions} /> : null}
          {visibleStep >= 3 ? (
            <ReportActionDock
              compactReport={compactReport}
              copied={copiedSummary}
              onCopy={copyReportSummary}
              onPrepareTask={() => setTaskPrepared(true)}
              onToggleDetails={() => setCompactReport((value) => !value)}
              taskPrepared={taskPrepared}
            />
          ) : null}
        </div>
      </div>
      <ChatInput onSubmit={onQuerySubmit} />
    </div>
  );
}

function GeneratingStatus({ done, label, progress }: { done: boolean; label: string; progress: number }) {
  return (
    <section className="rounded-lg border border-[#e6e6ee] bg-white px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f2edff]">
            <PixelHeart size="sm" />
          </span>
          <div>
            <p className="text-[12px] font-semibold leading-4 text-foreground">
              {done ? "Відповідь готова" : label}
            </p>
            <p className="text-[11px] leading-4 text-muted-foreground">
              {done ? "Можна поставити уточнююче питання нижче" : "AI crm збирає відповідь з демо-даних"}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[10px] text-muted-foreground">
          {Math.min(100, Math.round(progress * 100))}%
        </span>
      </div>
      {!done ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ececf3]">
          <div className="h-full rounded-full bg-primary transition-all duration-700 ease-out" style={{ width: `${Math.max(8, Math.min(100, progress * 100))}%` }} />
        </div>
      ) : null}
    </section>
  );
}

function useTypewriter(text: string, enabled: boolean) {
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    if (!enabled) {
      setVisibleText("");
      return;
    }

    setVisibleText("");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 3;
      setVisibleText(text.slice(0, index));

      if (index >= text.length) {
        window.clearInterval(timer);
      }
    }, 14);

    return () => window.clearInterval(timer);
  }, [enabled, text]);

  return visibleText;
}

function ReportActionDock({
  compactReport,
  copied,
  onCopy,
  onPrepareTask,
  onToggleDetails,
  taskPrepared,
}: {
  compactReport: boolean;
  copied: boolean;
  onCopy: () => void;
  onPrepareTask: () => void;
  onToggleDetails: () => void;
  taskPrepared: boolean;
}) {
  return (
    <section className="sticky bottom-2 z-20 rounded-xl border border-[#ded8ef] bg-white/95 p-2 shadow-[0_14px_34px_rgba(35,31,50,0.12)] backdrop-blur">
      <div className="grid gap-1.5 sm:grid-cols-3">
        <button
          className="flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[12px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90"
          onClick={onCopy}
          type="button"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Скопійовано" : "Скопіювати підсумок"}
        </button>
        <button
          className="flex h-9 items-center justify-center gap-2 rounded-lg border border-[#e6e2f1] bg-[#fbf9ff] px-3 text-[12px] font-semibold text-primary transition-colors hover:bg-[#f3edff]"
          onClick={onPrepareTask}
          type="button"
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          {taskPrepared ? "Задача готова" : "Створити задачу"}
        </button>
        <button
          className="h-9 rounded-lg border border-[#e6e6ee] bg-white px-3 text-[12px] font-semibold text-muted-foreground transition-colors hover:bg-[#fafafd] hover:text-foreground"
          onClick={onToggleDetails}
          type="button"
        >
          {compactReport ? "Показати деталі" : "Сховати деталі"}
        </button>
      </div>
      {taskPrepared ? (
        <p className="mt-2 rounded-md bg-[#f7fffb] px-2.5 py-1.5 text-[11px] leading-4 text-[#047857]">
          Demo-задачу підготовлено для керуючого. У реальному продукті вона піде в центр дій.
        </p>
      ) : null}
    </section>
  );
}

function simplifyText(text: string) {
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0] ?? text;
  return firstSentence.length > 120 ? `${firstSentence.slice(0, 117)}...` : firstSentence;
}

function ResponseSkeleton() {
  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f2edff]">
          <PixelHeart size="sm" />
        </span>
        <div className="w-full max-w-3xl space-y-3">
          <div className="h-3 w-32 animate-pulse rounded-full bg-[#eeeef4]" />
          <div className="h-6 w-64 animate-pulse rounded-full bg-[#e8e3f7]" />
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded-full bg-[#f0f0f5]" />
            <div className="h-3 w-5/6 animate-pulse rounded-full bg-[#f0f0f5]" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-[#f0f0f5]" />
          </div>
        </div>
      </div>
    </section>
  );
}

type ListCardProps = {
  icon: typeof Lightbulb;
  title: string;
  items: string[];
};

function ListCard({ icon: Icon, items, title }: ListCardProps) {
  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f1ff] text-primary">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <h3 className="text-[13px] font-semibold leading-5">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li className="rounded-md bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ActionBlock({ items }: { items: OwnerAction[] }) {
  return (
    <section className="rounded-lg border border-[#ddd6ef] bg-[#fbf9ff] p-4">
      <h3 className="mb-3 text-[13px] font-semibold leading-5">ЩО РОБИТИ ДАЛІ</h3>
      <ol className="space-y-2.5">
        {items.map((item, index) => (
          <li
            className="rounded-md bg-white px-3 py-2.5 text-[12px] leading-5 text-muted-foreground"
            key={item.task}
          >
            <div className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {index + 1}
              </span>
              <span className="font-medium text-foreground">{item.task}</span>
            </div>
            <div className="mt-2 space-y-1 pl-7">
              <p>
                <span className="font-medium text-foreground">Чому зараз: </span>
                {item.whyNow}
              </p>
              <p>
                <span className="font-medium text-foreground">Очікуваний ефект: </span>
                {item.expectedEffect}
              </p>
              <p>
                <span className="font-medium text-foreground">Відповідальний: </span>
                {item.owner}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
