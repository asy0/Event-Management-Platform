import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogSearch } from "@/components/catalog-search";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("CatalogSearch", () => {
  beforeEach(() => {
    push.mockReset();
  });

  it("sucht nach dem eingegebenen Text und behält den Preisfilter", async () => {
    const user = userEvent.setup();
    render(<CatalogSearch initialQuery="" price="free" />);

    await user.type(screen.getByLabelText("Suche"), "Keramik");
    await user.click(screen.getByRole("button", { name: "Suchen" }));

    expect(push).toHaveBeenCalledWith("/?q=Keramik&price=free", { scroll: false });
  });

  it("leert die Suche und geht zurück zum Programm", async () => {
    const user = userEvent.setup();
    render(<CatalogSearch initialQuery="Chor" organizer="abc" />);

    await user.click(screen.getByRole("button", { name: "Suche löschen" }));

    expect(screen.getByLabelText("Suche")).toHaveValue("");
    expect(push).toHaveBeenCalledWith("/?organizer=abc", { scroll: false });
  });
});
