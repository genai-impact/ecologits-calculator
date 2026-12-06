import { describe, expect, it } from "vitest";

import { companyOutputTokens } from "@/lib/config/company";

describe("companyOutputTokens", () => {
  // Expected values mirror the Python company page arithmetic.
  it("counts 1000 tokens per page, per employee, per day", () => {
    expect(companyOutputTokens(100, "pages", 5, "Yearly")).toBe(130_000_000);
  });

  it("uses the raw token count when measuring tokens", () => {
    expect(companyOutputTokens(10, "tokens", 10000, "Monthly")).toBe(
      2_200_000,
    );
  });

  it("applies the daily horizon", () => {
    expect(companyOutputTokens(1, "pages", 1, "Daily")).toBe(1000);
  });
});
