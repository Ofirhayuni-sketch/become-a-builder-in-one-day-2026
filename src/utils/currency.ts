export const USD_TO_ILS = 3.65;

/** Convert a price from its source currency to the desired display currency. */
export function convertPrice(
  price: number,
  fromCurrency: "$" | "₪",
  toCurrency: "$" | "₪",
): number {
  if (fromCurrency === toCurrency) return price;
  if (fromCurrency === "$") return Math.round(price * USD_TO_ILS * 100) / 100;
  return Math.round((price / USD_TO_ILS) * 100) / 100;
}

/** Format a number as a price string in the given currency. */
export function fmtCurrency(n: number, currency: "$" | "₪") {
  return `${currency}${Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
