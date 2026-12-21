import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GuestForm } from "@/components/guest-form";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh, push: vi.fn() }),
}));

const base = {
  eventId: "20000000-0000-4000-8000-000000000002",
  capacity: 2,
  seatsRemaining: 1,
  bookable: true,
  closed: false,
  title: "Keramik am Abend",
  location: "Atelier Nord, Wien",
  startsAt: "2027-04-12T16:00:00.000Z",
  question: null,
  waitlistOpen: false,
};

describe("GuestForm", () => {
  beforeEach(() => {
    refresh.mockReset();
    document.cookie = "catchup_csrf=ui-csrf-token-value-32charsxxx";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ seatsRemaining: 0 }),
      ),
    );
  });

  it("sagt den Platz zu und zeigt die Bestätigung", async () => {
    const user = userEvent.setup();
    render(<GuestForm {...base} />);

    await user.type(screen.getByLabelText("Name"), "Lea Kurz");
    await user.type(screen.getByLabelText("E-Mail"), "lea@example.com");
    await user.click(screen.getByRole("button", { name: "Platz zusagen" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Lea Kurz");
    expect(screen.getByText("Keramik am Abend")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/events/20000000-0000-4000-8000-000000000002/registrations",
      expect.objectContaining({ method: "POST" }),
    );
    const headers = (vi.mocked(fetch).mock.calls[0]?.[1] as RequestInit).headers as Headers;
    expect(headers.get("x-catchup-csrf")).toBe("ui-csrf-token-value-32charsxxx");
    expect(refresh).toHaveBeenCalled();
  });

  it("schickt bei vollem Termin auf die Warteliste", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ position: 1 })),
    );
    const user = userEvent.setup();
    render(<GuestForm {...base} seatsRemaining={0} bookable={false} waitlistOpen />);

    await user.type(screen.getByLabelText("Name"), "Jonas Leitner");
    await user.type(screen.getByLabelText("E-Mail"), "jonas@example.com");
    await user.click(screen.getByRole("button", { name: "Auf die Warteliste" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Warteliste");
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/events/20000000-0000-4000-8000-000000000002/waitlist",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("zeigt den Fehler der Anmeldung", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: { message: "Diese E-Mail ist schon angemeldet." } },
          { status: 409 },
        ),
      ),
    );
    const user = userEvent.setup();
    render(<GuestForm {...base} />);

    await user.type(screen.getByLabelText("Name"), "Lea Kurz");
    await user.type(screen.getByLabelText("E-Mail"), "lea@example.com");
    await user.click(screen.getByRole("button", { name: "Platz zusagen" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Diese E-Mail ist schon angemeldet.");
  });

  it("bietet kein Formular, wenn die Anmeldung geschlossen ist", () => {
    render(<GuestForm {...base} bookable={false} closed />);
    expect(screen.getByText("Die Anmeldung ist geschlossen. Der Termin bleibt sichtbar.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Platz zusagen" })).not.toBeInTheDocument();
  });
});
