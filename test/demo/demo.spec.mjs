import { test, expect } from "@playwright/test"

const polite = (page) => page.locator("[data-turbo-a11y-region=polite]")

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await page.waitForFunction(() => window.Turbo && document.querySelector("[data-turbo-a11y-region]"))
})

test("the gem's importmap pin loads the library in a Rails app", async ({ page }) => {
  await page.click("text=About")
  await expect(polite(page)).toHaveText("About - turbo-a11y demo")
  await expect(page.locator("h1")).toBeFocused()
})

test("turbo_a11y_meta_tags sets the focus target and the message", async ({ page }) => {
  await page.click("text=Results")
  await expect(polite(page)).toHaveText("3 results found")
  await expect(page.locator("#results")).toBeFocused()
})

test("turbo_stream.announce reaches the live region", async ({ page }) => {
  await page.click("text=Save")
  await expect(polite(page)).toHaveText(/^Saved at \d\d:\d\d:\d\d$/)
})

test("a frame announces its new heading and keeps focus inside", async ({ page }) => {
  await page.focus("text=Next page")
  await page.keyboard.press("Enter")
  await expect(polite(page)).toHaveText("Page 2 of the list")
  await expect(page.locator("#list h2")).toBeFocused()
})
