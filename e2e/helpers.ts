import { expect, type Page } from "@playwright/test";

export const password = "Laufgruppe2026";

export function unique(prefix: string): string {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1000)}`;
}

export async function registerOrganizer(page: Page, email: string, name = "Laufgruppe Donau") {
  await page.goto("/register");
  await page.locator("#name").fill(name);
  await page.locator("#register-email").fill(email);
  await page.locator("#register-password").fill(password);
  await page.getByRole("button", { name: "Konto anlegen" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Arbeitsbereich" })).toBeVisible();
}

export async function publishEvent(
  page: Page,
  input: { title: string; capacity: string; location?: string },
) {
  await page.goto("/dashboard/events/new");
  await page.locator("#title").fill(input.title);
  await page.locator("#capacity").fill(input.capacity);
  await page.locator("#location").fill(input.location ?? "Turnsaal 2, Wien");
  await page.locator("#startsAt").fill("2027-04-12T18:00");
  await page.locator("#endsAt").fill("2027-04-12T20:00");
  await page.locator("#description").fill("Ein Abend für neue Mitglieder der Laufgruppe.");
  await page.getByRole("button", { name: "Veröffentlichen" }).click();
  await expect(page).toHaveURL(/\/dashboard\/events\/[0-9a-f-]{36}$/);
  const eventId = page.url().split("/").pop();
  if (!eventId) throw new Error("Die Veranstaltung hat keine Adresse bekommen.");
  return eventId;
}

export async function logout(page: Page) {
  await page.getByRole("button", { name: "Abmelden" }).click();
  await expect(page.getByRole("link", { name: "Anmelden" })).toBeVisible();
}
