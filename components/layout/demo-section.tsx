"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  Clock3,
  ClipboardList,
  Columns3,
  Copy,
  Download,
  FileBarChart2,
  Filter,
  LayoutDashboard,
  MoreHorizontal,
  PlugZap,
  Plus,
  Printer,
  Search,
  Settings,
  Upload,
  UserRoundCog,
  UsersRound,
} from "lucide-react";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { OwnerHomeSections } from "@/components/assistant/owner-home-sections";
import { AiDocumentsView } from "@/components/documents/ai-documents-view";
import { Button } from "@/components/ui/button";
import { venueConnectionProfiles } from "@/data/demo-auth";
import { buildAssistantResponse, getAlertSignals } from "@/lib/analytics";
import { formatCurrency, formatHour, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AlertSeverity,
  AnalyticsSummary,
  AppSection,
  DataSourceStatus,
  DemoUser,
  Venue,
  VenueConnectionProfile,
  VenueAnalyticsData,
} from "@/types";

type DemoSectionProps = {
  section: AppSection;
  data: VenueAnalyticsData;
  currentUser: DemoUser;
  summary: AnalyticsSummary;
  venue: Venue;
  isMobileMode?: boolean;
  presentationMode: boolean;
  onBackToAssistant: () => void;
};

const sectionCopy: Record<
  Exclude<AppSection, "assistant" | "documents">,
  {
    icon: typeof LayoutDashboard;
    eyebrow: string;
    title: string;
    description: string;
  }
> = {
  overview: {
    icon: LayoutDashboard,
    eyebrow: "Огляд закладу",
    title: "Огляд закладу",
    description:
      "Тут зібрані гроші, гості, меню, команда та ризики для власника.",
  },
  actions: {
    icon: ClipboardList,
    eyebrow: "Центр дій",
    title: "Центр дій для команди",
    description:
      "Пріоритетні задачі для керуючого, залу й операційної команди на основі сигналів демо-аналітики.",
  },
  "owner-report": {
    icon: FileBarChart2,
    eyebrow: "Звіт власника",
    title: "Короткий звіт для власника",
    description:
      "Готовий управлінський підсумок: що змінилось, де ризики, які рішення варто прийняти цього тижня.",
  },
  connections: {
    icon: PlugZap,
    eyebrow: "Підключення",
    title: "Підключення закладу",
    description:
      "Provisioning workspace, статуси джерел даних і контроль готовності AI crm для закладу.",
  },
  guests: {
    icon: UsersRound,
    eyebrow: "Гості",
    title: "Гостьова аналітика",
    description:
      "Повторні гості, новий потік, ризик втрати лояльності та дії для повернення гостей.",
  },
  menu: {
    icon: ChefHat,
    eyebrow: "Меню",
    title: "Меню-аналітика",
    description:
      "Топові позиції, маржа, залежність від хітів меню та ідеї для сетів.",
  },
  team: {
    icon: UserRoundCog,
    eyebrow: "Команда",
    title: "Командний зріз",
    description:
      "Офіціанти, чайові, середній чек на співробітника та coaching-сигнали.",
  },
  traffic: {
    icon: Clock3,
    eyebrow: "Трафік і години",
    title: "Погодинний аналіз",
    description:
      "Слабкі години, пікові слоти, навантаження команди та можливості для промо.",
  },
  alerts: {
    icon: Bell,
    eyebrow: "Алерти",
    title: "Сигнали ризику за демо-даними",
    description:
      "Тут зібрані пріоритетні сигнали: що просідає, чому це важливо і яку дію варто зробити.",
  },
  settings: {
    icon: Settings,
    eyebrow: "Налаштування продукту",
    title: "Налаштування демо",
    description:
      "Ролі команди, джерела даних, інтеграції POS та правила сповіщень у frontend-only режимі.",
  },
};

export function DemoSection({
  currentUser,
  data,
  section,
  summary,
  venue,
  isMobileMode = false,
  presentationMode,
  onBackToAssistant,
}: DemoSectionProps) {
  const [sectionStep, setSectionStep] = useState(0);

  useEffect(() => {
    if (isMobileMode) {
      setSectionStep(2);
      return;
    }

    setSectionStep(0);

    const timer = window.setInterval(() => {
      setSectionStep((current) => {
        if (current >= 2) {
          window.clearInterval(timer);
          return current;
        }

        return current + 1;
      });
    }, 460);

    return () => window.clearInterval(timer);
  }, [section, data.venue.id, isMobileMode, summary.period?.id]);

  if (section === "assistant") {
    return null;
  }

  if (section === "documents") {
    return <AiDocumentsView onBackToAssistant={onBackToAssistant} />;
  }

  const copy = sectionCopy[section];
  const Icon = copy.icon;
  const alerts = getAlertSignals(data);
  const sectionReady = isMobileMode || sectionStep >= 2;
  const executiveSummary = getSectionExecutiveSummary(section, data, summary);

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#fafafd]">
      <header className="border-b border-[#e5e5ec] bg-white">
        <div className={cn("flex items-center justify-between gap-2", isMobileMode ? "min-h-[56px] px-3 py-2" : "h-[56px] px-5")}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2edff] text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-[16px] font-semibold leading-5">{copy.eyebrow}</h1>
              <p className="mt-0.5 truncate text-[12px] leading-4 text-muted-foreground">
                {venue.name} · {summary.period?.label ?? "демо-період"}
              </p>
            </div>
          </div>
          <Button
            className={cn("h-8 rounded-md bg-primary text-[13px] text-white hover:bg-primary/90", isMobileMode ? "w-8 px-0" : "px-3")}
            onClick={onBackToAssistant}
            type="button"
          >
            <PixelHeart size="sm" />
            <span className={isMobileMode ? "sr-only" : ""}>Відкрити AI асистент</span>
          </Button>
        </div>
        {!presentationMode && !isMobileMode ? (
          <div className="flex min-h-8 items-center gap-2 border-t border-[#eeeef4] bg-[#fbfbfd] px-5 text-[12px] leading-4 text-muted-foreground">
            <CheckCircle2 className="mr-2 h-3.5 w-3.5 text-primary" />
            <span className="rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]">дані підключені</span>
            <span className="min-w-0 truncate">Демо-режим · {summary.period?.label ?? "обраний період"}</span>
          </div>
        ) : null}
      </header>

      <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", isMobileMode ? "px-3 py-3" : "px-5 py-4")}>
        <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
          {!presentationMode && !isMobileMode ? (
            <SectionStatusBar
              onBackToAssistant={onBackToAssistant}
              period={summary.period?.label ?? "демо-період"}
              profile={venueConnectionProfiles[data.venue.id]}
            />
          ) : null}

          {!sectionReady ? <SectionGenerationStatus step={sectionStep} title={copy.eyebrow} /> : null}
          {isMobileMode || sectionStep >= 1 ? <ExecutiveSummaryCard compact={isMobileMode} summary={executiveSummary} /> : null}

          {sectionReady ? (
            <>
          {section === "overview" ? (
            <OverviewAnalyticsView
              data={data}
              summary={summary}
            />
          ) : null}
          {section === "connections" ? (
            <ConnectionsView currentUser={currentUser} data={data} presentationMode={presentationMode} />
          ) : null}
          {section === "actions" ? (
            <ActionCenterView data={data} summary={summary} presentationMode={presentationMode} />
          ) : null}
          {section === "owner-report" ? (
            <OwnerReportView data={data} summary={summary} />
          ) : null}

          {section !== "overview" && section !== "connections" && section !== "actions" && section !== "owner-report" ? (
            <div className="grid gap-2 md:grid-cols-3">
            <MetricCard label={`💰 Оборот · ${summary.period?.label ?? "період"}`} value={formatCurrency.format(summary.revenue)} />
            <MetricCard label="📊 Середній чек" value={formatCurrency.format(summary.averageCheck)} />
            <MetricCard label="👥 Повторні гості" value={formatPercent.format(summary.repeatGuestRate)} />
            </div>
          ) : null}

          {section === "alerts" ? (
            <AlertsDemoView alerts={alerts} />
          ) : null}

          {section === "guests" ? <GuestsView data={data} summary={summary} /> : null}
          {section === "menu" ? <MenuView data={data} presentationMode={presentationMode} /> : null}
          {section === "team" ? <TeamView data={data} /> : null}
          {section === "traffic" ? <TrafficView data={data} summary={summary} /> : null}
          {section === "settings" ? <SettingsView venue={venue} presentationMode={presentationMode} /> : null}

          {section !== "overview" && section !== "connections" && section !== "actions" && section !== "owner-report" && section !== "alerts" && section !== "guests" && section !== "menu" && section !== "team" && section !== "traffic" && section !== "settings" ? (
            <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f1ff] text-primary">
                <Clock3 className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="text-[13px] font-semibold leading-5">Що вже працює в демо</h3>
                <p className="text-[12px] leading-4 text-muted-foreground">
                  Ці дії доступні через AI асистента
                </p>
              </div>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {[
                "Запити про оборот, чек, гостей і меню",
                "Сигнали ризику та рекомендації",
                summary.underloadedHours.length
                  ? `Слабкі години: ${summary.underloadedHours.map(formatHour).join(", ")}`
                  : "Погодинний аналіз без критичних провалів",
              ].map((item) => (
                <button
                  className="rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-3 text-left text-[12px] leading-5 text-muted-foreground transition-colors hover:border-[#d5cbed] hover:bg-white"
                  key={item}
                  onClick={onBackToAssistant}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
            </section>
          ) : null}
            </>
          ) : (
            <SectionContentSkeleton />
          )}
        </div>
      </div>
    </section>
  );
}

