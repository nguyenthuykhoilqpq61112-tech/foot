"use client";

import { useEffect, useMemo, useState } from "react";
import type { PolymarketMarketsResponse } from "@/lib/polymarket/types";
import { getPolymarketMarketLink } from "@/lib/polymarket/markets";

type State = {
  data: PolymarketMarketsResponse | null;
  loading: boolean;
  error: string | null;
};

export function usePolymarketMarkets(matchId: number, fallbackQuery: string) {
  const link = getPolymarketMarketLink(matchId);
  const url = useMemo(() => {
    const params = new URLSearchParams();
    if (link?.marketId) params.set("id", link.marketId);
    else if (link?.slug) params.set("slug", link.slug);
    else if (link?.query) params.set("query", link.query);
    else if (fallbackQuery.trim()) params.set("query", fallbackQuery.trim());
    else return null;
    return `/api/polymarket/markets?${params.toString()}`;
  }, [fallbackQuery, link?.marketId, link?.query, link?.slug]);

  const [state, setState] = useState<State>({ data: null, loading: false, error: null });

  useEffect(() => {
    if (!url) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as PolymarketMarketsResponse;
      })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        setState({ data: null, loading: false, error: error.message });
      });

    return () => controller.abort();
  }, [url]);

  return state;
}
