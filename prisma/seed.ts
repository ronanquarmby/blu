import { PrismaClient, StaffRole, ProductStatus, DiscountType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { products as legacyProducts, categories as legacyCategories } from "../src/lib/data/catalogue-seed";
import { getAsset } from "../src/lib/assets/manifest";
import type { ProductContent } from "../src/lib/catalogue/types";

const prisma = new PrismaClient();

function contentFromLegacy(p: (typeof legacyProducts)[number]): ProductContent {
  return {
    features: p.features,
    specs: p.specs,
    benefits: p.benefits,
    howItWorks: p.howItWorks,
    installation: p.installation,
    faq: p.faq,
    shippingNote: p.shippingNote,
    warrantyNote: p.warrantyNote,
    capabilities: p.capabilities,
    compatibleAddons: p.compatibleAddons,
    relatedProductIds: p.relatedProductIds,
  };
}

function mediaUrlsFromLegacy(p: (typeof legacyProducts)[number]) {
  const refs = p.media.gallery.length > 0 ? p.media.gallery : [p.media.primary];
  const urls: { url: string; alt: string; position: number }[] = [];
  refs.forEach((ref, index) => {
    const asset = getAsset(ref);
    if (!asset.src) return;
    urls.push({
      url: asset.src,
      alt: asset.alt || p.name,
      position: index,
    });
  });
  return urls;
}

async function main() {
  const email = process.env.STAFF_OWNER_EMAIL ?? "admin@blu.local";
  const password = process.env.STAFF_OWNER_PASSWORD ?? "change-me";
  const name = process.env.STAFF_OWNER_NAME ?? "Blu Owner";

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.staffUser.upsert({
    where: { email },
    update: { passwordHash, name, role: StaffRole.OWNER, active: true },
    create: {
      email,
      name,
      passwordHash,
      role: StaffRole.OWNER,
    },
  });

  const location = await prisma.location.upsert({
    where: { id: "loc_default" },
    update: { name: "Main warehouse", isDefault: true },
    create: { id: "loc_default", name: "Main warehouse", isDefault: true },
  });

  // Migrate Smart Faucet → Smart Tap handle before product upserts
  const legacyFaucet = await prisma.product.findUnique({ where: { handle: "blu-smart-faucet" } });
  if (legacyFaucet) {
    const tapExists = await prisma.product.findUnique({ where: { handle: "blu-smart-tap" } });
    if (!tapExists) {
      await prisma.product.update({
        where: { handle: "blu-smart-faucet" },
        data: { handle: "blu-smart-tap" },
      });
    } else if (tapExists.id !== legacyFaucet.id) {
      await prisma.product.update({
        where: { id: legacyFaucet.id },
        data: { status: ProductStatus.DRAFT, legacyId: null },
      });
    }
  }

  for (const cat of legacyCategories) {
    await prisma.collection.upsert({
      where: { handle: cat.slug },
      update: { title: cat.name, description: cat.heroBody },
      create: {
        title: cat.name,
        handle: cat.slug,
        description: cat.heroBody,
      },
    });
  }

  for (const p of legacyProducts) {
    const product = await prisma.product.upsert({
      where: { handle: p.slug },
      update: {
        title: p.name,
        status: ProductStatus.ACTIVE,
        description: p.description,
        shortDescription: p.shortDescription,
        category: p.category,
        family: p.family,
        seoTitle: p.seo.title,
        seoDescription: p.seo.description,
        legacyId: p.id,
        productType: p.category,
        content: contentFromLegacy(p),
      },
      create: {
        title: p.name,
        handle: p.slug,
        status: ProductStatus.ACTIVE,
        description: p.description,
        shortDescription: p.shortDescription,
        category: p.category,
        family: p.family,
        seoTitle: p.seo.title,
        seoDescription: p.seo.description,
        legacyId: p.id,
        productType: p.category,
        vendor: "Blu",
        content: contentFromLegacy(p),
      },
    });

    const collection = await prisma.collection.findUnique({ where: { handle: p.category } });
    if (collection) {
      await prisma.collectionProduct.upsert({
        where: {
          collectionId_productId: { collectionId: collection.id, productId: product.id },
        },
        update: {},
        create: { collectionId: collection.id, productId: product.id },
      });
    }

    const variant = await prisma.productVariant.upsert({
      where: { sku: p.sku },
      update: {
        title: p.shortName,
        priceMinor: p.priceMinor,
        availableForSale: p.availability === "available",
        productId: product.id,
      },
      create: {
        productId: product.id,
        title: p.shortName,
        sku: p.sku,
        priceMinor: p.priceMinor,
        currency: p.currency,
        availableForSale: p.availability === "available",
        requiresShipping: true,
      },
    });

    await prisma.inventoryLevel.upsert({
      where: {
        variantId_locationId: { variantId: variant.id, locationId: location.id },
      },
      update: {},
      create: {
        variantId: variant.id,
        locationId: location.id,
        available: 25,
        committed: 0,
      },
    });

    // Replace media with resolved public URLs so storefront + admin share one source
    await prisma.productMedia.deleteMany({ where: { productId: product.id } });
    const media = mediaUrlsFromLegacy(p);
    if (media.length > 0) {
      await prisma.productMedia.createMany({
        data: media.map((m) => ({
          productId: product.id,
          variantId: variant.id,
          url: m.url,
          alt: m.alt,
          position: m.position,
        })),
      });
    }
  }

  // Retire previous water-system SKUs replaced by 4-in-1 + water chiller
  await prisma.product.updateMany({
    where: { handle: { in: ["blu-3-in-1-4l", "blu-2-in-1-2l"] } },
    data: { status: ProductStatus.DRAFT },
  });

  await prisma.shippingZone.upsert({
    where: { id: "zone_za" },
    update: { name: "South Africa" },
    create: {
      id: "zone_za",
      name: "South Africa",
      countries: ["ZA"],
      rates: {
        create: [
          { name: "Standard (pending rates)", priceMinor: 0 },
          { name: "Express (pending rates)", priceMinor: 0 },
        ],
      },
    },
  });

  await prisma.discount.upsert({
    where: { code: "BLUWELCOME" },
    update: { active: true },
    create: {
      code: "BLUWELCOME",
      type: DiscountType.PERCENTAGE,
      valuePercent: 5,
      active: true,
      usageLimit: 100,
    },
  });

  await prisma.storeSetting.upsert({
    where: { key: "company" },
    update: {},
    create: {
      key: "company",
      value: {
        legalName: "Blu",
        tradingName: "Blu",
        vatNumber: null,
        address: null,
        invoicePrefix: "INV",
        nextInvoiceSequence: 1,
      },
    },
  });

  console.log("Seed complete:", { owner: email, products: legacyProducts.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
