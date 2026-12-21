import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SeatMeter } from "@/components/seat-meter";

describe("SeatMeter", () => {
  it("nennt freie Plätze und setzt den Balken auf die belegten Plätze", () => {
    render(<SeatMeter remaining={8} capacity={10} />);
    expect(screen.getByText("8 von 10 Plätzen frei")).toBeInTheDocument();
    const meter = screen.getByRole("meter", { name: "8 von 10 Plätzen frei" });
    expect(meter).toHaveAttribute("aria-valuenow", "2");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
  });

  it("zeigt ausgebucht, wenn kein Platz mehr frei ist", () => {
    render(<SeatMeter remaining={0} capacity={4} />);
    expect(screen.getByText("Ausgebucht")).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "4");
  });

  it("bleibt bei einem freien Platz bei der Einzahl", () => {
    render(<SeatMeter remaining={1} capacity={12} />);
    expect(screen.getByText("1 von 12 Plätzen frei")).toBeInTheDocument();
  });
});
