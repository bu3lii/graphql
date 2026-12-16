import { getToken, getUserId, logout } from "./auth.js";
import { query } from "./graphql.js";
import { loadQuery } from "./queries.js";
import { drawXpOverTime, drawXpPerProject } from "./graphs.js";

const EVENT_NAMES = {
  1829: "BH-MODULE",
  1869: "PROMPT PISCINE",
  1648: "GO PISCINE",
  2648: "PISCINE-JS"
}

export const eventName = (id) => EVENT_NAMES[id] || `EVENT ${id}`

let data = null

export function formatXP(amount) {
  if (amount > 1_000_000) return `${(amount / 1_000_000).toFixed(2)} MB`
  if (amount > 1_000) return `${Math.round(amount / 1_000)} kB`
  return `${amount} B`
}

function setText(id, text) {
  document.getElementById(id).textContent = text
}

export async function loadData() {
  if (data) return data

  const userId = getUserId()
  const [userData, xpData, resultsData] = await Promise.all([
    query(await loadQuery("user")),
    query(await loadQuery("xp"), {userId}),
    query(await loadQuery("project-results"), {userId})
  ])

  data = {
    user: userData.user[0],
    xp: xpData.transaction,
    results: resultsData.progress.filter((p) => p.grade !== null)
  }

  return data
}

export function eventSummaries() {
  const byEvent = new Map()

  for (const t of data.xp) {
    const e = byEvent.get(t.eventId) || { id: t.eventId, name: eventName(t.eventId), xp: 0, count: 0, last: null }
    e.xp += t.amount
    e.count += 1
    e.last = t.createdAt
    byEvent.set(t.eventId,e)
  }

  for (const e of byEvent.values()) {
    const r = data.results.filter((p) => p.eventId === e.id)
    e.passed = r.filter((p) => p.grade >= 1).length
    e.total = r.length
  }

  return [...byEvent.values()].sort((a,b) => b.xp - a.xp)
}

export function renderStats(eventId) {
  const { user, xp, results } = data
  const eventXp = xp.filter((t) => t.eventId === eventId)
  const eventResults = results.filter((p) => p.eventId === eventId)
  const passed = eventResults.filter((p) => p.grade >= 1).length

  setText("event-name", eventName(eventId))
  setText("login", user.login)
  setText("user-id", `#${user.id}`)
  setText("total-xp", formatXP(eventXp.reduce((sum, t) => sum + t.amount, 0)))
  setText("audit-ratio", user.auditRatio != null ? user.auditRatio.toFixed(1) : "-")
  setText("audit-detail", `${formatXP(user.totalUp)} done --- ${formatXP(user.totalDown)} Recieved`)
  setText("projects", eventResults.length ? `${passed}/${eventResults.length}` : "-")

  drawXpOverTime(document.getElementById("xp-over-time"), eventXp)
  drawXpPerProject(document.getElementById("xp-per-project"), eventXp)
}
