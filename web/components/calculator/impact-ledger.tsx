import type { ReactNode } from "react";

import { ENVIRONMENTAL_UNITS } from "@/lib/config/constants";
import {
  type FormattedImpact,
  type FormattedImpacts,
  type ImpactKind,
  formatNumber,
} from "@/lib/impacts/format";
import type { EquivalentCard } from "@/lib/impacts/equivalent-cards";
import { barGeometry } from "@/lib/impacts/ledger";
import { convert } from "@/lib/impacts/units";

type Scale = "one" | "you" | "planet";

type Metric = {
  kind: ImpactKind;
  name: string;
  description: string;
  color: string;
};

const METRICS: Metric[] = [
  {
    kind: "energy",
    name: "Electricity",
    description: "Energy used by the servers",
    color: "var(--c-elec)",
  },
  {
    kind: "gwp",
    name: "Carbon footprint",
    description: "Greenhouse gases, in CO₂ equivalent",
    color: "var(--c-carbon)",
  },
  {
    kind: "wcf",
    name: "Water",
    description: "Used to cool data centers and produce power",
    color: "var(--c-water)",
  },
  {
    kind: "adpe",
    name: "Metals & minerals",
    description: "Resource depletion, in antimony equivalent",
    color: "var(--c-min)",
  },
];

const ICONS: Record<ImpactKind, ReactNode> = {
  energy: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  gwp: (
    <path d="M6.5 19h10a4.5 4.5 0 0 0 .6-8.96A6 6 0 0 0 5.8 9.6 4.75 4.75 0 0 0 6.5 19z" />
  ),
  wcf: <path d="M12 3s-6 7-6 11.2a6 6 0 0 0 12 0C18 10 12 3 12 3z" />,
  adpe: (
    <>
      <path d="M12 3l7.5 4.2v9.6L12 21l-7.5-4.2V7.2z" />
      <path d="M4.5 7.2 12 11.4l7.5-4.2M12 11.4V21" />
    </>
  ),
  pe: null,
};

const CARD_INDEX: Partial<Record<ImpactKind, number>> = {
  energy: 0,
  gwp: 1,
  wcf: 2,
};

function rangeText(impact: FormattedImpact): string {
  if (impact.min === undefined || impact.max === undefined) {
    return "No published range";
  }
  return `Range ${formatNumber(impact.min)}–${formatNumber(impact.max)} ${
    impact.unit
  }`;
}

function equivalenceText(
  kind: ImpactKind,
  impact: FormattedImpact,
  cards: EquivalentCard[],
  scale: Scale,
): string {
  if (kind === "adpe") {
    if (scale === "planet") {
      const card = cards[3];
      return card ? `The metals in ${card.value} smartphones` : "";
    }
    const grams = convert(impact.value, impact.unit, "gSbeq");
    const ratio = grams / ENVIRONMENTAL_UNITS.IPHONE;
    if (ratio >= 1) {
      return `The metals in ${formatNumber(ratio)} smartphones`;
    }
    return `1/${Math.round(1 / ratio).toLocaleString(
      "en-US",
    )} of the metals in a smartphone`;
  }

  const card = cards[CARD_INDEX[kind] ?? -1];
  if (!card) {
    return "";
  }
  const amount = `${card.value}${card.unit ? ` ${card.unit}` : ""}`;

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
  return card.title === "Olympic pools"
    ? `Enough to fill ${amount} Olympic swimming pools`
    : `About ${amount} rain drops`;
}

type ImpactLedgerProps = {
  impacts: FormattedImpacts;
  equivalents: EquivalentCard[];
  scale: Scale;
};

export function ImpactLedger({
  impacts,
  equivalents,
  scale,
}: ImpactLedgerProps) {
  return (
    <div className="mt-6 border-t border-ink">
      {METRICS.map((metric) => {
        const impact = impacts[metric.kind];
        const band = barGeometry(impact);
        return (
          <div
            key={metric.kind}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-line py-5 @3xl:grid-cols-[190px_200px_minmax(0,1fr)] @3xl:gap-6"
          >
            <div className="flex items-start gap-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
                style={{ color: metric.color }}
              >
                {ICONS[metric.kind]}
              </svg>
              <div>
                <b className="block text-[0.9375rem] font-semibold text-ink">
                  {metric.name}
                </b>
                <span className="mt-0.5 block text-[0.75rem] leading-snug text-muted-foreground">
                  {metric.description}
                </span>
              </div>
            </div>

            <div className="text-right @3xl:text-left">
              <div className="flex items-baseline justify-end gap-1 @3xl:justify-start">
                <span className="text-[2rem] font-semibold leading-none tracking-[-0.02em] text-ink">
                  {formatNumber(impact.value)}
                </span>
                <small className="text-[0.9375rem] font-medium text-muted-foreground">
                  {impact.unit}
                </small>
              </div>
              <div className="mt-1.5 text-[0.75rem] text-muted-foreground">
                {rangeText(impact)}
              </div>
            </div>

            <div className="col-span-2 @3xl:col-span-1">
              <p className="text-[0.9375rem] font-medium text-ink">
                {equivalenceText(metric.kind, impact, equivalents, scale)}
              </p>
              <div
                aria-hidden="true"
                className="relative mt-3 h-1.5 rounded-full bg-soft"
              >
                <div
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: `${band.left}%`,
                    width: `${band.width}%`,
                    background: `color-mix(in srgb, ${metric.color} 38%, transparent)`,
                  }}
                />
                <div
                  className="absolute top-1/2 size-[13px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg"
                  style={{
                    left: `${band.dot}%`,
                    background: metric.color,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
