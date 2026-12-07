// Shared token estimate for budgets and usage reports. Characters / 4 is an
// approximation; use it for comparison between versions, not for billing.
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
