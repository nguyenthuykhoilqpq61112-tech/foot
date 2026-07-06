/**
 * Polymarket market links for on-chain matches.
 *
 * First-version integration keeps this mapping in code instead of a database:
 * - contractMatchId is the FootballBetting match ID from the current chain.
 * - marketId can be a Gamma market ID.
 * - slug can be copied from a Polymarket market/event URL.
 * - query is a fallback search phrase when no exact ID/slug is known.
 *
 * Leave the array empty for matches without a trusted Polymarket reference.
 */
export type PolymarketMarketLink = {
  contractMatchId: number;
  marketId?: string;
  slug?: string;
  query?: string;
};

export const POLYMARKET_MARKET_LINKS: PolymarketMarketLink[] = [
  // Example:
  // {
  //   contractMatchId: 1,
  //   slug: "will-argentina-win-the-2026-world-cup",
  // },
];

export function getPolymarketMarketLink(contractMatchId: number) {
  return POLYMARKET_MARKET_LINKS.find((link) => link.contractMatchId === contractMatchId) ?? null;
}
