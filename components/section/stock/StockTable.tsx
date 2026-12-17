"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import type { Stock } from "@/lib/market/ngx";

type Movement = "all" | "gainers" | "losers" | "unchanged";
type SortKey = "symbol" | "sector" | "price" | "change" | "changePercent" | "volume" | "marketCap";

const PAGE_SIZE = 25;

const columns: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "symbol", label: "Company", numeric: false },
  { key: "sector", label: "Sector", numeric: false },
  { key: "price", label: "Price (₦)", numeric: true },
  { key: "change", label: "Change (₦)", numeric: true },
  { key: "changePercent", label: "% Change", numeric: true },
  { key: "volume", label: "Volume", numeric: true },
  { key: "marketCap", label: "Market Cap (₦)", numeric: true },
];

const decimal = new Intl.NumberFormat("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 });

const movementOf = (s: Stock): Exclude<Movement, "all"> => {
  const v = s.changePercent ?? s.change ?? 0;
  return v > 0 ? "gainers" : v < 0 ? "losers" : "unchanged";
};

const signed = (v: number | null, suffix = "") =>
  v === null ? "—" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${decimal.format(Math.abs(v))}${suffix}`;

export function StockTable({ stocks }: { stocks: Stock[] }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [movement, setMovement] = useState<Movement>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "symbol", dir: 1 });
  const [page, setPage] = useState(1);

  const sectors = useMemo(() => [...new Set(stocks.map((s) => s.sector))].sort(), [stocks]);

  // Search and sector apply first, so the movement tab counts match what a click will show.
  const scoped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stocks.filter(
      (s) =>
        (!sector || s.sector === sector) &&
        (!q || s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
    );
  }, [stocks, query, sector]);

  const counts = useMemo(() => {
    const c = { all: scoped.length, gainers: 0, losers: 0, unchanged: 0 };
    for (const s of scoped) c[movementOf(s)]++;
    return c;
  }, [scoped]);

  const rows = useMemo(() => {
    const filtered = movement === "all" ? scoped : scoped.filter((s) => movementOf(s) === movement);
    return [...filtered].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; // blanks last
      if (typeof x === "string" && typeof y === "string") return x.localeCompare(y) * sort.dir;
      return ((x as number) - (y as number)) * sort.dir;
    });
  }, [scoped, movement, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const toggleSort = (key: SortKey, numeric: boolean) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: numeric ? -1 : 1 }));
    setPage(1);
  };

  const tabs: { value: Movement; label: string }[] = [
    { value: "all", label: "All" },
    { value: "gainers", label: "Gainers" },
    { value: "losers", label: "Losers" },
    { value: "unchanged", label: "Unchanged" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search stocks</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-light" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by company or ticker, e.g. GTCO"
            className="w-full rounded-full border border-black/10 bg-paper py-2.5 pl-11 pr-4 text-sm text-ink placeholder:text-muted-light focus:border-ink/30 focus:outline-none"
          />
        </label>

        <label>
          <span className="sr-only">Filter by sector</span>
          <select
            value={sector}
            onChange={(e) => {
              setSector(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-full border border-black/10 bg-paper px-4 py-2.5 text-sm text-ink focus:border-ink/30 focus:outline-none lg:w-56"
          >
            <option value="">All sectors</option>
            {sectors.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={movement === tab.value}
            onClick={() => {
              setMovement(tab.value);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
              movement === tab.value
                ? "border-ink bg-ink text-paper"
                : "border-black/10 text-ink/70 hover:border-ink/30 hover:text-ink"
            }`}
          >
            {tab.label} <span className="opacity-60">({counts[tab.value]})</span>
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/8">
        <table className="w-full min-w-[920px] text-sm">
          <thead className="bg-paper-soft">
            <tr>
              {columns.map((col, i) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={sort.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                  className={`px-4 py-3 ${col.numeric ? "text-right" : "text-left"} ${
                    i === 0 ? "sticky left-0 bg-paper-soft" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key, col.numeric)}
                    className={`inline-flex items-center gap-1 text-xs font-medium text-muted-light hover:text-ink ${
                      col.numeric ? "flex-row-reverse" : ""
                    }`}
                  >
                    {col.label}
                    {sort.key !== col.key ? (
                      <ChevronsUpDown className="h-3 w-3 opacity-50" />
                    ) : sort.dir === 1 ? (
                      <ArrowUp className="h-3 w-3" />
                    ) : (
                      <ArrowDown className="h-3 w-3" />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => {
              const m = movementOf(s);
              const colour = m === "gainers" ? "text-emerald-700" : m === "losers" ? "text-red-700" : "text-muted-light";
              return (
                <tr key={s.symbol} className="border-t border-black/6">
                  <th scope="row" className="sticky left-0 w-44 max-w-44 bg-paper px-4 py-3 text-left font-normal sm:w-64 sm:max-w-64">
                    <span className="block font-medium text-ink">{s.symbol}</span>
                    <span className="block truncate text-xs text-muted-light" title={s.name}>{s.name}</span>
                  </th>
                  <td className="px-4 py-3 text-xs text-muted-light">{s.sector}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">{s.price === null ? "—" : decimal.format(s.price)}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${colour}`}>{signed(s.change)}</td>
                  <td className={`px-4 py-3 text-right tabular-nums font-medium ${colour}`}>{signed(s.changePercent, "%")}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">{s.volume === null ? "—" : compact.format(s.volume)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">{s.marketCap === null ? "—" : compact.format(s.marketCap)}</td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-muted-light">
                  No stocks match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-light">
        <span>
          {rows.length === 0
            ? "0 stocks"
            : `Showing ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, rows.length)} of ${rows.length}`}
        </span>
        {pageCount > 1 && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage(current - 1)} disabled={current === 1} aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/12 text-ink hover:border-black/25 disabled:opacity-30">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>Page {current} of {pageCount}</span>
            <button type="button" onClick={() => setPage(current + 1)} disabled={current === pageCount} aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/12 text-ink hover:border-black/25 disabled:opacity-30">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
