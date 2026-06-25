"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ResponseChart } from "@/types";

type ScenarioChartProps = {
  chart: ResponseChart;
  compact?: boolean;
};

const purple = "#7652dc";
const purpleSoft = "#c4b5fd";
const teal = "#0f9f8f";
const amber = "#d97706";
const border = "#e7e7ef";

export function ScenarioChart({ chart, compact = false }: ScenarioChartProps) {
  if (chart.scenario === "weekly-digest") {
    return <WeeklyDigestVisual chart={chart} compact={compact} />;
  }

  return (
    <Card className="border-[#e5e5ec]">
      <CardHeader className="pb-2">
        <CardTitle>ГОЛОВНА ВІЗУАЛІЗАЦІЯ · {getChartTitle(chart.scenario)}</CardTitle>
        <CardDescription>{getChartDescription(chart.scenario)}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className={compact ? "h-[180px]" : "h-[220px] sm:h-[300px]"}>
          <ResponsiveContainer height="100%" width="100%">
            {renderChart(chart)}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function renderChart(chart: ResponseChart) {
  switch (chart.scenario) {
    case "revenue":
      return (
        <AreaChart data={chart.data} margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <defs>
            <linearGradient id="revenueScenarioFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor={purple} stopOpacity={0.22} />
              <stop offset="95%" stopColor={purple} stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} />
          <YAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} />
          <Tooltip formatter={(value, name) => [name === "Оборот" ? formatCurrency.format(Number(value)) : formatNumber.format(Number(value)), name]} />
          <Area dataKey="revenue" fill="url(#revenueScenarioFill)" name="Оборот" stroke={purple} strokeWidth={2.5} type="monotone" />
        </AreaChart>
      );
    case "average-check":
      return (
        <ComposedChart data={chart.data} margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} />
          <YAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} yAxisId="money" />
          <YAxis orientation="right" tick={axisTick} tickLine={false} yAxisId="count" />
          <Tooltip formatter={(value, name) => [name === "Середній чек" ? formatCurrency.format(Number(value)) : formatNumber.format(Number(value)), name]} />
          <Bar dataKey="orders" fill={purpleSoft} name="Замовлення" radius={[6, 6, 0, 0]} yAxisId="count" />
          <Line dataKey="averageCheck" dot={{ fill: purple, r: 3 }} name="Середній чек" stroke={purple} strokeWidth={2} type="monotone" yAxisId="money" />
        </ComposedChart>
      );
    case "repeat-guests": {
      const segmentData = chart.data.filter((entry) => "value" in entry);

      return (
        <PieChart margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <Tooltip
            formatter={(value, name, item) => [
              `${formatNumber.format(Number(value))} · ${item.payload.share}%`,
              name,
            ]}
          />
          <Legend />
          <Pie
            cx="50%"
            cy="48%"
            data={segmentData}
            dataKey="value"
            innerRadius={62}
            nameKey="label"
            outerRadius={96}
            paddingAngle={3}
          >
            {segmentData.map((entry, index) => (
              <Cell fill={index === 0 ? purple : purpleSoft} key={`repeat-${entry.label}`} />
            ))}
          </Pie>
        </PieChart>
      );
    }
    case "top-items":
      return (
        <BarChart data={chart.data} layout="vertical" margin={{ bottom: 4, left: 92, right: 12, top: 8 }}>
          <CartesianGrid stroke={border} strokeDasharray="3 3" horizontal={false} />
          <XAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} type="number" />
          <YAxis dataKey="label" tick={axisTick} tickLine={false} type="category" width={118} />
          <Tooltip formatter={(value, name) => [name === "Оборот" ? formatCurrency.format(Number(value)) : formatNumber.format(Number(value)), name]} />
          <Bar dataKey="revenue" fill={purple} name="Оборот" radius={[0, 6, 6, 0]} />
        </BarChart>
      );
    case "underloaded-hours":
      return (
        <BarChart data={chart.data} margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} />
          <YAxis tick={axisTick} tickLine={false} />
          <Tooltip formatter={(value, name) => [formatNumber.format(Number(value)), name]} />
          <ReferenceLine stroke={amber} strokeDasharray="4 4" y={Number(chart.data[0]?.threshold ?? 0)} />
          <Bar dataKey="orders" name="Замовлення" radius={[6, 6, 0, 0]}>
            {chart.data.map((entry) => (
              <Cell
                fill={Number(entry.orders) < Number(entry.threshold) ? amber : purple}
                key={`hour-${entry.label}`}
              />
            ))}
          </Bar>
        </BarChart>
      );
    case "waiter-ranking":
      return (
        <BarChart data={chart.data} margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} />
          <YAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} />
          <Tooltip formatter={(value) => formatCurrency.format(Number(value))} />
          <Bar dataKey="revenue" fill={purple} name="Оборот" radius={[6, 6, 0, 0]} />
        </BarChart>
      );
    case "weekly-digest":
    case "shift-changes":
      return (
        <ComposedChart data={chart.data} margin={{ bottom: 4, left: 0, right: 12, top: 8 }}>
          <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} />
          <YAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} yAxisId="money" />
          <YAxis orientation="right" tick={axisTick} tickLine={false} yAxisId="count" />
          <Tooltip formatter={(value, name) => [name === "Оборот" ? formatCurrency.format(Number(value)) : formatNumber.format(Number(value)), name]} />
          <Legend />
          <Bar dataKey="revenue" fill={purple} name="Оборот" radius={[6, 6, 0, 0]} yAxisId="money" />
          <Line dataKey="guests" name="Гості" stroke={teal} strokeWidth={2} type="monotone" yAxisId="count" />
        </ComposedChart>
      );
  }
}

