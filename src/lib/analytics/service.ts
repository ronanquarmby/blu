import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type AnalyticsRange = "7d" | "30d" | "90d";

function rangeStart(range: AnalyticsRange) {
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return { start, days };
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function eachDayKeys(start: Date, days: number) {
  const keys: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    keys.push(dayKey(d));
  }
  return keys;
}

const excludedStatuses: OrderStatus[] = [OrderStatus.DRAFT, OrderStatus.CANCELLED];

export async function getAnalyticsDashboard(range: AnalyticsRange = "30d") {
  const { start, days } = rangeStart(range);
  const keys = eachDayKeys(start, days);

  const orderWhere: Prisma.OrderWhereInput = {
    createdAt: { gte: start },
    status: { notIn: excludedStatuses },
  };

  const [
    orders,
    refundedOrders,
    orderLines,
    customersNew,
    abandonedCheckouts,
    openCheckouts,
    pageViews,
    heartbeats,
    leaves,
    previousOrders,
  ] = await Promise.all([
    prisma.order.findMany({
      where: orderWhere,
      select: {
        id: true,
        status: true,
        financialStatus: true,
        totalMinor: true,
        discountMinor: true,
        shippingMinor: true,
        createdAt: true,
        paidAt: true,
        email: true,
      },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: start },
        OR: [
          { status: OrderStatus.REFUNDED },
          { financialStatus: "REFUNDED" },
        ],
      },
      select: { id: true, totalMinor: true, createdAt: true },
    }),
    prisma.orderLine.findMany({
      where: { order: orderWhere },
      select: { title: true, sku: true, quantity: true, totalMinor: true },
    }),
    prisma.customer.count({ where: { createdAt: { gte: start } } }),
    prisma.checkout.count({
      where: { status: "ABANDONED", updatedAt: { gte: start } },
    }),
    prisma.checkout.count({ where: { status: { in: ["OPEN", "ABANDONED"] } } }),
    prisma.analyticsEvent.findMany({
      where: { eventType: "page_view", createdAt: { gte: start } },
      select: { path: true, sessionId: true, createdAt: true },
    }),
    prisma.analyticsEvent.findMany({
      where: { eventType: "page_heartbeat", createdAt: { gte: start } },
      select: { durationMs: true, sessionId: true, path: true },
    }),
    prisma.analyticsEvent.findMany({
      where: { eventType: "page_leave", createdAt: { gte: start } },
      select: { durationMs: true, sessionId: true, path: true },
    }),
    prisma.order.aggregate({
      where: {
        createdAt: {
          gte: new Date(start.getTime() - days * 24 * 60 * 60 * 1000),
          lt: start,
        },
        status: { notIn: excludedStatuses },
        financialStatus: { in: ["PAID", "PARTIALLY_PAID"] },
      },
      _sum: { totalMinor: true },
      _count: true,
    }),
  ]);

  const paidOrders = orders.filter(
    (o) =>
      o.financialStatus === "PAID" ||
      o.financialStatus === "PARTIALLY_PAID" ||
      o.paidAt != null,
  );
  const grossSalesMinor = paidOrders.reduce((s, o) => s + o.totalMinor, 0);
  const refundsMinor = refundedOrders.reduce((s, o) => s + o.totalMinor, 0);
  const netSalesMinor = Math.max(0, grossSalesMinor - refundsMinor);
  const orderCount = orders.length;
  const aovMinor = paidOrders.length ? Math.round(grossSalesMinor / paidOrders.length) : 0;
  const unitsSold = orderLines.reduce((s, l) => s + l.quantity, 0);
  const discountGivenMinor = orders.reduce((s, o) => s + o.discountMinor, 0);
  const shippingCollectedMinor = paidOrders.reduce((s, o) => s + o.shippingMinor, 0);

  const previousSales = previousOrders._sum.totalMinor ?? 0;
  const salesGrowthPct =
    previousSales > 0
      ? Math.round(((grossSalesMinor - previousSales) / previousSales) * 1000) / 10
      : grossSalesMinor > 0
        ? 100
        : 0;

  const salesByDayMap = new Map(keys.map((k) => [k, 0]));
  const ordersByDayMap = new Map(keys.map((k) => [k, 0]));
  for (const order of paidOrders) {
    const key = dayKey(order.createdAt);
    if (salesByDayMap.has(key)) {
      salesByDayMap.set(key, (salesByDayMap.get(key) ?? 0) + order.totalMinor);
      ordersByDayMap.set(key, (ordersByDayMap.get(key) ?? 0) + 1);
    }
  }

  const salesByDay = keys.map((date) => ({
    date,
    salesMinor: salesByDayMap.get(date) ?? 0,
    orders: ordersByDayMap.get(date) ?? 0,
  }));

  const statusCounts = new Map<string, number>();
  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
  }
  const ordersByStatus = [...statusCounts.entries()]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);

  const productMap = new Map<
    string,
    { title: string; sku: string | null; quantity: number; revenueMinor: number }
  >();
  for (const line of orderLines) {
    const key = line.sku || line.title;
    const existing = productMap.get(key) ?? {
      title: line.title,
      sku: line.sku,
      quantity: 0,
      revenueMinor: 0,
    };
    existing.quantity += line.quantity;
    existing.revenueMinor += line.totalMinor;
    productMap.set(key, existing);
  }
  const topProducts = [...productMap.values()]
    .sort((a, b) => b.revenueMinor - a.revenueMinor)
    .slice(0, 8);

  const viewsByDayMap = new Map(keys.map((k) => [k, 0]));
  for (const view of pageViews) {
    const key = dayKey(view.createdAt);
    if (viewsByDayMap.has(key)) {
      viewsByDayMap.set(key, (viewsByDayMap.get(key) ?? 0) + 1);
    }
  }
  const trafficByDay = keys.map((date) => ({
    date,
    views: viewsByDayMap.get(date) ?? 0,
  }));

  const uniqueSessions = new Set(pageViews.map((v) => v.sessionId)).size;
  const pathCounts = new Map<string, number>();
  for (const view of pageViews) {
    pathCounts.set(view.path, (pathCounts.get(view.path) ?? 0) + 1);
  }
  const topPages = [...pathCounts.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  const durationEvents = [...heartbeats, ...leaves].filter((e) => e.durationMs > 0);
  const avgViewTimeMs = durationEvents.length
    ? Math.round(
        durationEvents.reduce((s, e) => s + e.durationMs, 0) / durationEvents.length,
      )
    : 0;

  const conversionRate =
    uniqueSessions > 0
      ? Math.round((paidOrders.length / uniqueSessions) * 1000) / 10
      : paidOrders.length > 0
        ? null
        : 0;

  return {
    range,
    periodStart: start.toISOString(),
    periodDays: days,
    kpis: {
      grossSalesMinor,
      netSalesMinor,
      refundsMinor,
      refundCount: refundedOrders.length,
      orderCount,
      paidOrderCount: paidOrders.length,
      aovMinor,
      unitsSold,
      discountGivenMinor,
      shippingCollectedMinor,
      customersNew,
      abandonedCheckouts,
      openCheckouts,
      pageViews: pageViews.length,
      uniqueSessions,
      avgViewTimeMs,
      conversionRate,
      salesGrowthPct,
    },
    salesByDay,
    trafficByDay,
    ordersByStatus,
    topProducts,
    topPages,
  };
}

export type AnalyticsDashboard = Awaited<ReturnType<typeof getAnalyticsDashboard>>;

/** Distinct storefront sessions with a view/heartbeat in the last window. */
export async function getLiveVisitorStats(windowMs = 60_000) {
  const since = new Date(Date.now() - windowMs);
  const rows = await prisma.analyticsEvent.findMany({
    where: {
      createdAt: { gte: since },
      eventType: { in: ["page_view", "page_heartbeat"] },
      NOT: [{ path: { startsWith: "/admin" } }, { path: { startsWith: "/api" } }],
    },
    select: { sessionId: true, path: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const latestBySession = new Map<string, { path: string; createdAt: Date }>();
  for (const row of rows) {
    if (!latestBySession.has(row.sessionId)) {
      latestBySession.set(row.sessionId, { path: row.path, createdAt: row.createdAt });
    }
  }

  const pathCounts = new Map<string, number>();
  for (const entry of latestBySession.values()) {
    pathCounts.set(entry.path, (pathCounts.get(entry.path) ?? 0) + 1);
  }

  const topPaths = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([path, count]) => ({ path, count }));

  return {
    liveVisitors: latestBySession.size,
    windowMs,
    topPaths,
    updatedAt: new Date().toISOString(),
  };
}
