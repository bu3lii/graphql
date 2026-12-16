import { showScreen } from "./screens.js";

const video = document.getElementById("bg-video")
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function freeze() {
  video.pause()
  video.classList.add("frozen")
}

function jumpToEnd() {
  const go = () => {
    video.currentTime = Math.max(0, video.duration - 0.05)
    freeze()
  }
  video.readyState >= 1 ? go() : video.addEventListener("loadedmetadata", go, { once:true})
}

export async function playStartup() {
  showScreen(null)
  video.classList.remove("frozen")
  video.classList.add("visible")

  if (reduceMotion) {
    jumpToEnd()
    return
  }

  await sleep(300)

  await new Promise((resolve) => {
    const finish = () => {
      window.removeEventListener("keydown", skip)
      window.removeEventListener("pointerdown", skip)
      video.removeEventListener("ended", finish)
      freeze()
      resolve()
    }

    const skip = () => {
      jumpToEnd()
      finish()
    }

    video.addEventListener("ended", finish)
    window.addEventListener("keydown", skip)
    window.addEventListener("pointerdown", skip)

    video.currentTime = 0
    video.play().catch(skip)
  })
  
}