import { readFileSync } from "node:fs";
import { PDFDict, PDFDocument, PDFName } from "@cantoo/pdf-lib";
import { devices, expect, type Page, test } from "@playwright/test";

/**
 * The Draw (ink) tool must commit a stroke for both a mouse drag and a
 * one-finger touch drag. The touch case is the regression: the viewport used
 * `touch-action: pan-x pan-y`, so the browser claimed the gesture for scroll
 * and cancelled the pointer before the ink handler could finish the stroke.
 */

const FIXTURE = "e2e/fixtures/pdf-editor.pdf";

function pageImage(page: Page) {
  return page.locator('[data-page-index="0"] > div > img');
}

async function openEditor(page: Page) {
  await page.goto("/tools/pdf-editor");
  await page.locator('input[type="file"]').setInputFiles(FIXTURE);
  await expect(pageImage(page)).toBeVisible({ timeout: 45_000 });
}

async function inkCount(page: Page): Promise<number> {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PDF" }).click();
  const path = await (await downloadPromise).path();
  if (!path) throw new Error("download produced no local path");
  const doc = await PDFDocument.load(readFileSync(path));
  const annots = doc.getPages()[0]?.node.Annots();
  if (!annots) return 0;
  let count = 0;
  for (let i = 0; i < annots.size(); i++) {
    const subtype = annots.lookup(i, PDFDict).get(PDFName.of("Subtype"));
    if (subtype?.toString() === "/Ink") count++;
  }
  return count;
}

test.describe("pdf-editor draw tool", () => {
  test.setTimeout(90_000);

  test("mouse drag commits an ink stroke", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1100 });
    await openEditor(page);
    await page.getByRole("button", { name: "Draw" }).click();
    const box = await pageImage(page).boundingBox();
    if (!box) throw new Error("no page box");
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, {
      steps: 10,
    });
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.3, {
      steps: 10,
    });
    await page.mouse.up();
    await page.waitForTimeout(1500);
    expect(await inkCount(page)).toBe(1);
  });

  test("one-finger touch drag commits an ink stroke", async ({ browser }) => {
    const context = await browser.newContext({
      ...devices["Pixel 7"],
      viewport: { width: 900, height: 1100 },
    });
    const page = await context.newPage();
    await openEditor(page);
    await page.getByRole("button", { name: "Draw" }).click();
    const img = pageImage(page);
    await img.scrollIntoViewIfNeeded();
    const box = await img.boundingBox();
    if (!box) throw new Error("no page box");
    const at = (fx: number, fy: number) => ({
      x: box.x + box.width * fx,
      y: box.y + box.height * fy,
    });
    const cdp = await context.newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      points: { x: number; y: number }[],
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points,
      });
    await touch("touchStart", [at(0.3, 0.3)]);
    for (let i = 1; i <= 15; i++) {
      await touch("touchMove", [at(0.3 + i * 0.02, 0.3 + (i % 5) * 0.02)]);
    }
    await touch("touchEnd", []);
    await page.waitForTimeout(1500);
    expect(await inkCount(page)).toBe(1);
    await context.close();
  });
});
