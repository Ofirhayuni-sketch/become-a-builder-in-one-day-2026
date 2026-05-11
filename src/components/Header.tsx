import { fmtCurrency } from "../utils/currency";

type StatCardProps = {
  label: string;
  value: string;
  valueClass?: string;
};

function StatCard({ label, value, valueClass = "text-[#1E3A5F]" }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-[#F1F5F9] px-5 py-2.5">
      <span className="text-[11px] whitespace-nowrap uppercase tracking-[0.4px] text-[#5A6B7D]">
        {label}
      </span>
      <span className={`text-[15px] font-semibold whitespace-nowrap ${valueClass}`}>
        {value}
      </span>
    </div>
  );
}

type Props = {
  cash: number;
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPct: number;
  displayCurrency: "$" | "₪";
  onCurrencyChange: (c: "$" | "₪") => void;
};

export function Header({ cash, totalValue, totalGainLoss, totalGainLossPct, displayCurrency, onCurrencyChange }: Props) {
  const gainIsUp = totalGainLoss >= 0;
  const gainSign = gainIsUp ? "+" : "-";
  const gainClass = gainIsUp ? "text-[#2B9E6E]" : "text-[#E05252]";
  const gainStr = `${gainSign}${fmtCurrency(totalGainLoss, displayCurrency)} (${gainSign}${Math.abs(totalGainLossPct).toFixed(2)}%)`;

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-8 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-[22px] font-bold text-[#2563EB]">pango.</span>
        <div className="h-5 w-px bg-[#E2E8F0]" />
        <div className="flex flex-col">
          <span className="text-[13px] font-medium text-[#1E3A5F]">Portfolio Demo</span>
          <span className="text-[11px] text-[#94A3B8]">Practice trading · no real money</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <StatCard label="Cash Available"       value={fmtCurrency(cash, displayCurrency)} />
        <StatCard label="Total Portfolio Value" value={fmtCurrency(totalValue, displayCurrency)} />
        <StatCard label="Daily Change"          value={gainStr} valueClass={gainClass} />
      </div>

      <div className="flex items-center gap-3">
        {/* Currency toggle */}
        <div className="flex gap-0.5 rounded-xl bg-[#F1F5F9] p-1">
          {(["$", "₪"] as const).map((c) => (
            <button
              key={c}
              onClick={() => onCurrencyChange(c)}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-all ${
                displayCurrency === c
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#5A6B7D] hover:text-[#1E3A5F]"
              }`}
            >
              {c === "$" ? "$ USD" : "₪ ILS"}
            </button>
          ))}
        </div>

        <div className="flex size-9 items-center justify-center rounded-full bg-[#2563EB] text-[13px] font-semibold text-white shadow-sm">
          JD
        </div>
      </div>
    </header>
  );
}
