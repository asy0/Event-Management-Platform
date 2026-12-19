import { describe, expect, it } from "vitest";
import {
  groupSaved,
  listSavedDays,
  listSavedMonths,
  parseLikes,
  savedDayKey,
  savedDayLabel,
  savedMonthKey,
  savedMonthLabel,
  toggleLike,
  type SavedEvent,
} from "../src/domain/likes";

const concert: SavedEvent = {
  id: "20000000-0000-4000-8000-000000000101",
  title: "Weihnachtskonzert",
  location: "Festsaal, Wien",
  category: "kultur",
  startsAt: "2026-12-17T16:30:00.000Z",
  endsAt: "2026-12-17T18:00:00.000Z",
  organizerName: "Musikschulen der Stadt Wien",
};

describe("saved events", () => {
  it("keeps a liked event and drops it on the second tap", () => {
    const once = toggleLike([], concert);
    expect(once.map((item) => item.id)).toEqual([concert.id]);
    expect(toggleLike(once, concert)).toEqual([]);
  });

  it("puts the newest like first and ignores junk", () => {
    const raw = JSON.stringify([
      { ...concert, id: "not-an-id" },
      concert,
      { title: "ohne id" },
      null,
      concert,
    ]);
    expect(parseLikes(raw)).toEqual([concert]);
    expect(parseLikes("keine liste")).toEqual([]);
    expect(parseLikes(null)).toEqual([]);
  });

  it("keeps open events apart from full ones", () => {
    const drawing = { ...concert, id: "20000000-0000-4000-8000-000000000105" };
    const missing = { ...concert, id: "20000000-0000-4000-8000-000000000199" };
    const live = new Map([
      [concert.id, { bookable: true }],
      [drawing.id, { bookable: false }],
    ]);
    expect(groupSaved([drawing, concert, missing], live)).toEqual({
      open: [concert],
      full: [drawing],
      gone: [missing],
    });
    expect(groupSaved([drawing], null).open).toEqual([drawing]);
  });

  it("lists months in Vienna time for filters", () => {
    const january = {
      ...concert,
      id: "20000000-0000-4000-8000-000000000201",
      startsAt: "2026-01-10T10:00:00.000Z",
      endsAt: "2026-01-10T12:00:00.000Z",
    };
    expect(savedMonthKey(concert.startsAt)).toBe("2026-12");
    expect(savedMonthLabel("2026-01")).toMatch(/Jänner|Januar/);
    expect(listSavedMonths([january, concert])).toEqual(["2026-01", "2026-12"]);
  });

  it("lists calendar days in Vienna time, not only the month", () => {
    const late = {
      ...concert,
      id: "20000000-0000-4000-8000-000000000202",
      startsAt: "2026-12-17T23:30:00.000Z",
      endsAt: "2026-12-18T01:00:00.000Z",
    };
    expect(savedDayKey(concert.startsAt)).toBe("2026-12-17");
    expect(savedDayKey(late.startsAt)).toBe("2026-12-18");
    expect(savedDayLabel("2026-12-17")).toMatch(/17/);
    expect(listSavedDays([concert, late], "2026-12")).toEqual(["2026-12-17", "2026-12-18"]);
    expect(listSavedDays([concert, late], "2026-01")).toEqual([]);
  });
});
