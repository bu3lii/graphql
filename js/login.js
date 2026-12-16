import { login, isLoggedIn } from "./api/auth.js"

if (isLoggedIn()) location.href = "profile.html"

// Park the clip on its last frame; the CSS blurs it.
const video = document.getElementById("bg-video")
video.addEventListener("loadedmetadata", () => {
  video.currentTime = Math.max(0, video.duration - 0.05)
}, { once: true })

const form = document.getElementById("login-form")
const errorEl = document.getElementById("login-error")
const btn = form.querySelector("button")

form.addEventListener("submit", async (e) => {
  e.preventDefault()
  errorEl.hidden = true
  btn.disabled = true
  btn.textContent = "AUTHENTICATING…"

  try {
    await login(form.identifier.value, form.password.value)
    location.href = "profile.html"
  }
  catch (err) {
    errorEl.textContent = `ACCESS DENIED — ${err.message}`
    errorEl.hidden = false
  }
  finally {
    btn.disabled = false
    btn.textContent = "AUTHENTICATE"
  }
})
