/** Model display-name cleaning, ported from `src/repositories/models.py`. */

const REPLACEMENTS: Array<[string, string]> = [
  ["latest", ""],
  ["-", " "],
  ["_", " "],
  ["preview", ""],
];

export function cleanModelName(modelName: string): string {
  let name = modelName;
  for (const [oldValue, newValue] of REPLACEMENTS) {
    name = name.replaceAll(oldValue, newValue);
  }
  name = name.replace(/\d{8}/g, "");
  // Strip trailing date-like version suffixes (e.g. Mistral 2512, 2604,
  // Cohere 03 2025): "MM YYYY" then standalone "YYYY"/"YYMM".
  name = name.replace(/\s\d{2}\s\d{4}\s*$/, "");
  name = name.replace(/\s\d{4}\s*$/, "");
  return name.split(/\s+/).join(" ").trim();
}
