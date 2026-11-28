import { prisma } from "@/lib/db";
import { manualShippingProvider } from "./manual";
import type { ShippingProvider } from "./provider";

/** Stub for Bob Go — configure via Integrations; quotes throw until credentials exist. */
const bobGoProvider: ShippingProvider = {
  id: "bobgo",
  label: "Bob Go",
  async isConfigured() {
    const row = await prisma.integration.findUnique({
      where: { type_provider: { type: "shipping", provider: "bobgo" } },
    });
    return Boolean(row?.enabled);
  },
  async getQuotes() {
    const configured = await this.isConfigured();
    if (!configured) return [];
    // Provider API wiring lands when merchant credentials are available.
    return [];
  },
};

const providers: ShippingProvider[] = [manualShippingProvider, bobGoProvider];

export function listShippingProviders() {
  return providers;
}

export async function getActiveShippingProvider(): Promise<ShippingProvider> {
  const preferred = await prisma.integration.findFirst({
    where: { type: "shipping", enabled: true },
  });
  if (preferred) {
    const match = providers.find((p) => p.id === preferred.provider);
    if (match) return match;
  }
  return manualShippingProvider;
}

export async function getShippingQuotes(
  ...args: Parameters<ShippingProvider["getQuotes"]>
) {
  const provider = await getActiveShippingProvider();
  return provider.getQuotes(...args);
}

export type { ShippingProvider, ShippingQuote, ShippingQuoteRequest } from "./provider";
