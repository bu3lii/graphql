// XP is stored in bytes on the platform, so show it the same way it does.
export function formatXP(amount) {
  if (amount > 1_000_000) return `${(amount / 1_000_000).toFixed(2)} MB`
  if (amount > 1_000) return `${Math.round(amount / 1_000)} kB`
  return `${amount} B`
}
