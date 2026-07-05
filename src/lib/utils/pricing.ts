/**
 * Pricing levels (Rule 2 & Rule 3).
 * The Admin manually enters 6 prices per product; the system does NOT
 * auto-calculate by subtracting a percentage from MRP. At sale time we
 * simply look up the column matching the client's assigned level.
 */
export const PRICING_LEVELS = [
  "mrp",
  "p15",
  "p25",
  "p35",
  "p42",
  "p50",
] as const;

export type PricingLevel = (typeof PRICING_LEVELS)[number];

export const PRICING_LEVEL_LABELS: Record<PricingLevel, string> = {
  mrp: "MRP",
  p15: "15% Off",
  p25: "25% Off",
  p35: "35% Off",
  p42: "42% Off",
  p50: "50% Off",
};

/** Maps a pricing level to the product price column name in the DB. */
export const PRICE_COLUMN_BY_LEVEL: Record<PricingLevel, string> = {
  mrp: "priceMrp",
  p15: "priceP15",
  p25: "priceP25",
  p35: "priceP35",
  p42: "priceP42",
  p50: "priceP50",
};
