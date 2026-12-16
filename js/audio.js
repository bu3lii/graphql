const music = document.getElementById("menu-music")
const toggle = document.getElementById("audio-toggle")
const KEY = "soundOn"

let soundOn = localStorage.getItem("KEY") !== "0"
music.volume = 0.4

function render() {
  toggle.textContent = `SOUND: ${soundOn ? "ON" : "OFF"}`
  toggle.setAttribute("aria-pressed", String(soundOn))
}

export function startMusic() {
  if (soundOn) music.play().catch(() => { })
}

toggle.addEventListener("pointerdown", (e) => e.stopPropagation())
toggle.addEventListener("keydown", (e) => e.stopPropagation())

toggle.addEventListener("click", () => {
  soundOn = !soundOn

  localStorage.setItem("KEY", soundOn ? "1" : "0")
  soundOn ? music.play().catch(() => { }) : music.pause()
  render()
})

render()