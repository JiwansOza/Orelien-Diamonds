import { expect, test } from "@playwright/test";

const productUrl = "/products/aurelia-solitaire";
const compareButton = "Compare (2)";

test("bag requires size, keeps distinct configurations and updates the demo subtotal", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(productUrl);
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
  const size = page.getByRole("combobox", { name: "Ring size", exact: true });
  const add = page.getByRole("button", { name: "Add to Bag", exact: true });
  await add.click();
  await expect.poll(() => size.evaluate((node: HTMLSelectElement) => node.validity.valueMissing)).toBe(true);
  await expect(page.getByRole("link", { name: "Shopping bag", exact: true })).toBeVisible();

  await page.getByRole("combobox", { name: "Metal", exact: true }).selectOption("18K white gold");
  await page.getByRole("combobox", { name: "Diamond shape", exact: true }).selectOption("Oval");
  await size.selectOption("52");
  await add.click();
  await expect(page.getByRole("link", { name: "Shopping bag (1)", exact: true })).toBeVisible();
  await size.selectOption("54");
  await add.click();
  await expect(page.getByRole("link", { name: "Shopping bag (2)", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "View shopping bag" }).click();

  const items = page.getByRole("list", { name: "Items in your shopping bag" }).getByRole("listitem");
  const ring52 = items.filter({ hasText: "Ring size 52" });
  const ring54 = items.filter({ hasText: "Ring size 54" });
  const summary = page.getByRole("complementary", { name: "Bag summary" });
  await expect(items).toHaveCount(2);
  await expect(ring52.getByText(/18K white gold.*Oval.*1\.00 ct/)).toBeVisible();
  await expect(summary.getByText("₹2,90,000.00", { exact: true })).toBeVisible();
  await ring52.getByRole("button", { name: /Increase quantity/ }).click();
  await expect(summary.getByText("₹4,35,000.00", { exact: true })).toBeVisible();
  await ring54.getByRole("button", { name: /Remove/ }).click();
  await page.reload();
  await expect(items).toHaveCount(1);
  await expect(summary.getByText("₹2,90,000.00", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await ring52.getByRole("button", { name: /Decrease quantity/ }).click();
  await expect(summary.getByText("₹1,45,000.00", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /checkout|pay|place order/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /checkout|pay|place order/i })).toHaveCount(0);
  expect((await request.get("/checkout")).status()).toBe(404);
  await ring52.getByRole("button", { name: /Remove/ }).click();
  await expect(page.getByText("Your bag is empty.")).toBeVisible();
});

test("identical adds merge across tabs and preserve existing preferences", async ({ page, context }) => {
  const studs = "/products/lumiere-diamond-studs";
  await page.goto(studs);
  await page.evaluate(() => localStorage.setItem("orelien-phase-one", JSON.stringify({
    country: "United States", currency: "USD", wishlist: ["lumiere"],
  })));
  await page.reload();
  const second = await context.newPage();
  await second.goto(studs);
  for (const tab of [page, second]) await expect(tab.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
  await Promise.all([page, second].map((tab) => tab.getByRole("button", { name: "Add to Bag", exact: true }).click()));
  await expect(page.getByRole("link", { name: "Shopping bag (2)", exact: true })).toBeVisible();
  await expect(second.getByRole("link", { name: "Shopping bag (2)", exact: true })).toBeVisible();
  await page.goto("/bag");
  await expect(page.getByRole("list", { name: "Items in your shopping bag" }).getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText("$1,280.00", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Wishlist (1)" })).toBeVisible();
});

test("comparison is available only for two distinct products and shows selected configurations", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto(productUrl);
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
  const compare = page.getByRole("button", { name: compareButton, exact: true });
  const first = page.getByRole("checkbox", { name: "Select Aurelia Solitaire for comparison" });
  await expect(compare).toHaveCount(0);
  await page.getByRole("combobox", { name: "Metal", exact: true }).selectOption("18K white gold");
  await page.getByRole("combobox", { name: "Diamond shape", exact: true }).selectOption("Oval");
  await first.check();
  await expect(compare).toHaveCount(0);

  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Collections", exact: true }).click();
  const second = page.getByRole("checkbox", { name: "Select Lumière Diamond Studs for comparison" });
  await expect(first).toBeChecked();
  await expect(compare).toHaveCount(0);
  await second.check();
  await expect(compare).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Select Linea Baguette Bracelet for comparison" })).toBeDisabled();
  await page.reload();
  await compare.click();
  const dialog = page.getByRole("dialog", { name: "Compare jewellery" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("columnheader", { name: /Aurelia Solitaire/ })).toBeVisible();
  await expect(dialog.getByRole("columnheader", { name: /Lumière Diamond Studs/ })).toBeVisible();
  await expect(dialog.getByRole("cell", { name: "18K white gold", exact: true })).toBeVisible();
  await expect(dialog.getByRole("cell", { name: "Oval", exact: true })).toBeVisible();
  await expect(dialog.getByRole("cell", { name: "₹1,45,000.00", exact: true })).toBeVisible();
  expect(await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  await dialog.getByRole("button", { name: "Remove Lumière Diamond Studs from comparison" }).click();
  await expect(compare).toHaveCount(0);
  await expect(dialog).toHaveCount(0);
  await expect(first).toBeChecked();
  await expect(second).not.toBeChecked();
});