function OverviewAnalyticsView({
  data,
  summary,
}: {
  data: VenueAnalyticsData;
  summary: AnalyticsSummary;
}) {
  return <OwnerHomeSections data={data} summary={summary} />;
}

type SectionExecutiveSummary = {
  answer: string;
  action: string;
  impact: string;
};

function getSectionExecutiveSummary(
  section: Exclude<AppSection, "assistant" | "documents">,
  data: VenueAnalyticsData,
  summary: AnalyticsSummary,
): SectionExecutiveSummary {
  const topAlert = getAlertSignals(data)[0];
  const topItem = maxBy(data.menuItems, (item) => item.revenue);
  const lowMarginItem = minBy(data.menuItems, (item) => item.margin);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const lowTipWaiter = minBy(data.waiters, (waiter) => waiter.tips / Math.max(waiter.revenue, 1));
  const leader = maxBy(data.waiters, (waiter) => waiter.revenue);

  const map: Record<Exclude<AppSection, "assistant" | "documents">, SectionExecutiveSummary> = {
    overview: {
      answer: `${data.venue.name}: оборот ${formatCurrency.format(summary.revenue)}, повторні гості ${formatPercent.format(summary.repeatGuestRate)}.`,
      action: topAlert?.suggestedAction ?? "Перевірити слабкі години й меню.",
      impact: "Дає власнику швидкий зріз без переходу в окремі звіти.",
    },
    actions: {
      answer: `Найближчий фокус: слабкий слот ${formatHour(weakestHour.hour)} і маржа “${lowMarginItem.name}”.`,
      action: "Взяти одну задачу в роботу й закріпити відповідального.",
      impact: "Менше розпорошення команди, швидше видно ефект.",
    },
    "owner-report": {
      answer: `За ${summary.period?.label ?? "період"} головний ризик: ${topAlert?.title ?? "критичних ризиків немає"}.`,
      action: "Скопіювати короткий звіт і передати керуючому.",
      impact: "Власник отримує рішення, а не набір графіків.",
    },
    connections: {
      answer: "Джерела даних показують готовність AI crm для закладу.",
      action: "Дозакрити джерела з неповним покриттям.",
      impact: "Чим повніші дані, тим точніші сигнали й рекомендації.",
    },
    guests: {
      answer: `Повторні гості зараз ${formatPercent.format(summary.repeatGuestRate)}.`,
      action: "Запустити сценарій повернення для ризикового сегмента.",
      impact: "Retention дешевший за постійне залучення нового трафіку.",
    },
    menu: {
      answer: `Хіт меню: “${topItem.name}”, слабка маржа: “${lowMarginItem.name}”.`,
      action: "Перевірити собівартість і ціну слабкої позиції.",
      impact: "Захищає прибуток без зміни всього меню.",
    },
    team: {
      answer: `Лідер зміни: ${leader.name}, зона coaching: ${lowTipWaiter.name}.`,
      action: "Порівняти сервісний сценарій із лідером і дати 1 конкретну дію.",
      impact: "Покращує сервіс і чайові без складного навчання.",
    },
    traffic: {
      answer: `Найслабший слот: ${formatHour(weakestHour.hour)}.`,
      action: "Запустити точковий промо-тест у слабкий час.",
      impact: "Підсилює оборот без знижки на весь день.",
    },
    alerts: {
      answer: topAlert ? `Головний сигнал: ${topAlert.title}.` : "Критичних сигналів немає.",
      action: topAlert?.suggestedAction ?? "Підтримати поточний темп і перевірити зміну завтра.",
      impact: "Допомагає реагувати до того, як проблема стане дорогою.",
    },
    settings: {
      answer: "Налаштування керують джерелами, алертами й доступом команди.",
      action: "Увімкнути тільки ті сигнали, які команда реально обробляє.",
      impact: "Менше шуму, більше корисних повідомлень.",
    },
  };

  return map[section];
}

function ExecutiveSummaryCard({ compact = false, summary }: { compact?: boolean; summary: SectionExecutiveSummary }) {
  return (
    <section className={cn("animate-in fade-in slide-in-from-bottom-1 rounded-lg border border-[#ded8ef] bg-[#fbf9ff] duration-500", compact ? "p-2.5" : "p-3")}>
      <div className={cn("grid gap-2", compact ? "grid-cols-1" : "md:grid-cols-[1.2fr_1fr_1fr]")}>
        <SummaryMiniBlock label="Висновок" text={summary.answer} />
        {!compact ? (
          <>
            <SummaryMiniBlock label="Дія" text={summary.action} />
            <SummaryMiniBlock label="Ефект" text={summary.impact} />
          </>
        ) : null}
      </div>
      {compact ? (
        <DetailsPanel title="Показати дію та ефект">
          <SummaryMiniBlock label="Дія" text={summary.action} />
          <div className="mt-2">
            <SummaryMiniBlock label="Ефект" text={summary.impact} />
          </div>
        </DetailsPanel>
      ) : null}
    </section>
  );
}

function SummaryMiniBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-md bg-white px-3 py-2">
      <p className="text-[10px] font-semibold uppercase leading-4 text-primary">{label}</p>
      <p className="mt-0.5 text-[12px] leading-5 text-muted-foreground">{text}</p>
    </div>
  );
}

function SectionGenerationStatus({ step, title }: { step: number; title: string }) {
  const labels = ["AI аналізує розділ", "Формує короткий висновок", "Готує дані"];
  const progress = Math.min(100, (step + 1) * 34);

  return (
    <section className="rounded-lg border border-[#e6e6ee] bg-white px-3 py-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f2edff]">
            <PixelHeart size="sm" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold leading-4 text-foreground">{labels[Math.min(step, labels.length - 1)]}</p>
            <p className="truncate text-[11px] leading-4 text-muted-foreground">{title}</p>
          </div>
        </div>
        <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[10px] text-muted-foreground">
          {progress}%
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ececf3]">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  );
}

function SectionContentSkeleton() {
  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
      <div className="grid gap-2 md:grid-cols-3">
        <div className="h-16 animate-pulse rounded-lg bg-[#f1f1f6]" />
        <div className="h-16 animate-pulse rounded-lg bg-[#f5f2fb]" />
        <div className="h-16 animate-pulse rounded-lg bg-[#f1f1f6]" />
      </div>
      <div className="mt-3 h-28 animate-pulse rounded-lg bg-[#fafafd]" />
    </section>
  );
}

function SectionStatusBar({
  onBackToAssistant,
  period,
  profile,
}: {
  onBackToAssistant: () => void;
  period: string;
  profile: VenueConnectionProfile;
}) {
  const averageCoverage = sum(profile.sources.map((source) => source.coverage)) / profile.sources.length;
  const blockedSources = profile.sources.filter((source) => source.status === "missing" || source.status === "pending");
  const staleSources = profile.sources.filter((source) => source.status === "stale");
  const hasIssues = blockedSources.length || staleSources.length;

  return (
    <section className="rounded-lg border border-[#e6e6ee] bg-white px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", hasIssues ? "bg-[#fff7ed] text-[#c2410c]" : "bg-[#eefcf6] text-[#047857]")}>
            {hasIssues ? "потрібна увага" : "дані готові"}
          </span>
          <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[10px] text-muted-foreground">
            {period}
          </span>
          <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[10px] text-muted-foreground">
            покриття {formatPercent.format(averageCoverage)}
          </span>
          <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[10px] text-muted-foreground">
            {profile.workspaceId}
          </span>
        </div>
        <button
          className="h-7 rounded-md border border-[#ded8ef] bg-white px-2.5 text-[11px] font-medium text-primary transition-colors hover:bg-[#f8f5ff]"
          onClick={onBackToAssistant}
          type="button"
        >
          AI асистент
        </button>
      </div>
    </section>
  );
}

type DemoActionStatus = "new" | "in_progress" | "done";
type DemoActionPriority = "high" | "medium" | "low";

type DemoActionItem = {
  id: string;
  title: string;
  priority: DemoActionPriority;
  owner: string;
  source: string;
  due: string;
  why: string;
  expectedEffect: string;
  suggestedAction: string;
  status: DemoActionStatus;
};

