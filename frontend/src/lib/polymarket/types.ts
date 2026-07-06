export type PolymarketOutcome = {
  name: string;
  price: number | null;
};

export type PolymarketMarket = {
  id: string;
  question: string;
  slug: string;
  url: string;
  outcomes: PolymarketOutcome[];
  liquidity: number | null;
  volume: number | null;
  endDate: string | null;
  updatedAt: string | null;
};

export type PolymarketMarketsResponse = {
  markets: PolymarketMarket[];
  source: "id" | "slug" | "query";
};
