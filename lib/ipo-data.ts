export interface IPOData {
  id: string;
  name: string;
  priceRange: string;
  lotSize: number;
  openDate: string;
  closeDate: string;
  listingDate: string;
  gmp: number;
  subscriptionRatio: number;
  category: "Mainboard" | "SME";
  status: "Open" | "Upcoming" | "Listed" | "Closed";
  issueSize: string;
}

export function calculateListingProbability(gmp: number, subscriptionRatio: number, priceRange: string): number {
  const prices = priceRange.split("-").map((p) => parseFloat(p.replace(/[^\d.]/g, "")));
  const upperPrice = prices[prices.length - 1] || 100;
  const gmpPercent = (gmp / upperPrice) * 100;
  let score = 0;
  if (gmpPercent > 50) score += 35;
  else if (gmpPercent > 20) score += 25;
  else if (gmpPercent > 10) score += 15;
  else if (gmpPercent > 0) score += 8;
  else score += 0;
  if (subscriptionRatio > 50) score += 35;
  else if (subscriptionRatio > 20) score += 28;
  else if (subscriptionRatio > 10) score += 20;
  else if (subscriptionRatio > 3) score += 12;
  else if (subscriptionRatio > 1) score += 5;
  else score += 0;
  score += Math.min(30, Math.max(0, gmpPercent * 0.3 + subscriptionRatio * 0.5));
  return Math.min(100, Math.max(0, Math.round(score)));
}

export const SAMPLE_IPOS: IPOData[] = [
  {
    id: "1",
    name: "TechVista Solutions",
    priceRange: "320-340",
    lotSize: 44,
    openDate: "2026-02-18",
    closeDate: "2026-02-20",
    listingDate: "2026-02-25",
    gmp: 85,
    subscriptionRatio: 32.5,
    category: "Mainboard",
    status: "Open",
    issueSize: "1,200 Cr",
  },
  {
    id: "2",
    name: "GreenEnergy Corp",
    priceRange: "180-195",
    lotSize: 76,
    openDate: "2026-02-20",
    closeDate: "2026-02-22",
    listingDate: "2026-02-27",
    gmp: 42,
    subscriptionRatio: 8.4,
    category: "Mainboard",
    status: "Upcoming",
    issueSize: "850 Cr",
  },
  {
    id: "3",
    name: "FinoServe Digital",
    priceRange: "95-102",
    lotSize: 140,
    openDate: "2026-02-10",
    closeDate: "2026-02-12",
    listingDate: "2026-02-17",
    gmp: 28,
    subscriptionRatio: 45.2,
    category: "SME",
    status: "Closed",
    issueSize: "120 Cr",
  },
  {
    id: "4",
    name: "MediPharma Ltd",
    priceRange: "540-570",
    lotSize: 26,
    openDate: "2026-02-25",
    closeDate: "2026-02-27",
    listingDate: "2026-03-04",
    gmp: 120,
    subscriptionRatio: 0,
    category: "Mainboard",
    status: "Upcoming",
    issueSize: "2,400 Cr",
  },
  {
    id: "5",
    name: "CloudNine Infra",
    priceRange: "68-72",
    lotSize: 200,
    openDate: "2026-02-05",
    closeDate: "2026-02-07",
    listingDate: "2026-02-12",
    gmp: -5,
    subscriptionRatio: 1.2,
    category: "SME",
    status: "Listed",
    issueSize: "45 Cr",
  },
];
