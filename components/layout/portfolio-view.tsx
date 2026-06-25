"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  CircleAlert,
  DatabaseZap,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getPortfolioSourceHealth,
  getPortfolioSummary,
  getPortfolioVenues,
  getPriorityPortfolioVenues,
  type PortfolioRisk,
  type PortfolioVenue,
  type PortfolioVenueStatus,
} from "@/data/venue-portfolio";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

type BatchState = "idle" | "running" | "done";
type PortfolioFilter = "priority" | "ready" | "syncing" | "not_connected";

const filterLabels: Record<PortfolioFilter, string> = {
  priority: "Потребують уваги",
  ready: "Готові",
  syncing: "Sync",
  not_connected: "Не підключені",
};

export function PortfolioView() {
  const venues = useMemo(() => getPortfolioVenues(), []);
  const summary = useMemo(() => getPortfolioSummary(venues), [venues]);
  const sourceHealth = useMemo(() => getPortfolioSourceHealth(venues), [venues]);
  const priorityVenues = useMemo(() => getPriorityPortfolioVenues(venues), [venues]);
  const [batchState, setBatchState] = useState<BatchState>("idle");
  const [filter, setFilter] = useState<PortfolioFilter>("priority");

  const visibleVenues = useMemo(() => {
    if (filter === "priority") {
      return priorityVenues;
    }

    return venues.filter((venue) => venue.status === filter).slice(0, 12);
  }, [filter, priorityVenues, venues]);

  const batchProgress = batchState === "idle" ? 0.18 : batchState === "running" ? 0.72 : 1;
  const batchCopy = {
    idle: "Готово підключити заклади з валідним merchant mapping і базовим QR-покриттям.",
    running: "Створюємо workspaces, перевіряємо доступи й запускаємо первинний sync у demo mode.",
    done: "Пакетне підключення завершено: заклади отримали workspaces і потрапили в чергу sync.",
  } satisfies Record<BatchState, string>;

  function handleBatchStart() {
    if (batchState === "done") {
      setBatchState("idle");
      return;
    }

    setBatchState("running");
    window.setTimeout(() => setBatchState("done"), 900);
  }

  return (
    <div className="grid gap-4">
      <section className="grid gap-3 md:grid-cols-5">
        <PortfolioStatCard label="🏬 Закладів у портфелі" value={formatNumber.format(summary.total)} />
        <PortfolioStatCard label="✅ Готові до AI crm" value={formatNumber.format(summary.ready)} />
        <PortfolioStatCard label="⚠️ Потребують дії" value={formatNumber.format(summary.needsAction)} />
        <PortfolioStatCard label="📊 Середнє покриття" value={formatPercent.format(summary.averageHealth)} />
        <PortfolioStatCard label="🚀 Готові в 2 кліки" value={formatNumber.format(summary.readyForTwoClick)} />
      </section>

      <section className="rounded-lg border border-[#ded8ef] bg-[#fbf9ff] p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0ecff] text-primary">
                <DatabaseZap className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase leading-4 text-primary">mass onboarding</p>
                <h3 className="text-[16px] font-semibold leading-6 text-foreground">
                  Підключення закладів у 2 кліки
                </h3>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-[13px] leading-6 text-muted-foreground">
              {batchCopy[batchState]}
            </p>
          </div>
          <Button
            className="h-8 rounded-md bg-primary px-3 text-[12px] text-white hover:bg-primary/90"
            onClick={handleBatchStart}
            type="button"
          >
            {batchState === "running" ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {batchState === "done" ? "Повторити демо" : batchState === "running" ? "Підключаємо" : "Запустити пакет"}
          </Button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["1", "Merchant mapping", "Зіставляємо internal venue_id, mono merchant_id, QR location і POS id."],
            ["2", "AI workspace", "Створюємо ізольований workspace для кожного закладу й ролі доступу."],
            ["3", "Data sync", "Запускаємо первинну синхронізацію оплат, меню, відгуків і команди."],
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
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-[11px] text-muted-foreground">
            <span>Пакет: {formatNumber.format(summary.readyForTwoClick)} закладів</span>
            <span>{formatPercent.format(batchProgress)}</span>
          </div>
          <PortfolioProgress value={batchProgress} />
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-lg border border-[#e5e5ec] bg-white p-4">
          <SectionHeading subtitle="джерела, які визначають якість AI-підказок" title="Data health по портфелю" />
          <div className="mt-3 grid gap-2">
            {sourceHealth.map((source) => (
              <div className="rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-2.5" key={source.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-[12px] font-semibold leading-5 text-foreground">{source.name}</span>
                  <span className="text-[12px] text-muted-foreground">
                    {formatPercent.format(source.coverage)} · {formatNumber.format(source.weakCount)} слабких
                  </span>
                </div>
                <PortfolioProgress tone={source.coverage < 0.65 ? "warning" : "default"} value={source.coverage} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#e5e5ec] bg-white p-4">
          <SectionHeading subtitle="що має бачити операційна команда" title="Черга підключення" />
          <div className="mt-3 grid gap-2">
            <QueueRow
              icon={<CircleAlert className="h-4 w-4" />}
              label="Заклади з високим ризиком"
              value={formatNumber.format(summary.highRisk)}
              tone="danger"
            />
            <QueueRow
              icon={<RefreshCw className="h-4 w-4" />}
              label="Синхронізація триває"
              value={formatNumber.format(summary.syncing)}
              tone="warning"
            />
            <QueueRow
              icon={<ShieldCheck className="h-4 w-4" />}
              label="Покриття виручки AI crm"
              value={formatCurrency.format(summary.revenueCoverage)}
              tone="success"
            />
          </div>
          <p className="mt-3 rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
            У production цей екран має стати робочим місцем support / onboarding команди:
            хто застряг, яке джерело блокує AI, що можна підключити масово.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionHeading subtitle="перші 12 закладів за обраним фільтром" title="Портфель і статуси" />
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(filterLabels) as PortfolioFilter[]).map((item) => (
              <button
                className={cn(
                  "h-7 rounded-md border px-2.5 text-[11px] font-medium transition-colors",
                  filter === item
                    ? "border-[#d8cef3] bg-[#f2edff] text-primary"
                    : "border-[#e6e6ee] bg-white text-muted-foreground hover:bg-[#fafafd]",
                )}
                key={item}
                onClick={() => setFilter(item)}
                type="button"
              >
                {filterLabels[item]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[860px] border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr>
                {["Заклад", "Статус", "Data health", "POS", "Ризик", "Останній sync", "Наступна дія"].map((column) => (
                  <th
                    className="border-b border-[#e9e9f0] bg-[#fafafd] px-3 py-2.5 text-left text-[11px] font-medium text-muted-foreground"
                    key={column}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleVenues.map((venue) => (
                <tr key={venue.id}>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <div className="font-medium text-foreground">{venue.name}</div>
                    <div className="text-[11px] leading-4 text-muted-foreground">
                      {venue.city} · {getSegmentLabel(venue.segment)} · {venue.id}
                    </div>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <span className={getVenueStatusClass(venue.status)}>{getVenueStatusLabel(venue.status)}</span>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-24">
                        <PortfolioProgress value={venue.dataHealth} />
                      </div>
                      <span className="text-[12px] text-muted-foreground">{formatPercent.format(venue.dataHealth)}</span>
                    </div>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <span className={getSourceStatusClass(venue.posStatus)}>{getSourceStatusLabel(venue.posStatus)}</span>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5">
                    <span className={getRiskClass(venue.risk)}>{getRiskLabel(venue.risk)}</span>
                  </td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">{venue.lastSync}</td>
                  <td className="border-b border-[#eeeef4] px-3 py-2.5 text-muted-foreground">
                    {venue.recommendedAction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          <Search className="h-3.5 w-3.5 shrink-0" />
          Пошук, масові фільтри й реальні action buttons тут навмисно залишені як наступний production-крок.
        </div>
      </section>
    </div>
  );
}

function PortfolioStatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#e5e5ec] bg-white px-3 py-3">
      <p className="text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-1 text-[17px] font-semibold leading-6 text-foreground">{value}</p>
    </div>
  );
}

function SectionHeading({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold leading-5 text-foreground">{title}</h3>
      <p className="text-[12px] leading-4 text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function PortfolioProgress({ tone = "default", value }: { tone?: "default" | "warning"; value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#ececf3]">
      <div
        className={cn("h-full rounded-full", tone === "warning" ? "bg-[#d97706]" : "bg-primary")}
        style={{ width: `${Math.max(4, Math.min(100, value * 100))}%` }}
      />
    </div>
  );
}

function QueueRow({
  icon,
  label,
  tone,
  value,
}: {
  icon: ReactNode;
  label: string;
  tone: "danger" | "warning" | "success";
  value: string;
}) {
  const toneClass = {
    danger: "bg-[#fff1f2] text-[#be123c]",
    warning: "bg-[#fff7ed] text-[#c2410c]",
    success: "bg-[#eefcf6] text-[#047857]",
  }[tone];

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", toneClass)}>{icon}</span>
        <span className="truncate text-[12px] font-medium leading-5 text-foreground">{label}</span>
      </div>
      <span className="text-[14px] font-semibold leading-5 text-foreground">{value}</span>
    </div>
  );
}

function getVenueStatusLabel(status: PortfolioVenueStatus) {
  const labels: Record<PortfolioVenueStatus, string> = {
    ready: "готово",
    needs_action: "потрібна дія",
    syncing: "sync",
    not_connected: "не підключено",
  };

  return labels[status];
}

function getVenueStatusClass(status: PortfolioVenueStatus) {
  const classes: Record<PortfolioVenueStatus, string> = {
    ready: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
    needs_action: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    syncing: "rounded-full bg-[#f0ecff] px-2 py-0.5 text-[10px] font-medium text-primary",
    not_connected: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
  };

  return classes[status];
}

function getSourceStatusLabel(status: PortfolioVenue["posStatus"]) {
  const labels: Record<PortfolioVenue["posStatus"], string> = {
    connected: "підключено",
    missing: "немає",
    pending: "очікує",
    stale: "застаріло",
  };

  return labels[status];
}

function getSourceStatusClass(status: PortfolioVenue["posStatus"]) {
  const classes: Record<PortfolioVenue["posStatus"], string> = {
    connected: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
    missing: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    pending: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    stale: "rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
  };

  return classes[status];
}

function getRiskLabel(risk: PortfolioRisk) {
  const labels: Record<PortfolioRisk, string> = {
    high: "високий",
    medium: "середній",
    low: "низький",
  };

  return labels[risk];
}

function getRiskClass(risk: PortfolioRisk) {
  const classes: Record<PortfolioRisk, string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
  };

  return classes[risk];
}

function getSegmentLabel(segment: PortfolioVenue["segment"]) {
  const labels: Record<PortfolioVenue["segment"], string> = {
    restaurant: "ресторан",
    coffee: "кавʼярня",
    bar: "бар",
    fastfood: "fast casual",
    bakery: "пекарня",
  };

  return labels[segment];
}
