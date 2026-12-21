import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { password, publishEvent, registerOrganizer, unique } from "./helpers";

async function seriousViolations(page: import("@playwright/test").Page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".hero-copy")].every(
      (element) => getComputedStyle(element).opacity === "1",
    ),
  );
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(" | ")}`);
}

test("Programm und Anmeldung haben keine schweren Barrierefreiheitsfehler", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Alles" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await page.goto("/login");
  expect(await seriousViolations(page)).toEqual([]);

  await page.goto("/register");
  expect(await seriousViolations(page)).toEqual([]);
});

test("bleibt auf 360 Pixel Breite ohne seitliches Scrollen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Alles" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.goto("/register");
  await expect(page.getByRole("button", { name: "Konto anlegen" })).toBeVisible();
  const registerOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(registerOverflow).toBeLessThanOrEqual(1);
});

test("löscht das Konto und nimmt den Termin aus dem Programm", async ({ page }) => {
  const stamp = unique("weg");
  const email = `${stamp}@example.com`;
  const title = `Abschied ${stamp}`;

  await registerOrganizer(page, email);
  await publishEvent(page, { title, capacity: "4" });
  await page.goto("/dashboard/profil");
  await page.locator("#delete-password").fill(password);
  await page.getByRole("button", { name: "Konto löschen" }).click();
  await page.getByRole("button", { name: "Konto wirklich löschen" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Anmelden" })).toBeVisible();

  await page.goto("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.locator("p[role='alert']")).toHaveText("E-Mail oder Passwort ist falsch.");

  await page.goto("/");
  await page.locator("#katalog-suche").fill(title);
  await page.getByRole("button", { name: "Suchen" }).click();
  await expect(page.getByText("Nichts in dieser Auswahl.")).toBeVisible();
});