const axisTick = {
  fill: "#71717a",
  fontSize: 11,
};

function compactCurrency(value: number) {
  if (value >= 1000) {
    return `${Math.round(value / 1000)} тис.`;
  }

  return formatCurrency.format(value);
}

function getChartTitle(scenario: ResponseChart["scenario"]) {
  const titles: Record<ResponseChart["scenario"], string> = {
    revenue: "Оборот по днях",
    "average-check": "Середній чек по днях",
    "repeat-guests": "Гості та повторні візити",
    "top-items": "Топ-10 страв за оборотом",
    "underloaded-hours": "Години недозавантаження",
    "waiter-ranking": "Виручка команди",
    "weekly-digest": "Період: виручка і гості",
    "shift-changes": "Останній зріз проти попереднього",
  };

  return titles[scenario];
}

function getChartDescription(scenario: ResponseChart["scenario"]) {
  const descriptions: Record<ResponseChart["scenario"], string> = {
    revenue: "Денні значення з демо-даних без прогнозів.",
    "average-check": "Середній чек розраховано як виручка / замовлення.",
    "repeat-guests": "Порівняння всіх гостей і повторних гостей.",
    "top-items": "Сортування за оборотом у доступній демо-вибірці меню.",
    "underloaded-hours": "Жовтим позначено години нижче порогу навантаження.",
    "waiter-ranking": "Команда відсортована за виручкою.",
    "weekly-digest": "Стислий огляд головних денних показників.",
    "shift-changes": "Порівняння останнього дня з попереднім зрізом.",
  };

  return descriptions[scenario];
}

function WeeklyDigestVisual({ chart, compact = false }: { chart: ResponseChart; compact?: boolean }) {
  const totals = chart.data.reduce<{ revenue: number; guests: number; orders: number }>(
    (acc, row) => ({
      revenue: acc.revenue + Number(row.revenue ?? 0),
      guests: acc.guests + Number(row.guests ?? 0),
      orders: acc.orders + Number(row.orders ?? 0),
    }),
    { revenue: 0, guests: 0, orders: 0 },
  );

  return (
    <Card className="border-[#e5e5ec]">
      <CardHeader className="pb-2">
        <CardTitle>ГОЛОВНА ВІЗУАЛІЗАЦІЯ · Компактний дайджест</CardTitle>
        <CardDescription>Короткі тренди та головні показники періоду.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className={compact ? "mb-3 grid gap-2" : "mb-3 grid gap-2 md:grid-cols-3"}>
          <DigestMetric label="Оборот" value={formatCurrency.format(totals.revenue)} />
          <DigestMetric label="Гості" value={formatNumber.format(totals.guests)} />
          <DigestMetric label="Чеки" value={formatNumber.format(totals.orders)} />
        </div>
        <div className={compact ? "h-[170px] rounded-lg border border-[#eeeef4] bg-[#fafafd] p-2" : "h-[210px] rounded-lg border border-[#eeeef4] bg-[#fafafd] p-3"}>
          <ResponsiveContainer height="100%" width="100%">
            <ComposedChart data={chart.data} margin={{ bottom: 0, left: 0, right: 8, top: 6 }}>
              <CartesianGrid stroke={border} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={axisTick} tickLine={false} />
              <YAxis tick={axisTick} tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} yAxisId="money" />
              <YAxis orientation="right" tick={axisTick} tickLine={false} yAxisId="count" />
              <Tooltip formatter={(value, name) => [name === "Оборот" ? formatCurrency.format(Number(value)) : formatNumber.format(Number(value)), name]} />
              <Bar dataKey="revenue" fill={purpleSoft} name="Оборот" radius={[6, 6, 0, 0]} yAxisId="money" />
              <Line dataKey="guests" dot={false} name="Гості" stroke={teal} strokeWidth={2} type="monotone" yAxisId="count" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function DigestMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#eeeef4] bg-[#fafafd] px-3 py-2.5">
      <p className="text-[11px] font-medium leading-4 text-muted-foreground">{label}</p>
      <p className="mt-1 text-[16px] font-semibold leading-5 text-foreground">{value}</p>
    </div>
  );
}
