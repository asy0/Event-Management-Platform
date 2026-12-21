import { expect, test } from "@playwright/test";
import { password, registerOrganizer, unique } from "./helpers";

test("schickt den Arbeitsbereich ohne Session zur Anmeldung", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Anmeldung" })).toBeVisible();
});

test("zeigt bei falschem Passwort denselben Fehler wie bei unbekannter Adresse", async ({ page }) => {
  const email = `${unique("login")}@example.com`;
  await registerOrganizer(page, email);
  await page.getByRole("button", { name: "Abmelden" }).click();

  await page.goto("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill("FalschesPasswort1");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.locator("p[role='alert']")).toHaveText("E-Mail oder Passwort ist falsch.");

  await page.locator("#email").fill(`${unique("fehlt")}@example.com`);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.locator("p[role='alert']")).toHaveText("E-Mail oder Passwort ist falsch.");
});
