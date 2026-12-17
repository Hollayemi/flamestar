/**
 * NGX equity prices. Server-only: the API key must never reach the browser.
 *
 * Provider: NGN Market (https://docs.ngnmarket.com). To move to another provider
 * (e.g. a licensed feed from NGX), replace this file and keep the return shape.
 */

export type Stock = {
  symbol: string;
  name: string;
  sector: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volume: number | null;
  marketCap: number | null;
  updatedAt: string | null;
};

export type StockResult =
  | { status: "ok"; stocks: Stock[]; updatedAt: string | null }
  | { status: "unconfigured" }
  | { status: "error" };

// One refresh is one API call. 20 minutes is ~2,200 calls/month,
// which fits inside NGN Market's free plan (3,000 calls/month).
const REVALIDATE_SECONDS = Number(process.env.NGN_MARKET_REVALIDATE_SECONDS) || 1200;
const MAX_PAGES = 5;

type Raw = Record<string, unknown>;

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

// The provider's docs use both snake_case variants below, so accept either.
function normalise(raw: Raw): Stock | null {
  const symbol = str(raw.symbol);
  if (!symbol) return null;
  return {
    symbol,
    name: str(raw.name) || str(raw.company_name) || symbol,
    sector: str(raw.sector) || "Other",
    price: num(raw.price ?? raw.current_price),
    change: num(raw.price_change ?? raw.change),
    changePercent: num(raw.price_change_percent ?? raw.change_percent),
    volume: num(raw.volume),
    marketCap: num(raw.market_cap),
    updatedAt: str(raw.last_updated) || null,
  };
}

export async function getStocks(): Promise<StockResult> {
  const key = process.env.NGN_MARKET_API_KEY?.trim();
  if (!key) return { status: "unconfigured" };

  const base = process.env.NGN_MARKET_BASE_URL?.trim() || "https://api.ngnmarket.com/v1";

  try {
    const bySymbol = new Map<string, Stock>();
    let totalPages = 1;

    for (let page = 1; page <= Math.min(totalPages, MAX_PAGES); page++) {
      const res = await fetch(`${base}/companies?limit=200&page=${page}&sort=symbol&order=asc`, {
        headers: { Authorization: `Bearer ${key}` },
        next: { revalidate: REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`NGN Market returned ${res.status}`);

      const body = await res.json();
      const rows: unknown = body?.data?.data ?? body?.data?.companies ?? body?.data;
      if (!body?.success || !Array.isArray(rows)) throw new Error("Unexpected NGN Market response shape");

      for (const row of rows as Raw[]) {
        const stock = normalise(row);
        if (stock) bySymbol.set(stock.symbol, stock);
      }
      totalPages = num(body.data?.pagination?.total_pages) ?? 1;
    }

    if (bySymbol.size === 0) throw new Error("NGN Market returned no companies");

    const stocks = [...bySymbol.values()];
    const times = stocks
      .map((s) => (s.updatedAt ? Date.parse(s.updatedAt) : NaN))
      .filter(Number.isFinite);

    return {
      status: "ok",
      stocks,
      updatedAt: times.length ? new Date(Math.max(...times)).toISOString() : null,
    };
  } catch (error) {
    console.error("Failed to load NGX stock data:", error);
    return { status: "error" };
  }
}
