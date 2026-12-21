import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/auth-forms";
import { DeleteAccount } from "@/components/delete-account";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    push.mockReset();
    document.cookie = "catchup_csrf=ui-csrf-token-value-32charsxxx";
  });

  it("zeigt denselben Fehler, den die Anmeldung zurückgibt", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: { message: "E-Mail oder Passwort ist falsch." } },
          { status: 401 },
        ),
      ),
    );
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText("E-Mail"), "jonas@example.com");
    await user.type(screen.getByLabelText("Passwort"), "falschesPasswort1");
    await user.click(screen.getByRole("button", { name: "Anmelden" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("E-Mail oder Passwort ist falsch.");
    expect(push).not.toHaveBeenCalled();
  });
});

describe("DeleteAccount", () => {
  beforeEach(() => {
    push.mockReset();
    document.cookie = "catchup_csrf=ui-csrf-token-value-32charsxxx";
  });

  it("löscht erst nach der zweiten Bestätigung", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ ok: true })),
    );
    const user = userEvent.setup();
    render(<DeleteAccount />);

    expect(screen.getByRole("button", { name: "Konto löschen" })).toBeDisabled();
    await user.type(screen.getByLabelText("Passwort zur Bestätigung"), "Laufgruppe2026");
    await user.click(screen.getByRole("button", { name: "Konto löschen" }));
    expect(fetch).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Konto wirklich löschen" }));
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/me",
      expect.objectContaining({ method: "DELETE" }),
    );
    expect(push).toHaveBeenCalledWith("/");
  });

  it("lässt das Konto stehen, wenn das Passwort falsch ist", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ error: { message: "Das Passwort ist falsch." } }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    render(<DeleteAccount />);

    await user.type(screen.getByLabelText("Passwort zur Bestätigung"), "falsch");
    await user.click(screen.getByRole("button", { name: "Konto löschen" }));
    await user.click(screen.getByRole("button", { name: "Konto wirklich löschen" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Das Passwort ist falsch.");
    expect(push).not.toHaveBeenCalled();
  });
});
