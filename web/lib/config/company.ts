/** Company mode usage maths, ported from `src/ui/pages/company.py`. */

import { type TimeHorizon, TIME_HORIZONS } from "./constants";

/** Approximate tokens in one page of content. */
export const TOKENS_PER_PAGE = 1000;

export const DAILY_TOKEN_OPTIONS = [
  1000, 5000, 10000, 50000, 100000, 500000, 1000000,
] as const;

export type OutputMethod = "pages" | "tokens";

/**
 * Total output tokens for the requested time horizon.
 *
 * `perPerson` is daily pages or daily tokens depending on `method`.
 */
export function companyOutputTokens(
  employees: number,
  method: OutputMethod,
  perPerson: number,
  horizon: TimeHorizon,
): number {
  const daily =
    method === "pages"
      ? perPerson * TOKENS_PER_PAGE * employees
      : perPerson * employees;
  return daily * TIME_HORIZONS[horizon];
}
