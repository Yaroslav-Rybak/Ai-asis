"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { PixelHeart } from "@/components/assistant/pixel-heart";
import { Button } from "@/components/ui/button";
import {
  buildAssistantResponse,
  getAlertSignals,
  getBestWaiter,
  getTopMenuItems,
} from "@/lib/analytics";
import { formatCurrency, formatHour, formatNumber, formatPercent } from "@/lib/format";
import type { AlertSignal, AnalyticsSummary, DemoScenario, VenueAnalyticsData } from "@/types";

type OwnerHomeSectionsProps = {
  data: VenueAnalyticsData;
  onPromptSelect?: (scenario: DemoScenario) => void;
  summary: AnalyticsSummary;
};

export function OwnerHomeSections({ data, onPromptSelect, summary }: OwnerHomeSectionsProps) {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const alerts = getAlertSignals(data);
  const topAlert = alerts[0];
  const digest = buildAssistantResponse("weekly-digest", data).weeklyDigest;
  const topItem = getTopMenuItems(data, 1)[0];
  const bestWaiter = getBestWaiter(data);
  const forecast = getMiniForecast(data, summary, alerts);
  const changes = getChangeSummary(data, summary, alerts);
  const teamSummary = buildTeamSummary(data, summary, alerts, digest?.nextWeekActions ?? []);
  const weakHoursText = summary.underloadedHours.length
    ? summary.underloadedHours.map(formatHour).join(", ")
    : "критичних слотів немає";

  async function handleCopySummary() {
    setSummaryOpen(true);
    setCopied(false);

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(teamSummary);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        setCopied(false);
      }
    }
  }

  return (
    <div className="mb-5 grid w-full gap-3">
      <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
        <SectionHeader
          icon="📊"
          subtitle={summary.period?.label ?? "обраний період"}
          title="Підсумок за період"
        />
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <OwnerMetric label="💰 Гроші" value={formatCurrency.format(summary.revenue)} />
          <OwnerMetric label="👥 Гості" value={formatNumber.format(summary.guests)} />
          <OwnerMetric label="📊 Середній чек" value={formatCurrency.format(summary.averageCheck)} />
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
          <SectionHeader icon="🔮" subtitle="короткий прогноз без ML" title="Міні-прогноз" />
          <div className="mt-3 rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-3">
            <p className="text-[13px] font-semibold leading-5 text-foreground">{forecast.title}</p>
            <p className="mt-1 text-[12px] leading-5 text-muted-foreground">{forecast.detail}</p>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
            Розраховано з демо-тренду, сигналів і обраного періоду.
          </p>
        </section>

        <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
          <SectionHeader
            icon="🧭"
            subtitle="порівняно з базою періоду"
            title="Що змінилось від минулого перегляду"
          />
          <div className="mt-3 grid gap-2">
            {changes.map((change) => (
              <div className="rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2" key={change.label}>
                <p className="text-[11px] font-medium leading-4 text-muted-foreground">{change.label}</p>
                <p className="mt-1 text-[12px] leading-5 text-foreground">{change.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
          <SectionHeader
            icon="💸"
            subtitle="зони втрати потенціалу"
            title="Де ми втрачаємо гроші"
          />
          <div className="mt-3 grid gap-2">
            <LossRow
              action={onPromptSelect ? () => onPromptSelect("underloaded-hours") : undefined}
              label="Слабкі години"
              value={weakHoursText}
            />
            <LossRow
              action={onPromptSelect ? () => onPromptSelect("top-items") : undefined}
              label="Залежність меню"
              value={`${topItem.name} тримає найбільшу частку продажів`}
            />
            <LossRow
              action={onPromptSelect ? () => onPromptSelect("waiter-ranking") : undefined}
              label="Команда"
              value={`${bestWaiter.name} - benchmark, решту варто підтягнути`}
            />
          </div>
        </section>

        <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
          <SectionHeader
            icon="⚠️"
            subtitle={topAlert ? getSeverityLabel(topAlert.severity) : "немає критичного сигналу"}
            title="Головний ризик"
          />
          {topAlert ? (
            <button
              className="mt-3 w-full rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3 text-left transition-colors hover:border-[#d8d0ee] hover:bg-white"
              onClick={onPromptSelect ? () => onPromptSelect(getScenarioForAlert(topAlert)) : undefined}
              type="button"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold leading-5 text-foreground">{topAlert.title}</p>
                  <p className="mt-1 text-[12px] leading-5 text-muted-foreground">{topAlert.explanation}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
              </div>
              <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">Чому важливо: </span>
                {topAlert.whyItMatters}
              </p>
            </button>
          ) : (
            <p className="mt-3 rounded-lg bg-[#fafafd] px-3 py-3 text-[12px] leading-5 text-muted-foreground">
              У демо-даних немає критичного ризику для цього періоду.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-4">
          <SectionHeader icon="🗓️" subtitle="Monday-review" title="Щотижневий дайджест" />
          <p className="mt-3 text-[12px] leading-5 text-muted-foreground">
            {digest?.summary ?? "Дайджест буде доступний після вибору сценарію."}
          </p>
          <div className="mt-3 rounded-md bg-white px-3 py-2 text-[12px] leading-5 text-muted-foreground">
            <span className="font-medium text-foreground">Головна проблема: </span>
            {digest?.mainProblem ?? "Немає критичних відхилень."}
          </div>
          <Button
            className="mt-3 h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            disabled={!onPromptSelect}
            onClick={onPromptSelect ? () => onPromptSelect("weekly-digest") : undefined}
            type="button"
          >
            <PixelHeart size="sm" />
            {onPromptSelect ? "Відкрити дайджест" : "Дайджест доступний в AI асистенті"}
          </Button>
        </section>

        <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
          <SectionHeader icon="✅" subtitle="для власника / керуючого" title="3 дії на цей тиждень" />
          <ol className="mt-3 space-y-2">
            {(digest?.nextWeekActions ?? []).slice(0, 3).map((action, index) => (
              <li className="flex gap-2 rounded-md bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground" key={action}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                  {index + 1}
                </span>
                <span>{action}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SectionHeader
            icon="📋"
            subtitle="frontend-only demo action"
            title="Короткий підсумок для команди"
          />
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={handleCopySummary}
            type="button"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Скопійовано" : "Скопіювати підсумок"}
          </Button>
        </div>
        {summaryOpen ? (
          <div className="mt-3 rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3">
            <pre className="whitespace-pre-wrap font-sans text-[12px] leading-5 text-muted-foreground">
              {teamSummary}
            </pre>
          </div>
        ) : (
          <p className="mt-3 rounded-lg bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
            Підготує коротке повідомлення для керуючого: головний результат, ризик і 3 дії на тиждень.
          </p>
        )}
      </section>

      <section className="rounded-lg border border-[#e6e6ee] bg-white p-4">
        <SectionHeader icon="🚨" subtitle="детерміновано з демо-даних" title="Останні сигнали / алерти" />
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {alerts.slice(0, 3).map((alert) => (
            <AlertPreview
              alert={alert}
              key={alert.id}
              onClick={onPromptSelect ? () => onPromptSelect(getScenarioForAlert(alert)) : undefined}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ icon, subtitle, title }: { icon: string; subtitle: string; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[18px] leading-none">{icon}</span>
      <div>
        <h3 className="text-[13px] font-semibold leading-5 text-foreground">{title}</h3>
        <p className="text-[11px] leading-4 text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function OwnerMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2">
      <p className="text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-1 text-[16px] font-semibold leading-6 text-foreground">{value}</p>
    </div>
  );
}

function LossRow({ action, label, value }: { action?: () => void; label: string; value: string }) {
  return (
    <button
      className="flex items-center justify-between gap-3 rounded-md border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-left transition-colors hover:border-[#d8d0ee] hover:bg-white"
      onClick={action}
      type="button"
    >
      <div>
        <p className="text-[12px] font-semibold leading-5 text-foreground">{label}</p>
        <p className="text-[12px] leading-5 text-muted-foreground">{value}</p>
      </div>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
    </button>
  );
}

function AlertPreview({ alert, onClick }: { alert: AlertSignal; onClick?: () => void }) {
  return (
    <button
      className="rounded-md border border-[#eeeef4] bg-[#fafafd] p-3 text-left transition-colors hover:border-[#d8d0ee] hover:bg-white"
      onClick={onClick}
      type="button"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold leading-5 text-foreground">{alert.title}</span>
        <span className={getSeverityChipClass(alert.severity)}>{getSeverityLabel(alert.severity)}</span>
      </div>
      <p className="line-clamp-3 text-[12px] leading-5 text-muted-foreground">{alert.explanation}</p>
    </button>
  );
}

function getScenarioForAlert(alert: AlertSignal): DemoScenario {
  const map: Record<string, DemoScenario> = {
    "average-check-gap": "average-check",
    "low-margin-item": "top-items",
    "low-tip-rate": "waiter-ranking",
    "returning-guests-risk": "repeat-guests",
    "top-item-concentration": "top-items",
    "weak-hours": "underloaded-hours",
  };

  return map[alert.id] ?? "weekly-digest";
}

function getSeverityLabel(severity: AlertSignal["severity"]) {
  const labels: Record<AlertSignal["severity"], string> = {
    high: "високий",
    medium: "середній",
    low: "низький",
  };

  return labels[severity];
}

function getSeverityChipClass(severity: AlertSignal["severity"]) {
  const classes: Record<AlertSignal["severity"], string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
  };

  return classes[severity];
}

function getMiniForecast(
  data: VenueAnalyticsData,
  summary: AnalyticsSummary,
  alerts: AlertSignal[],
) {
  const averageCheckTrend = getAverageCheckTrend(data);
  const returningRisk = alerts.find((alert) => alert.id === "returning-guests-risk");
  const weakHoursRisk = alerts.find((alert) => alert.id === "weak-hours");

  if (weakHoursRisk && summary.underloadedHours.length >= 2) {
    return {
      title: "Недоотримання виручки у слабкі години збережеться",
      detail: `Якщо не підсилити слоти ${summary.underloadedHours.map(formatHour).join(", ")}, ці години й далі тягнутимуть денний оборот вниз.`,
    };
  }

  if (returningRisk && summary.repeatGuestRate < 0.34) {
    return {
      title: "Returning guests можуть слабшати",
      detail: `Поточна частка повторних гостей ${formatPercent.format(summary.repeatGuestRate)}. Якщо не дати причину повернутися, сегмент залишиться ризиковим.`,
    };
  }

  if (Math.abs(averageCheckTrend) <= 0.02) {
    return {
      title: "Середній чек виглядає стабільним",
      detail: `Якщо поточний тренд збережеться, чек залишиться біля ${formatCurrency.format(summary.averageCheck)}, але ріст потребує upsell-сценарію.`,
    };
  }

  return averageCheckTrend > 0
    ? {
        title: "Середній чек має позитивний імпульс",
        detail: "Якщо повторити сильний сценарій продажу в команді, чек можна утримати на вищому рівні.",
      }
    : {
        title: "Середній чек потребує уваги",
        detail: "Якщо не підсилити рекомендації офіціантів, просідання чека може перейти в стабільний патерн.",
      };
}

function getChangeSummary(
  data: VenueAnalyticsData,
  summary: AnalyticsSummary,
  alerts: AlertSignal[],
) {
  const previous = getPreviousSummary(data);

  if (!previous) {
    return [
      { label: "База порівняння", value: "Для цього періоду немає достатньої попередньої вибірки." },
      { label: "Нові сигнали", value: alerts.slice(0, 2).map((alert) => alert.title).join(", ") },
      { label: "Зниклі сигнали", value: "Потрібна попередня база, щоб підтвердити зникнення сигналів." },
      { label: "Фокус", value: "Почніть із дайджесту і слабких годин." },
    ];
  }

  const revenueChange = (summary.revenue - previous.revenue) / Math.max(previous.revenue, 1);
  const averageCheckChange = (summary.averageCheck - previous.averageCheck) / Math.max(previous.averageCheck, 1);
  const repeatChange = summary.repeatGuestRate - previous.repeatGuestRate;
  const newSignals = alerts.slice(0, 2).map((alert) => alert.title).join(", ");
  const resolvedSignals = [
    revenueChange > 0.03 ? "просідання обороту відносно бази не видно" : null,
    averageCheckChange > 0.02 ? "середній чек підтягнувся" : null,
    repeatChange > 0.01 ? "ризик повторних гостей послабився" : null,
  ].filter(Boolean);

  return [
    {
      label: revenueChange >= 0 ? "Покращилось" : "Погіршилось",
      value: `Оборот ${revenueChange >= 0 ? "вище" : "нижче"} на ${formatPercent.format(Math.abs(revenueChange))} проти попередньої бази.`,
    },
    {
      label: "Середній чек",
      value: `Зміна ${averageCheckChange >= 0 ? "+" : "-"}${formatPercent.format(Math.abs(averageCheckChange))}; поточний чек ${formatCurrency.format(summary.averageCheck)}.`,
    },
    {
      label: repeatChange >= 0 ? "Гості тримаються" : "Ризик гостей",
      value: `Повторні гості ${repeatChange >= 0 ? "вище" : "нижче"} на ${formatPercent.format(Math.abs(repeatChange))}.`,
    },
    {
      label: "Нові сигнали",
      value: newSignals || "Критичних нових сигналів немає.",
    },
    {
      label: "Зниклі сигнали",
      value: resolvedSignals.length
        ? resolvedSignals.join(", ")
        : "Сигнали поки не зникли, варто перевірити дії наступного періоду.",
    },
  ];
}

function buildTeamSummary(
  data: VenueAnalyticsData,
  summary: AnalyticsSummary,
  alerts: AlertSignal[],
  actions: string[],
) {
  const topAlert = alerts[0];
  const actionLines = actions.length
    ? actions.slice(0, 3).map((action, index) => `${index + 1}. ${action}`).join("\n")
    : "1. Відкрити щотижневий дайджест\n2. Перевірити слабкі години\n3. Узгодити одну дію на зміну";

  return [
    `${data.venue.name} · короткий підсумок`,
    `Період: ${summary.period?.label ?? "обраний період"}`,
    `Оборот: ${formatCurrency.format(summary.revenue)} · Середній чек: ${formatCurrency.format(summary.averageCheck)} · Гості: ${formatNumber.format(summary.guests)}`,
    `Головний сигнал: ${topAlert ? `${topAlert.title} — ${topAlert.explanation}` : "критичних сигналів немає"}`,
    "Дії на тиждень:",
    actionLines,
  ].join("\n");
}

function getPreviousSummary(data: VenueAnalyticsData) {
  const previousDaily = data.comparisonDaily ?? [];

  if (!previousDaily.length) {
    return null;
  }

  const revenue = sum(previousDaily.map((day) => day.revenue));
  const orders = sum(previousDaily.map((day) => day.orders));
  const guests = sum(previousDaily.map((day) => day.guests));
  const repeatGuests = sum(previousDaily.map((day) => day.repeatGuests));

  return {
    revenue,
    averageCheck: revenue / Math.max(orders, 1),
    repeatGuestRate: repeatGuests / Math.max(guests, 1),
  };
}

function getAverageCheckTrend(data: VenueAnalyticsData) {
  const firstDay = data.daily[0];
  const lastDay = data.daily[data.daily.length - 1];

  if (!firstDay || !lastDay) {
    return 0;
  }

  const firstAverageCheck = firstDay.revenue / Math.max(firstDay.orders, 1);
  const lastAverageCheck = lastDay.revenue / Math.max(lastDay.orders, 1);

  return (lastAverageCheck - firstAverageCheck) / Math.max(firstAverageCheck, 1);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}
