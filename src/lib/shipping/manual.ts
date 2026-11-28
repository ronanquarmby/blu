import { prisma } from "@/lib/db";
import type { ShippingProvider, ShippingQuote, ShippingQuoteRequest } from "./provider";

export const manualShippingProvider: ShippingProvider = {
  id: "manual",
  label: "Manual rates",

  async isConfigured() {
    const count = await prisma.shippingRate.count({ where: { active: true } });
    return count > 0;
  },

  async getQuotes(req: ShippingQuoteRequest): Promise<ShippingQuote[]> {
    const country = req.address.country || "ZA";
    const zones = await prisma.shippingZone.findMany({
      where: { countries: { has: country } },
      include: { rates: { where: { active: true } } },
    });

    const quotes: ShippingQuote[] = [];
    for (const zone of zones) {
      for (const rate of zone.rates) {
        if (
          typeof rate.minSubtotalMinor === "number" &&
          req.subtotalMinor < rate.minSubtotalMinor
        ) {
          continue;
        }
        if (
          typeof req.weightGrams === "number" &&
          typeof rate.minWeightGrams === "number" &&
          req.weightGrams < rate.minWeightGrams
        ) {
          continue;
        }
        if (
          typeof req.weightGrams === "number" &&
          typeof rate.maxWeightGrams === "number" &&
          req.weightGrams > rate.maxWeightGrams
        ) {
          continue;
        }
        quotes.push({
          id: rate.id,
          name: rate.name,
          priceMinor: rate.priceMinor,
          currency: "ZAR",
          provider: "manual",
          meta: { zoneId: zone.id, zoneName: zone.name },
        });
      }
    }
    return quotes;
  },
};
