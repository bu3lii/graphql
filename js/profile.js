import { getToken, getUserId, logout } from "./auth.js";
import { query } from "./graphql.js";
import { loadQuery } from "./queries.js";

const MODULE_PATH = "/bahrain/bh-module/"

if (!getToken()) location.href = "index.html"

document.getElementById("logout").addEventListener("click", () => {
  logout()
  location.href = "index.html"
})

function formatXP(amount) {
  if (amount > 1_000_000) return `${(amount / 1_000_000).toFixed(2)} MB`
  if (amount > 1_000) return `${Math.round(amount / 1_000)} kB`
  return `${amount} B`
}

function setText(id, text) {
  document.getElementById(id).textContent = text
}

async function init() {
  const userId = getUserId()

  try {
    const [userData, xpData, resultsData] = await Promise.all([
      query(await loadQuery("user")),
      query(await loadQuery("xp"), { userId }),
      query(await loadQuery("project-results"), { userId }),
    ])

    const user = userData.user[0]
    const xp = xpData.transaction.filter((t) => t.path.startsWith(MODULE_PATH))
    const results = resultsData.progress.filter((p) => p.grade !== null)

    const totalXp = xp.reduce((sum, t) => sum + t.amount, 0)
    const passed = results.filter((p) => p.grade >= 1).length

    setText("login", user.login)
    setText("user-id", `#${user.id}`)
    setText("total-xp", formatXP(totalXp))
    setText("audit-ratio", user.auditRatio != null ? user.auditRatio.toFixed(1) : "-")
    setText("audit-detail", `${formatXP(user.totalUp)} Given- ${formatXP(user.totalDown)} Recieved`)
    setText("projects", `${passed} / ${results.length}`)
  }
  catch(err) {
    const el = document.getElementById("error")
    el.textContent = err.message
    el.hidden = false
  }
}

init()