function ActionCenterView({
  data,
  presentationMode,
  summary,
}: {
  data: VenueAnalyticsData;
  presentationMode: boolean;
  summary: AnalyticsSummary;
}) {
  const actions = getActionCenterItems(data, summary);
  const [statuses, setStatuses] = useState<Record<string, DemoActionStatus>>({});
  const resolvedActions = actions.map((action) => ({
    ...action,
    status: statuses[action.id] ?? action.status,
  }));
  const openActions = resolvedActions.filter((action) => action.status !== "done");
  const highPriority = resolvedActions.filter((action) => action.priority === "high" && action.status !== "done");
  const inProgress = resolvedActions.filter((action) => action.status === "in_progress");

  function cycleStatus(action: DemoActionItem) {
    const currentStatus = statuses[action.id] ?? action.status;
    const nextStatus: Record<DemoActionStatus, DemoActionStatus> = {
      new: "in_progress",
      in_progress: "done",
      done: "new",
    };

    setStatuses((current) => ({
      ...current,
      [action.id]: nextStatus[currentStatus],
    }));
  }

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="📌 Відкриті дії" value={`${openActions.length}`} />
        <MetricCard label="🔥 Високий пріоритет" value={`${highPriority.length}`} />
        <MetricCard label="⏳ У роботі" value={`${inProgress.length}`} />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle
          subtitle="детерміновано з алертів, меню, гостей, трафіку і підключень"
          title="Задачі, які варто зробити першими"
        />
        <div className="mt-4 grid gap-3">
          {resolvedActions.map((action) => (
            <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={action.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className={getActionPriorityClass(action.priority)}>
                      {getActionPriorityLabel(action.priority)}
                    </span>
                    <span className="rounded-full border border-[#e6e6ee] bg-white px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {action.source}
                    </span>
                    <span className={getActionStatusClass(action.status)}>
                      {getActionStatusLabel(action.status)}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-semibold leading-6 text-foreground">{action.title}</h3>
                </div>
                <button
                  className="h-8 rounded-md border border-[#ded8ef] bg-white px-3 text-[12px] font-medium text-primary transition-colors hover:bg-[#f8f5ff]"
                  onClick={() => cycleStatus(action)}
                  type="button"
                >
                  Змінити статус
                </button>
              </div>
              <DetailsPanel title="Показати деталі">
                <div className="grid gap-2 md:grid-cols-3">
                  <ResultRow label="Власник" value={action.owner} />
                  <ResultRow label="До коли" value={action.due} />
                  <ResultRow label="Ефект" value={action.expectedEffect} />
                </div>
                <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                  <span className="font-medium text-foreground">Чому: </span>
                  {action.why}
                </p>
                <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                  <span className="font-medium text-foreground">Дія: </span>
                  {action.suggestedAction}
                </p>
              </DetailsPanel>
            </article>
          ))}
        </div>
      </section>

      {!presentationMode ? (
        <CompactNote
          label="demo mode"
          text="Статуси задач зберігаються локально."
        />
      ) : null}
    </div>
  );
}

