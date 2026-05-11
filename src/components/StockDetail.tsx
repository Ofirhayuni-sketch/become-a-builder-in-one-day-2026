import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Holding, Period, Stock } from "../types";
import { convertPrice, fmtCurrency } from "../utils/currency";

const PERIODS: Period[] = ["1D", "5D", "1M", "3M", "6M", "1Y", "3Y", "5Y"];
type ChartType = "line" | "candle";

type Props = {
  stock: Stock;
  holding: Holding | undefined;
  cash: number; // in USD
  onTrade: (ticker: string, type: "buy" | "sell", qty: number) => void;
  displayCurrency: "$" | "₪";
};

function CandlestickBar(props: any) {
  const { x, width, payload, yAxis } = props;
  if (!yAxis?.scale) return null;
  const scale = yAxis.scale;
  const open  = payload.open  ?? payload.price;
  const close = payload.close ?? payload.price;
  const high  = payload.high  ?? Math.max(open, close);
  const low   = payload.low   ?? Math.min(open, close);
  const isUp = close >= open;
  const color = isUp ? "#2B9E6E" : "#E05252";
  const yH = scale(high), yL = scale(low), yO = scale(open), yC = scale(close);
  const bodyTop = Math.min(yO, yC);
  const bodyHeight = Math.max(1, Math.max(yO, yC) - bodyTop);
  const centerX = x + width / 2;
  const bodyW = Math.max(2, width - 3);
  return (
    <g>
      <line x1={centerX} x2={centerX} y1={yH} y2={yL} stroke={color} strokeWidth={1.5} />
      <rect x={x + (width - bodyW) / 2} y={bodyTop} width={bodyW} height={bodyHeight} fill={color} rx={1} />
    </g>
  );
}

export function StockDetail({ stock, holding, cash, onTrade, displayCurrency }: Props) {
  const [period, setPeriod] = useState<Period>("1D");
  const [chartType, setChartType] = useState<ChartType>("line");
  const [qty, setQty] = useState("1");

  const isUp = stock.changePct >= 0;
  const qtyNum = Math.max(0, parseInt(qty, 10) || 0);
  const displayPrice   = convertPrice(stock.price, stock.currency, displayCurrency);
  const orderTotal     = displayPrice * qtyNum;
  const orderTotalUSD  = convertPrice(stock.price, stock.currency, "$") * qtyNum;
  const canBuy  = cash >= orderTotalUSD && qtyNum > 0;
  const canSell = (holding?.qty ?? 0) >= qtyNum && qtyNum > 0;
  const avgCostDisplay = holding ? convertPrice(holding.avgCost, "$", displayCurrency) : 0;
  const chartData = stock.periodHistory[period];

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-[#F8FAFC] p-6">
      <div className="mb-5 flex items-baseline gap-3 flex-wrap">
        <span className="text-[13px] font-medium text-[#94A3B8] uppercase tracking-wide">{stock.ticker}</span>
        <span className="text-[44px] leading-none font-bold tracking-tight text-[#1E3A5F]">
          {fmtCurrency(displayPrice, displayCurrency)}
        </span>
        <span className={`text-[18px] font-semibold px-2.5 py-0.5 rounded-lg ${isUp ? "text-[#2B9E6E] bg-[#DCFCE7]" : "text-[#E05252] bg-[#FEE2E2]"}`}>
          {isUp ? "+" : ""}{stock.changePct.toFixed(2)}%
        </span>
        <span className="text-[14px] text-[#5A6B7D]">{stock.name}</span>
      </div>

      <div className="mb-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`h-8 rounded-lg px-3 text-[13px] font-medium transition-all ${p === period ? "bg-[#2563EB] text-white shadow-sm" : "text-[#5A6B7D] hover:bg-[#EFF6FF] hover:text-[#2563EB]"}`}>
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-0.5 rounded-lg bg-[#F1F5F9] p-0.5 ml-2">
            {(["line", "candle"] as ChartType[]).map((ct) => (
              <button key={ct} onClick={() => setChartType(ct)}
                className={`rounded px-3 py-1 text-[12px] font-medium capitalize transition-all ${chartType === ct ? "bg-white text-[#2563EB] shadow-sm" : "text-[#5A6B7D]"}`}>
                {ct}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-white border border-[#E2E8F0] px-4 py-2 shadow-sm">
          {holding && holding.qty > 0 && (
            <span className="text-[12px] text-[#5A6B7D] mr-1">
              {holding.qty} shares @ {fmtCurrency(avgCostDisplay, displayCurrency)}
            </span>
          )}
          <label className="text-[12px] text-[#94A3B8]">Qty</label>
          <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)}
            className="w-16 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[13px] text-center text-[#1E3A5F] focus:border-[#2563EB] focus:outline-none" />
          <span className="text-[12px] text-[#94A3B8]">{fmtCurrency(orderTotal, displayCurrency)}</span>
          <button disabled={!canBuy} onClick={() => onTrade(stock.ticker, "buy", qtyNum)}
            className="rounded-lg bg-[#2563EB] px-4 py-1.5 text-[13px] font-semibold text-white transition-all hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed">
            Buy
          </button>
          <button disabled={!canSell} onClick={() => onTrade(stock.ticker, "sell", qtyNum)}
            className="rounded-lg bg-[#FEE2E2] px-4 py-1.5 text-[13px] font-semibold text-[#E05252] transition-all hover:bg-[#FECACA] disabled:opacity-40 disabled:cursor-not-allowed">
            Sell
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-sm">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 16, right: 32, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="label" stroke="#94A3B8" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} interval="preserveStartEnd" />
            <YAxis yAxisId="vol" orientation="right" stroke="#94A3B8" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} width={56} />
            <YAxis yAxisId="price" orientation="left" hide domain={["auto", "auto"]} />
            <Tooltip
              contentStyle={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 12, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
              labelStyle={{ color: "#1E3A5F", fontWeight: 600 }} itemStyle={{ color: "#5A6B7D" }}
              cursor={{ fill: "rgba(37,99,235,0.04)" }}
              formatter={(value: number, name: string) => [value.toFixed(2), name === "close" || name === "price" ? `${stock.currency} Price` : name]}
            />
            <Bar yAxisId="vol" dataKey="volume" fill="#BFDBFE" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            {chartType === "line"
              ? <Line yAxisId="price" type="monotone" dataKey="price" stroke="#2563EB" strokeWidth={2.5} dot={false} isAnimationActive={false} />
              : <Bar yAxisId="price" dataKey="close" shape={<CandlestickBar />} isAnimationActive={false} />
            }
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
