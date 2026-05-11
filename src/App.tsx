import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { StockList } from "./components/StockList";
import { StockDetail } from "./components/StockDetail";
import { PortfolioDock } from "./components/PortfolioDock";
import { Footer } from "./components/Footer";
import { STOCKS } from "./data/stocks";
import type { Holding, HistoryPoint, Portfolio, Stock, Transaction } from "./types";
import { convertPrice, USD_TO_ILS } from "./utils/currency";

const INITIAL_CASH = 100_000; // always stored in USD
const INITIAL_PORTFOLIO: Portfolio = { cash: INITIAL_CASH, holdings: {}, transactions: [] };

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState(STOCKS[0].ticker);
  const [portfolio, setPortfolio] = useState<Portfolio>(INITIAL_PORTFOLIO);
  const [liveStocks, setLiveStocks] = useState<Stock[]>(STOCKS);
  const [displayCurrency, setDisplayCurrency] = useState<"$" | "₪">("$");

  // Price tick simulation — every 2s
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      const timeLabel = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;

      setLiveStocks((prev) =>
        prev.map((stock) => {
          const change = (Math.random() - 0.49) * 0.005;
          const newPrice = Math.max(0.01, Math.round(stock.price * (1 + change) * 100) / 100);
          const newChangePct = Math.round(((newPrice - stock.openPrice) / stock.openPrice) * 10000) / 100;
          const newDailyChange = Math.round((newPrice - stock.openPrice) * 100) / 100;
          const high = Math.round(Math.max(stock.price, newPrice) * (1 + Math.random() * 0.002) * 100) / 100;
          const low  = Math.round(Math.min(stock.price, newPrice) * (1 - Math.random() * 0.002) * 100) / 100;
          const newPoint: HistoryPoint = {
            label: timeLabel, price: newPrice,
            volume: Math.floor(Math.random() * 4000) + 300,
            open: stock.price, high, low, close: newPrice,
          };
          const new1D = [...stock.periodHistory["1D"].slice(-77), newPoint];
          return {
            ...stock, price: newPrice, changePct: newChangePct,
            dailyChange: newDailyChange, updated: timeLabel,
            periodHistory: { ...stock.periodHistory, "1D": new1D },
          };
        }),
      );
    }, 2000);
    return () => clearInterval(id);
  }, []);

  // Portfolio values — normalize everything to USD internally, then convert for display
  const holdingsValueUSD = Object.entries(portfolio.holdings).reduce((sum, [ticker, h]) => {
    const stock = liveStocks.find((s) => s.ticker === ticker);
    if (!stock) return sum;
    const priceUSD = convertPrice(stock.price, stock.currency, "$");
    return sum + priceUSD * h.qty;
  }, 0);

  const totalValueUSD = portfolio.cash + holdingsValueUSD;
  const totalGainLossUSD = totalValueUSD - INITIAL_CASH;
  const totalGainLossPct = (totalGainLossUSD / INITIAL_CASH) * 100;

  // Apply display currency conversion for rendering
  const rate = displayCurrency === "₪" ? USD_TO_ILS : 1;
  const cashDisplay        = portfolio.cash * rate;
  const holdingsDisplay    = holdingsValueUSD * rate;
  const totalValueDisplay  = totalValueUSD * rate;
  const totalGainDisplay   = totalGainLossUSD * rate;

  function handleTrade(ticker: string, type: "buy" | "sell", qty: number) {
    const stock = liveStocks.find((s) => s.ticker === ticker);
    if (!stock) return;
    // Order total in USD (internal accounting currency)
    const priceUSD = convertPrice(stock.price, stock.currency, "$");
    const totalUSD = priceUSD * qty;

    setPortfolio((prev) => {
      const existing: Holding = prev.holdings[ticker] ?? { ticker, qty: 0, avgCost: 0 };

      if (type === "buy") {
        if (totalUSD > prev.cash) return prev;
        const newQty = existing.qty + qty;
        const newAvgCost = (existing.avgCost * existing.qty + priceUSD * qty) / newQty;
        const tx: Transaction = {
          id: `${Date.now()}-${Math.random()}`, ticker, type, qty,
          price: priceUSD, total: totalUSD, timestamp: Date.now(),
        };
        return {
          cash: prev.cash - totalUSD,
          holdings: { ...prev.holdings, [ticker]: { ticker, qty: newQty, avgCost: newAvgCost } },
          transactions: [tx, ...prev.transactions],
        };
      } else {
        if (existing.qty < qty) return prev;
        const newQty = existing.qty - qty;
        const tx: Transaction = {
          id: `${Date.now()}-${Math.random()}`, ticker, type, qty,
          price: priceUSD, total: totalUSD, timestamp: Date.now(),
        };
        const newHoldings = { ...prev.holdings };
        if (newQty === 0) delete newHoldings[ticker];
        else newHoldings[ticker] = { ...existing, qty: newQty };
        return { cash: prev.cash + totalUSD, holdings: newHoldings, transactions: [tx, ...prev.transactions] };
      }
    });
  }

  const selected = liveStocks.find((s) => s.ticker === selectedTicker) ?? liveStocks[0];

  return (
    <div className="flex h-screen flex-col bg-[#F8FAFC]">
      <Header
        cash={cashDisplay}
        totalValue={totalValueDisplay}
        totalGainLoss={totalGainDisplay}
        totalGainLossPct={totalGainLossPct}
        displayCurrency={displayCurrency}
        onCurrencyChange={setDisplayCurrency}
      />
      <div className="flex min-h-0 flex-1">
        <StockList
          stocks={liveStocks}
          selectedTicker={selectedTicker}
          onSelect={setSelectedTicker}
          holdings={portfolio.holdings}
          displayCurrency={displayCurrency}
        />
        <StockDetail
          stock={selected}
          holding={portfolio.holdings[selected.ticker]}
          cash={portfolio.cash}
          onTrade={handleTrade}
          displayCurrency={displayCurrency}
        />
      </div>
      <PortfolioDock
        holdings={portfolio.holdings}
        cash={cashDisplay}
        holdingsValue={holdingsDisplay}
        totalValue={totalValueDisplay}
        totalGainLoss={totalGainDisplay}
        totalGainLossPct={totalGainLossPct}
        stocks={liveStocks}
        onSelectTicker={setSelectedTicker}
        displayCurrency={displayCurrency}
      />
      <Footer />
    </div>
  );
}
