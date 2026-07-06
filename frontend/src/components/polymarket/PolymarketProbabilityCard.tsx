"use client";

import type { PolymarketMarket } from "@/lib/polymarket/types";
import { useT } from "@/lib/i18n";

function formatPercent(price: number | null) {
  if (price === null) return "—";
  return `${(price * 100).toFixed(price < 0.1 ? 1 : 0)}%`;
}

function formatNumber(value: number | null) {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function PolymarketProbabilityCard({ markets, loading, error }: { markets: PolymarketMarket[]; loading: boolean; error: string | null }) {
  const t = useT();

  if (loading) {
    return (
      <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
        <h3 className="text-sm font-semibold mb-3">{t("polymarket.title")}</h3>
        <div className="space-y-2">
          <div className="animate-pulse bg-slate-200 rounded h-4 w-2/3" />
          <div className="animate-pulse bg-slate-200 rounded h-8 w-full" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
        <h3 className="text-sm font-semibold mb-2">{t("polymarket.title")}</h3>
        <p className="text-xs text-slate-400">{t("polymarket.error")}</p>
      </section>
    );
  }

  if (markets.length === 0) return null;

  return (
    <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold">{t("polymarket.title")}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{t("polymarket.subtitle")}</p>
        </div>
        <span className="text-[10px] px-2 py-1 rounded-full bg-purple-50 text-purple-600 border border-purple-100 shrink-0">
          Polymarket
        </span>
      </div>

      <div className="space-y-3">
        {markets.slice(0, 3).map((market) => (
          <article key={market.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-800 leading-snug">{market.question}</p>
              <a href={market.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:text-blue-700 whitespace-nowrap">
                {t("polymarket.view")}
              </a>
            </div>
            {market.outcomes.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                {market.outcomes.slice(0, 4).map((outcome) => (
                  <div key={outcome.name} className="rounded-md bg-white border border-slate-100 px-3 py-2">
                    <p className="text-[11px] text-slate-400 truncate">{outcome.name}</p>
                    <p className="text-lg font-semibold text-slate-800 tabular-nums">{formatPercent(outcome.price)}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-400">
              <span>{t("polymarket.liquidity")}: {formatNumber(market.liquidity)}</span>
              <span>{t("polymarket.volume")}: {formatNumber(market.volume)}</span>
            </div>
          </article>
        ))}
      </div>

      <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-3 mt-3 leading-relaxed">
        {t("polymarket.disclaimer")}
      </p>
    </section>
  );
}
