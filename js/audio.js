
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
  Object.values(tracks).forEach((t) => t !== current && t.pause())

  if (soundOn) current.play().catch(() => {})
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