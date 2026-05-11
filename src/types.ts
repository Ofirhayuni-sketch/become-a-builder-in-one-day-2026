export type HistoryPoint = {
  label: string;
  volume: number;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
};

export type Stock = {
  ticker: string;
  name: string;
  price: number;
  openPrice: number; // day's opening price — used to compute changePct
  changePct: number;
  dailyChange: number;
  updated: string;
  currency: "$" | "₪";
  history: HistoryPoint[];
  periodHistory: Record<Period, HistoryPoint[]>;
};

export type Period = "1D" | "5D" | "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y";

export type Holding = {
  ticker: string;
  qty: number;
  avgCost: number;
};

export type Transaction = {
  id: string;
  ticker: string;
  type: "buy" | "sell";
  qty: number;
  price: number;
  total: number;
  timestamp: number;
};

export type Portfolio = {
  cash: number;
  holdings: Record<string, Holding>;
  transactions: Transaction[];
};
