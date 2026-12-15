import { describe, expect, it } from "vitest";
import { WEEK_STAGES, crops, cropsInSeason, findCrop, nextSeason, seasonOf, taskForWeek, windowMonths } from "@/lib/farming";

describe("fieldbook data", () => {
  it("has three crops with unique ids", () => {
    expect(crops.map((c) => c.id)).toEqual(["okra", "basil", "morning-glory"]);
  });

  it("findCrop returns the crop, or undefined for an unknown id", () => {
    expect(findCrop("basil")?.name).toBe("Thai basil");
    expect(findCrop("nope")).toBeUndefined();
  });
});

describe("taskForWeek", () => {
  it("has a real note for every one of the six stages of every crop", () => {
    // Regression: six stages but four notes per crop, so W05 Harvest and W06 Close were always empty.
    for (const crop of crops) for (let week = 0; week < WEEK_STAGES.length; week += 1) expect(taskForWeek(crop, week)).toMatch(/\S/);
    expect(taskForWeek(findCrop("okra")!, 4)).toBe("Harvest pods before they harden");
    expect(taskForWeek(findCrop("basil")!, 5)).toBe("Dry a small seed envelope");
  });

  it("returns an empty string outside the plan", () => {
    expect(taskForWeek(crops[0], 9)).toBe("");
  });
});

describe("growing windows by month", () => {
  it("reads a crop's window text as months (0 = January), including all year and a window past December", () => {
    expect(windowMonths("May — August")).toEqual([4, 5, 6, 7]);
    expect(windowMonths("All year")).toHaveLength(12);
    expect(windowMonths("November - February")).toEqual([10, 11, 0, 1]);
    expect(windowMonths("June")).toEqual([5]);
    expect(windowMonths("Whenever")).toEqual([]);
    expect(windowMonths("")).toEqual([]);
  });

  it("picks the crops in season for a fixed date", () => {
    const december = new Date(2026, 11, 11).getMonth();
    expect(cropsInSeason(crops, december).map((c) => c.id)).toEqual(["basil"]);
    expect(cropsInSeason(crops, new Date(2026, 6, 1).getMonth()).map((c) => c.id)).toEqual(["okra", "basil", "morning-glory"]);
    expect(cropsInSeason(crops, 8).map((c) => c.id)).toEqual(["basil", "morning-glory"]);
  });

  it("finds the next month a window opens, wrapping past December", () => {
    const summer = crops.filter((c) => c.id !== "basil");
    expect(cropsInSeason(summer, 11)).toEqual([]);
    expect(nextSeason(summer, 11)).toEqual({ month: 4, crops: [findCrop("okra")] });
    expect(nextSeason([], 3)).toBeUndefined();
  });
});

describe("season bands", () => {
  it("bands November to February cool, March to May hot and June to October rainy", () => {
    expect(Array.from({ length: 12 }, (_, month) => seasonOf(month))).toEqual([
      "cool", "cool", "hot", "hot", "hot", "rainy", "rainy", "rainy", "rainy", "rainy", "cool", "cool",
    ]);
  });
});
