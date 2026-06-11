export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`
}

export function parseCurrency(currencyString: string): number {
  return parseFloat(currencyString.replace('₹', '').replace(/,/g, ''))
}
