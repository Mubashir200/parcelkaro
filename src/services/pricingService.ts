import type { ParcelCategory, PriceBreakdown } from '@/types/models';

const PRICING_CONFIG = {
  baseFare: 85,
  perKmRate: 0.45,
  minDistanceKm: 15,
  perKgRate: 28,
  fragileSurcharge: 45,
  platformFeeRate: 0.1,
  gstRate: 0.18,
  categoryMultiplier: {
    documents: 0.9,
    clothes: 1.0,
    books: 1.0,
    electronics: 1.25,
    household: 1.1,
    other: 1.05,
  } satisfies Record<ParcelCategory, number>,
} as const;

export function calculateParcelPrice(params: {
  distanceKm: number;
  weightKg: number;
  category: ParcelCategory;
  fragile: boolean;
  isIndicative?: boolean;
}): PriceBreakdown {
  const safeDistance = Math.max(PRICING_CONFIG.minDistanceKm, Math.round(params.distanceKm));
  const safeWeight = Math.max(0.5, Number.isFinite(params.weightKg) ? params.weightKg : 1);
  const multiplier = PRICING_CONFIG.categoryMultiplier[params.category] ?? 1;

  const baseFare = Math.round(PRICING_CONFIG.baseFare * multiplier);
  const distanceCharge = Math.round(Math.min(600, safeDistance * PRICING_CONFIG.perKmRate));
  const weightCharge = Math.round(safeWeight * PRICING_CONFIG.perKgRate);
  const fragileFee = params.fragile ? PRICING_CONFIG.fragileSurcharge : 0;

  const subtotal = baseFare + distanceCharge + weightCharge + fragileFee;
  const platformFee = Math.round(subtotal * PRICING_CONFIG.platformFeeRate);
  const gstEstimate = Math.round(platformFee * PRICING_CONFIG.gstRate);
  const total = subtotal + platformFee + gstEstimate;
  const travellerPayout = subtotal - Math.round(subtotal * 0.05);

  return {
    baseFare,
    distanceCharge,
    weightCharge,
    fragileFee,
    platformFee,
    gstEstimate,
    total,
    travellerPayout,
    distanceKm: safeDistance,
    isIndicative: params.isIndicative ?? true,
  };
}

export function formatINR(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `₹${rounded.toLocaleString('en-IN')}`;
}
