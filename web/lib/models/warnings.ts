/** Model warning combination, ported from `combine_model_warnings`. */

import type { ApiWarning } from "@/lib/api/client";

function partition(value: string): [string, string, string] {
  const index = value.indexOf(",");
  if (index === -1) {
    return [value, "", ""];
  }
  return [value.slice(0, index), ",", value.slice(index + 1)];
}

export function combineModelWarnings(
  warnings: Array<ApiWarning | string> | null | undefined,
): string | null {
  if (!warnings || warnings.length === 0) {
    return null;
  }
  const messages = warnings.map((warning) =>
    typeof warning === "string" ? warning : warning.message,
  );
  if (messages.length === 1) {
    return messages[0];
  }
  if (messages.length === 2) {
    const [head, separator, suffix] = partition(messages[0]);
    const tail = partition(messages[1])[0].toLowerCase();
    if (separator && tail) {
      return `${head} and ${tail},${suffix}`;
    }
  }
  return messages.join(" ");
}
