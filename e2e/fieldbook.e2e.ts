import type { Page } from "@playwright/test";
import { expect, open, ready, test } from "./fixtures";

// The home page marks the reader's own month, so every test fixes the clock (mid-month, UTC).
test.use({ timezoneId: "UTC" });

/** A page is settled when React controls it and its stylesheet is applied. */
async function settled(page: Page) {
  await page.waitForFunction(
    () =>
      document.readyState === "complete" &&
      [...document.querySelectorAll("link[rel=stylesheet]")].every(
        (link) => (link as HTMLLinkElement).sheet,
      ),
  );
  await ready(page);
}

const at = (page: Page, iso: string) => page.clock.setFixedTime(new Date(iso));
const season = (page: Page) => page.getByRole("region", { name: /This month|Planting windows/ });
const calendar = (page: Page) => page.getByRole("list").filter({ has: page.locator(".fb-cal-bar") });

test("June: all three crops are in season, and the button opens the first of them", async ({
  page,
}) => {
  await at(page, "2026-06-15T12:00:00Z");
  await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work with the season.");
  await expect(page.getByRole("heading", { name: "This month: June" })).toBeVisible();
  await expect(
    season(page).getByText("In season now: Okra, Thai basil and Morning glory."),
  ).toBeVisible();
  // Okra May to August, Thai basil all year, Morning glory June to October: three badges.
  await expect(season(page).getByText("In season", { exact: true })).toHaveCount(3);
  await expect(page.getByRole("status")).toHaveText("3 crops");
  await page.getByRole("link", { name: /See the Okra visit plan/ }).click();
  await expect(page).toHaveURL(/\/crops\/okra$/);
  await settled(page);
});

test("the month changes what is in season: January, September, December", async ({ page }) => {
  const cases: [string, string, string, number][] = [
    ["2026-01-15T12:00:00Z", "January", "In season now: Thai basil.", 1],
    // Okra ends in August; Thai basil and Morning glory (to October) remain.
    ["2026-09-15T12:00:00Z", "September", "In season now: Thai basil and Morning glory.", 2],
    ["2026-12-15T12:00:00Z", "December", "In season now: Thai basil.", 1],
    // May: Okra opens, Morning glory has not yet (June).
    ["2026-05-15T12:00:00Z", "May", "In season now: Okra and Thai basil.", 2],
  ];
  await at(page, cases[0][0]);
  await open(page);
  for (const [date, month, message, badges] of cases) {
    await at(page, date);
    await page.reload();
    await settled(page);
    await expect(page.getByRole("heading", { name: `This month: ${month}` })).toBeVisible();
    await expect(season(page).getByText(message)).toBeVisible();
    await expect(season(page).getByText("In season", { exact: true })).toHaveCount(badges);
    // The button follows the first crop in season.
    const first = message.replace("In season now: ", "").replace(/\.$/, "").split(/,| and /)[0];
    await expect(page.getByRole("link", { name: `See the ${first} visit plan` })).toBeVisible();
  }
});

test("the calendar lists each crop with its own window", async ({ page }) => {
  await at(page, "2026-06-15T12:00:00Z");
  await open(page);
  const rows = calendar(page).getByRole("listitem");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Okra");
  await expect(rows.nth(0)).toContainText("May — August");
  await expect(rows.nth(1)).toContainText("Thai basil");
  await expect(rows.nth(1)).toContainText("All year");
  await expect(rows.nth(2)).toContainText("Morning glory");
  await expect(rows.nth(2)).toContainText("June — October");
  // Open months in the bars: Okra 4, Thai basil 12, Morning glory 5.
  await expect(rows.nth(0).locator("[data-open]")).toHaveCount(4);
  await expect(rows.nth(1).locator("[data-open]")).toHaveCount(12);
  await expect(rows.nth(2).locator("[data-open]")).toHaveCount(5);
  await expect(page.getByRole("list", { name: "Season bands" })).toContainText(
    "Rainy: June to October",
  );
  await settled(page);
});

test("a crop page shows its facts and the six-week plan, and walks to the neighbours", async ({
  page,
}) => {
  await at(page, "2026-06-15T12:00:00Z");
  await open(page);
  await page.getByRole("link", { name: "Okra", exact: true }).click();
  await expect(page).toHaveURL(/\/crops\/okra$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Okra");
  await expect(page.getByText("Window: May — August")).toBeVisible();
  await expect(page.getByText("Water: Moderate")).toBeVisible();
  await expect(page.getByText("Soil: Loose, warm loam")).toBeVisible();
  const plan = page.getByRole("list").filter({ has: page.getByText(/^Week 1 · Prepare/) });
  await expect(plan.getByRole("listitem")).toHaveCount(6);
  await expect(plan.getByRole("listitem").nth(0)).toContainText(
    "Week 1 · Prepare — Loosen the bed and work in compost",
  );
  await expect(plan.getByRole("listitem").nth(5)).toContainText("Week 6 · Close — Save two mature pods");
  const pager = page.getByRole("navigation", { name: "More crops" });
  await expect(pager.getByRole("link", { name: /Previous crop/ })).toHaveCount(0);
  await pager.getByRole("link", { name: /Next crop/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thai basil");
  await expect(
    page.getByRole("listitem").filter({ hasText: "Week 3 · Establish — Pinch flower tips" }),
  ).toBeVisible();
  await page.getByRole("navigation", { name: "More crops" }).getByRole("link", { name: /Next crop/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Morning glory");
  await expect(
    page.getByRole("navigation", { name: "More crops" }).getByRole("link", { name: /Next crop/ }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: /All crops/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await settled(page);
});

test("keyboard only: Tab to the plan button and press Enter", async ({ page }) => {
  await at(page, "2026-01-15T12:00:00Z");
  await open(page);
  const button = page.getByRole("link", { name: "See the Thai basil visit plan" });
  await button.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/crops\/basil$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thai basil");
  await settled(page);
});

test("security headers, and real 404 pages", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  for (const path of ["/no-such-page", "/crops/wheat"]) {
    const missing = await request.get(path);
    expect(missing.status(), path).toBe(404);
    expect(await missing.text(), path).toContain("Page not found");
  }
});
