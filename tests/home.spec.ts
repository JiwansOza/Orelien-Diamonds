import { expect, test } from "@playwright/test";

const widths = [1440, 1280, 1024, 768, 390, 375];

for (const width of widths) {
  test(`renders the homepage without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 800 ? 950 : 844 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/PURE\.\s*ELEGANT\.\s*FOREVER\./);
    const hero = page.getByAltText(/Woman wearing a yellow gold solitaire ring/);
    await expect(hero).toBeVisible();
    await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.getByRole("heading", { name: "Our Signature Collection" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Choose by Category" })).toBeVisible();
    await expect(page.locator(".ring-canvas")).not.toHaveAttribute("data-ready", "");
    const assets = page.locator("main img");
    for (const photo of await assets.all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    const totalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(totalOverflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("desktop menu, keyboard categories, wishlist, search and currency preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  const collections = page.getByRole("button", { name: "Collections", exact: true });
  await expect(collections).toBeEnabled();
  await collections.hover();
  await expect(collections).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Earrings", exact: true }).click();
  await expect(page).toHaveURL(/\/collections\/earrings$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Diamond earrings");
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Collections", exact: true })).toBeEnabled();
  const earrings = page.getByRole("tab", { name: "Earrings" });
  await earrings.click();
  await expect(earrings).toHaveAttribute("aria-selected", "true");
  await earrings.focus();
  await earrings.press("Home");
  await expect(page.getByRole("tab", { name: "All Products" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Save Aurelia Solitaire to wishlist" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Wishlist (1)" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: /Aurelia Solitaire/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("searchbox").fill("celeste bow");
  await expect(page.getByRole("dialog").getByRole("link")).toHaveCount(1);
  await page.getByRole("dialog").getByRole("link", { name: /Bow Pendant/ }).click();
  await expect(page).toHaveURL(/\/products\/celeste-bow-pendant$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Céleste Bow Pendant");
  await page.getByRole("banner").getByRole("button", { name: "Country, language and currency" }).click();
  const region = page.getByRole("dialog", { name: "Country & currency" });
  await region.getByRole("combobox", { name: "Country", exact: true }).selectOption("United States");
  await region.getByRole("combobox", { name: "Currency", exact: true }).selectOption("USD");
  await region.getByRole("button", { name: "Save preferences" }).click();
  await expect(region).toBeHidden();
  await page.reload();
  await page.getByRole("banner").getByRole("button", { name: "Country, language and currency" }).click();
  await expect(region.getByRole("combobox", { name: "Country", exact: true })).toHaveValue("United States");
  await expect(region.getByRole("combobox", { name: "Currency", exact: true })).toHaveValue("USD");
});

test("mobile navigation and education, bespoke and care links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Collections", exact: true }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Wedding Bands", exact: true }).click();
  await expect(page).toHaveURL(/\/collections\/wedding-bands$/);
  await expect(page.getByRole("heading", { name: "Éternelle Bands" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: /view more/i }).click();
  await expect(page).toHaveURL(/\/education#clarity$/);
  await expect(page.getByRole("heading", { name: "Diamond clarity" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Explore Bespoke" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bespoke jewellery.");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  await page.getByRole("main").getByRole("link", { name: "Contact us", exact: true }).click();
  await expect(page).toHaveURL(/\/bespoke#contact$/);
  await expect(page.getByRole("heading", { name: "Contact us", exact: true })).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Approve the CAD design" })).toBeVisible();
  await page.getByRole("link", { name: "Policies", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Policies" })).toBeVisible();
});

test("About Us opens a dedicated page from desktop, mobile and the homepage story", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  const headerAbout = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About Us" });
  const title = page.getByRole("heading", { level: 1, name: "About Orelien Diamonds" });

  await headerAbout.click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(title).toBeInViewport();
  await headerAbout.click();
  await expect(title).toBeInViewport();

  await page.goto("/");
  await page.getByRole("link", { name: "Discover our approach" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(title).toBeInViewport();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/collections");
  await page.getByRole("button", { name: "Open menu" }).click();
  await headerAbout.click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(title).toBeInViewport();
  await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.goto("/collections");
  await page.getByRole("contentinfo").getByRole("link", { name: "About us" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(title).toBeInViewport();
  await page.getByRole("link", { name: "Explore the collections" }).click();
  await expect(page).toHaveURL(/\/collections$/);
});

test("blueprint navigation, sizing, privacy and public error recovery work", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, name] of [
    ["/diamonds", "Lab-grown diamonds"], ["/craftsmanship", "Craftsmanship"], ["/trade", "Trade & private label"],
    ["/contact", "Contact us"], ["/help", "Help"], ["/ring-size-guide", "Ring size guide"],
    ["/policies", "Policies"], ["/privacy", "Privacy choices"], ["/currency-guide", "Currency guide"],
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name, exact: true, level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await page.getByLabel("Amount").fill("100");
  await page.getByRole("combobox", { name: "To", exact: true }).selectOption("GBP");
  await page.getByRole("button", { name: "Convert" }).click();
  await expect(page.getByRole("status")).toContainText(/GBP\s+100\.00/);
  await page.goto("/privacy");
  await page.getByRole("checkbox", { name: "Use a still image for the homepage ring" }).check();
  await page.getByRole("button", { name: "Clear saved storefront items" }).click();
  await page.getByRole("button", { name: "Confirm clear" }).click();
  await expect(page.getByText(/Bag, wishlist, comparison and region preferences cleared/)).toBeVisible();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-storefront-motion", "still");
  await page.goto("/products/aurelia-solitaire");
  await expect(page.getByRole("link", { name: "Ring size guide" })).toHaveAttribute("href", "/ring-size-guide");
  const structured = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
  expect(structured).toMatchObject({ "@type": "Product", name: "Aurelia Solitaire" });
  expect(structured).not.toHaveProperty("offers");
  await page.goto("/unknown-page");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  expect((await request.get("/checkout")).status()).toBe(404);
});
