import { getToken, logout } from "./auth.js";
import { runIntro } from "./intro.js";
import { playStartup } from "./startup.js";
import { playTrack } from "./audio.js";
import { showScreen } from "./screens.js";
import { loadData, eventSummaries, renderStats } from "./profile.js";
import { buildMenu, showMenu } from "./menu.js";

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
  const dataReady = loadData()
  dataReady.catch(() => { })
  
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