import { getUserId } from "../api/auth.js"
import { query } from "../api/graphql.js"
import { loadQuery } from "../api/queries.js"

// The platform's own queries hardcode these IDs too.
const EVENT_NAMES = {
  1829: "BH-MODULE",
  1869: "PROMPT PISCINE",
  1648: "GO PISCINE",
  2648: "PISCINE-JS",
}

export const eventName = (id) => EVENT_NAMES[id] || `EVENT ${id}`

let data = null

// Fetches everything once; later calls reuse the cached result.
export async function loadData() {
  if (data) return data

  const userId = getUserId()
  const [userData, xpData, resultsData] = await Promise.all([
    query(await loadQuery("user")),
    query(await loadQuery("xp"), { userId }),
    query(await loadQuery("project-results"), { userId }),
  ])

  data = {
    user: userData.user[0],
    xp: xpData.transaction,
    results: resultsData.progress.filter((p) => p.grade !== null),
  }

  return data
}

export const getData = () => data

// One summary per event, biggest XP first. Used by the menu.
export function eventSummaries() {
  const byEvent = new Map()

  for (const t of data.xp) {
    const e = byEvent.get(t.eventId) || { id: t.eventId, name: eventName(t.eventId), xp: 0, count: 0, last: null }
    e.xp += t.amount
    e.count += 1
    e.last = t.createdAt
    byEvent.set(t.eventId, e)
  }

  for (const e of byEvent.values()) {
    const r = data.results.filter((p) => p.eventId === e.id)
    e.passed = r.filter((p) => p.grade >= 1).length
    e.total = r.length
  }

  return [...byEvent.values()].sort((a, b) => b.xp - a.xp)
}
