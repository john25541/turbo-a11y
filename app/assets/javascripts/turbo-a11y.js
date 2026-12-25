export const config = {
  announce: true,
  focus: true,
  politeness: "polite",
  focusSelectors: ["main h1", "[role=main] h1", "h1", "main", "[role=main]"],
  frameFocusSelectors: ["h1", "h2", "h3", "h4", "h5", "h6", "[role=heading]"],
  message: () => metaContent("turbo-a11y-announce") || document.title || headingText(document.body)
}

const REGION_ATTRIBUTE = "data-turbo-a11y-region"
const FOCUSED_ATTRIBUTE = "data-turbo-a11y-focused"
const ANNOUNCE_DELAY = 100

const regions = {}
const focusMemory = new Map()
const framesHoldingFocus = new WeakSet()
let currentUrl = null
let pendingVisit = null
let lastClicked = null
let started = false

export function announce(message, { politeness = config.politeness } = {}) {
  const text = String(message ?? "").trim()
  if (!text) return

  const region = regionFor(politeness === "assertive" ? "assertive" : "polite")
  region.textContent = ""
  setTimeout(() => { region.textContent = text }, ANNOUNCE_DELAY)
}

export function focus(element) {
  if (!element) return false

  if (!isFocusable(element)) element.setAttribute("tabindex", "-1")
  element.setAttribute(FOCUSED_ATTRIBUTE, "")
  element.addEventListener("blur", () => element.removeAttribute(FOCUSED_ATTRIBUTE), { once: true })
  element.focus({ preventScroll: true })
  return document.activeElement === element
}

export function start() {
  if (started || typeof document === "undefined") return
  started = true

  currentUrl = location.href
  if (document.body) createRegions()
  else addEventListener("DOMContentLoaded", createRegions, { once: true })
  addEventListener("turbo:click", rememberClick)
  addEventListener("turbo:visit", beginVisit)
  addEventListener("turbo:render", recoverLostFocus)
  addEventListener("turbo:load", finishVisit)
  addEventListener("turbo:before-frame-render", noteFrameFocus)
  addEventListener("turbo:frame-load", finishFrameLoad)
  addEventListener("turbo:before-stream-render", interceptAnnounceStream)
}

function rememberClick({ target }) {
  lastClicked = target
}

function beginVisit({ detail: { action } }) {
  const active = document.activeElement
  const element = active && active !== document.body ? active : lastClicked
  const description = element?.isConnected ? describe(element) : null
  if (currentUrl && description) focusMemory.set(currentUrl, description)
  pendingVisit = { action, from: currentUrl, description }
  lastClicked = null
}

function recoverLostFocus() {
  if (pendingVisit || !config.focus || !focusIsLost()) return

  focus(document.querySelector("[aria-invalid=true]") || focusTarget())
}

function finishVisit() {
  const visit = pendingVisit
  pendingVisit = null
  const previousUrl = currentUrl
  currentUrl = location.href
  if (!visit) return
  if (isRefresh(visit.action, previousUrl, currentUrl)) {
    if (config.focus && focusIsLost()) focus(recall(visit.description))
    return
  }

  if (config.announce) announce(config.message())
  if (config.focus) moveFocus(visit.action)
}

function moveFocus(action) {
  const anchor = anchorTarget()
  if (anchor) return focus(anchor)
  if (!focusIsLost()) return

  if (action === "restore" && focus(recall(focusMemory.get(location.href)))) return
  focus(focusTarget())
}

function noteFrameFocus({ target }) {
  if (target.contains(document.activeElement)) framesHoldingFocus.add(target)
}

function finishFrameLoad({ target: frame }) {
  const hadFocus = framesHoldingFocus.has(frame)
  framesHoldingFocus.delete(frame)

  if (frame.hasAttribute("data-turbo-a11y-announce")) {
    announce(frame.getAttribute("data-turbo-a11y-announce") || headingText(frame))
  }

  if (config.focus && hadFocus && !frame.contains(document.activeElement)) {
    focus(frame.querySelector("[data-turbo-a11y-focus]") || firstMatch(frame, config.frameFocusSelectors) || frame)
  }
}

function interceptAnnounceStream(event) {
  const stream = event.detail.newStream || event.target
  if (stream.getAttribute("action") !== "announce") return

  event.detail.render = (element) => {
    const template = element.querySelector("template")
    announce(template ? template.content.textContent : element.textContent, {
      politeness: element.getAttribute("politeness") || config.politeness
    })
  }
}

function createRegions() {
  regionFor("polite")
  regionFor("assertive")
}

function regionFor(politeness) {
  let region = regions[politeness]
  if (!region) {
    region = document.createElement("div")
    region.setAttribute(REGION_ATTRIBUTE, politeness)
    region.setAttribute("aria-live", politeness)
    region.setAttribute("aria-atomic", "true")
    if (politeness === "polite") region.setAttribute("role", "status")
    Object.assign(region.style, {
      position: "absolute",
      width: "1px",
      height: "1px",
      margin: "-1px",
      padding: "0",
      overflow: "hidden",
      clip: "rect(0 0 0 0)",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
      border: "0"
    })
    regions[politeness] = region
  }
  if (!region.isConnected) document.documentElement.append(region)
  return region
}

function focusTarget() {
  const selector = metaContent("turbo-a11y-focus")
  return (selector && document.querySelector(selector)) ||
    document.querySelector("[data-turbo-a11y-focus]") ||
    firstMatch(document, config.focusSelectors)
}

function firstMatch(root, selectors) {
  for (const selector of selectors) {
    const element = root.querySelector(selector)
    if (element) return element
  }
  return null
}

function anchorTarget() {
  const id = decodeURIComponent(location.hash.slice(1))
  return id ? document.getElementById(id) : null
}

function focusIsLost() {
  const active = document.activeElement
  return !active || active === document.body || active === document.documentElement
}

function isRefresh(action, from, to) {
  if (action !== "replace" || !from) return false
  return new URL(from).pathname === new URL(to).pathname
}

function describe(element) {
  if (element.id) return { id: element.id }

  const href = element.closest("a[href]")?.getAttribute("href")
  if (href) {
    const links = [...document.querySelectorAll("a[href]")].filter((link) => link.getAttribute("href") === href)
    return { href, index: links.indexOf(element.closest("a[href]")) }
  }
  return null
}

function recall(description) {
  if (!description) return null
  if (description.id) return document.getElementById(description.id)

  const links = [...document.querySelectorAll("a[href]")].filter((link) => link.getAttribute("href") === description.href)
  return links[description.index] || links[0] || null
}

function isFocusable(element) {
  if (element.hasAttribute("tabindex")) return true
  if (element.matches("a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable]")) return !element.disabled
  return false
}

function metaContent(name) {
  return document.head.querySelector(`meta[name="${name}"]`)?.content
}

function headingText(root) {
  return root?.querySelector("h1, h2, h3, h4, h5, h6, [role=heading]")?.textContent.trim() || ""
}

start()
