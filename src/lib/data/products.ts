/**
 * Storefront catalogue facade.
 * Active products come from Postgres. Static seed data remains for tests / fallbacks
 * and as the source of rich content during `prisma db seed`.
 */
export {
  getAllProducts,
  getCompatibleAddons,
  getProductById,
  getProductBySlug,
  getProductsByCategory,
  getSellableDevices,
} from "@/lib/catalogue";

export { products as legacyProducts, categories } from "./catalogue-seed";
