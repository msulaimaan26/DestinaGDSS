const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric amount in Indian Rupees (INR - ₹) using the en-IN locale.
 * Examples: ₹17,500 | ₹50,000 | ₹1,25,000
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return inrFormatter.format(Math.round(amount));
}
