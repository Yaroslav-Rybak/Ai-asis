"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import type { AlertSeverity, AssistantResponse } from "@/types";

type AlertsPanelProps = {
  response: AssistantResponse;
};

export function AlertsPanel({ response }: AlertsPanelProps) {
  const alerts = response.alertSignals;
  const [simpleMode, setSimpleMode] = useState(false);

  return (
    <section className="rounded-lg border border-[#e5e5ec] bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f1ff] text-primary">
            <AlertTriangle className="h-3.5 w-3.5" />
          </span>
          <div>
            <h3 className="text-[13px] font-semibold leading-5">СИГНАЛИ ТА РИЗИКИ</h3>
            <p className="text-[12px] leading-4 text-muted-foreground">
              На що власнику варто звернути увагу зараз
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            className="rounded-full border border-[#ded8ef] bg-white px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-[#f8f5ff]"
            onClick={() => setSimpleMode((value) => !value)}
            type="button"
          >
            {simpleMode ? "Повніше" : "Простіше"}
          </button>
          <span className="rounded-full border border-[#e6e6ee] bg-[#fafafd] px-2.5 py-1 text-[11px] text-muted-foreground">
            {alerts.length} сигналів
          </span>
        </div>
      </div>

      {alerts.length ? (
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {alerts.map((alert) => (
            <article
              className="flex flex-col rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3"
              key={alert.id}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 gap-2">
                  <span className={getSeverityIconClass(alert.severity)}>
                    {alert.severity === "low" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <CircleAlert className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-[12px] font-semibold leading-5 text-foreground">{alert.title}</h4>
                    <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                      {simpleMode ? alert.suggestedAction : alert.explanation}
                    </p>
                  </div>
                </div>
                <span className={getSeverityBadgeClass(alert.severity)}>
                  {getSeverityLabel(alert.severity)}
                </span>
              </div>
              {!simpleMode ? (
              <div className="mt-3 flex-1 rounded-md bg-white px-2.5 py-2 text-[12px] leading-5 text-muted-foreground">
                <p className="mb-1">
                  <span className="font-medium text-foreground">Чому важливо: </span>
                  {alert.whyItMatters}
                </p>
                <p>
                  <span className="font-medium text-foreground">Дія: </span>
                  {alert.suggestedAction}
                </p>
              </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-md bg-[#fafafd] px-3 py-2 text-[12px] leading-5 text-muted-foreground">
          Критичних сигналів у демо-даних не знайдено.
        </div>
      )}
    </section>
  );
}

function getSeverityLabel(severity: AlertSeverity) {
  const labels: Record<AlertSeverity, string> = {
    high: "високий",
    medium: "середній",
    low: "низький",
  };

  return labels[severity];
}

function getSeverityBadgeClass(severity: AlertSeverity) {
  const classes: Record<AlertSeverity, string> = {
    high: "rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#be123c]",
    medium: "rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]",
    low: "rounded-full bg-[#eefcf6] px-2 py-0.5 text-[10px] font-medium text-[#047857]",
  };

  return classes[severity];
}

function getSeverityIconClass(severity: AlertSeverity) {
  const classes: Record<AlertSeverity, string> = {
    high: "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#fff1f2] text-[#be123c]",
    medium: "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#fff7ed] text-[#c2410c]",
    low: "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#eefcf6] text-[#047857]",
  };

  return classes[severity];
}
