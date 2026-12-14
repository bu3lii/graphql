import { getToken, logout } from "./auth.js";

const GRAPHQL_URL = "https://learn.reboot01.com/api/graphql-engine/v1/graphql"

function backToLogin() {
  logout()
  location.href = "index.html"
}

export async function query(gql, variables = {}) {
  const token = getToken()
  if (!token) {
    backToLogin()
    throw new Error("Not logged in")
  }

  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({query: gql, variables}),
  })

  if (res.status === 401 || res.status === 403) {
    backToLogin()
    throw new Error("Session expired. Please login again")
  }

  const body = await res.json()

  if (body.errors && body.errors.length) {
    const msg = body.errors[0].message

    if (/JWT/i.test(msg)) backToLogin()
    throw new Error(msg)
  }

  return body.data
}