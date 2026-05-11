import type { Holding, Stock } from "../types";
import { convertPrice, fmtCurrency } from "../utils/currency";

type Props = {
  holdings: Record<string, Holding>;
  cash: number;
  holdingsValue: number;
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPct: number;
  stocks: Stock[];
  onSelectTicker: (ticker: string) => void;
  displayCurrency: "$" | "₪";
};

export function PortfolioDock({ holdings, cash, holdingsValue, totalValue, totalGainLoss, totalGainLossPct, stocks, onSelectTicker, displayCurrency }: Props) {
  const gainIsUp = totalGainLoss >= 0;
  const gainSign = gainIsUp ? "+" : "-";
  const gainClass = gainIsUp ? "text-[#2B9E6E]" : "text-[#E05252]";
  const holdingsList = Object.values(holdings);

  return (
    <section className="flex flex-col border-t border-[#E2E8F0] bg-white" style={{ maxHeight: "220px" }}>
      <div className="flex h-[64px] shrink-0 items-center gap-8 border-b border-[#F1F5F9] px-6">
        <h2 className="text-[15px] font-semibold text-[#1E3A5F]">My Portfolio</h2>
        <div className="flex flex-1 items-center justify-end gap-8">
          {[
            { label: "Cash",            value: fmtCurrency(cash, displayCurrency) },
            { label: "Holdings Value",  value: fmtCurrency(holdingsValue, displayCurrency) },
            { label: "Total Value",     value: fmtCurrency(totalValue, displayCurrency) },
          ].map((s) => (
            <div key={s.label} className="flex flex-col gap-0.5">
              <span className="text-[11px] uppercase tracking-[0.4px] text-[#94A3B8]">{s.label}</span>
              <span className="text-[15px] font-semibold text-[#1E3A5F]">{s.value}</span>
            </div>
          ))}
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] uppercase tracking-[0.4px] text-[#94A3B8]">Total Gain/Loss</span>
            <span className={`text-[15px] font-semibold ${gainClass}`}>
              {gainSign}{fmtCurrency(totalGainLoss, displayCurrency)} ({gainSign}{Math.abs(totalGainLossPct).toFixed(2)}%)
            </span>
          </div>
        </div>
      </div>

      {holdingsList.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-6">
          <p className="text-[15px] font-medium text-[#5A6B7D]">No holdings yet</p>
          <p className="text-[13px] text-[#94A3B8]">Select a stock and click Buy to start trading</p>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex h-full items-center gap-3 px-6 py-3">
            {holdingsList.map((h) => {
              const stock = stocks.find((s) => s.ticker === h.ticker);
              if (!stock) return null;
              const priceUSD    = convertPrice(stock.price, stock.currency, "$");
              const currentVal  = convertPrice(priceUSD * h.qty, "$", displayCurrency);
              const costBasisUSD = h.avgCost * h.qty;
              const pnlUSD      = priceUSD * h.qty - costBasisUSD;
              const pnlPct      = (pnlUSD / costBasisUSD) * 100;
              const isUp        = pnlUSD >= 0;
              return (
                <button key={h.ticker} onClick={() => onSelectTicker(h.ticker)}
                  className="flex shrink-0 flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-left transition-all hover:border-[#2563EB] hover:bg-[#EFF6FF]">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-bold text-[#1E3A5F]">{h.ticker}</span>
                    <span className="text-[12px] text-[#94A3B8]">{h.qty} shares</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[13px] font-semibold text-[#1E3A5F]">{fmtCurrency(currentVal, displayCurrency)}</span>
                    <span className={`text-[12px] font-medium ${isUp ? "text-[#2B9E6E]" : "text-[#E05252]"}`}>
                      {isUp ? "+" : ""}{pnlPct.toFixed(2)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
