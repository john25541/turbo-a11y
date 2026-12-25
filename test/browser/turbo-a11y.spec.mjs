import { test, expect } from "@playwright/test"

const polite = (page) => page.locator("[data-turbo-a11y-region=polite]")
const assertive = (page) => page.locator("[data-turbo-a11y-region=assertive]")
const focused = (page) => page.evaluate(() => {
  const element = document.activeElement
  return element.id || element.textContent.trim() || element.tagName
})

async function open(page, path = "/") {
  await page.goto(path)
  await page.waitForFunction(() => window.Turbo && window.turboA11yConfig)
}

test("creates both live regions outside the body", async ({ page }) => {
  await open(page)
  await expect(polite(page)).toHaveAttribute("aria-live", "polite")
  await expect(polite(page)).toHaveAttribute("role", "status")
  await expect(assertive(page)).toHaveAttribute("aria-live", "assertive")
  expect(await page.evaluate(() => document.querySelector("[data-turbo-a11y-region]").parentElement.tagName)).toBe("HTML")
})

test("stays quiet on the first page load", async ({ page }) => {
  await open(page)
  await page.waitForTimeout(200)
  await expect(polite(page)).toHaveText("")
})

test("announces the new page title after a Drive visit", async ({ page }) => {
  await open(page)
  await page.click("#about-link")
  await expect(page).toHaveURL(/\/about$/)
  await expect(polite(page)).toHaveText("About - Demo")
})

test("keeps the same live region across visits", async ({ page }) => {
  await open(page)
  await page.evaluate(() => { window.region = document.querySelector("[data-turbo-a11y-region=polite]") })
  await page.click("#about-link")
  await expect(polite(page)).toHaveText("About - Demo")
  expect(await page.evaluate(() => window.region === document.querySelector("[data-turbo-a11y-region=polite]"))).toBe(true)
})

test("moves focus to the main heading after a visit", async ({ page }) => {
  await open(page)
  await page.click("#about-link")
  await expect(polite(page)).toHaveText("About - Demo")
  expect(await focused(page)).toBe("About us")
  await expect(page.locator("h1")).toHaveAttribute("tabindex", "-1")
  await expect(page.locator("h1")).toHaveAttribute("data-turbo-a11y-focused", "")
})

test("focuses the anchor target of a link with a hash", async ({ page }) => {
  await open(page)
  await page.click("text=Team")
  await expect(polite(page)).toHaveText("About - Demo")
  expect(await focused(page)).toBe("team")
})

test("leaves autofocus alone", async ({ page }) => {
  await open(page)
  await page.click("text=Search")
  await expect(polite(page)).toHaveText("Search - Demo")
  expect(await focused(page)).toBe("query")
})

test("returns focus to the link that was used when going back", async ({ page }) => {
  await open(page)
  await page.focus("#about-link")
  await page.keyboard.press("Enter")
  await expect(polite(page)).toHaveText("About - Demo")
  await page.goBack()
  await expect(polite(page)).toHaveText("Home - Demo")
  expect(await focused(page)).toBe("about-link")
})

test("restores focus to a link without an id by its position", async ({ page }) => {
  await open(page)
  await page.click("text=Read about us")
  await expect(polite(page)).toHaveText("About - Demo")
  await page.goBack()
  await expect(polite(page)).toHaveText("Home - Demo")
  expect(await focused(page)).toBe("Read about us")
})

test("honours the focus and announce meta tags", async ({ page }) => {
  await open(page)
  await page.click("text=Custom")
  await expect(polite(page)).toHaveText("12 results found")
  expect(await focused(page)).toBe("results")
})

test("does nothing on a replace visit to the same page", async ({ page }) => {
  await open(page)
  await page.click("text=Sort")
  await expect(page).toHaveURL(/sort=new/)
  await page.waitForTimeout(300)
  await expect(polite(page)).toHaveText("")
  expect(await focused(page)).toBe("Sort")
})

test("can be switched off", async ({ page }) => {
  await open(page)
  await page.evaluate(() => { window.turboA11yConfig.announce = false; window.turboA11yConfig.focus = false })
  await page.click("#about-link")
  await expect(page.locator("h1")).toHaveText("About us")
  await page.waitForTimeout(300)
  await expect(polite(page)).toHaveText("")
  await expect(page.locator("h1")).not.toHaveAttribute("tabindex", "-1")
})

test("moves focus into a frame that lost it and announces its heading", async ({ page }) => {
  await open(page)
  await page.focus("#next-page")
  await page.keyboard.press("Enter")
  await expect(page.locator("#list h2")).toHaveText("Page 2")
  await expect(polite(page)).toHaveText("Page 2")
  expect(await focused(page)).toBe("Page 2")
})

test("announces a turbo-stream announce action politely", async ({ page }) => {
  await open(page)
  await page.click("#save")
  await expect(polite(page)).toHaveText("Saved & sent")
})

test("announces an assertive turbo-stream announce action", async ({ page }) => {
  await open(page)
  await page.click("#pay")
  await expect(assertive(page)).toHaveText("Payment failed")
})

test("focuses the invalid field after a failed form submission", async ({ page }) => {
  await open(page, "/form")
  await page.click("#submit")
  await expect(page.locator("[role=alert]")).toBeVisible()
  await expect.poll(() => focused(page)).toBe("email")
})

test("exposes announce for application code", async ({ page }) => {
  await open(page)
  await page.evaluate(async () => (await import("/turbo-a11y.js")).announce("Copied", { politeness: "assertive" }))
  await expect(assertive(page)).toHaveText("Copied")
})

test("keeps focus where it is on a morphing refresh", async ({ page }) => {
  await open(page, "/morph")
  await page.fill("#filter", "unread")
  await page.evaluate(() => {
    addEventListener("turbo:morph", () => { window.morphed = true }, { once: true })
    window.Turbo.session.refresh(location.href)
  })
  await page.waitForFunction(() => window.morphed)
  await page.waitForTimeout(300)
  await expect(polite(page)).toHaveText("")
  expect(await focused(page)).toBe("filter")
})
