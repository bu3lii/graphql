import { formatXP } from "../data/format.js"

const NS = "http://www.w3.org/2000/svg"
const W = 800
const M = { top: 20, right: 24, bottom: 36, left: 70 }

// creates an SVG element with attributes and appends to parent
function svgEl(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)

  if (parent) parent.append(node)
  return node
}

// clears container and adds a heading and svg and tooltip
function frame(container, title, height, summary) {
  container.replaceChildren()
  container.classList.add("graph")

  const h3 = document.createElement("h3")
  h3.textContent = title
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${height}`, role: "img", "aria-label": summary })
  const tip = document.createElement("div")
  tip.className = "graph-tip"
  tip.hidden = true
  
  container.append(h3, svg, tip)
  return { svg, tip }
}

function emptyState(svg, height) {
  svgEl("text",{x: W/2, y: height/2, "text-anchor": "middle", class: "graph-empty"}, svg).textContent = "NO XP YET"
}

function showTip(tip, container, e, lines) {
  tip.replaceChildren(...lines.map((text, i) => {
    const line = document.createElement(i === 0 ? "strong" : "span")
    line.textContent = text
    return line
  }))
  tip.hidden = false

  const box = container.getBoundingClientRect()
  const left = Math.min(e.clientX - box.left + 14, box.width - tip.offsetWidth - 8)
  tip.style.left = `${Math.max(8, left)}px`
  tip.style.top = `${e.clientY - box.top + 14}px`
}

const projectName = (t) => (t.object && t.object.name) || t.path.split("/").pop()
const fullDate = (d) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
const shortDate = (d) => d.toLocaleDateString(undefined, { month: "short", year: "2-digit" })

// Graph 1: XP over time (step line)
export function drawXpOverTime(container, xp) {
  const H = 320
  let total = 0

  const points = xp.map((t) => ({
    date: new Date(t.createdAt),
    name: projectName(t),
    amount: t.amount,
    total: (total += t.amount)
  }))

  const summary = points.length
    ? `XP over time: ${formatXP(total)} between ${fullDate(points[0].date)} and ${fullDate(points.at(-1).date)}`
    : "XP over time: no data"
  
  const { svg, tip } = frame(container, "XP over time", H, summary)
  if (!points.length) return emptyState(svg, H)

  const innerW = W - M.left - M.right
  const innerH = H - M.top - M.bottom
  const t0 = points[0].date.getTime()
  const span = Math.max(points.at(-1).date.getTime() - t0, 1)
  const sx = (d) => M.left + ((d.getTime() - t0) / span) * innerW
  const sy = (v) => M.top + innerH - (v / total) * innerH

  // horizontal gridlines and y labels
  for (let i = 0; i <= 4; i++) {
    const v = (total * i) / 4
    svgEl("line", { x1: M.left, x2: W - M.right, y1: sy(v), y2: sy(v), class: "grid-line" }, svg)
    svgEl("text", { x: M.left - 10, y: sy(v) + 4, "text-anchor": "end", class: "axis-label" }, svg)
      .textContent = formatXP(Math.round(v))
  }

  // date labels
  for (let i = 0; i <= 4; i++) {
    const d = new Date(t0 + (span * i) / 4)
    const anchor = i === 0 ? "start" : i === 4 ? "end" : "middle"
    svgEl("text", { x: sx(d), y: H - 10, "text-anchor": anchor, class: "axis-label" }, svg)
      .textContent = shortDate(d)
  }

  // step path
  let d = `M ${sx(points[0].date)} ${sy(0)}`
  for (const p of points) d += ` H ${sx(p.date)} V ${sy(p.total)}`
  d += ` H ${W - M.right}`

  const defs = svgEl("defs", {}, svg)
  const grad = svgEl("linearGradient", { id: "xp-fill", x1: 0, y1: 0, x2: 0, y2: 1 }, defs)
  svgEl("stop", { offset: "0%", class: "xp-fill-top" }, grad)
  svgEl("stop", { offset: "100%", class: "xp-fill-bottom" }, grad)

  svgEl("path", { d: `${d} V ${sy(0)} Z`, class: "xp-area" }, svg)
  const line = svgEl("path", { d, class: "xp-line" }, svg)

  // draw the line in from left to right
  const len = line.getTotalLength()
  line.style.strokeDasharray = len
  line.style.strokeDashoffset = len
  requestAnimationFrame(() => requestAnimationFrame(() => (line.style.strokeDashoffset = 0)))

  // hover to snap a marker
  const marker = svgEl("circle", { r: 5, class: "xp-marker", visibility: "hidden" }, svg)
  const hit = svgEl("rect", { x: M.left, y: M.top, width: innerW, height: innerH, fill: "transparent" }, svg)

  hit.addEventListener("pointermove", (e) => {
    // convert the mouse position from screen pixels into viewBox units
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())

    // a step line holds its value until the next point, so the step under
    // the cursor belongs to the last point at or before it (ties: the latest)
    let best = points[0]
    for (const p of points) {
      if (sx(p.date) <= pt.x) best = p
      else break
    }

    marker.setAttribute("cx", sx(best.date))
    marker.setAttribute("cy", sy(best.total))
    marker.setAttribute("visibility", "visible")
    
    showTip(tip, container, e, [
      fullDate(best.date),
      best.name,
      `+${formatXP(best.amount)}`,
      `Total ${formatXP(best.total)}`,
    ])
  })

  hit.addEventListener("pointerleave", () => {
    marker.setAttribute("visibility", "hidden")
    tip.hidden = true
  })  
}

// Graph 2: XP per project (top 10 bars)
export function drawXpPerProject(container, xp) {
  const byProject = new Map()
  let eventTotal = 0
  for (const t of xp) {
    const name = projectName(t)
    byProject.set(name, (byProject.get(name) || 0) + t.amount)
    eventTotal += t.amount
  }
  const rows = [...byProject]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10)

  const ROW = 30
  const H = Math.max(120, M.top + rows.length * ROW + 10)
  const summary = rows.length
    ? `XP per project, top ${rows.length}: ${rows.map((r) => `${r.name} ${formatXP(r.amount)}`).join(", ")}`
    : "XP per project: no data"
  const { svg, tip } = frame(container, `XP per project · top ${rows.length}`, H, summary)
  if (!rows.length) return emptyState(svg, H)

  const labelW = 190
  const barMax = W - labelW - 90; // leaves room for the value after the bar
  const max = rows[0].amount

  rows.forEach((r, i) => {
    const y = M.top + i * ROW
    const width = Math.max(2, (r.amount / max) * barMax)
    const g = svgEl("g", { class: "bar-row" }, svg)

    const label = r.name.length > 24 ? `${r.name.slice(0, 23)}…` : r.name
    svgEl("text", { x: labelW - 12, y: y + ROW / 2 + 4, "text-anchor": "end", class: "axis-label bar-label" }, g)
      .textContent = label

    const bar = svgEl("rect", { x: labelW, y: y + 6, width, height: ROW - 12, class: "bar" }, g)
    bar.style.animationDelay = `${i * 60}ms`; // bars grow in one after another

    svgEl("text", { x: labelW + width + 8, y: y + ROW / 2 + 4, class: "value-label" }, g)
      .textContent = formatXP(r.amount)

    const share = ((r.amount / eventTotal) * 100).toFixed(1)
    g.addEventListener("pointermove", (e) =>
      showTip(tip, container, e, [r.name, formatXP(r.amount), `${share}% of this operation's XP`])
    )
    g.addEventListener("pointerleave", () => (tip.hidden = true))
  })
}