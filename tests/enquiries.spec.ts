import "dotenv/config";
import { expect, test } from "@playwright/test";
import { adminId, hashPassword } from "../lib/admin-secrets";
import { getDb } from "../lib/db";

const testDatabase = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).pathname : "";
const isolated = Boolean(process.env.ORELIEN_TEST_URL) && /^\/orelien_admin_verify_[a-z0-9]+$/.test(testDatabase);

test("public enquiry forms are available and the inbox requires a login", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  for (const [path, kind] of [["/bespoke", "Bespoke"], ["/wholesale", "Wholesale"], ["/private-label", "Private Label"]]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: `${kind} enquiry`, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: `Submit ${kind} enquiry`, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await page.goto("/admin/enquiries");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/enquiries/7b2e0758-20a6-4e80-a2b4-674ba5f877ed");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await request.get("/checkout")).status()).toBe(404);
});

test("all enquiry types persist, retries are deduplicated and only an admin can update status", async ({ page, context }) => {
  test.skip(!isolated, "Enquiry submissions and admin writes require an isolated verification database.");
  test.setTimeout(90_000);
  const db = getDb();
  const stamp = Date.now().toString();
  const scenarios = [
    { path: "/bespoke", kind: "BESPOKE", label: "Bespoke", category: "Rings" },
    { path: "/wholesale", kind: "WHOLESALE", label: "Wholesale", category: "Loose diamonds" },
    { path: "/private-label", kind: "PRIVATE_LABEL", label: "Private Label", category: "Bracelets" },
  ] as const;
  const records: { id: string; reference: string }[] = [];

  for (const { path, kind, label, category } of scenarios) {
    await page.goto(path);
    const email = `${kind.toLowerCase()}-${stamp}@example.test`;
    const form = page.getByRole("region", { name: `${label} enquiry`, exact: true });
    await form.getByRole("textbox", { name: "Your name", exact: true }).fill("Enquiry QA");
    await form.getByRole("textbox", { name: "Email address", exact: true }).fill(email);
    await form.getByRole("combobox", { name: "Product category", exact: true }).selectOption(category);
    await form.getByRole("textbox", { name: "Enquiry details", exact: true }).fill("Test brief for PostgreSQL verification.");
    await form.getByRole("textbox", { name: "Timeline (optional)", exact: true }).fill("June");
    const submit = form.getByRole("button", { name: `Submit ${label} enquiry`, exact: true });

    if (kind === "BESPOKE") {
      await form.getByRole("textbox", { name: "Preferred metal (optional)", exact: true }).fill("18K yellow gold");
      await form.getByRole("textbox", { name: "Diamond preferences (optional)", exact: true }).fill("Oval lab-grown diamond");
      await form.getByRole("textbox", { name: "Approximate budget (optional)", exact: true }).fill("INR 120,000");
      await form.getByRole("checkbox", { name: "I’d like a consultation", exact: true }).check();
      await form.getByRole("textbox", { name: "Reference link (optional)", exact: true }).fill("ftp://example.test/file");
      await submit.click();
      await expect(form.getByRole("alert")).toHaveText("Enter a reference link starting with https:// or http://.");
      await expect(form.getByRole("textbox", { name: "Email address", exact: true })).toHaveValue(email);
      await form.getByRole("textbox", { name: "Reference link (optional)", exact: true }).fill("https://example.test/reference");
    } else {
      await form.getByRole("textbox", { name: "Company name", exact: true }).fill("Example Jewellery");
      await form.getByRole("textbox", { name: "Country", exact: true }).fill("India");
      await form.getByRole("spinbutton", { name: "Estimated quantity", exact: true }).fill("20");
    }

    const posted = page.waitForRequest((request) => request.method() === "POST" && Boolean(request.headers()["next-action"]));
    await submit.click();
    const original = await posted;
    await expect(form.getByRole("heading", { name: "Enquiry received" })).toBeVisible();
    const reference = (await form.getByText(/^ORL-[A-F0-9]{16}$/).innerText()).trim();
    const enquiry = await db.enquiry.findUniqueOrThrow({ where: { reference } });
    expect(enquiry).toMatchObject({ kind, email, category, status: "NEW", timeline: "June" });
    if (kind === "BESPOKE") {
      expect(enquiry).toMatchObject({ consultation: true, metal: "18K yellow gold", budget: "INR 120,000", referenceUrl: "https://example.test/reference" });
      const bytes = original.postDataBuffer();
      expect(bytes).not.toBeNull();
      const response = await context.request.post(original.url(), {
        data: bytes!,
        headers: {
          "content-type": original.headers()["content-type"],
          "next-action": original.headers()["next-action"],
          origin: new URL(original.url()).origin,
        },
      });
      expect(response.ok()).toBe(true);
      expect(await response.text()).toContain(reference);
      expect(await db.enquiry.count({ where: { email } })).toBe(1);
    } else {
      expect(enquiry).toMatchObject({ company: "Example Jewellery", country: "India", quantity: 20 });
    }
    records.push({ id: enquiry.id, reference });
  }

  const [bespoke] = records;
  await page.goto(`/admin/enquiries/${bespoke.id}`);
  await expect(page).toHaveURL(/\/admin\/login$/);
  const password = "Preview-Only-Enquiry-Verification";
  const passwordHash = await hashPassword(password);
  await db.adminAccount.upsert({
    where: { id: adminId }, create: { id: adminId, passwordHash }, update: { passwordHash, loginAttempts: 0 },
  });
  await page.getByRole("textbox", { name: "Admin password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Enquiries", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Enquiries", exact: true })).toBeVisible();
  for (const enquiry of records) await expect(page.getByRole("link", { name: enquiry.reference, exact: true })).toBeVisible();

  await page.getByRole("combobox", { name: "Enquiry type", exact: true }).selectOption("BESPOKE");
  await page.getByRole("button", { name: "Apply filters", exact: true }).click();
  await expect(page).toHaveURL(/kind=BESPOKE/);
  await expect(page.getByRole("link", { name: records[1].reference, exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: bespoke.reference, exact: true }).click();
  await expect(page.getByRole("heading", { name: "Bespoke enquiry", exact: true })).toBeVisible();
  await expect(page.getByText("Test brief for PostgreSQL verification.")).toBeVisible();

  const stale = await context.newPage();
  await stale.goto(page.url());
  await stale.getByRole("combobox", { name: "Enquiry status", exact: true }).selectOption("CLOSED");
  await page.getByRole("combobox", { name: "Enquiry status", exact: true }).selectOption("IN_REVIEW");
  await page.getByRole("button", { name: "Save status", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Enquiry status saved.");
  expect((await db.enquiry.findUniqueOrThrow({ where: { id: bespoke.id } })).status).toBe("IN_REVIEW");

  await stale.getByRole("button", { name: "Save status", exact: true }).click();
  await expect(stale.locator("main").getByRole("alert")).toContainText("This enquiry changed");
  await stale.reload();
  await stale.getByRole("combobox", { name: "Enquiry status", exact: true }).selectOption("CLOSED");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await stale.getByRole("button", { name: "Save status", exact: true }).click();
  await expect(stale).toHaveURL(/\/admin\/login$/);
  expect((await db.enquiry.findUniqueOrThrow({ where: { id: bespoke.id } })).status).toBe("IN_REVIEW");
  const activity = await db.adminAuditEvent.findMany({ where: { entityId: bespoke.id } });
  expect(activity).toHaveLength(1);
  expect(activity[0]).toMatchObject({
    label: bespoke.reference, kind: "ENQUIRY_STATUS_UPDATED", administratorId: adminId,
    changes: [{ field: "Status", before: "New", after: "In review" }],
  });
  await stale.close();
  await db.$disconnect();
});
