import "dotenv/config";
import { expect, test } from "@playwright/test";
import { getDb } from "../lib/db";

test("database stock powers availability and the public catalogue respects its visibility setting", async ({ page, request }) => {
  const db = getDb();
  const product = await db.product.findUniqueOrThrow({
    where: { id: "aurelia" },
    include: { variants: { where: { metal: "18K white gold", shape: "Oval" }, include: { inventory: true } } },
  });
  const variant = product.variants[0];
  expect(variant).toBeDefined();
  const stocked = variant.inventory.find((entry) => entry.size === "54");
  const soldOut = variant.inventory.find((entry) => entry.size === "60");
  expect(stocked?.quantity).toBeGreaterThan(0);
  expect(soldOut?.quantity).toBe(0);
  if (!stocked || !soldOut) throw new Error("Expected both demo inventory states");

  const selection = { productId: product.id, variantKey: JSON.stringify([variant.metal, variant.shape, variant.caratPoints / 100]) };
  async function check(size: string, quantity: number) {
    const response = await request.post("/api/inventory/check", { data: { ...selection, size, quantity } });
    expect(response.ok()).toBe(true);
    return response.json();
  }

  expect(await check(stocked.size, stocked.quantity)).toEqual({ available: true });
  expect(await check(stocked.size, stocked.quantity + 1)).toEqual({ available: false });
  expect(await check(soldOut.size, 1)).toEqual({ available: false });
  expect(await check("unknown", 1)).toEqual({ available: false });

  await page.goto(`/products/${product.slug}`);
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
  await page.getByRole("combobox", { name: "Metal", exact: true }).selectOption(variant.metal);
  await page.getByRole("combobox", { name: "Diamond shape", exact: true }).selectOption(variant.shape);
  const sizes = page.getByRole("combobox", { name: "Ring size", exact: true });
  const published = process.env.ORELIEN_PUBLISH_CATALOGUE_DETAILS === "true";
  const unstockedOption = sizes.locator(`option[value="${soldOut.size}"]`);
  if (published) await expect(unstockedOption).toBeDisabled();
  else await expect(unstockedOption).toBeEnabled();
  await expect(sizes.locator(`option[value="${stocked.size}"]`)).toBeEnabled();

  await page.evaluate((line) => {
    localStorage.setItem("orelien-phase-one", JSON.stringify({ bag: [line] }));
  }, { ...selection, size: stocked.size, quantity: stocked.quantity });
  await page.goto("/bag");
  await page.getByRole("button", { name: /Increase quantity/ }).click();
  if (published) await expect(page.getByText("The requested quantity is unavailable.")).toBeVisible();
  const expectedQuantity = stocked.quantity + Number(!published);
  await expect(page.getByText(`${expectedQuantity} ${expectedQuantity === 1 ? "item" : "items"}`, { exact: true })).toBeVisible();

  const inventory = await db.variantInventory.findUniqueOrThrow({
    where: { variantId_size: { variantId: variant.id, size: stocked.size } },
  });
  expect(inventory.quantity).toBe(stocked.quantity);
  expect((await request.get("/checkout")).status()).toBe(404);
});

test.afterAll(async () => {
  await getDb().$disconnect();
});
