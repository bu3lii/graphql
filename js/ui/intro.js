import { decodeToken, getToken, getUserId } from "../api/auth.js"
import { showScreen } from "./screens.js"
import { playTrack } from "./audio.js"

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function bootLines() {
  const p = decodeToken(getToken())
  const expires = p && p.exp ? new Date(p.exp * 1000).toLocaleString() : "UNKNOWN"

  return [
    "> INITIALIZING GRAPHQL // OPS",
    "> LINK learn.reboot01.com ............ OK",
    "> AUTH JWT BEARER .................... VERIFIED",
    `> OPERATOR ID ${getUserId()}`,
    `> SESSION EXPIRES ${expires}`,
    "> PROFILE DATA ....................... READY",
  ]
}

function waitForInput() {
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener("keydown", done)
      window.removeEventListener("pointerdown", done)
      resolve()
    }
    window.addEventListener("keydown", done)
    window.addEventListener("pointerdown", done)
  })
}

async function playBootLog() {
  const log = document.getElementById("boot-log")
  let skipped = false
  
  waitForInput().then(() => (skipped = true))

  log.textContent = ""
  for (const line of bootLines()) {
    for (const ch of line) {
      if (skipped) return

      log.textContent += ch
      await sleep(18)
    }
    log.textContent += "\n"
    await sleep(220)
  }
  await sleep(700)
}

export async function runIntro() {
  if (!reduceMotion && !sessionStorage.getItem("introSeen")) {
    showScreen("intro")
    await playBootLog()
    sessionStorage.setItem("introSeen", "1")
  }
  showScreen("title")
  playTrack("menu") // works straight away if the browser counts the login click; otherwise starts on the first key
  await sleep(400)
  await waitForInput()
}