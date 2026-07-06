import type { PolymarketMarket, PolymarketMarketsResponse } from "@/lib/polymarket/types";

const GAMMA_BASE_URL = "https://gamma-api.polymarket.com";
const MAX_LIMIT = 5;

export const dynamic = "force-dynamic";

type GammaMarket = {
  id?: string | number;
  question?: string;
  slug?: string;
  outcomes?: string[] | string;
  outcomePrices?: string[] | string;
  liquidity?: string | number;
  volume?: string | number;
  volumeNum?: string | number;
  endDate?: string;
  updatedAt?: string;
};

function parseJsonArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeMarket(raw: GammaMarket): PolymarketMarket | null {
  const id = raw.id == null ? "" : String(raw.id);
  const question = raw.question?.trim() ?? "";
  const slug = raw.slug?.trim() ?? "";
  if (!id || !question || !slug) return null;

  const outcomeNames = parseJsonArray(raw.outcomes).map(String);
  const prices = parseJsonArray(raw.outcomePrices).map(toNumber);
  const outcomes = outcomeNames.map((name, index) => ({ name, price: prices[index] ?? null }));

  return {
    id,
    question,
    slug,
    url: `https://polymarket.com/event/${slug}`,
    outcomes,
    liquidity: toNumber(raw.liquidity),
    volume: toNumber(raw.volumeNum ?? raw.volume),
    endDate: raw.endDate ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

function buildGammaUrl(searchParams: URLSearchParams) {
  const id = searchParams.get("id")?.trim();
  const slug = searchParams.get("slug")?.trim();
  const query = searchParams.get("query")?.trim();
  const upstream = new URL("/markets", GAMMA_BASE_URL);
  upstream.searchParams.set("active", "true");
  upstream.searchParams.set("closed", "false");
  upstream.searchParams.set("limit", String(MAX_LIMIT));

  if (id) {
    upstream.searchParams.set("id", id);
    return { url: upstream, source: "id" as const };
  }
  if (slug) {
    upstream.searchParams.set("slug", slug);
    return { url: upstream, source: "slug" as const };
  }
  if (query) {
    upstream.searchParams.set("search", query);
    return { url: upstream, source: "query" as const };
  }
  return null;
}

export async function GET(request: Request) {
  const target = buildGammaUrl(new URL(request.url).searchParams);
  if (!target) {
    return Response.json({ error: "Provide id, slug, or query" }, { status: 400 });
  }

  const response = await fetch(target.url, {
    headers: { Accept: "application/json", "User-Agent": "FootballBetting/1.0" },
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    return Response.json({ error: `Polymarket request failed: ${response.status}` }, { status: 502 });
  }

  const raw = await response.json();
  const rows = Array.isArray(raw) ? raw : [];
  const markets = rows.map(normalizeMarket).filter((market): market is PolymarketMarket => market !== null);
  const body: PolymarketMarketsResponse = { markets, source: target.source };
  return Response.json(body);
}
