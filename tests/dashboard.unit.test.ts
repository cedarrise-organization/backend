import { describe, it, expect } from "vitest";
import { estimateVolunteers } from "../src/utils/dashboard.util.js";

describe("estimateVolunteers (dashboard volunteer cards)", () => {
  it("shows 0 when no events have been recorded", () => {
    expect(estimateVolunteers(null, null)).toBe(0);
  });

  it("shows the single event's count instead of doubling it", () => {
    expect(estimateVolunteers(10, null)).toBe(10);
  });

  it("adds the gap to the second-highest event when there is one", () => {
    expect(estimateVolunteers(20, 15)).toBe(25);
  });
});
