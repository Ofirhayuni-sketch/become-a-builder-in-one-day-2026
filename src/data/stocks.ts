import type { HistoryPoint, Period, Stock } from "../types";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function makePoints(seed: number, basePrice: number, count: number, volatility: number): HistoryPoint[] {
  const points: HistoryPoint[] = [];
  let price = basePrice * 0.85;
  for (let i = 0; i < count; i++) {
    const noise = Math.sin(seed + i) * 0.5 + Math.cos(seed * 1.7 + i * 0.3);
    const prevPrice = price;
    price = Math.max(0.01, price * (1 + noise * volatility));
    const volume = Math.max(400, Math.round(6000 + Math.sin(seed * 2.1 + i * 0.6) * 4000 + Math.cos(i) * 2000));
    const wick = Math.abs(noise) * volatility * 0.5;
    const high = Math.round(Math.max(prevPrice, price) * (1 + wick) * 100) / 100;
    const low  = Math.round(Math.min(prevPrice, price) * (1 - wick) * 100) / 100;
    points.push({
      label: String(i), volume,
      price: Math.round(price * 100) / 100,
      open:  Math.round(prevPrice * 100) / 100,
      high, low,
      close: Math.round(price * 100) / 100,
    });
  }
  return points;
}

function makePeriodHistory(seed: number, basePrice: number): Record<Period, HistoryPoint[]> {
  const intradayLabels = ["9:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00"];
  const dayLabels = ["Mon","Tue","Wed","Thu","Fri"];

  const d1 = makePoints(seed, basePrice, 78, 0.006).map((p, i) => ({ ...p, label: intradayLabels[Math.floor(i / 6)] ?? "" }));
  const d5 = makePoints(seed + 0.1, basePrice, 65, 0.012).map((p, i) => ({ ...p, label: dayLabels[Math.floor(i / 13)] }));
  const m1 = makePoints(seed + 0.2, basePrice, 22, 0.025).map((p, i) => ({ ...p, label: `D${i + 1}` }));
  const m3 = makePoints(seed + 0.3, basePrice, 13, 0.03).map((p, i) => ({ ...p, label: `W${i + 1}` }));
  const m6 = makePoints(seed + 0.4, basePrice, 6, 0.04).map((p, i) => ({ ...p, label: MONTHS[(i + 6) % 12] }));
  const y1 = makePoints(seed, basePrice, 12, 0.04).map((p, i) => ({ ...p, label: MONTHS[i] }));
  const y3 = makePoints(seed + 0.5, basePrice, 12, 0.07).map((p, i) => ({ ...p, label: `Q${(i % 4) + 1} '${22 + Math.floor(i / 4)}` }));
  const y5 = makePoints(seed + 0.6, basePrice, 20, 0.1).map((p, i) => ({ ...p, label: `Q${(i % 4) + 1} '${21 + Math.floor(i / 4)}` }));

  return { "1D": d1, "5D": d5, "1M": m1, "3M": m3, "6M": m6, "1Y": y1, "3Y": y3, "5Y": y5 };
}

function makeStock(
  ticker: string, name: string, price: number, changePct: number,
  dailyChange: number, updated: string, currency: "$" | "₪", seed: number,
): Stock {
  const periodHistory = makePeriodHistory(seed, price);
  const openPrice = Math.round((price / (1 + changePct / 100)) * 100) / 100;
  return { ticker, name, price, openPrice, changePct, dailyChange, updated, currency, history: periodHistory["1Y"], periodHistory };
}

export const STOCKS: Stock[] = [
  makeStock("ORL",  "Oil Refineries",        67.80,  2.88,   1.90,  "15:30", "$", 1),
  makeStock("AZRG", "Azrieli Group",          312.40, 2.69,   8.20,  "15:27", "$", 2),
  makeStock("MZTF", "Mizrahi Tefahot Bank",   145.20, 2.54,   3.60,  "15:28", "$", 3),
  makeStock("LUMI", "Bank Leumi",             89.30,  2.41,   2.10,  "15:25", "$", 4),
  makeStock("CHKP", "Check Point Software",   156.80, 2.25,   3.45,  "15:26", "₪", 5),
  makeStock("BEZQ", "Bezeq Telecom",          12.45,  1.22,   0.15,  "15:24", "₪", 6),
  makeStock("ESLT", "Elbit Systems",          234.70, 1.80,  -4.30,  "15:29", "₪", 7),
  makeStock("TEVA", "Teva Pharmaceutical",    42.15,  -2.10, -1.25,  "15:22", "₪", 8),
  makeStock("ICL",  "ICL Group",              28.60,  -2.89, -0.85,  "15:23", "₪", 9),
  makeStock("NICE", "NICE Ltd.",              178.40, 0.95,   1.68,  "15:30", "$", 10),
];
