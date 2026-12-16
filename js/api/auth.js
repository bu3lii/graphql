const SIGNIN_URL = "https://learn.reboot01.com/api/auth/signin"
const TOKEN_KEY = "jwt"

function toBase64(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ""

  bytes.forEach((b) => (binary += String.fromCharCode(b)))
  return btoa(binary)
}

export async function login(identifier, password) {
  if (!identifier || !password) {
    throw new Error("Please enter your username/email and password")
  }

  let res
  try {
    res = await fetch(SIGNIN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${toBase64(`${identifier.trim()}:${password}`)}`,
      }
    })
  }
  catch {
    throw new Error("Network Error: check your connection")
  }

  const body = await res.json().catch(() => null)

  if (!res.ok) {
    const msg = body && body.error ? body.error : "Invalid username/email or password"
    throw new Error(msg)
  }

  const token = typeof body === "string" ? body : body && body.token
  if (!token) {
    throw new Error("Sign in succeeded but no token was returned")
  }

  localStorage.setItem(TOKEN_KEY, token)
  return token
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
}

export function decodeToken(token) {
  try {
    const part = token.split(".")[1]
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/")
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4)

    const json = decodeURIComponent(atob(padded).split("").map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""))

    return JSON.parse(json)
  }
  catch {
    return null
  }
}

export function getToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null

  const payload = decodeToken(token)
  if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) {
    logout()
    return null
  }
  return token
}

export function getUserId() {
  const token = getToken()

  if (!token) return null

  const p = decodeToken(token)
  const claims = p["https://hasura.io/jwt/claims"]

  return Number((claims && claims["x-hasura-user-id"]) || p.sub)
}

export const isLoggedIn = () => getToken() !== null

