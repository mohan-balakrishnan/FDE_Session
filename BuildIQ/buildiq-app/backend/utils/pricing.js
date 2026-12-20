// Price per square foot, rounded to a whole rupee. null when the price or the area is missing.
export function pricePerSqft(price, sqft) {
  const p = Number(price);
  const s = Number(sqft);
  return p > 0 && s > 0 ? Math.round(p / s) : null;
}
