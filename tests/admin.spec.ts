import "dotenv/config";
import { expect, test } from "@playwright/test";
import { adminId, newToken, tokenHash } from "../lib/admin-secrets";
import { getDb } from "../lib/db";

const testDatabase = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).pathname : "";
const isolated = Boolean(process.env.ORELIEN_TEST_URL) && /^\/orelien_admin_verify_[a-z0-9]+$/.test(testDatabase);

test("anonymous visitors are redirected away from admin catalogue and edit pages", async ({ page }) => {
  for (const path of ["/admin", "/admin/products/new", "/admin/products/aurelia", "/admin/products/aurelia/variants/new", "/admin/activity"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { name: "Admin sign-in" })).toBeVisible();
  }
});

test("owner can set up admin access, add and edit products and variants, and update size stock", async ({ page, context, request }) => {
  test.skip(!isolated, "The admin setup and writes require an isolated admin verification database.");
  test.setTimeout(90_000);
  const db = getDb();
  const invite = newToken();
  const password = "Preview-Only-Verification-Password";
  await db.$transaction([
    db.adminSession.deleteMany({ where: { adminId } }),
    db.adminSetup.deleteMany({ where: { id: adminId } }),
    db.adminAccount.deleteMany({ where: { id: adminId } }),
    db.product.deleteMany({ where: { slug: "aster-preview-bracelet" } }),
  ]);
  await db.adminSetup.create({ data: { id: adminId, tokenHash: tokenHash(invite), expiresAt: new Date(Date.now() + 60_000) } });

  await page.goto(`/admin/setup#${invite}`);
  await expect(page.getByLabel("Setup code", { exact: true })).not.toHaveValue("");
  await page.getByLabel("New admin password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create admin password" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const sessionCookie = (await context.cookies(page.url())).find(({ name }) => name === "orelien-admin-session");
  expect(sessionCookie).toMatchObject({ httpOnly: true, sameSite: "Lax", path: "/admin" });
  expect(await db.adminSetup.count()).toBe(0);
  const account = await db.adminAccount.findUniqueOrThrow({ where: { id: adminId } });
  expect(account.passwordHash).not.toContain(password);
  expect(await db.adminSession.findUnique({ where: { tokenHash: tokenHash(sessionCookie!.value) } })).not.toBeNull();

  await page.getByRole("link", { name: "Add product", exact: true }).click();
  await page.getByLabel("Product name", { exact: true }).fill("Aster Preview Bracelet");
  await page.getByLabel("Product slug", { exact: true }).fill("aster-preview-bracelet");
  await page.getByRole("combobox", { name: "Category", exact: true }).selectOption("bracelets");
  await page.getByLabel("Jewellery type", { exact: true }).fill("Bracelet");
  await page.getByLabel("Description", { exact: true }).fill("Catalogue dashboard verification piece.");
  await page.getByRole("combobox", { name: "Product image", exact: true }).selectOption("/images/bracelet.webp");
  await page.getByLabel("Image description", { exact: true }).fill("Diamond bracelet on a pale stone");
  await page.getByLabel("Size label", { exact: true }).fill("Bracelet length");
  await page.getByLabel("Size options", { exact: true }).fill("16 cm, 17 cm");
  await page.getByLabel("Active in preview", { exact: true }).check();
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByRole("status")).toHaveText("Product saved.");
  const product = await db.product.findUniqueOrThrow({ where: { slug: "aster-preview-bracelet" } });

  await page.getByLabel("Product name", { exact: true }).fill("Aster Edited Bracelet");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aster Edited Bracelet");
  await page.getByRole("link", { name: "Add variant", exact: true }).click();
  await page.getByLabel("Metal", { exact: true }).fill("18K yellow gold");
  await page.getByLabel("Diamond shape", { exact: true }).fill("Round brilliant");
  await page.getByLabel("Total carat weight", { exact: true }).fill("0.75");
  await page.getByLabel("INR price", { exact: true }).fill("50000");
  await page.getByLabel("USD price", { exact: true }).fill("575");
  await page.getByLabel("GBP price", { exact: true }).fill("450");
  await page.getByLabel("Bracelet length 16 cm", { exact: true }).fill("5");
  await page.getByLabel("Bracelet length 17 cm", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Create variant" }).click();
  await expect(page.getByRole("status")).toHaveText("Variant and stock saved.");
  await page.getByRole("link", { name: "18K yellow gold · Round brilliant · 0.75 ct" }).click();

  await expect(page.getByRole("heading", { name: "Edit variant" })).toBeVisible();
  const staleTab = await context.newPage();
  await staleTab.goto(page.url());
  await expect(staleTab.getByRole("heading", { name: "Edit variant" })).toBeVisible();
  await page.getByLabel("INR price", { exact: true }).fill("51000");
  await page.getByLabel("Bracelet length 16 cm", { exact: true }).fill("0");
  await page.getByLabel("Bracelet length 17 cm", { exact: true }).fill("7");
  await page.getByRole("button", { name: "Save variant and stock" }).click();
  await expect(page.getByRole("status")).toHaveText("Variant and stock saved.");
  await staleTab.getByLabel("Bracelet length 17 cm", { exact: true }).fill("99");
  await staleTab.getByRole("button", { name: "Save variant and stock" }).click();
  await expect(staleTab.locator("main").getByRole("alert")).toContainText("This record changed");
  await staleTab.close();

  await page.getByLabel("Size options", { exact: true }).fill("16 cm, 17 cm, 18 cm");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Product saved.", { exact: true })).toBeVisible();
  const variant = await db.productVariant.findFirstOrThrow({
    where: { productId: product.id },
    include: { inventory: { orderBy: { size: "asc" } } },
  });
  expect(variant.priceInrMinor).toBe(5_100_000);
  expect(variant.inventory.map(({ size, quantity }) => [size, quantity])).toEqual([["16 cm", 0], ["17 cm", 7], ["18 cm", 0]]);
  await page.getByRole("link", { name: "View product in preview" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aster Edited Bracelet");
  const sizes = page.getByRole("combobox", { name: "Bracelet length", exact: true });
  await expect(sizes.locator('option[value="16 cm"]')).toBeDisabled();
  await expect(sizes.locator('option[value="17 cm"]')).toBeEnabled();
  await expect(page.getByText(/Demo price\s*₹51,000\.00/)).toBeVisible();

  const signedOutTab = await context.newPage();
  await signedOutTab.goto(`/admin/products/${product.id}/variants/${variant.id}`);
  await expect(signedOutTab.getByRole("heading", { name: "Edit variant" })).toBeVisible();
  await page.goto("/admin");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect(await db.adminSession.count()).toBe(0);
  await signedOutTab.getByLabel("Bracelet length 17 cm", { exact: true }).fill("88");
  await signedOutTab.getByRole("button", { name: "Save variant and stock" }).click();
  await expect(signedOutTab).toHaveURL(/\/admin\/login$/);
  expect((await db.variantInventory.findUniqueOrThrow({ where: { variantId_size: { variantId: variant.id, size: "17 cm" } } })).quantity).toBe(7);
  await signedOutTab.close();
  await page.goto(`/admin/setup#${invite}`);
  await expect(page.getByLabel("Setup code", { exact: true })).not.toHaveValue("");
  await page.getByLabel("New admin password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create admin password" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("Open a valid, unused admin setup link.");

  await page.goto("/admin/login");
  await page.getByLabel("Admin password", { exact: true }).fill("Incorrect");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Sign-in failed.");
  await page.getByLabel("Admin password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  expect((await request.get("/checkout")).status()).toBe(404);
  const events = await db.adminAuditEvent.findMany({
    where: { OR: [{ entityId: product.id }, { entityId: variant.id }] },
  });
  expect(events.map(({ kind }) => kind).sort()).toEqual([
    "PRODUCT_CREATED", "PRODUCT_UPDATED", "PRODUCT_UPDATED", "STOCK_UPDATED", "STOCK_UPDATED", "VARIANT_CREATED", "VARIANT_UPDATED",
  ]);
  const changedStock = events.filter(({ kind }) => kind === "STOCK_UPDATED").map(({ changes }) => changes);
  expect(changedStock).toContainEqual([
    { field: "Stock · Bracelet length 16 cm", before: 5, after: 0 },
    { field: "Stock · Bracelet length 17 cm", before: 2, after: 7 },
  ]);
  expect(events.every(({ administratorId }) => administratorId === adminId)).toBe(true);

  await page.getByRole("link", { name: "Activity", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Activity history", exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Activity type", exact: true }).selectOption("STOCK_UPDATED");
  await page.getByRole("button", { name: "Apply filter", exact: true }).click();
  await expect(page).toHaveURL(/kind=STOCK_UPDATED/);
  const entry = page.getByRole("listitem").filter({ hasText: "Aster Edited Bracelet" }).first();
  await entry.getByText("View 2 changes", { exact: true }).click();
  await expect(entry.getByText("Stock · Bracelet length 17 cm", { exact: true })).toBeVisible();
  const editor = `/admin/products/${product.id}`;
  await page.goto(editor);
  const gallery = page.getByRole("region", { name: "Product photos" });
  const cards = gallery.getByRole("listitem");
  const uploadForm = gallery.locator("form").filter({ has: page.getByRole("button", { name: "Upload photo" }) });
  await expect(cards).toHaveCount(1);
  await uploadForm.getByLabel("Photo file").setInputFiles({
    name: "fake.png", mimeType: "image/png", buffer: Buffer.from("<svg></svg>"),
  });
  await uploadForm.getByLabel("Photo description").fill("Bracelet side view");
  await uploadForm.getByRole("button", { name: "Upload photo" }).click();
  await expect(uploadForm.getByRole("alert")).toContainText("Choose a readable");
  expect(await db.productPhoto.count({ where: { productId: product.id } })).toBe(0);

  await uploadForm.getByLabel("Photo file").setInputFiles("public/images/bracelet.webp");
  await uploadForm.getByRole("button", { name: "Upload photo" }).click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText("Diamond bracelet on a pale stone");
  const originalUpload = await db.productPhoto.findFirstOrThrow({ where: { productId: product.id, position: 1 } });

  const outdatedGallery = await context.newPage();
  await outdatedGallery.goto(editor);
  await cards.last().getByRole("button", { name: "Move up" }).click();
  await expect(cards.first()).toContainText("Bracelet side view");
  await outdatedGallery.getByRole("region", { name: "Product photos" }).getByRole("button", { name: "Move up" }).click();
  await expect(outdatedGallery.getByRole("region", { name: "Product photos" }).getByRole("alert")).toContainText("This record changed");
  await outdatedGallery.close();

  const cover = cards.first();
  await cover.getByText("Replace photo", { exact: true }).click();
  await cover.getByLabel("Photo file").setInputFiles("public/images/solitaire.webp");
  await cover.getByLabel("Photo description").fill("New cover photograph");
  await cover.getByRole("button", { name: "Save replacement" }).click();
  await expect(cover.getByRole("img", { name: "New cover photograph" })).toBeVisible();
  const newCover = await db.productPhoto.findFirstOrThrow({ where: { productId: product.id, position: 0 } });
  expect(newCover.id).not.toBe(originalUpload.id);
  const photoPath = `/media/products/${newCover.id}`;
  const photoResponse = await request.get(photoPath);
  expect(photoResponse.status()).toBe(200);
  expect(photoResponse.headers()["content-type"]).toBe("image/webp");
  expect((await request.get(`/media/products/${originalUpload.id}`)).status()).toBe(404);
  expect((await request.get(`/admin/media/${newCover.id}`)).status()).toBe(404);
  expect((await context.request.get(`/admin/media/${newCover.id}`)).status()).toBe(200);

  await page.getByRole("link", { name: "View product in preview" }).click();
  const productPhoto = page.locator(".detail-photo img");
  await expect(productPhoto).toHaveAttribute("src", photoPath);
  await expect.poll(() => productPhoto.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: /Photo 2:/ }).click();
  await expect(productPhoto).toHaveAttribute("alt", "Diamond bracelet on a pale stone");
  await page.getByRole("button", { name: "Enlarge product photo" }).click();
  await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute("alt", "Diamond bracelet on a pale stone");
  await page.goto("/collections/bracelets");
  await expect(page.getByRole("region", { name: "Collections" }).getByRole("img", { name: "New cover photograph", exact: true })).toHaveAttribute("src", photoPath);

  await page.goto(editor);
  await page.getByLabel("Active in preview", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("status")).toHaveText("Product saved.");
  expect((await request.get(photoPath)).status()).toBe(404);
  expect((await context.request.get(`/admin/media/${newCover.id}`)).status()).toBe(200);
  expect(await db.adminAuditEvent.count({ where: { entityId: product.id, kind: "PRODUCT_PHOTOS_UPDATED" } })).toBe(3);

  await db.$disconnect();
});

test("owner can manage category visibility, restore a product and update storefront copy", async ({ page, context, request, baseURL }) => {
  test.skip(!isolated, "Catalogue controls require an isolated admin verification database.");
  const db = getDb();
  const token = newToken();
  await db.adminSession.create({ data: { adminId, tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 60_000) } });
  await context.addCookies([{ name: "orelien-admin-session", value: token, domain: new URL(baseURL!).hostname,
    path: "/admin", httpOnly: true, sameSite: "Lax" }]);
  const slug = `quality-review-${Date.now()}`;
  const productId = `${slug}-piece`;
  try {
    await page.goto("/admin/categories");
    const create = page.locator("form").filter({ has: page.getByRole("button", { name: "Add category" }) });
    await create.getByLabel("Category label").fill("Quality review");
    await create.getByLabel("Collection address").fill(slug);
    await create.getByLabel("Page heading").fill("Quality review jewellery");
    await create.getByLabel("Description").fill("Private verification category.");
    await create.getByRole("button", { name: "Add category" }).click();
    await expect(page.getByRole("status")).toHaveText("Category saved.");
    const category = await db.catalogueCategory.findUniqueOrThrow({ where: { slug } });
    await db.product.create({ data: {
      id: productId, slug: productId, name: "Review solitaire", category: category.id, group: "Ring",
      image: "/images/solitaire.webp", alt: "Solitaire test image", description: "Internal verification piece.",
      variants: { create: { metal: "14K yellow gold", shape: "Round brilliant", caratPoints: 100, priceInrMinor: 100, priceUsdMinor: 100, priceGbpMinor: 100 } },
    } });
    const itemUrl = `/products/${productId}`;
    expect((await request.get(`/collections/${slug}`)).status()).toBe(200);
    expect((await request.get(itemUrl)).status()).toBe(200);

    const categoryEditor = page.locator("details").filter({ hasText: "Quality review" });
    await categoryEditor.locator("summary").click();
    await categoryEditor.getByRole("checkbox", { name: "Visible on storefront" }).uncheck();
    await categoryEditor.getByRole("button", { name: "Save category" }).click();
    await expect(categoryEditor.locator("summary")).toContainText("Hidden");
    expect((await request.get(`/collections/${slug}`)).status()).toBe(404);
    expect((await request.get(itemUrl)).status()).toBe(404);

    await page.goto(`/admin/products/${productId}`);
    await page.locator("summary").filter({ hasText: "Archive product" }).click();
    await page.getByRole("button", { name: "Archive this product" }).click();
    await expect(page.getByRole("status")).toHaveText("Product archived.");
    await page.locator("summary").filter({ hasText: "Restore product" }).click();
    await page.getByRole("button", { name: "Restore as draft" }).click();
    await expect(page.getByRole("status")).toHaveText("Product restored as a draft.");
    expect(await db.product.findUnique({ where: { id: productId }, select: { active: true, archivedAt: true } }))
      .toEqual({ active: false, archivedAt: null });

    await page.goto("/admin/content");
    await page.getByLabel("Homepage introduction").fill("A private verification introduction.");
    await page.getByRole("button", { name: "Save content" }).click();
    await expect(page.getByRole("status")).toHaveText("Storefront content saved.");
    await page.goto("/");
    await expect(page.getByText("A private verification introduction.", { exact: true })).toBeVisible();
  } finally {
    await db.product.deleteMany({ where: { id: productId } });
    await db.catalogueCategory.deleteMany({ where: { slug } });
    await db.storefrontContent.deleteMany({ where: { id: "storefront", homepageIntro: "A private verification introduction." } });
    await db.adminSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
  }
});
