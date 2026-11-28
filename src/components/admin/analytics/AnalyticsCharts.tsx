"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { formatMoney } from "@/lib/config/store";
import type { AnalyticsDashboard } from "@/lib/analytics/service";

function formatDuration(ms: number) {
  if (ms < 1000) return "0s";
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem ? `${min}m ${rem}s` : `${min}m`;
}

export function AnalyticsDashboardClient({
  data,
}: {
  data: AnalyticsDashboard;
}) {
  const reduceMotion = useReducedMotion();
  const { kpis } = data;

  const kpiCards = [
    { label: "Gross sales", value: formatMoney(kpis.grossSalesMinor), hint: `${kpis.salesGrowthPct >= 0 ? "+" : ""}${kpis.salesGrowthPct}% vs prior` },
    { label: "Net sales", value: formatMoney(kpis.netSalesMinor), hint: "After refunds" },
    { label: "Orders", value: String(kpis.orderCount), hint: `${kpis.paidOrderCount} paid` },
    { label: "Avg order value", value: formatMoney(kpis.aovMinor), hint: "Paid orders" },
    { label: "Units sold", value: String(kpis.unitsSold), hint: "Line item qty" },
    { label: "Refunds", value: `${kpis.refundCount} · ${formatMoney(kpis.refundsMinor)}`, hint: "Refunded in period" },
    { label: "Page views", value: String(kpis.pageViews), hint: `${kpis.uniqueSessions} sessions` },
    { label: "Avg view time", value: formatDuration(kpis.avgViewTimeMs), hint: "Per tracked visit" },
    {
      label: "Conversion",
      value: kpis.conversionRate == null ? "—" : `${kpis.conversionRate}%`,
      hint: "Paid orders / sessions",
    },
    { label: "New customers", value: String(kpis.customersNew), hint: "Accounts created" },
    { label: "Abandoned carts", value: String(kpis.abandonedCheckouts), hint: `${kpis.openCheckouts} open now` },
    { label: "Discounts given", value: formatMoney(kpis.discountGivenMinor), hint: "Product discounts" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, index) => (
          <motion.div
            key={card.label}
            className="rounded-xl border border-[#e1e3e5] bg-white p-4 shadow-sm"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : index * 0.03, duration: 0.35 }}
          >
            <p className="text-xs uppercase tracking-[0.14em] text-[#6d7175]">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#202223]">{card.value}</p>
            <p className="mt-1 text-xs text-[#6d7175]">{card.hint}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Sales over time">
          <BarChart
            points={data.salesByDay.map((d) => ({
              key: d.date.slice(5),
              value: d.salesMinor,
              label: formatMoney(d.salesMinor),
            }))}
            color="#08546C"
            reduceMotion={!!reduceMotion}
          />
        </ChartCard>
        <ChartCard title="Site traffic">
          <BarChart
            points={data.trafficByDay.map((d) => ({
              key: d.date.slice(5),
              value: d.views,
              label: `${d.views} views`,
            }))}
            color="#3d8fa8"
            reduceMotion={!!reduceMotion}
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Orders by status">
          <StatusBars items={data.ordersByStatus} reduceMotion={!!reduceMotion} />
        </ChartCard>
        <ChartCard title="Top products">
          {data.topProducts.length === 0 ? (
            <Empty>No product sales in this period.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {data.topProducts.map((p, i) => (
                <motion.li
                  key={`${p.sku ?? p.title}-${i}`}
                  className="flex items-start justify-between gap-3 text-sm"
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduceMotion ? 0 : 0.05 * i }}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#202223]">{p.title}</p>
                    <p className="text-xs text-[#6d7175]">
                      {p.quantity} sold{p.sku ? ` · ${p.sku}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums text-[#08546C]">
                    {formatMoney(p.revenueMinor)}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </ChartCard>
        <ChartCard title="Top pages">
          {data.topPages.length === 0 ? (
            <Empty>No page views yet — browse the storefront to start collecting traffic.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {data.topPages.map((p, i) => (
                <motion.li
                  key={p.path}
                  className="flex items-center justify-between gap-3 text-sm"
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduceMotion ? 0 : 0.05 * i }}
                >
                  <span className="truncate font-medium text-[#202223]">{p.path}</span>
                  <span className="tabular-nums text-[#6d7175]">{p.views}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-[#e1e3e5] bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-[#202223]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-[#6d7175]">{children}</p>;
}

function BarChart({
  points,
  color,
  reduceMotion,
}: {
  points: { key: string; value: number; label: string }[];
  color: string;
  reduceMotion: boolean;
}) {
  const max = Math.max(...points.map((p) => p.value), 1);
  const showEvery = points.length > 14 ? 3 : points.length > 8 ? 2 : 1;

  return (
    <div className="space-y-2">
      <div className="flex h-40 items-end gap-[3px]">
        {points.map((point, index) => {
          const height = Math.max(4, Math.round((point.value / max) * 100));
          return (
            <div key={`${point.key}-${index}`} className="group relative flex h-full flex-1 flex-col justify-end">
              <motion.div
                className="w-full rounded-t-sm"
                style={{ backgroundColor: color }}
                title={point.label}
                initial={reduceMotion ? false : { height: 0, opacity: 0.4 }}
                animate={{ height: `${height}%`, opacity: 1 }}
                transition={{
                  delay: reduceMotion ? 0 : index * 0.015,
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#1a1c1d] px-2 py-1 text-[10px] text-white group-hover:block">
                {point.label}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-[3px] text-[9px] text-[#8c9196]">
        {points.map((point, index) => (
          <span key={`label-${point.key}-${index}`} className="flex-1 truncate text-center">
            {index % showEvery === 0 ? point.key : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function StatusBars({
  items,
  reduceMotion,
}: {
  items: { status: string; count: number }[];
  reduceMotion: boolean;
}) {
  if (items.length === 0) return <Empty>No orders in this period.</Empty>;
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={item.status}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="capitalize text-[#202223]">
              {item.status.toLowerCase().replaceAll("_", " ")}
            </span>
            <span className="tabular-nums text-[#6d7175]">{item.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#f1f2f4]">
            <motion.div
              className="h-full rounded-full bg-[#08546C]"
              initial={reduceMotion ? false : { width: 0 }}
              animate={{ width: `${(item.count / max) * 100}%` }}
              transition={{ delay: reduceMotion ? 0 : index * 0.05, duration: 0.45 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
