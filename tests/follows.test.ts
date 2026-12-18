import { describe, expect, it } from "vitest";
import {
  markAllFollowsSeen,
  mergeFollows,
  newEventCount,
  parseFollows,
  toggleFollow,
} from "@/domain/follows";

describe("follows", () => {
  it("stores and toggles followed organizers", () => {
    const first = toggleFollow([], {
      id: "10000000-0000-4000-8000-000000000012",
      name: "WUK",
    }, ["20000000-0000-4000-8000-000000000103"]);
    expect(first).toHaveLength(1);
    expect(first[0].knownEventIds).toEqual(["20000000-0000-4000-8000-000000000103"]);
    expect(toggleFollow(first, first[0])).toEqual([]);
  });

  it("counts only unseen events as new", () => {
    const list = parseFollows(
      JSON.stringify([
        {
          id: "10000000-0000-4000-8000-000000000012",
          name: "WUK",
          followedAt: "2026-12-01T10:00:00.000Z",
          knownEventIds: ["20000000-0000-4000-8000-000000000103"],
        },
      ]),
    );
    expect(
      newEventCount(list[0], [
        "20000000-0000-4000-8000-000000000103",
        "20000000-0000-4000-8000-000000000104",
      ]),
    ).toBe(1);
    const marked = markAllFollowsSeen(
      list,
      new Map([
        [
          "10000000-0000-4000-8000-000000000012",
          [
            "20000000-0000-4000-8000-000000000103",
            "20000000-0000-4000-8000-000000000104",
          ],
        ],
      ]),
    );
    expect(newEventCount(marked[0], marked[0].knownEventIds)).toBe(0);
  });

  it("merges browser and account follows", () => {
    const local = toggleFollow([], {
      id: "10000000-0000-4000-8000-000000000012",
      name: "WUK",
    }, ["20000000-0000-4000-8000-000000000103"]);
    const remote = [
      {
        id: "10000000-0000-4000-8000-000000000013",
        name: "Mozarthaus Vienna",
        followedAt: "2026-11-01T10:00:00.000Z",
        knownEventIds: [] as string[],
      },
      {
        id: "10000000-0000-4000-8000-000000000012",
        name: "WUK",
        followedAt: "2026-10-01T10:00:00.000Z",
        knownEventIds: ["20000000-0000-4000-8000-000000000104"],
      },
    ];
    const merged = mergeFollows(local, remote);
    expect(merged.map((item) => item.id)).toEqual([
      "10000000-0000-4000-8000-000000000013",
      "10000000-0000-4000-8000-000000000012",
    ]);
    const wuk = merged.find((item) => item.id.endsWith("012"));
    expect(wuk?.knownEventIds.sort()).toEqual([
      "20000000-0000-4000-8000-000000000103",
      "20000000-0000-4000-8000-000000000104",
    ]);
    expect(wuk?.followedAt).toBe("2026-10-01T10:00:00.000Z");
  });
});
