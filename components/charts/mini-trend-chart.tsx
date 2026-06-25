"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { formatCurrency } from "@/lib/format";
import type { DailyMetric } from "@/types";

type MiniTrendChartProps = {
  data: DailyMetric[];
  label?: string;
};

export function MiniTrendChart({ data, label = "обраний період" }: MiniTrendChartProps) {
  return (
    <section className="rounded-md border border-[#e6e6ee] bg-white p-3.5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[13px] font-semibold leading-5">Виручка · {label}</h3>
          <p className="text-[12px] leading-4 text-muted-foreground">Короткий тренд по демо-даних</p>
        </div>
        <span className="rounded border border-[#e5e2ef] bg-[#fafafd] px-1.5 py-0.5 text-[10px] font-medium uppercase leading-3 text-muted-foreground">
          demo
        </span>
      </div>
      <div className="h-[208px]">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={{ bottom: 0, left: 0, right: 4, top: 8 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#7652dc" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#7652dc" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              axisLine={false}
              dataKey="date"
              tickFormatter={(value: string) => value.slice(5)}
              tickLine={false}
              tickMargin={8}
              tick={{ fill: "#71717a", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ stroke: "#d8d4e8", strokeWidth: 1 }}
              formatter={(value: number) => [formatCurrency.format(value), "Виручка"]}
              labelFormatter={(label) => `Дата: ${label}`}
            />
            <Area
              dataKey="revenue"
              fill="url(#revenueFill)"
              stroke="#7652dc"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
