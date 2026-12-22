import { expect, test } from "@playwright/test";

test("collection routes filter and sort matching configurations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore the collection", exact: true }).click();
  await expect(page).toHaveURL(/\/collections$/);
  await expect(page.getByRole("status")).toHaveText("5 pieces");
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("name");
  const results = page.getByRole("heading", { level: 3 });
  await expect(results.first()).toHaveText("Aurelia Solitaire");
  await page.getByRole("combobox", { name: "Metal", exact: true }).selectOption("18K white gold");
  await page.getByRole("combobox", { name: "Diamond shape", exact: true }).selectOption("Oval");
  await expect(page.getByRole("status")).toHaveText("1 piece");
  await expect(results).toHaveText(["Aurelia Solitaire"]);
  await expect(page.getByRole("combobox", { name: "Price", exact: true })).toHaveCount(0);
  await page.getByRole("combobox", { name: "Total carat weight", exact: true }).selectOption("0.75");
  await expect(page.getByText("No pieces match these filters.")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters and sort" }).click();
  await expect(page.getByRole("status")).toHaveText("5 pieces");
  await page.getByRole("navigation", { name: "Jewellery categories" }).getByRole("link", { name: "Engagement Rings" }).click();
  await expect(page).toHaveURL(/\/collections\/engagement-rings$/);
  await expect(results).toHaveText(["Aurelia Solitaire"]);
  await page.getByRole("link", { name: "Aurelia Solitaire", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/aurelia-solitaire$/);
});

test("product variants, sizing, gallery and wishlist on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/products/aurelia-solitaire");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aurelia Solitaire");
  const photo = page.getByRole("figure").getByRole("img", { name: /Yellow gold solitaire/ });
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  const closeUp = page.getByRole("button", { name: "Close-up view" });
  await closeUp.click();
  await expect(closeUp).toHaveAttribute("aria-pressed", "true");
  const enlarge = page.getByRole("button", { name: "Enlarge product photo" });
  await enlarge.click();
  await expect(page.getByRole("dialog", { name: "Aurelia Solitaire" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(enlarge).toBeFocused();

  const metal = page.getByRole("combobox", { name: "Metal", exact: true });
  const shape = page.getByRole("combobox", { name: "Diamond shape", exact: true });
  const weight = page.getByRole("combobox", { name: "Total carat weight", exact: true });
  await expect(shape.getByRole("option", { name: "Oval" })).toHaveCount(0);
  await weight.selectOption("1");
  await expect(weight).toHaveValue("1");
  await metal.selectOption("18K white gold");
  await shape.selectOption("Oval");
  await expect(weight).toHaveValue("1");
  await expect(page.locator(".detail-price")).toHaveCount(0);
  const size = page.getByRole("combobox", { name: "Ring size", exact: true });
  await size.selectOption("54");
  await expect(size).toHaveValue("54");

  const save = page.getByRole("button", { name: "Save Aurelia Solitaire to wishlist" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("unknown category and product slugs return 404", async ({ request }) => {
  for (const path of ["/collections/missing", "/products/missing"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});
