
const tracks = {
  menu: document.getElementById("menu-music"),
  stats: document.getElementById("stat-music"),
}

const toggle = document.getElementById("audio-toggle")
const KEY = "soundOn"

let soundOn = localStorage.getItem("KEY") !== "0"
let current = null
Object.values(tracks).forEach((t) => (t.volume = 0.4))

function render() {
  toggle.textContent = `SOUND: ${soundOn ? "ON" : "OFF"}`
  toggle.setAttribute("aria-pressed", String(soundOn))
}

export function playTrack(name) {
  current = tracks[name]

  // Stop and rewind every other track, so it starts from the top next time.
  Object.values(tracks).forEach((t) => {
    if (t === current) return
    t.pause()
    t.currentTime = 0
  })

  if (soundOn) current.play().catch(retryOnInput)
}

// Browsers may block audio until the user interacts with this page.
// If so, start the current track on the very next key press or click.
function retryOnInput() {
  const retry = () => {
    window.removeEventListener("keydown", retry, true)
    window.removeEventListener("pointerdown", retry, true)
    if (soundOn && current) current.play().catch(() => {})
  }
  window.addEventListener("keydown", retry, true)
  window.addEventListener("pointerdown", retry, true)
}

toggle.addEventListener("pointerdown", (e) => e.stopPropagation())
toggle.addEventListener("keydown", (e) => e.stopPropagation())

toggle.addEventListener("click", () => {
  soundOn = !soundOn

  localStorage.setItem("KEY", soundOn ? "1" : "0")
  if (current) soundOn ? current.play().catch(() => { }) : current.pause()
  render()
})

render()