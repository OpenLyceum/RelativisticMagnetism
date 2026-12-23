/** Keyboard focus, announcements and spoken text, as a screen reader would meet them. */

import { expect, type Page, test } from "@playwright/test";

// The config sizes its timeout for the fuzz runs.
test.setTimeout(60_000);

/** Records every text put in an aria-live region from now on. */
async function recordAnnouncements(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const announcements: string[] = [];
    (window as unknown as { announcements: string[] }).announcements = announcements;
    for (const region of document.querySelectorAll("[aria-live]")) {
      new MutationObserver(() => {
        const text = region.textContent?.trim();
        if (text) {
          announcements.push(text);
        }
      }).observe(region, { childList: true, characterData: true, subtree: true });
    }
  });
  return () => page.evaluate(() => (window as unknown as { announcements: string[] }).announcements);
}

const frameSlider = (page: Page) => page.getByRole("slider", { name: "Observer's frame" });

test("the prediction prompt holds the observer, hides the answer and gives focus back", async ({ page }) => {
  await page.goto("/?screens=1&ea");
  const predict = page.getByRole("button", { name: "Predict…" });
  await predict.press("Enter");
  await expect(page.getByRole("radio", { name: "Nothing. The force disappears." })).toBeFocused();

  // The observer stays in the charge's frame.
  await frameSlider(page).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(frameSlider(page)).toHaveAttribute("aria-valuenow", "1");

  const netCharge = page.getByText(/^Net charge λnet: /);
  await expect(netCharge).toHaveText("Net charge λnet: hidden until you answer");
  await expect(page.getByText(/^Magnetic force FB: /)).toHaveText("Magnetic force FB: 0.0 fN");

  // The feedback can be reread.
  await page.getByRole("radio", { name: "The wire has a net charge in this frame." }).press("Space");
  await expect(page.locator(".a11y-pdom-element", { hasText: /^Correct\. The rows contract/ })).toBeAttached();
  await expect(netCharge).toHaveText(/−0\.\d{3} µC\/m$/);

  const announcements = await recordAnnouncements(page);
  await page.getByRole("button", { name: "Close" }).press("Enter");
  await expect(predict).toBeFocused();
  await expect
    .poll(async () => (await announcements()).some((text) => text.includes("The force is entirely electric")))
    .toBe(true);

  // Asking again starts afresh, without the old feedback.
  await predict.press("Enter");
  await expect(page.locator(".a11y-pdom-element", { hasText: /^Correct\. The rows contract/ })).toBeHidden();
  await page.getByRole("button", { name: "Close" }).press("Enter");
  await frameSlider(page).press("ArrowLeft");
  await expect(frameSlider(page)).toHaveAttribute("aria-valuenow", /^0\.95/);
});

test("stepping to the end of a run announces it, and Current Details follows the charge", async ({ page }) => {
  await page.goto("/?screens=1&ea");
  await expect(page.getByText(/The test charge, \+e \(positron\), is released at 0\.60c, 2\.0 cm/)).toBeAttached();
  await expect(page.getByText(/The charge is now/)).toHaveCount(0);
  const announcements = await recordAnnouncements(page);
  const step = page.getByRole("button", { name: "Step Forward" });
  for (let i = 0; i < 24; i++) {
    await step.press("Enter");
  }
  await expect
    .poll(async () => (await announcements()).filter((text) => text.startsWith("Run finished.")).length)
    .toBeGreaterThan(0);
  await expect(page.getByText(/The charge is now 1\.20 cm from the wire\./)).toBeAttached();
});

test("fine steps bring the row speed to a true zero", async ({ page }) => {
  await page.goto("/?screens=1&ea");
  const rowSpeed = page.getByRole("slider", { name: "Row speed v" });
  await rowSpeed.press("Home");
  await rowSpeed.press("PageUp");
  for (let i = 0; i < 100; i++) {
    await rowSpeed.press("Shift+ArrowLeft");
  }
  await expect(rowSpeed).toHaveValue("0");
  await expect(page.getByText(/There is no current, so there is no force/).first()).toBeAttached();
});

test("spacing, row speeds and the copper equation can be read", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  await expect(page.getByText("Positive row: 0.50c, to the right", { exact: true })).toBeAttached();
  await expect(page.getByText("Spacing (+), (−): 1.00, 1.00 cm", { exact: true })).toBeAttached();
  const announcements = await recordAnnouncements(page);
  await page.getByRole("checkbox", { name: "Show own-frame spacing" }).press("Space");
  await expect
    .poll(async () => (await announcements()).some((text) => text.includes("Own-frame spacing shown: 1.15 cm.")))
    .toBe(true);

  await page.goto("/?ea&screens=2");
  await frameSlider(page).press("End");
  await expect(page.getByText(/^The fraction out of balance, −1\.1 × 10⁻²⁵, times the mobile charge/)).toBeAttached();
  await expect(page.getByText(/^Net charge.*: .* C\/m$/)).toBeAttached();
  await expect(page.getByText(/^F ÷ electron's weight: 49$/)).toBeAttached();
  await expect(page.getByText("at release")).toHaveCount(0);
});
