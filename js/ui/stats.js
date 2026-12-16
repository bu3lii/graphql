import { getData, eventName } from "../data/events.js"
import { formatXP } from "../data/format.js"
import { drawXpOverTime, drawXpPerProject } from "./graphs.js"

function setText(id, text) {
  document.getElementById(id).textContent = text
}

// Fills the stats screen for one event.
export function renderStats(eventId) {
  const { user, xp, results } = getData()
  const eventXp = xp.filter((t) => t.eventId === eventId)
  const eventResults = results.filter((p) => p.eventId === eventId)
  const passed = eventResults.filter((p) => p.grade >= 1).length

  setText("event-name", eventName(eventId))
  setText("login", user.login)
  setText("user-id", `#${user.id}`)
  setText("total-xp", formatXP(eventXp.reduce((sum, t) => sum + t.amount, 0)))
  setText("audit-ratio", user.auditRatio != null ? user.auditRatio.toFixed(1) : "-")
  setText("audit-detail", `${formatXP(user.totalUp)} done --- ${formatXP(user.totalDown)} received`)
  setText("projects", eventResults.length ? `${passed}/${eventResults.length}` : "-")

  drawXpOverTime(document.getElementById("xp-over-time"), eventXp)
  drawXpPerProject(document.getElementById("xp-per-project"), eventXp)
}
