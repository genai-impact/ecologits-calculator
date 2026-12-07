import { ENVIRONMENTAL_UNITS } from "@/lib/config/constants";
import type { EquivalentCard } from "@/lib/impacts/equivalent-cards";
import {
  type FormattedImpact,
  type FormattedImpacts,
  formatNumber,
} from "@/lib/impacts/format";
import { convert } from "@/lib/impacts/units";

type LedgerKind = "energy" | "gwp" | "wcf" | "adpe";

/** Share of an impact that comes from running the model, in percent. */
export type Composition = Partial<Record<LedgerKind, number>>;

type Metric = {
  kind: LedgerKind;
  name: string;
  description: string;
  color: string;
};

export const METRICS: Metric[] = [
  {
    kind: "energy",
    name: "Electricity",
    description: "Used by the servers",
    color: "var(--c-elec)",
  },
  {
    kind: "gwp",
    name: "Carbon footprint",
    description: "Greenhouse gases, CO₂ equivalent",
    color: "var(--c-carbon)",
  },
  {
    kind: "wcf",
    name: "Water",
    description: "Cooling and power generation",
    color: "var(--c-water)",
  },
  {
    kind: "adpe",
    name: "Metals & minerals",
    description: "Resource depletion, antimony eq.",
    color: "var(--c-min)",
  },
];

const CARD_INDEX: Record<LedgerKind, number> = {
  energy: 0,
  gwp: 1,
  wcf: 2,
  adpe: 3,
};

function rangeText(impact: FormattedImpact): string {
  if (impact.min === undefined || impact.max === undefined) {
    return "No published range";
  }
  return `${formatNumber(impact.min)}–${formatNumber(impact.max)} ${impact.unit}`;
}

function equivalenceText(
  kind: LedgerKind,
  impact: FormattedImpact,
  cards: EquivalentCard[],
): string {
  const card = cards[CARD_INDEX[kind]];

  if (kind === "adpe") {
    if (card) {
      return `The metals in ${card.value} smartphones`;
    }
    const grams = convert(impact.value, impact.unit, "gSbeq");
    const ratio = grams / ENVIRONMENTAL_UNITS.IPHONE;
    if (ratio >= 1) {
      return `The metals in ${formatNumber(ratio)} smartphones`;
    }
    return `1/${Math.round(1 / ratio).toLocaleString("en-US")} of the metals in a smartphone`;
  }

  if (!card) {
    return "";
  }
  const numeric = Number(card.value);
  const value =
    Number.isFinite(numeric) && numeric >= 1000
      ? Math.round(numeric).toLocaleString("en-US")
      : card.value;
  const amount = `${value}${card.unit ? ` ${card.unit}` : ""}`;

  if (kind === "energy") {
    return card.title.includes("vehicle")
      ? `Like driving an electric car for ${amount}`
      : `The yearly output of ${amount} ${card.title.toLowerCase()}`;
  }
  if (kind === "gwp") {
    return card.title.includes("vehicle")
      ? `Like driving a petrol car for ${amount}`
      : `As much as ${amount} Paris–New York flights`;
  }
  if (card.title === "Olympic pools") {
    return `Enough to fill ${amount} Olympic swimming pools`;
  }
  if (card.title.startsWith("pints")) {
    return `About ${amount} pints of water`;
  }
  return `About ${amount} rain drops`;
}

type ImpactLedgerProps = {
  impacts: FormattedImpacts;
  equivalents: EquivalentCard[];
  composition?: Composition;
};

export function ImpactLedger({
  impacts,
  equivalents,
  composition = {},
}: ImpactLedgerProps) {
  return (
    <ul className="@container">
      {METRICS.map((metric) => {
        const impact = impacts[metric.kind];
        const running = composition[metric.kind];
        return (
          <li
            key={metric.kind}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 border-b border-line px-4 py-3.5 last:border-0 sm:px-5 @lg:grid-cols-[9.5rem_9.5rem_minmax(0,1fr)]"
          >
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 size-2.5 shrink-0 rounded-[2px]"
                style={{ background: metric.color }}
              />
              <div>
                <b className="block text-sm font-bold text-ink">{metric.name}</b>
                <span className="block text-xs leading-snug text-muted-foreground">
                  {metric.description}
                </span>
              </div>
            </div>

            <div className="text-right @lg:text-left">
              <div className="tabular flex items-baseline justify-end gap-1 @lg:justify-start">
                <span className="text-[1.625rem] font-bold leading-none tracking-[-0.01em] text-ink">
                  {formatNumber(impact.value)}
                </span>
                <span className="text-[0.8125rem] font-medium text-muted-foreground">
                  {impact.unit}
                </span>
              </div>
              <div className="tabular mt-1 text-xs text-muted-foreground">
                {rangeText(impact)}
              </div>
            </div>

            <div className="col-span-2 @lg:col-span-1">
              <p className="text-sm text-ink">
                {equivalenceText(metric.kind, impact, equivalents)}
              </p>
              {running !== undefined && (
                <div className="mt-2">
                  <div
                    role="img"
                    aria-label={`${Math.round(running)}% from running the model, ${100 - Math.round(running)}% from building the hardware`}
                    className="flex h-1.5 overflow-hidden rounded-full bg-line"
                  >
                    <span className="bg-ink" style={{ width: `${running}%` }} />
                  </div>
                  <p className="tabular mt-1 text-xs text-muted-foreground">
                    {Math.round(running)}% running the model ·{" "}
                    {100 - Math.round(running)}% building the hardware
                  </p>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
