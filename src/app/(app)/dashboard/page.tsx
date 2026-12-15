"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { formatTZS } from "@/lib/money";
import { LocalizedContent, useLanguage } from "@/components/LanguageProvider";

type Summary = {
  today: { total: string; count: number };
  month: { total: string; count: number };
  monthProfit: string;
  topProducts: { id: string; name: string; units_sold: string; revenue: string }[];
  lowStock: { id: string; name: string; stock: number; low_stock_at: number }[];
  productCount: number;
};

type ChartPoint = {
  day: string;
  total: string;
  profit: string;
  positive_profit: string;
  loss: string;
};

export default function DashboardPage() {
  const { locale } = useLanguage();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [chartDays, setChartDays] = useState(14);
  const [chartLoading, setChartLoading] = useState(true);
  const [name, setName] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setName(d.user?.name ?? ""));
    fetch("/api/dashboard/summary")
      .then((r) => r.json())
      .then(setSummary);
  }, []);

  useEffect(() => {
    fetch(`/api/dashboard/chart?days=${chartDays}`)
      .then((r) => r.json())
      .then((d) => setChart(d.points ?? []))
      .finally(() => setChartLoading(false));
  }, [chartDays]);

  const chartData = chart.map((p) => ({
    day: new Date(p.day).toLocaleDateString(locale === "sw" ? "sw-TZ" : "en-TZ", { day: "2-digit", month: "short" }),
    revenue: parseFloat(p.total),
    profit: parseFloat(p.positive_profit),
    loss: -parseFloat(p.loss),
  }));

  return (
    <LocalizedContent>
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">{locale === "sw" ? "Dashibodi" : "Dashboard"}</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Karibu, {name || "…"}</h1>
          <p className="text-sm text-slate-500 mt-1">Here&apos;s how the shop is doing.</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card label="Today's sales" value={summary ? `TZS ${formatTZS(summary.today.total)}` : "—"} sub={summary ? `${summary.today.count} sale${summary.today.count === 1 ? "" : "s"}` : ""} tone="teal" />
        <Card label="This month" value={summary ? `TZS ${formatTZS(summary.month.total)}` : "—"} sub={summary ? `${summary.month.count} sale${summary.month.count === 1 ? "" : "s"}` : ""} tone="blue" />
        <Card label="Est. profit (month)" value={summary ? `TZS ${formatTZS(summary.monthProfit)}` : "—"} accent="text-emerald-600" tone="emerald" />
        <Card
          label="Low stock items"
          value={summary ? String(summary.lowStock.length) : "—"}
          accent={summary && summary.lowStock.length > 0 ? "text-amber-600" : undefined}
          tone="amber"
        />
      </div>

      {/* Profit and loss analytics */}
      <div className="mt-6 bg-white rounded-xl border border-slate-200 p-4 md:p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Profit &amp; loss analytics</h2>
            <p className="text-xs text-slate-500 mt-0.5">Revenue, gross profit, and negative margins</p>
          </div>
          <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-1">
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  setChartLoading(true);
                  setChartDays(days);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  chartDays === days
                    ? "bg-white text-brand shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 md:h-72">
          {chartLoading ? (
            <div className="h-full animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(v) => formatTZS(v)}
                  tickLine={false}
                  axisLine={false}
                  width={58}
                />
                <Tooltip
                  formatter={(value, name) => [
                    `TZS ${formatTZS(Number(value) || 0)}`,
                    name === "revenue" ? (locale === "sw" ? "Mauzo" : "Revenue") : name === "profit" ? (locale === "sw" ? "Faida" : "Profit") : (locale === "sw" ? "Hasara" : "Loss"),
                  ]}
                  contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#0f766e" strokeWidth={2.5} dot={{ r: 2, fill: "#ffffff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2.5} dot={{ r: 2, fill: "#ffffff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="loss" name="Loss" stroke="#f97316" strokeWidth={2.5} dot={{ r: 2, fill: "#ffffff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-2 gap-4 md:gap-6">
        {/* Top products */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Top-selling products (this month)</h2>
            <span className="rounded-full bg-teal-50 px-2 py-1 text-[10px] font-bold text-brand">Top 5</span>
          </div>
          {summary && summary.topProducts.length === 0 && (
            <p className="text-sm text-slate-400 py-4 text-center">No sales yet this month.</p>
          )}
          <div className="space-y-2">
            {summary?.topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border-b border-slate-100 px-1 py-2.5 text-sm last:border-0">
                <span className="flex min-w-0 items-center text-slate-700">
                  <span className="mr-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">{i + 1}</span>
                  <span className="truncate">{p.name}</span>
                </span>
                <span className="shrink-0 font-semibold text-slate-500">{p.units_sold} sold</span>
              </div>
            ))}
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Low-stock alerts</h2>
            {summary && summary.lowStock.length > 0 && (
              <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">{summary.lowStock.length} need attention</span>
            )}
          </div>
          {summary && summary.lowStock.length === 0 && (
            <p className="text-sm text-slate-400 py-4 text-center">
              All products are above their low-stock threshold. 🎉
            </p>
          )}
          <div className="space-y-2">
            {summary?.lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{p.name}</span>
                <span className="text-amber-600 font-medium">
                  {p.stock} left (alert at {p.low_stock_at})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </LocalizedContent>
  );
}

function Card({
  label,
  value,
  sub,
  accent,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  tone: "teal" | "blue" | "emerald" | "amber";
}) {
  const tones = {
    teal: "bg-teal-500",
    blue: "bg-sky-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
  };

  return (
    <div className="relative overflow-hidden bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <span className={`absolute inset-y-0 left-0 w-1 ${tones[tone]}`} />
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-base md:text-lg font-bold leading-tight ${accent ?? "text-slate-800"}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}
