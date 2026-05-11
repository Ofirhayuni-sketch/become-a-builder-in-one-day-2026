import { useMemo, useState } from "react";
import type { Holding, Stock } from "../types";
import { convertPrice, fmtCurrency } from "../utils/currency";

type Tab = "all" | "portfolio";

type Props = {
  stocks: Stock[];
  selectedTicker: string;
  onSelect: (ticker: string) => void;
  holdings: Record<string, Holding>;
  displayCurrency: "$" | "₪";
};

export function StockList({ stocks, selectedTicker, onSelect, holdings, displayCurrency }: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = tab === "portfolio" ? stocks.filter((s) => !!holdings[s.ticker]) : stocks;
    if (!q) return base;
    return base.filter(
      (s) => s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
    );
  }, [stocks, query, tab, holdings]);

  return (
    <aside className="flex w-[400px] flex-col border-r border-[#E2E8F0] bg-white">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex h-[48px] gap-1 rounded-xl bg-[#F1F5F9] p-1">
          <TabButton active={tab === "all"} onClick={() => setTab("all")} label="All stocks" />
          <TabButton
            active={tab === "portfolio"}
            onClick={() => setTab("portfolio")}
            label={`My Portfolio${Object.keys(holdings).length > 0 ? ` (${Object.keys(holdings).length})` : ""}`}
          />
        </div>

        <div className="relative">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stocks…"
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pr-3 pl-9 text-[14px] text-[#1E3A5F] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-[1.4fr_0.9fr_0.8fr_0.9fr_0.6fr] gap-2 border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-[11px] whitespace-nowrap uppercase tracking-[0.3px] text-[#94A3B8]">
        <span className="flex items-center gap-1">Stock / Index ▾</span>
        <span className="text-right">Last Price</span>
        <span className="flex items-center justify-end gap-1">Change % ▾</span>
        <span className="text-right">Daily Change</span>
        <span className="text-right">Updated</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-[14px] text-[#94A3B8]">
            {tab === "portfolio" ? "No holdings yet. Buy some stocks!" : "No stocks match your search."}
          </div>
        ) : (
          filtered.map((s) => {
            const isSelected = s.ticker === selectedTicker;
            const isUp = s.changePct >= 0;
            const colorClass = isUp ? "text-[#2B9E6E]" : "text-[#E05252]";
            const holding = holdings[s.ticker];
            const displayPrice = convertPrice(s.price, s.currency, displayCurrency);
            const displayChange = convertPrice(Math.abs(s.dailyChange), s.currency, displayCurrency);
            const changeSign = s.dailyChange >= 0 ? "+" : "-";
            return (
              <button
                key={s.ticker}
                onClick={() => onSelect(s.ticker)}
                className={`grid w-full grid-cols-[1.4fr_0.9fr_0.8fr_0.9fr_0.6fr] items-center gap-2 border-b border-[#F1F5F9] px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC] ${
                  isSelected ? "bg-[#EFF6FF] border-l-2 border-l-[#2563EB]" : ""
                }`}
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[#1E3A5F]">{s.ticker}</span>
                    {holding && (
                      <span className="rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                        {holding.qty}
                      </span>
                    )}
                  </div>
                  <span className="text-[12px] text-[#94A3B8]">{s.name}</span>
                </div>
                <span className="text-right text-[15px] font-medium text-[#1E3A5F]">
                  {fmtCurrency(displayPrice, displayCurrency)}
                </span>
                <span className={`flex items-center justify-end gap-1 text-[13px] font-medium ${colorClass}`}>
                  <span>{isUp ? "▲" : "▼"}</span>
                  {Math.abs(s.changePct).toFixed(2)}%
                </span>
                <span className={`text-right text-[13px] font-medium ${colorClass}`}>
                  {changeSign}{fmtCurrency(displayChange, displayCurrency)}
                </span>
                <span className="text-right text-[12px] text-[#94A3B8]">{s.updated}</span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-lg text-[13px] font-medium transition-all ${
        active ? "bg-white text-[#2563EB] shadow-sm" : "text-[#5A6B7D] hover:text-[#1E3A5F]"
      }`}
    >
      {label}
    </button>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <circle cx="7" cy="7" r="5" />
      <path d="m11 11 3 3" strokeLinecap="round" />
    </svg>
  );
}
