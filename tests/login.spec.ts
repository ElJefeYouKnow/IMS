import { test, expect, type Page } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.goto("/login.html");
});
async function login(page: Page) {
  await page.locator("#login-email").fill(process.env.IMS_EMAIL!);
  await page.locator("#login-password").fill(process.env.IMS_PASSWORD!);
  await page.getByRole("button", { name: /come in/i }).click();
  await expect(page).toHaveURL(/dashboard.html$/);
}
test("authenticated dashboard survives reload and logout clears the session", async ({
  page,
}) => {
  await login(page);
  await page.reload();
  await expect(
    page.getByText("Executive Snapshot", { exact: true }),
  ).toBeVisible();
  for (const path of [
    "auth/me",
    "dashboard/admin",
    "dashboard/manager?days=7",
    "workflows/overview",
  ]) {
    const response = await page.request.get("/api/" + path);
    expect(response.status()).toBe(200);
    expect(await response.json()).toBeTruthy();
  }
  await page.locator("#logoutBtn").click();
  await expect(page).toHaveURL(/login.html$/);
  expect((await page.request.get("/api/auth/me")).status()).toBe(401);
});
test("catalog renders all ten columns for an authenticated tenant", async ({
  page,
}) => {
  await login(page);
  await page.goto("/item-master.html");
  const row = page
    .locator("#itemTable tbody tr")
    .filter({ hasText: "Demo item" });
  await expect(row.locator("td")).toHaveCount(10);
  await row.getByText("Edit", { exact: true }).click();
  await expect(page.locator("#itemEditCode")).toHaveValue("DEMO");
});
for (const width of [390, 1440]) {
  test("compact checkbox with keyboard focus at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const box = page.locator("#login-remember-session");
    await box.check();
    await expect(box).toHaveCSS("height", "16px");
    await expect(box).toHaveCSS("box-shadow", "none");
    await page.locator("#login-password").press("Tab");
    await expect(box).toBeFocused();
    await expect(box).not.toHaveCSS("outline-style", "none");
  });
}
test("development server excludes server files", async ({ request }) => {
  expect((await request.get("/server.js")).status()).toBe(404);
  expect((await request.get("/app/login.html")).status()).toBe(200);
});
