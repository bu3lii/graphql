import { login, isLoggedIn } from "./api/auth.js"

if (isLoggedIn()) location.href = "profile.html"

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
