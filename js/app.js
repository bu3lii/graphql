// Entry point for profile.html: intro → startup clip → event menu → stats.
import { getToken, logout } from "./api/auth.js"
import { loadData, eventSummaries } from "./data/events.js"
import { runIntro } from "./ui/intro.js"
import { playStartup } from "./ui/startup.js"
import { playTrack } from "./ui/audio.js"
import { showScreen } from "./ui/screens.js"
import { buildMenu, showMenu } from "./ui/menu.js"
import { renderStats } from "./ui/stats.js"

function openStats(event) {
  renderStats(event.id)
  showScreen("stats")
  playTrack("stats")
}

function backToMenu() {
  showMenu()
  playTrack("menu")
}

function endSession() {
  logout()
  sessionStorage.removeItem("introSeen")
  location.href = "index.html"
}

document.getElementById("back").addEventListener("click", backToMenu)

window.addEventListener("keydown", (e) => {
  const onStats = document.getElementById("screen-stats").classList.contains("active")
  if (e.key === "Escape" && onStats) backToMenu()
})

if (!getToken()) {
  location.href = "index.html"
}
else {
  // start fetching while the intro plays, so the menu is usually ready in time
  const dataReady = loadData()
  dataReady.catch(() => {})

  await runIntro()
  await playStartup()

  showMenu()
  try {
    await dataReady
    buildMenu(eventSummaries(), { onPick: openStats, onLogout: endSession })
    showMenu()
  }
  catch (err) {
    const el = document.getElementById("menu-error")
    el.textContent = err.message
    el.hidden = false
  }
}
