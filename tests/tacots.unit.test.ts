import { describe, it, expect } from "vitest";
import { tacotsRecommendationBody } from "../src/modules/tacots/tacots.schema.js";
import { optionalTextSchema } from "../src/db/globalschema/global.schema.js";

// Multipart forms send an unset field as the string "undefined"
describe("TACOTS recommendation: optional guardian relationship", () => {
  const guardianRelationship = tacotsRecommendationBody.shape.guardianRelationship;

  it("accepts an unset field sent as the string 'undefined'", () => {
    const result = guardianRelationship.safeParse("undefined");

    expect(result.success).toBe(true);
    expect(result.data).toBeUndefined();
  });

  it("accepts an empty string", () => {
    expect(guardianRelationship.safeParse("").data).toBeUndefined();
  });

  it("still accepts a listed relationship", () => {
    expect(guardianRelationship.safeParse("GRANDPARENT").data).toBe("GRANDPARENT");
  });

  it("still rejects a relationship that is not listed", () => {
    expect(guardianRelationship.safeParse("NOT_A_RELATION").success).toBe(false);
  });
});

describe("shared optional text fields", () => {
  it("store an unset field sent as 'undefined' as empty, not as the word 'undefined'", () => {
    expect(optionalTextSchema.safeParse("undefined").data).toBeUndefined();
  });
});
