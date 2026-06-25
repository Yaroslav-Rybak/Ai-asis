import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import type { AnalyticsSummary } from "@/types";

type MetricStripProps = {
  summary: AnalyticsSummary;
};

export function MetricStrip({ summary }: MetricStripProps) {
  const metrics = [
    {
      label: `Оборот · ${summary.period?.label ?? "період"}`,
      value: formatCurrency.format(summary.revenue),
      icon: "💰",
    },
    {
      label: "Кількість чеків",
      value: formatNumber.format(summary.orders),
      icon: "🧾",
    },
    {
      label: "Середній чек",
      value: formatCurrency.format(summary.averageCheck),
      icon: "📊",
    },
    {
      label: "Повторні гості",
      value: formatPercent.format(summary.repeatGuestRate),
      icon: "👥",
    },
  ];

  return (
    <div className="grid gap-2.5 md:grid-cols-4">
      {metrics.map((metric) => (
        <div className="rounded-md border border-[#e6e6ee] bg-white px-3.5 py-3" key={metric.label}>
          <div className="mb-2 flex items-center gap-2 text-[12px] font-medium leading-4 text-muted-foreground">
            <span className="text-[15px] leading-none" aria-hidden="true">
              {metric.icon}
            </span>
            {metric.label}
          </div>
          <p className="text-[20px] font-semibold leading-6 text-foreground">{metric.value}</p>
        </div>
      ))}
    </div>
  );
}
