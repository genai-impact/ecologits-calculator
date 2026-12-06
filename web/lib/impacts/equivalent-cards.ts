/**
 * Equivalent-card content, ported from `src/ui/components/equivalents.py`.
 * Returns display strings so the React layer stays dumb.
 */

import type { FormattedImpact, ImpactKind } from "@/lib/impacts/format";
import {
  EQ_KPIS,
  formatAdpeEqIphone,
  formatEnergyEqElectricVehicle,
  formatEnergyEqElectricityProduction,
  formatGwpEqAirplaneParisNyc,
  formatGwpEqVehicle,
  formatWueEqDrops,
  formatWueEqPints,
  formatWueEqPools,
} from "@/lib/impacts/equivalences";
import { type Quantity } from "@/lib/impacts/units";

export type EquivalentCard = {
  title: string;
  value: string;
  unit: string;
  emoji: string;
  subtext: string;
};

export type EquivalentsMode = keyof typeof EQ_KPIS;

type Impacts = Record<ImpactKind, FormattedImpact>;

function quantity(impact: FormattedImpact): Quantity {
  return { value: impact.value, unit: impact.unit };
}

function integer(value: number): string {
  return Math.trunc(value).toLocaleString("en-US");
}

function energyCard(impacts: Impacts, how: EquivalentsMode): EquivalentCard {
  const type = EQ_KPIS[how].energy;
  if (type === "EPROD") {
    const production = formatEnergyEqElectricityProduction(quantity(impacts.energy));
    const nuclear = production.source === "nuclear";
    return {
      title: nuclear ? "Nuclear power plants" : "Wind turbines",
      value: integer(production.count),
      unit: "",
      emoji: nuclear ? "☢️" : "💨️",
      subtext: "yearly energy production",
    };
  }

  const distance = formatEnergyEqElectricVehicle(quantity(impacts.energy));
  return {
    title: "with an electric vehicle",
    value: formatOneDecimal(distance.value),
    unit: distance.unit,
    emoji: "🔋",
    subtext: "based on electricity consumption",
  };
}

function ghgCard(impacts: Impacts, how: EquivalentsMode): EquivalentCard {
  const type = EQ_KPIS[how].ghg;
  if (type === "PLANE") {
    return {
      title: "Paris ↔ NYC",
      value: integer(formatGwpEqAirplaneParisNyc(quantity(impacts.gwp))),
      unit: "",
      emoji: "✈️",
      subtext: "based on GHG emissions",
    };
  }

  const distance = formatGwpEqVehicle(quantity(impacts.gwp));
  return {
    title: "with a thermic vehicle",
    value: formatOneDecimal(distance.value),
    unit: distance.unit,
    emoji: "🏎️",
    subtext: "based on GHG emissions",
  };
}

function waterCard(impacts: Impacts, how: EquivalentsMode): EquivalentCard {
  const type = EQ_KPIS[how].wcf;
  if (type === "POOL") {
    return {
      title: "Olympic pools",
      value: integer(formatWueEqPools(quantity(impacts.wcf))),
      unit: "",
      emoji: "🏊🏼‍♂️",
      subtext: "based on water use",
    };
  }
  if (type === "PINTS") {
    return {
      title: "pints of content",
      value: integer(formatWueEqPints(quantity(impacts.wcf))),
      unit: "",
      emoji: "🍺",
      subtext: "based on water use",
    };
  }
  return {
    title: "Rain drops",
    value: integer(formatWueEqDrops(quantity(impacts.wcf))),
    unit: "",
    emoji: "💦",
    subtext: "based on water use",
  };
}

function adpeCard(impacts: Impacts): EquivalentCard {
  return {
    title: "Iphones",
    value: integer(formatAdpeEqIphone(quantity(impacts.adpe))),
    unit: "",
    emoji: "📱",
    subtext: "based on metals & minerals use",
  };
}

function formatOneDecimal(value: number): string {
  return value.toFixed(1);
}

export function buildEquivalentCards(
  impacts: Impacts,
  how: EquivalentsMode,
): EquivalentCard[] {
  const cards = [energyCard(impacts, how), ghgCard(impacts, how), waterCard(impacts, how)];
  if (how === "at_scale") {
    cards.push(adpeCard(impacts));
  }
  return cards;
}

export const EQUIVALENT_TITLES: Record<
  EquivalentsMode,
  { title: string; subtitle: string }
> = {
  at_scale: {
    title: "What if 1% of the planet does the same everyday for 1 year?",
    subtitle: "",
  },
  unit: {
    title: "Equivalents for the environment",
    subtitle: "Even if these equivalents might look small, it's all about the scale!",
  },
  company: {
    title: "Equivalents for the environment",
    subtitle: "",
  },
};
