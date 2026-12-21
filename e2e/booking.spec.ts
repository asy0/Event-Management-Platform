import { expect, test } from "@playwright/test";
import { logout, password, publishEvent, registerOrganizer, unique } from "./helpers";

test("legt einen Termin an, bucht, lehnt die Dublette ab und rückt die Warteliste nach", async ({
  page,
}) => {
  const stamp = unique("lauf");
  const organizerEmail = `${stamp}@example.com`;
  const title = `Abendkurs ${stamp}`;
  const mira = `mira.${stamp}@example.com`;
  const lea = `lea.${stamp}@example.com`;
  const jonas = `jonas.${stamp}@example.com`;
  const nora = `nora.${stamp}@example.com`;

  await registerOrganizer(page, organizerEmail);
  const eventId = await publishEvent(page, { title, capacity: "2" });
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await logout(page);

  await page.goto("/");
  await page.locator("#katalog-suche").fill(title);
  await page.getByRole("button", { name: "Suchen" }).click();
  await expect(page).toHaveURL(new RegExp(`[?&]q=`));
  await page.getByRole("link", { name: title }).first().click();
  await expect(page).toHaveURL(new RegExp(`/events/${eventId}$`));
  await expect(page.locator("#anmeldung").getByText("2 von 2 Plätzen frei")).toBeVisible();

  await page.locator("#guest-name").fill("Mira Sommer");
  await page.locator("#guest-email").fill(mira);
  await page.getByRole("button", { name: "Platz zusagen" }).click();
  await expect(page.getByRole("status")).toContainText("Mira Sommer");
  await expect(page.getByRole("status")).toContainText(title);
  await expect(page.locator("#anmeldung").getByText("1 von 2 Plätzen frei")).toBeVisible();

  await page.reload();
  await expect(page.getByText(mira)).toHaveCount(0);
  await page.locator("#guest-name").fill("Mira Anders");
  await page.locator("#guest-email").fill(mira.toUpperCase());
  await page.getByRole("button", { name: "Platz zusagen" }).click();
  await expect(page.locator("#anmeldung p[role='alert']")).toHaveText(
    "Diese E-Mail-Adresse ist für die Veranstaltung bereits angemeldet.",
  );
  await expect(page.locator("#anmeldung").getByText("1 von 2 Plätzen frei")).toBeVisible();

  await page.locator("#guest-name").fill("Lea Kurz");
  await page.locator("#guest-email").fill(lea);
  await page.getByRole("button", { name: "Platz zusagen" }).click();
  await expect(page.getByRole("status")).toContainText("Lea Kurz");
  await expect(page.locator("#anmeldung").getByText("Ausgebucht")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Auf die Warteliste" })).toBeVisible();
  await page.locator("#guest-name").fill("Jonas Warte");
  await page.locator("#guest-email").fill(jonas);
  await page.getByRole("button", { name: "Auf die Warteliste" }).click();
  await expect(page.getByRole("status")).toContainText("du stehst auf der Warteliste");

  await page.reload();
  await page.locator("#guest-name").fill("Nora Spät");
  await page.locator("#guest-email").fill(nora);
  await page.getByRole("button", { name: "Auf die Warteliste" }).click();
  await expect(page.getByRole("status")).toContainText("Nora Spät");

  await page.locator("#leave-wait-email").fill(nora);
  await page.getByRole("button", { name: "Warteliste verlassen" }).click();
  await expect(page.getByText("Du stehst nicht mehr auf der Warteliste.")).toBeVisible();

  await page.locator("#leave-email").fill(mira);
  await page.getByRole("button", { name: "Platz freigeben" }).click();
  await expect(
    page.getByText("Dein Platz ist frei. Die nächste Person von der Warteliste ist nachgerückt."),
  ).toBeVisible();
  await expect(page.locator("#anmeldung").getByText("Ausgebucht")).toBeVisible();

  await page.goto("/login");
  await page.locator("#email").fill(organizerEmail);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto(`/dashboard/events/${eventId}`);
  await expect(page.getByRole("heading", { name: "Teilnehmende" })).toBeVisible();
  await expect(page.getByText("2 von 2 angemeldet")).toBeVisible();
  await expect(page.getByText("Jonas Warte")).toBeVisible();
  await expect(page.getByText(jonas)).toBeVisible();
  await expect(page.getByText("Lea Kurz")).toBeVisible();
  await expect(page.getByText("Mira Sommer")).toBeVisible();
  await expect(page.getByText("Abgesagt. Der Platz ist frei.")).toBeVisible();
  await expect(page.getByText("Nora Spät")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Warteliste" })).toHaveCount(0);
});

test("findet einen unbekannten Suchbegriff nicht", async ({ page }) => {
  await page.goto("/");
  await page.locator("#katalog-suche").fill("kein-termin-mit-diesem-namen");
  await page.getByRole("button", { name: "Suchen" }).click();
  await expect(page.getByText("Nichts in dieser Auswahl.")).toBeVisible();
  await expect(page.getByText("Der Filter trifft gerade keinen kommenden Termin.")).toBeVisible();
});