function OwnerReportView({
  data,
  summary,
}: {
  data: VenueAnalyticsData;
  summary: AnalyticsSummary;
}) {
  const [copied, setCopied] = useState(false);
  const response = buildAssistantResponse("weekly-digest", data);
  const digest = response.weeklyDigest;
  const alerts = getAlertSignals(data);
  const topAlert = alerts[0];
  const bestWaiter = maxBy(data.waiters, (waiter) => waiter.revenue);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const lowMarginItem = minBy(data.menuItems, (item) => item.margin);
  const reportText = [
    `Звіт ${data.venue.name} · ${summary.period?.label ?? "демо-період"}`,
    `Оборот: ${formatCurrency.format(summary.revenue)}, середній чек: ${formatCurrency.format(summary.averageCheck)}, повторні гості: ${formatPercent.format(summary.repeatGuestRate)}.`,
    digest?.summary ?? response.directAnswer,
    `Головний ризик: ${topAlert?.title ?? "критичних ризиків немає"}. ${topAlert?.suggestedAction ?? "Підтримати поточний темп і перевірити слабкі слоти."}`,
    `3 дії: ${(digest?.nextWeekActions ?? response.nextActions.map((action) => action.task)).slice(0, 3).join("; ")}.`,
  ].join("\n");

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="💰 Оборот" value={formatCurrency.format(summary.revenue)} />
        <MetricCard label="📊 Середній чек" value={formatCurrency.format(summary.averageCheck)} />
        <MetricCard label="⚠️ Сигнали" value={`${alerts.length}`} />
      </section>

      <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase leading-4 text-primary">executive brief</p>
            <h2 className="mt-1 text-[20px] font-semibold leading-7 text-foreground">
              Звіт для власника · {summary.period?.label ?? "демо-період"}
            </h2>
            <p className="mt-2 max-w-2xl text-[13px] leading-6 text-muted-foreground">
              {digest?.summary ?? response.directAnswer}
            </p>
          </div>
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={copyReport}
            type="button"
          >
            <Copy className="h-3.5 w-3.5" />
            {copied ? "Скопійовано" : "Скопіювати звіт"}
          </Button>
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <InfoPanel
          eyebrow="що спрацювало"
          title="Сильна сторона тижня"
          text={
            digest?.workedWell.length
              ? digest.workedWell.join(" ")
              : `${bestWaiter.name} тримає найвищу виручку в команді, а топові позиції меню залишаються основою обороту.`
          }
        />
        <InfoPanel
          eyebrow="головна проблема"
          title="Що просіло"
          text={digest?.mainProblem ?? `${formatHour(weakestHour.hour)} має найнижче навантаження, а ${lowMarginItem.name} потребує перевірки маржі.`}
        />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="рішення для найближчого тижня" title="3 дії для керуючого" />
        <div className="mt-3 grid gap-2">
          {(digest?.nextWeekActions ?? response.nextActions.map((action) => action.task)).slice(0, 3).map((action, index) => (
            <div className="flex items-start gap-3 rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={action}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {index + 1}
              </span>
              <div>
                <p className="text-[13px] font-semibold leading-5 text-foreground">{action}</p>
                <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                  Навіщо: швидко перевірити керовану гіпотезу без перебудови операційної моделі.
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="сигнали, які не варто відкладати" title="Ризики для власника" />
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {alerts.slice(0, 4).map((alert) => (
            <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={alert.id}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold leading-5 text-foreground">{alert.title}</h3>
                <span className={getSeverityBadgeClass(alert.severity)}>
                  {alert.severity === "high" ? "терміново" : alert.severity === "medium" ? "важливо" : "контроль"}
                </span>
              </div>
              <p className="text-[12px] leading-5 text-muted-foreground">{alert.whyItMatters}</p>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">Дія: </span>
                {alert.suggestedAction}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="готовий текст для команди" title="Коротке повідомлення" />
        <DetailsPanel title="Показати текст звіту">
          <pre className="whitespace-pre-wrap rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3 text-[12px] leading-5 text-muted-foreground">
            {reportText}
          </pre>
        </DetailsPanel>
      </section>
    </div>
  );
}

function ConnectionsView({
  currentUser,
  data,
  presentationMode,
}: {
  currentUser: DemoUser;
  data: VenueAnalyticsData;
  presentationMode: boolean;
}) {
  const [syncStarted, setSyncStarted] = useState(false);
  const [accessChecked, setAccessChecked] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const profile = venueConnectionProfiles[data.venue.id];
  const readySources = profile.sources.filter((source) => source.status === "connected").length;
  const averageCoverage = sum(profile.sources.map((source) => source.coverage)) / profile.sources.length;
  const blockedSources = profile.sources.filter((source) => source.status === "missing" || source.status === "pending");
  const selectedSource = profile.sources.find((source) => source.id === selectedSourceId) ?? blockedSources[0] ?? profile.sources[0];

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="✅ Джерела готові" value={`${readySources}/${profile.sources.length}`} />
        <MetricCard label="📊 Покриття" value={formatPercent.format(averageCoverage)} />
        <MetricCard label="👤 Роль" value={currentUser.role} />
      </section>

      <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-4">
        <SectionTitle subtitle="2 кліки для активації AI crm" title="Provisioning закладу" />
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {[
            ["1", "Підтвердити заклад", `${data.venue.name} привʼязано до user_venue доступу.`],
            ["2", "Створити workspace", `Workspace ${profile.workspaceId} уже створено.`],
            ["3", "Запустити sync", syncStarted ? "Sync запущено." : "Готово до sync."],
          ].map(([step, title, text]) => (
            <div className="rounded-lg border border-[#e8def8] bg-white p-3" key={step}>
              <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {step}
              </span>
              <p className="text-[12px] font-semibold leading-5 text-foreground">{title}</p>
              <p className="mt-1 text-[12px] leading-5 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={() => setSyncStarted(true)}
            type="button"
          >
            {syncStarted ? "Sync запущено" : "Запустити sync"}
          </Button>
          <Button className="h-8 bg-white px-3 text-[12px]" onClick={() => setAccessChecked(true)} type="button" variant="outline">
            Перевірити доступи
          </Button>
        </div>
        {accessChecked ? (
          <p className="mt-3 rounded-md border border-[#dceee6] bg-[#f7fffb] px-3 py-2 text-[12px] leading-5 text-[#047857]">
            Перевірка завершена: QR, відгуки й меню доступні. POS / команда потребують підтвердження відповідно до статусів нижче.
          </p>
        ) : null}
      </section>

      <DetailsPanel title="Показати всі джерела даних">
        <div className="grid gap-2 md:grid-cols-2">
          {profile.sources.map((source) => (
            <button
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                selectedSource.id === source.id ? "border-[#d8cef3] bg-[#fbf9ff]" : "border-[#eeeef4] bg-white hover:bg-[#fafafd]",
              )}
              key={source.id}
              onClick={() => setSelectedSourceId(source.id)}
              type="button"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold leading-5 text-foreground">{source.name}</p>
                  <p className="text-[11px] leading-4 text-muted-foreground">{source.lastSync}</p>
                </div>
                <span className={getDataSourceBadgeClass(source.status)}>{getDataSourceLabel(source.status)}</span>
              </div>
              <ProgressBar value={source.coverage} tone={source.status === "missing" ? "warning" : "default"} />
            </button>
          ))}
        </div>
      </DetailsPanel>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="обране джерело даних" title={selectedSource.name} />
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <ResultRow label="Статус" value={getDataSourceLabel(selectedSource.status)} />
          <ResultRow label="Покриття" value={formatPercent.format(selectedSource.coverage)} />
          <ResultRow label="Останній sync" value={selectedSource.lastSync} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button className="h-8 bg-white px-3 text-[12px]" onClick={() => setSyncStarted(true)} type="button" variant="outline">
            Запустити sync для джерела
          </Button>
          <Button className="h-8 bg-white px-3 text-[12px]" onClick={() => setAccessChecked(true)} type="button" variant="outline">
            Перевірити права
          </Button>
        </div>
      </section>

      {!presentationMode ? (
        <CompactNote
          label={blockedSources.length ? "потрібна дія" : "готово"}
          text={
            blockedSources.length
              ? `Завершити: ${blockedSources.map((source) => source.name).join(", ")}.`
              : "Ключові джерела підключені."
          }
        />
      ) : null}
    </div>
  );
}

function GuestsView({ data, summary }: { data: VenueAnalyticsData; summary: AnalyticsSummary }) {
  const [selectedSegment, setSelectedSegment] = useState<"repeat" | "new" | "risk">("risk");
  const [campaignStarted, setCampaignStarted] = useState(false);
  const repeatGuests = sum(data.daily.map((day) => day.repeatGuests));
  const newGuests = summary.guests - repeatGuests;
  const bestDay = maxBy(data.daily, (day) => day.repeatGuests / Math.max(day.guests, 1));
  const weakestDay = minBy(data.daily, (day) => day.repeatGuests / Math.max(day.guests, 1));
  const riskGuests = Math.max(24, Math.round(repeatGuests * (summary.repeatGuestRate < 0.34 ? 0.28 : 0.18)));
  const guestSegments = [
    {
      id: "risk" as const,
      title: "Ризик втрати",
      value: riskGuests,
      text: "Були раніше, але слабшає частота повернення",
    },
    {
      id: "repeat" as const,
      title: "Повторні",
      value: repeatGuests,
      text: "Гості, які вже повернулись у межах періоду",
    },
    {
      id: "new" as const,
      title: "Нові",
      value: newGuests,
      text: "Перший візит, з ними треба будувати другий контакт",
    },
  ];
  const activeSegment = guestSegments.find((segment) => segment.id === selectedSegment) ?? guestSegments[0];

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-2">
        <MetricCard label="👥 Усього гостей" value={formatNumber.format(summary.guests)} />
        <MetricCard label="🔁 Повторні гості" value={formatNumber.format(repeatGuests)} />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle subtitle="оберіть сегмент і запустіть demo-дію" title="Сегменти гостей" />
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={() => setCampaignStarted(true)}
            type="button"
          >
            Запустити повернення
          </Button>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {guestSegments.map((segment) => (
            <button
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                selectedSegment === segment.id ? "border-[#d8cef3] bg-[#fbf9ff]" : "border-[#eeeef4] bg-[#fafafd] hover:bg-white",
              )}
              key={segment.id}
              onClick={() => setSelectedSegment(segment.id)}
              type="button"
            >
              <p className="text-[12px] font-semibold leading-5 text-foreground">{segment.title}</p>
              <p className="mt-1 text-[18px] font-semibold leading-6 text-foreground">{formatNumber.format(segment.value)}</p>
              <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{segment.text}</p>
            </button>
          ))}
        </div>
        <p className="mt-3 rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          {campaignStarted
            ? `Demo-кампанію для сегмента “${activeSegment.title}” підготовлено: персональна причина повернутися + контроль другого візиту.`
            : `Зараз вибрано “${activeSegment.title}”. Натисніть запуск, щоб побачити demo-workflow повернення гостей.`}
        </p>
      </section>

      <section className="grid gap-2 md:grid-cols-2">
        <CompactInsightCard
          label="retention"
          title="Ризик втрати гостей"
          value={formatPercent.format(summary.repeatGuestRate)}
          text="Потрібна причина для другого візиту."
        />
        <CompactInsightCard
          label="найкращий день"
          title={formatShortDate(bestDay.date)}
          value={`слабкий: ${formatShortDate(weakestDay.date)}`}
          text="Використайте слабкий день для тесту повернення."
        />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="по днях у межах обраного періоду" title="Динаміка гостей" />
        <div className="mt-3 grid gap-2">
          {data.daily.slice(-7).map((day) => {
            const repeatRate = day.repeatGuests / Math.max(day.guests, 1);

            return (
              <div className="rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2" key={day.date}>
                <div className="mb-1 flex items-center justify-between text-[12px]">
                  <span className="font-medium text-foreground">{formatShortDate(day.date)}</span>
                  <span className="text-muted-foreground">{formatPercent.format(repeatRate)} повторних</span>
                </div>
                <ProgressBar value={repeatRate} />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

type MenuWorkspaceTab = "products" | "tech-cards" | "ingredients" | "foodcost" | "categories";

const menuWorkspaceTabs: Array<{ id: MenuWorkspaceTab; label: string; count?: (items: VenueAnalyticsData["menuItems"]) => number; isNew?: boolean }> = [
  { id: "products", label: "Товари", count: (items) => items.length },
  { id: "tech-cards", label: "Тех. картки", count: (items) => items.length },
  { id: "ingredients", label: "Інгредієнти", count: (items) => items.length * 3 },
  { id: "foodcost", label: "Контроль фудкосту", isNew: true },
  { id: "categories", label: "Категорії" },
];

function MenuView({
  data,
  presentationMode,
}: {
  data: VenueAnalyticsData;
  presentationMode: boolean;
}) {
  const [activeTab, setActiveTab] = useState<MenuWorkspaceTab>("tech-cards");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showOnlyIssues, setShowOnlyIssues] = useState(false);
  const [demoNotice, setDemoNotice] = useState("");
  const items = [...data.menuItems].sort((a, b) => b.revenue - a.revenue);
  const totalRevenue = sum(items.map((item) => item.revenue));
  const topItem = items[0];
  const lowMarginItem = minBy(items, (item) => item.margin);
  const categoryRows = getMenuCategories(items);
  const foodCostIssues = items.filter((item) => item.margin < 0.58);
  const categories = ["all", ...categoryRows.map((row) => row.category)];
  const filteredItems = items.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    const matchesIssue = !showOnlyIssues || item.margin < 0.58;

    return matchesQuery && matchesCategory && matchesIssue;
  });
  const ingredients = buildMenuIngredients(items);

  function handleDemoAction(action: string) {
    setDemoNotice(`${action}: підготовлено.`);
  }

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="🍜 Топ страва" value={topItem.name} />
        <MetricCard label="💰 Виручка меню" value={formatCurrency.format(totalRevenue)} />
        <MetricCard label="⚠️ Низька маржа" value={lowMarginItem.name} />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white">
        <div className="border-b border-[#eeeef4] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-semibold leading-6 text-foreground">Меню</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <ToolbarButton icon={<Download className="h-3.5 w-3.5" />} label="Експорт" onClick={() => handleDemoAction("Експорт меню")} />
              <ToolbarButton icon={<Upload className="h-3.5 w-3.5" />} label="Імпорт" onClick={() => handleDemoAction("Імпорт файлу")} />
              <ToolbarButton icon={<Printer className="h-3.5 w-3.5" />} label="Друк" onClick={() => handleDemoAction("Друк списку")} />
              <button
                className="flex h-8 items-center gap-1.5 rounded-md bg-[#19b85a] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#14a94f]"
                onClick={() => handleDemoAction("Додати позицію")}
                type="button"
              >
                <Plus className="h-3.5 w-3.5" />
                Додати
              </button>
            </div>
          </div>

          <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
            {menuWorkspaceTabs.map((tab) => {
              const active = activeTab === tab.id;
              const count = tab.count?.(items);

              return (
                <button
                  className={cn(
                    "flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors",
                    active ? "bg-[#f0ecff] text-primary" : "text-muted-foreground hover:bg-[#fafafd] hover:text-foreground",
                  )}
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                >
                  {tab.label}
                  {typeof count === "number" ? (
                    <span className={cn("text-[11px]", active ? "text-primary/70" : "text-muted-foreground")}>
                      {count}
                    </span>
                  ) : null}
                  {tab.isNew ? (
                    <span className="rounded-full bg-[#e9f2ff] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#2f7ed8]">
                      Нове
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-b border-[#eeeef4] bg-[#fff6e8] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5a1f]" />
              <p className="text-[12px] leading-5 text-[#6f4c23]">
                {foodCostIssues.length
                  ? `${foodCostIssues.length} позицій нижче контрольної маржі.`
                  : "Критичних відхилень по фудкосту немає."}
              </p>
            </div>
            <button
              className="h-8 rounded-md border border-[#9a7244] bg-white px-3 text-[12px] font-medium text-[#6f4c23] transition-colors hover:bg-[#fffaf2]"
              onClick={() => {
                setActiveTab("foodcost");
                setShowOnlyIssues(true);
              }}
              type="button"
            >
              Показати
            </button>
          </div>
        </div>

        <div className="border-b border-[#eeeef4] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative w-full max-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                className="h-9 w-full rounded-md border border-[#e5e5ec] bg-white pl-9 pr-3 text-[13px] outline-none transition-colors placeholder:text-[#b7b7c0] focus:border-[#d6cbed]"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Швидкий пошук"
                value={query}
              />
            </label>
            <MenuSelectButton label={categoryFilter === "all" ? "Категорія" : categoryFilter} onClick={() => {
              const currentIndex = categories.indexOf(categoryFilter);
              setCategoryFilter(categories[(currentIndex + 1) % categories.length]);
            }} />
            <MenuSelectButton label={`Заклад: ${data.venue.name}`} onClick={() => handleDemoAction("Вибір закладу")} />
            <button
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors",
                showOnlyIssues ? "bg-[#f0ecff] text-primary" : "text-[#2f7ed8] hover:bg-[#f5f8ff]",
              )}
              onClick={() => setShowOnlyIssues((value) => !value)}
              type="button"
            >
              <Filter className="h-3.5 w-3.5" />
              {showOnlyIssues ? "Показано ризики" : "+ Фільтр"}
            </button>
            <ToolbarButton icon={<Columns3 className="h-3.5 w-3.5" />} label="Стовпці" onClick={() => handleDemoAction("Налаштування стовпців")} />
          </div>
          {demoNotice && !presentationMode ? (
            <p className="mt-2 rounded-md bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">{demoNotice}</p>
          ) : null}
        </div>

        <div className="p-4">
          {activeTab === "products" ? <ProductsTable items={filteredItems} totalRevenue={totalRevenue} /> : null}
          {activeTab === "tech-cards" ? <TechCardsTable items={filteredItems} /> : null}
          {activeTab === "ingredients" ? <IngredientsTable ingredients={ingredients} query={query} /> : null}
          {activeTab === "foodcost" ? <FoodCostControl items={filteredItems} /> : null}
          {activeTab === "categories" ? <MenuCategoriesPanel rows={categoryRows} totalRevenue={totalRevenue} /> : null}
        </div>
      </section>
    </div>
  );
}

function ToolbarButton({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium text-[#2f7ed8] transition-colors hover:bg-[#f5f8ff]"
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}

function MenuSelectButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="flex h-9 items-center gap-1.5 rounded-md bg-[#eaf4ff] px-3 text-[13px] font-medium text-[#2f7ed8] transition-colors hover:bg-[#ddecff]"
      onClick={onClick}
      type="button"
    >
      {label}
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  );
}

function ProductsTable({
  items,
  totalRevenue,
}: {
  items: VenueAnalyticsData["menuItems"];
  totalRevenue: number;
}) {
  return (
    <div>
      <div className="mobile-preview-only grid gap-2 sm:hidden">
        {items.map((item) => (
          <MenuItemMobileCard
            badge={getMarginBadgeClass(item.margin)}
            key={item.id}
            meta={`${item.category} · ${formatNumber.format(item.quantity)} продажів`}
            name={item.name}
            primary={formatCurrency.format(item.revenue)}
            secondary={`частка ${formatPercent.format(item.revenue / Math.max(totalRevenue, 1))}`}
            value={formatPercent.format(item.margin)}
          />
        ))}
      </div>
      <div className="desktop-table-wrap hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[780px] border-separate border-spacing-0 text-[13px]">
          <thead>
            <tr>
              {["Назва", "Категорія", "Продано", "Виручка", "Частка", "Маржа", ""].map((column) => (
                <th className="border-b border-[#e9e9f0] bg-[#fafafd] px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground" key={column}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr className="group hover:bg-[#fafafd]" key={item.id}>
                <td className="border-b border-[#eeeef4] px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f5f1ff] text-[18px]">
                      {getMenuEmoji(item.category)}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-[11px] leading-4 text-muted-foreground">ID {item.id}</p>
                    </div>
                  </div>
                </td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">{item.category}</td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5 text-foreground">{formatNumber.format(item.quantity)}</td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5 font-semibold text-foreground">{formatCurrency.format(item.revenue)}</td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">{formatPercent.format(item.revenue / Math.max(totalRevenue, 1))}</td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5">
                  <span className={getMarginBadgeClass(item.margin)}>{formatPercent.format(item.margin)}</span>
                </td>
                <td className="border-b border-[#eeeef4] px-3 py-2.5 text-right">
                  <button className="rounded-md p-1.5 text-[#2f7ed8] opacity-70 transition-opacity hover:bg-[#eef6ff] hover:opacity-100" type="button">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length ? null : <EmptyMenuState />}
    </div>
  );
}

function TechCardsTable({ items }: { items: VenueAnalyticsData["menuItems"] }) {
  return (
    <div>
      <div className="mobile-preview-only grid gap-2 sm:hidden">
        {items.map((item) => {
          const price = item.revenue / Math.max(item.quantity, 1);
          const cost = price * (1 - item.margin);
          const markup = price / Math.max(cost, 1) - 1;

          return (
            <MenuItemMobileCard
              badge={getMarginBadgeClass(item.margin)}
              key={item.id}
              meta={`${item.category} · вихід ${formatMenuWeight(item)}`}
              name={item.name}
              primary={`ціна ${formatCurrency.format(price)}`}
              secondary={`собівартість ${formatCurrency.format(cost)}`}
              value={formatPercent.format(markup)}
            />
          );
        })}
      </div>
      <div className="desktop-table-wrap hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[860px] border-separate border-spacing-0 text-[13px]">
          <thead>
            <tr>
              {["Назва", "Категорія", "Податок", "Вихід", "Собівартість", "Ціна", "Націнка", "", ""].map((column) => (
                <th className="border-b border-[#e9e9f0] bg-[#fafafd] px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground" key={column}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const price = item.revenue / Math.max(item.quantity, 1);
              const cost = price * (1 - item.margin);
              const markup = price / Math.max(cost, 1) - 1;

              return (
                <tr className="group hover:bg-[#fafafd]" key={item.id}>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f5f1ff] text-[18px]">
                        {getMenuEmoji(item.category)}
                      </span>
                      <span className="font-medium text-foreground">{item.name}</span>
                    </div>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">{item.category}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">{item.margin < 0.55 ? "—" : "ПДВ"}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-foreground">{formatMenuWeight(item)}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 font-semibold text-foreground">{formatCurrency.format(cost)}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 font-semibold text-foreground">{formatCurrency.format(price)}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <span className={getMarginBadgeClass(item.margin)}>{formatPercent.format(markup)}</span>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <button className="text-[12px] font-medium text-[#2f7ed8] hover:underline" type="button">Складники</button>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-right">
                    <button className="rounded-md p-1.5 text-[#2f7ed8] opacity-70 transition-opacity hover:bg-[#eef6ff] hover:opacity-100" type="button">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {items.length ? null : <EmptyMenuState />}
    </div>
  );
}

function MenuItemMobileCard({
  badge,
  meta,
  name,
  primary,
  secondary,
  value,
}: {
  badge: string;
  meta: string;
  name: string;
  primary: string;
  secondary: string;
  value: string;
}) {
  return (
    <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-5 text-foreground">{name}</p>
          <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{meta}</p>
        </div>
        <span className={badge}>{value}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <ResultRow label="Показник" value={primary} />
        <ResultRow label="Контекст" value={secondary} />
      </div>
    </article>
  );
}

function IngredientsTable({
  ingredients,
  query,
}: {
  ingredients: ReturnType<typeof buildMenuIngredients>;
  query: string;
}) {
  const filteredIngredients = ingredients.filter((ingredient) =>
    ingredient.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {filteredIngredients.map((ingredient) => (
        <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={ingredient.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold leading-5 text-foreground">{ingredient.name}</p>
              <p className="text-[12px] leading-5 text-muted-foreground">
                {ingredient.category} · використовується у {ingredient.usedIn} тех. картках
              </p>
            </div>
            <span className={ingredient.stockDays < 4 ? getActionPriorityClass("high") : getActionPriorityClass("medium")}>
              {ingredient.stockDays} дн.
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <ResultRow label="Залишок" value={`${formatNumber.format(ingredient.stock)} ${ingredient.unit}`} />
            <ResultRow label="Ціна" value={formatCurrency.format(ingredient.price)} />
            <ResultRow label="Статус" value={ingredient.stockDays < 4 ? "дозамовити" : "у нормі"} />
          </div>
        </article>
      ))}
      {filteredIngredients.length ? null : <EmptyMenuState />}
    </div>
  );
}

function FoodCostControl({ items }: { items: VenueAnalyticsData["menuItems"] }) {
  const sortedItems = [...items].sort((a, b) => a.margin - b.margin);

  return (
    <div className="grid gap-3">
      {sortedItems.map((item) => {
        const price = item.revenue / Math.max(item.quantity, 1);
        const cost = price * (1 - item.margin);
        const targetMargin = 0.62;
        const targetPrice = cost / Math.max(1 - targetMargin, 0.01);
        const needsAction = item.margin < targetMargin;

        return (
          <article
            className={cn(
              "rounded-lg border p-3",
              needsAction ? "border-[#f0d9bf] bg-[#fffaf5]" : "border-[#e5e5ec] bg-[#fafafd]",
            )}
            key={item.id}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-[18px]">{getMenuEmoji(item.category)}</span>
                  <h3 className="text-[13px] font-semibold leading-5 text-foreground">{item.name}</h3>
                  {needsAction ? <span className={getActionPriorityClass("high")}>перевірити</span> : null}
                </div>
                <p className="text-[12px] leading-5 text-muted-foreground">
                  Маржа {formatPercent.format(item.margin)} · собівартість {formatCurrency.format(cost)} · ціна {formatCurrency.format(price)}
                </p>
              </div>
              <div className="text-right text-[12px] leading-5 text-muted-foreground">
                Рекомендована ціна
                <p className="text-[15px] font-semibold text-foreground">{formatCurrency.format(Math.max(price, targetPrice))}</p>
              </div>
            </div>
            <div className="mt-3">
              <ProgressBar tone={needsAction ? "warning" : "default"} value={item.margin} />
            </div>
            <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
              {needsAction
                ? "AI crm радить перевірити закупівельну ціну, вагу порції або підняти ціну без зміни рецептури."
                : "Позиція тримає здорову маржу, її можна використовувати в рекомендаціях офіціантів."}
            </p>
          </article>
        );
      })}
      {items.length ? null : <EmptyMenuState />}
    </div>
  );
}

function MenuCategoriesPanel({
  rows,
  totalRevenue,
}: {
  rows: ReturnType<typeof getMenuCategories>;
  totalRevenue: number;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map((row) => (
        <article className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={row.category}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[18px]">{getMenuEmoji(row.category)}</span>
              <p className="text-[13px] font-semibold leading-5 text-foreground">{row.category}</p>
            </div>
            <span className="text-[12px] font-medium text-muted-foreground">
              {formatPercent.format(row.revenue / Math.max(totalRevenue, 1))}
            </span>
          </div>
          <ProgressBar value={row.revenue / Math.max(totalRevenue, 1)} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <ResultRow label="Виручка" value={formatCurrency.format(row.revenue)} />
            <ResultRow label="Позицій" value={`${row.count}`} />
          </div>
        </article>
      ))}
    </div>
  );
}

function EmptyMenuState() {
  return (
    <div className="rounded-lg border border-dashed border-[#ded8ef] bg-[#fafafd] px-4 py-8 text-center">
      <p className="text-[13px] font-semibold leading-5 text-foreground">Нічого не знайдено</p>
      <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
        Змініть пошук або вимкніть фільтр ризиків.
      </p>
    </div>
  );
}

function TeamView({ data }: { data: VenueAnalyticsData }) {
  const [selectedWaiterId, setSelectedWaiterId] = useState(data.waiters[0]?.id ?? "");
  const [coachingStarted, setCoachingStarted] = useState(false);
  const waiters = [...data.waiters].sort((a, b) => b.revenue - a.revenue);
  const leader = waiters[0];
  const lowestTips = minBy(waiters, (waiter) => waiter.tips / Math.max(waiter.revenue, 1));
  const totalTips = sum(waiters.map((waiter) => waiter.tips));
  const selectedWaiter = waiters.find((waiter) => waiter.id === selectedWaiterId) ?? leader;
  const selectedTipRate = selectedWaiter.tips / Math.max(selectedWaiter.revenue, 1);

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="🏆 Лідер зміни" value={leader.name} />
        <MetricCard label="🎁 Чайові" value={formatCurrency.format(totalTips)} />
        <MetricCard label="⚠️ Coaching" value={lowestTips.name} />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="виручка, чек і чайові" title="Рейтинг офіціантів" />
        <div className="mt-3 grid gap-2">
          {waiters.map((waiter) => {
            const tipRate = waiter.tips / Math.max(waiter.revenue, 1);

            return (
              <button
                className={cn(
                  "rounded-lg border p-3 text-left transition-colors",
                  selectedWaiter.id === waiter.id ? "border-[#d8cef3] bg-[#fbf9ff]" : "border-[#eeeef4] bg-[#fafafd] hover:bg-white",
                )}
                key={waiter.id}
                onClick={() => setSelectedWaiterId(waiter.id)}
                type="button"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold leading-5 text-foreground">{waiter.name}</p>
                    <p className="text-[12px] leading-5 text-muted-foreground">
                      {formatNumber.format(waiter.tables)} столів · чек {formatCurrency.format(waiter.averageCheck)}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#e6e6ee] bg-white px-2 py-1 text-[11px] text-muted-foreground">
                    чайові {formatPercent.format(tipRate)}
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar value={waiter.revenue / Math.max(leader.revenue, 1)} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle subtitle="обраний співробітник" title={selectedWaiter.name} />
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={() => setCoachingStarted(true)}
            type="button"
          >
            Створити coaching-план
          </Button>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-4">
          <ResultRow label="Столи" value={formatNumber.format(selectedWaiter.tables)} />
          <ResultRow label="Виручка" value={formatCurrency.format(selectedWaiter.revenue)} />
          <ResultRow label="Середній чек" value={formatCurrency.format(selectedWaiter.averageCheck)} />
          <ResultRow label="Чайові" value={formatPercent.format(selectedTipRate)} />
        </div>
        <p className="mt-3 rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          {coachingStarted
            ? `Coaching-план для ${selectedWaiter.name} створено.`
            : selectedWaiter.id === lowestTips.id
              ? "Цей співробітник має найнижчу частку чайових, тому варто перевірити сервісний контакт і рекомендації до чека."
              : "Порівняйте цього співробітника з лідером зміни й використайте сильні сценарії як benchmark."}
        </p>
      </section>

      <CompactNote
        label="coaching"
        text={`${leader.name} — benchmark. ${lowestTips.name} — фокус для короткого сервісного розбору.`}
      />
    </div>
  );
}

function TrafficView({ data, summary }: { data: VenueAnalyticsData; summary: AnalyticsSummary }) {
  const [selectedHour, setSelectedHour] = useState(summary.underloadedHours[0] ?? data.hourly[0]?.hour ?? 0);
  const [promoStarted, setPromoStarted] = useState(false);
  const peakHour = maxBy(data.hourly, (hour) => hour.orders);
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const weakHours = data.hourly.filter((hour) => summary.underloadedHours.includes(hour.hour));
  const selectedHourData = data.hourly.find((hour) => hour.hour === selectedHour) ?? weakestHour;
  const selectedWeak = summary.underloadedHours.includes(selectedHourData.hour);

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <MetricCard label="🔥 Пік" value={formatHour(peakHour.hour)} />
        <MetricCard label="🌙 Слабкий слот" value={formatHour(weakestHour.hour)} />
        <MetricCard label="⚠️ Недозавантажено" value={`${weakHours.length} год.`} />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle="замовлення по годинах" title="Погодинне навантаження" />
        <div className="mt-3 grid gap-2">
          {data.hourly.map((hour) => {
            const weak = summary.underloadedHours.includes(hour.hour);

            return (
              <button
                className={cn(
                  "rounded-md border px-3 py-2 text-left transition-colors",
                  selectedHour === hour.hour ? "border-[#d8cef3] bg-[#fbf9ff]" : "border-[#eeeef4] bg-[#fafafd] hover:bg-white",
                )}
                key={hour.hour}
                onClick={() => setSelectedHour(hour.hour)}
                type="button"
              >
                <div className="mb-1 flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-foreground">{formatHour(hour.hour)}</span>
                  <span className={weak ? "text-[#c2410c]" : "text-muted-foreground"}>
                    {formatNumber.format(hour.orders)} замовлень
                  </span>
                </div>
                <ProgressBar value={hour.orders / Math.max(peakHour.orders, 1)} tone={weak ? "warning" : "default"} />
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle subtitle="обраний слот" title={`${formatHour(selectedHourData.hour)} · ${selectedWeak ? "слабкий слот" : "робочий слот"}`} />
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={() => setPromoStarted(true)}
            type="button"
          >
            Запустити промо-тест
          </Button>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <ResultRow label="Замовлення" value={formatNumber.format(selectedHourData.orders)} />
          <ResultRow label="Гості" value={formatNumber.format(selectedHourData.guests)} />
          <ResultRow label="Виручка" value={formatCurrency.format(selectedHourData.revenue)} />
        </div>
        <p className="mt-3 rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          {promoStarted
            ? `Demo-промо для ${formatHour(selectedHourData.hour)} підготовлено: точкова пропозиція без знижки на весь день, контроль замовлень і середнього чека.`
            : selectedWeak
              ? "Цей слот нижче середнього навантаження. Тут краще тестувати вузьку пропозицію, а не акцію на весь день."
              : "Слот не критичний, але його можна порівнювати з піком для планування зміни."}
        </p>
      </section>

      <CompactNote
        label="операційна дія"
        text={weakHours.length ? `Почніть із ${weakHours.map((hour) => formatHour(hour.hour)).join(", ")} — точкова пропозиція без знижки на весь день.` : "Критичних слабких годин немає."}
      />
    </div>
  );
}

function SettingsView({
  presentationMode,
  venue,
}: {
  presentationMode: boolean;
  venue: Venue;
}) {
  const [qrEnabled, setQrEnabled] = useState(true);
  const [posEnabled, setPosEnabled] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [weeklyDigestEnabled, setWeeklyDigestEnabled] = useState(true);
  const [teamAccessEnabled, setTeamAccessEnabled] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  return (
    <div className="grid gap-4">
      <section className="grid gap-2 md:grid-cols-3">
        <SettingToggle
          active={qrEnabled}
          description="Оплати й гості"
          label="QR-оплати"
          onClick={() => setQrEnabled((value) => !value)}
        />
        <SettingToggle
          active={posEnabled}
          description="Syrve / POS"
          label="POS-дані"
          onClick={() => setPosEnabled((value) => !value)}
        />
        <SettingToggle
          active={alertsEnabled}
          description="Сигнали ризику"
          label="Алерти"
          onClick={() => setAlertsEnabled((value) => !value)}
        />
        <SettingToggle
          active={weeklyDigestEnabled}
          description="Звіт щопонеділка"
          label="Щотижневий дайджест"
          onClick={() => setWeeklyDigestEnabled((value) => !value)}
        />
        <SettingToggle
          active={teamAccessEnabled}
          description="Керуючий / бухгалтер"
          label="Доступ команди"
          onClick={() => setTeamAccessEnabled((value) => !value)}
        />
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <SectionTitle subtitle={venue.name} title="Профіль закладу" />
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <ResultRow label="Назва" value={venue.name} />
          <ResultRow label="Місто" value={venue.city} />
          <ResultRow label="Формат" value={venue.format} />
          <ResultRow label="Валюта" value={venue.currency} />
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle subtitle="керування доступом і повідомленнями" title="Правила продукту" />
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={() => setSettingsSaved(true)}
            type="button"
          >
            Зберегти налаштування
          </Button>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <ResultRow label="Алерти" value={alertsEnabled ? "увімкнено" : "вимкнено"} />
          <ResultRow label="Дайджест" value={weeklyDigestEnabled ? "щопонеділка" : "пауза"} />
          <ResultRow label="Команда" value={teamAccessEnabled ? "доступ дозволено" : "тільки власник"} />
        </div>
        {settingsSaved ? (
          <p className="mt-3 rounded-md border border-[#dceee6] bg-[#f7fffb] px-3 py-2 text-[12px] leading-5 text-[#047857]">
            Налаштування збережено для {venue.name}.
          </p>
        ) : null}
      </section>

      {!presentationMode ? (
        <CompactNote
          label="demo mode"
          text="Налаштування показують майбутню логіку ролей, джерел, алертів і дайджестів."
        />
      ) : null}
    </div>
  );
}

function AlertsDemoView({ alerts }: { alerts: ReturnType<typeof getAlertSignals> }) {
  const [alertStatuses, setAlertStatuses] = useState<Record<string, "open" | "in_work" | "snoozed">>({});
  const groups: Array<{ severity: AlertSeverity; title: string }> = [
    { severity: "high", title: "Високий пріоритет" },
    { severity: "medium", title: "Середній пріоритет" },
    { severity: "low", title: "Низький пріоритет" },
  ];

  function setAlertStatus(alertId: string, status: "open" | "in_work" | "snoozed") {
    setAlertStatuses((current) => ({ ...current, [alertId]: status }));
  }

  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-[18px]">🚨</span>
        <div>
          <h2 className="text-[15px] font-semibold leading-5">Сигнали для керуючого</h2>
        </div>
      </div>

      <div className="grid gap-2">
        {groups.map((group) => {
          const groupAlerts = alerts.filter((alert) => alert.severity === group.severity);

          if (!groupAlerts.length) {
            return null;
          }

          return (
            <div className="rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3" key={group.severity}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[12px] font-semibold leading-5 text-foreground">{group.title}</h3>
                <span className={getSeverityBadgeClass(group.severity)}>
                  {groupAlerts.length} сигналів
                </span>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {groupAlerts.map((alert) => (
                  <article className="rounded-md bg-white px-3 py-3" key={alert.id}>
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-[12px] font-semibold leading-5 text-foreground">{alert.title}</h4>
                      <span className={getAlertWorkStatusClass(alertStatuses[alert.id] ?? "open")}>
                        {getAlertWorkStatusLabel(alertStatuses[alert.id] ?? "open")}
                      </span>
                    </div>
                    <div className="mt-2 grid gap-1.5 text-[12px] leading-5 text-muted-foreground">
                      <p><span className="font-medium text-foreground">Суть: </span>{alert.explanation}</p>
                      <p><span className="font-medium text-foreground">Дія: </span>{alert.suggestedAction}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <button
                        className="h-7 rounded-md bg-primary px-2.5 text-[11px] font-medium text-white"
                        onClick={() => setAlertStatus(alert.id, "in_work")}
                        type="button"
                      >
                        Взяти в роботу
                      </button>
                      <button
                        className="h-7 rounded-md border border-[#e6e6ee] bg-white px-2.5 text-[11px] font-medium text-muted-foreground hover:bg-[#fafafd]"
                        onClick={() => setAlertStatus(alert.id, "snoozed")}
                        type="button"
                      >
                        Відкласти
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function getSeverityBadgeClass(severity: AlertSeverity) {
  const classes: Record<AlertSeverity, string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
  };

  return classes[severity];
}

function getAlertWorkStatusLabel(status: "open" | "in_work" | "snoozed") {
  const labels: Record<"open" | "in_work" | "snoozed", string> = {
    open: "новий",
    in_work: "у роботі",
    snoozed: "відкладено",
  };

  return labels[status];
}

function getAlertWorkStatusClass(status: "open" | "in_work" | "snoozed") {
  const classes: Record<"open" | "in_work" | "snoozed", string> = {
    open: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    in_work: "rounded-full bg-[#f0ecff] px-2 py-0.5 text-[10px] font-semibold text-primary",
    snoozed: "rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
  };

  return classes[status];
}

function getDataSourceLabel(status: DataSourceStatus) {
  const labels: Record<DataSourceStatus, string> = {
    connected: "підключено",
    missing: "немає",
    pending: "очікує",
    stale: "застаріло",
  };

  return labels[status];
}

function getDataSourceBadgeClass(status: DataSourceStatus) {
  const classes: Record<DataSourceStatus, string> = {
    connected: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
    missing: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    pending: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    stale: "rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
  };

  return classes[status];
}

function getActionCenterItems(data: VenueAnalyticsData, summary: AnalyticsSummary): DemoActionItem[] {
  const profile = venueConnectionProfiles[data.venue.id];
  const topItem = maxBy(data.menuItems, (item) => item.revenue);
  const lowMarginItem = minBy(data.menuItems, (item) => item.margin);
  const lowTipWaiter = minBy(data.waiters, (waiter) => waiter.tips / Math.max(waiter.revenue, 1));
  const weakestHour = minBy(data.hourly, (hour) => hour.orders);
  const blockedSource = profile.sources.find((source) => source.status === "missing" || source.status === "pending" || source.status === "stale");
  const periodLabel = summary.period?.label ?? "обраний період";

  const actions: DemoActionItem[] = [
    {
      id: "weak-hours",
      title: "Підсилити слабкі години без знижки на весь день",
      priority: summary.underloadedHours.length > 1 ? "high" : "medium",
      owner: "Керуючий",
      source: "Трафік",
      due: "цього тижня",
      why: `${formatHour(weakestHour.hour)} має найнижче навантаження за ${periodLabel}. Це точка, де заклад недоотримує оборот без зміни графіка роботи.`,
      expectedEffect: "повернути частину денного обороту",
      suggestedAction: `Запустити коротку пропозицію у слот ${formatHour(weakestHour.hour)} і порівняти замовлення з попереднім періодом.`,
      status: "new",
    },
    {
      id: "menu-margin",
      title: `Перевірити маржу позиції “${lowMarginItem.name}”`,
      priority: lowMarginItem.margin < 0.55 ? "high" : "medium",
      owner: "Шеф / закупівлі",
      source: "Меню",
      due: "до наступного замовлення",
      why: `Позиція має найнижчу маржу в меню: ${formatPercent.format(lowMarginItem.margin)}. Якщо вона продається активно, прибуток може просідати непомітно.`,
      expectedEffect: "захистити маржу",
      suggestedAction: `Перевірити собівартість, вагу порції і ціну для “${lowMarginItem.name}”; не чіпати хіт “${topItem.name}” без окремого тесту.`,
      status: "new",
    },
    {
      id: "repeat-guests",
      title: "Повернути повторних гостей у фокус тижня",
      priority: summary.repeatGuestRate < 0.34 ? "high" : "medium",
      owner: "Маркетинг / керуючий",
      source: "Гості",
      due: "3 дні",
      why: `Частка повторних гостей зараз ${formatPercent.format(summary.repeatGuestRate)}. Якщо сегмент слабшає, новий трафік стає дорожчим способом росту.`,
      expectedEffect: "покращити retention",
      suggestedAction: "Запустити короткий сценарій повернення: персональна причина прийти ще раз, а не загальна знижка для всіх.",
      status: "in_progress",
    },
    {
      id: "waiter-tips",
      title: `Провести короткий coaching для ${lowTipWaiter.name}`,
      priority: "medium",
      owner: "Менеджер залу",
      source: "Команда",
      due: "на найближчій зміні",
      why: `У ${lowTipWaiter.name} найнижча частка чайових від виручки. Це може бути сигналом слабшого сервісного контакту або рекомендацій у чеку.`,
      expectedEffect: "підняти сервіс і чайові",
      suggestedAction: "Порівняти сценарій роботи з лідером зміни і дати 1 конкретну рекомендацію, яку легко перевірити в наступній зміні.",
      status: "new",
    },
  ];

  if (blockedSource) {
    actions.unshift({
      id: `source-${blockedSource.id}`,
      title: `Дозакрити джерело даних: ${blockedSource.name}`,
      priority: blockedSource.status === "missing" ? "high" : "medium",
      owner: "Адміністратор / інтеграції",
      source: "Підключення",
      due: "сьогодні",
      why: `${blockedSource.name} має статус “${getDataSourceLabel(blockedSource.status)}” і покриття ${formatPercent.format(blockedSource.coverage)}. Це напряму впливає на якість AI-підказок.`,
      expectedEffect: "точніші звіти",
      suggestedAction: blockedSource.action,
      status: "new",
    });
  }

  return actions.sort((a, b) => getActionPriorityWeight(a.priority) - getActionPriorityWeight(b.priority));
}

function getActionPriorityWeight(priority: DemoActionPriority) {
  const weights: Record<DemoActionPriority, number> = {
    high: 1,
    medium: 2,
    low: 3,
  };

  return weights[priority];
}

function getActionPriorityLabel(priority: DemoActionPriority) {
  const labels: Record<DemoActionPriority, string> = {
    high: "високий пріоритет",
    medium: "середній пріоритет",
    low: "низький пріоритет",
  };

  return labels[priority];
}

function getActionPriorityClass(priority: DemoActionPriority) {
  const classes: Record<DemoActionPriority, string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-semibold text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-semibold text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-semibold text-[#047857]",
  };

  return classes[priority];
}

function getActionStatusLabel(status: DemoActionStatus) {
  const labels: Record<DemoActionStatus, string> = {
    new: "нова",
    in_progress: "у роботі",
    done: "готово",
  };

  return labels[status];
}

function getActionStatusClass(status: DemoActionStatus) {
  const classes: Record<DemoActionStatus, string> = {
    new: "rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-muted-foreground ring-1 ring-[#e6e6ee]",
    in_progress: "rounded-full bg-[#f0ecff] px-2 py-0.5 text-[10px] font-semibold text-primary",
    done: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-semibold text-[#047857]",
  };

  return classes[status];
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#e8e8ef] bg-white px-3 py-2.5">
      <p className="text-[10px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-[16px] font-semibold leading-6 text-foreground">{value}</p>
    </div>
  );
}

function SectionTitle({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold leading-5 text-foreground">{title}</h3>
      <p className="text-[11px] leading-4 text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function InfoPanel({ eyebrow, text, title }: { eyebrow: string; text: string; title: string }) {
  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-3">
      <p className="text-[10px] font-semibold uppercase leading-4 text-primary">{eyebrow}</p>
      <h3 className="mt-0.5 text-[14px] font-semibold leading-5 text-foreground">{title}</h3>
      <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{text}</p>
    </section>
  );
}

function CompactNote({ label, text }: { label: string; text: string }) {
  return (
    <section className="flex flex-wrap items-center gap-2 rounded-lg border border-[#e8e8ef] bg-white px-3 py-2 text-[12px] leading-5">
      <span className="rounded-full bg-[#f0ecff] px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
        {label}
      </span>
      <span className="min-w-0 flex-1 text-muted-foreground">{text}</span>
    </section>
  );
}

function CompactInsightCard({
  label,
  text,
  title,
  value,
}: {
  label: string;
  text: string;
  title: string;
  value: string;
}) {
  return (
    <article className="rounded-lg border border-[#e8e8ef] bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase leading-4 text-primary">{label}</p>
          <h3 className="mt-0.5 truncate text-[13px] font-semibold leading-5 text-foreground">{title}</h3>
        </div>
        <span className="shrink-0 rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2 py-0.5 text-[11px] text-muted-foreground">
          {value}
        </span>
      </div>
      <p className="mt-2 text-[12px] leading-5 text-muted-foreground">{text}</p>
    </article>
  );
}

function DetailsPanel({ children, title }: { children: ReactNode; title: string }) {
  return (
    <details className="mt-3 rounded-lg border border-[#e8e8ef] bg-white px-3 py-2 text-[12px] leading-5 text-muted-foreground">
      <summary className="cursor-pointer select-none text-[12px] font-medium text-primary outline-none">
        {title}
      </summary>
      <div className="mt-2 border-t border-[#eeeef4] pt-2">{children}</div>
    </details>
  );
}

function ProgressBar({ tone = "default", value }: { tone?: "default" | "warning"; value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#ececf3]">
      <div
        className={cn(
          "h-full rounded-full",
          tone === "warning" ? "bg-[#d97706]" : "bg-primary",
        )}
        style={{ width: `${Math.max(4, Math.min(100, value * 100))}%` }}
      />
    </div>
  );
}

function SettingToggle({
  active,
  description,
  label,
  onClick,
}: {
  active: boolean;
  description: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className="rounded-lg border border-[#e5e5ec] bg-white p-4 text-left transition-colors hover:border-[#d8d0ee]"
      onClick={onClick}
      type="button"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold leading-5 text-foreground">{label}</p>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase leading-4",
            active ? "bg-[#eefcf6] text-[#047857]" : "bg-[#f4f4f5] text-muted-foreground",
          )}
        >
          {active ? "on" : "off"}
        </span>
      </div>
      <p className="text-[12px] leading-5 text-muted-foreground">{description}</p>
    </button>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2">
      <p className="text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-1 text-[13px] font-semibold leading-5 text-foreground">{value}</p>
    </div>
  );
}

function getMenuCategories(items: VenueAnalyticsData["menuItems"]) {
  const categories = new Map<string, { category: string; revenue: number; count: number }>();

  for (const item of items) {
    const current = categories.get(item.category) ?? { category: item.category, revenue: 0, count: 0 };
    current.revenue += item.revenue;
    current.count += 1;
    categories.set(item.category, current);
  }

  return [...categories.values()].sort((a, b) => b.revenue - a.revenue);
}

function buildMenuIngredients(items: VenueAnalyticsData["menuItems"]) {
  return items.flatMap((item, itemIndex) => {
    const baseCost = item.revenue / Math.max(item.quantity, 1) * (1 - item.margin);
    const ingredients = getIngredientNames(item.category, item.name);

    return ingredients.map((name, index) => ({
      id: `${item.id}-ing-${index}`,
      name,
      category: item.category,
      usedIn: 1 + ((itemIndex + index) % 3),
      stock: 8 + ((item.quantity + index * 11) % 38),
      unit: index === 2 ? "л" : "кг",
      price: Math.round((baseCost * (0.18 + index * 0.11)) / 5) * 5,
      stockDays: 2 + ((item.quantity + index * 3) % 8),
    }));
  });
}

function getIngredientNames(category: string, itemName: string) {
  if (category.includes("Напої")) {
    return ["Сироп базовий", "Лимон / цитрус", "Вода газована"];
  }

  if (category.includes("Десерти") || category.includes("Випічка")) {
    return ["Борошно / основа", "Вершковий крем", "Шоколад / горіх"];
  }

  if (category.includes("Сніданки")) {
    return ["Хліб ремісничий", "Авокадо", "Яйце / соус"];
  }

  if (category.includes("Супи")) {
    return ["Овочева база", "Вершки", "Зелень"];
  }

  return itemName.toLowerCase().includes("паста")
    ? ["Паста", "Томати", "Пармезан"]
    : ["Основний білок", "Гарнір", "Соус"];
}

function getMenuEmoji(category: string) {
  if (category.includes("Напої")) {
    return "🥤";
  }

  if (category.includes("Десерти") || category.includes("Випічка")) {
    return "🥐";
  }

  if (category.includes("Сніданки")) {
    return "🥑";
  }

  if (category.includes("Супи")) {
    return "🥣";
  }

  if (category.includes("Закуски")) {
    return "🍟";
  }

  return "🍽️";
}

function formatMenuWeight(item: VenueAnalyticsData["menuItems"][number]) {
  const weight = 0.18 + (item.quantity % 13) / 100;

  return `${weight.toFixed(3).replace(".", ",")} кг`;
}

function getMarginBadgeClass(margin: number) {
  if (margin < 0.55) {
    return "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-semibold text-[#be123c]";
  }

  if (margin < 0.62) {
    return "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-semibold text-[#c2410c]";
  }

  return "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-semibold text-[#047857]";
}

function formatShortDate(date: string) {
  return date.slice(5).replace("-", ".");
}

function maxBy<T>(items: T[], getValue: (item: T) => number): T {
  return items.reduce((best, item) => (getValue(item) > getValue(best) ? item : best));
}

function minBy<T>(items: T[], getValue: (item: T) => number): T {
  return items.reduce((best, item) => (getValue(item) < getValue(best) ? item : best));
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}
