export const BUDGET_MIN = 0;
export const BUDGET_MAX = 500000;
export const BUDGET_STEP = 10000;
export const DEFAULT_MIN_BUDGET = 0;
export const DEFAULT_MAX_BUDGET = 150000;

/**
 * Formats an INR amount concisely using Rupees under 1L and Lakhs at/above 1L.
 */
export function formatRupeeLakhs(amount) {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  if (safe === 0) return '₹0';
  if (safe >= 100000) {
    const lakhs = safe / 100000;
    const formatted = Number.isInteger(lakhs)
      ? String(lakhs)
      : lakhs.toFixed(2).replace(/\.?0+$/, '');
    return `₹${formatted} ${lakhs === 1 ? 'Lakh' : 'Lakhs'}`;
  }
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function formatBudgetRange(minAmount, maxAmount) {
  return `${formatRupeeLakhs(minAmount)} – ${formatRupeeLakhs(maxAmount)}`;
}

export function parseBudgetPair(minRaw, maxRaw) {
  const minNum = Number(minRaw);
  const maxNum = Number(maxRaw);
  const safeMin =
    Number.isFinite(minNum) && minRaw !== null && minRaw !== ''
      ? Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, minNum))
      : DEFAULT_MIN_BUDGET;
  const safeMax =
    Number.isFinite(maxNum) && maxRaw !== null && maxRaw !== ''
      ? Math.min(BUDGET_MAX, Math.max(safeMin, maxNum))
      : Math.max(safeMin, DEFAULT_MAX_BUDGET);
  return { min: safeMin, max: safeMax };
}
