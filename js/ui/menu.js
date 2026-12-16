import { showScreen } from "./screens.js"
import { formatXP } from "../data/format.js"

let items = []
let selected = 0
let active = false
let handlers = {}

const $ = (id) => document.getElementById(id)

export function buildMenu(events, { onPick, onLogout }) {
  handlers = { onPick, onLogout }
  const list = $("menu-list")
  list.replaceChildren()

  const entries = [
    ...events.map((e) => ({ label: e.name, event: e })),
    {label: "LOG OUT", logout: true},
  ]

  items = entries.map((entry, i) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "menu-item"
    btn.textContent = entry.label
    btn.addEventListener("mouseenter", () => select(i))
    btn.addEventListener("focus", () => select(i))
    btn.addEventListener("click", () => confirm(i))

    const li = document.createElement("li")
    li.append(btn)
    list.append(li)
    return {...entry,btn}
  })
}

function select(i) {
  if (!items.length) return

  selected = (i + items.length) % items.length
  const { btn } = items[selected]

  items.forEach((it, j) => it.btn.classList.toggle("selected", j === selected))
  if (document.activeElement !== btn) btn.focus({ preventScroll: true })

  const bar = $("menu-bar")
  bar.style.height = `${btn.offsetHeight}px`
  bar.style.transform = `translateY(${btn.offsetTop}px) skewX(-14deg)`
  
  renderPanel(items[selected])
}

function renderPanel(item) {
  const isEvent = !item.logout

  $("panel-stats").hidden = !isEvent
  $("panel-note").hidden = isEvent
  $("panel-name").textContent = item.label

  if (!isEvent) {
    $("panel-note").textContent = "End the session and return to the access terminal"
    return
  }

  const e = item.event
  $("panel-xp").textContent = formatXP(e.xp)
  $("panel-projects").textContent = e.total ? `${e.passed}/${e.total}` : "-"
  $("panel-count").textContent = e.count
  $("panel-last").textContent = new Date(e.last).toLocaleDateString()
}

function confirm(i) {
  if (!active) return
  active = false
  const item = items[i]
  item.logout ? handlers.onLogout() : handlers.onPick(item.event)
}

export function showMenu() {
  showScreen("menu")
  active = true
  select(selected)
}

window.addEventListener("keydown", (e) => {
  if (!active) return
  if (e.key === "ArrowDown") { e.preventDefault(); select(selected + 1) }
  if (e.key === "ArrowUp") { e.preventDefault(); select(selected-1)}
})