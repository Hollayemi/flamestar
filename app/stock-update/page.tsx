import type { Metadata } from "next";
import { connection } from "next/server";
import { LineChart } from "lucide-react";
import { HomeWrapper } from "@/components/wrapper";
import { Hero } from "@/components/section/Hero";
import { StockTable } from "@/components/section/stock/StockTable";
import { TrustSignals } from "@/components/ui/TrustSignals";
import { getStocks } from "@/lib/market/ngx";

export const metadata: Metadata = {
  title: "NGX Stock Update | Flamestar Capital",
  description: "Prices, daily movement, volume and market capitalisation for equities listed on the Nigerian Exchange.",
};

const messages = {
  unconfigured: "Our market data feed is being set up. Please check back soon.",
  error: "Market data is temporarily unavailable. Please try again in a few minutes.",
};

function formatUpdated(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

export default async function StockUpdatePage() {
  await connection();
  const result = await getStocks();

  return (
    <HomeWrapper>
      <Hero
        eyebrow="Stock Update"
        title="Nigerian Exchange Market Report"
        description="Track prices, daily movement and trading activity across companies listed on the NGX."
        backgroundImage="/images/market-insight.webp"
      />

      <div className="mx-auto max-w-7xl px-6 py-14 md:px-0 lg:py-16">
        {result.status === "ok" ? (
          <>
            {result.updatedAt && (
              <p className="mb-6 text-xs text-muted-light">
                Last updated {formatUpdated(result.updatedAt)} (WAT)
              </p>
            )}
            <StockTable stocks={result.stocks} />
            <p className="mt-8 text-xs leading-relaxed text-muted-light">
              Data provided by{" "}
              <a href="https://www.ngnmarket.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                NGN Market
              </a>
              . Prices may be delayed and are not guaranteed to be accurate or complete. This page is for
              information only and does not constitute investment advice or an offer to buy or sell any security.
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-black/12 px-6 py-20 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-paper-soft">
              <LineChart className="h-5 w-5 text-muted-light" />
            </div>
            <p className="text-sm text-muted-light">{messages[result.status]}</p>
          </div>
        )}
      </div>

      <TrustSignals
        signals={[
          { label: "Registered & Regulated by SEC Nigeria", image: "/images/sec.png" },
          { label: "Transparent reporting" },
          { label: "Risk-managed investment approach" },
        ]}
      />
    </HomeWrapper>
  );
}
