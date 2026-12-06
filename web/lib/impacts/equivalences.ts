/**
 * Environmental equivalences, ported from `src/core/equivalences.py`.
 * Every constant is kept verbatim; see `lib/config/constants.ts`.
 */

import {
  ELECTRICITY_CONSUMPTION,
  ELECTRICITY_PRODUCTION,
  ENERGY_ACTIVITY,
  ENVIRONMENTAL_UNITS,
  GLOBAL_STATS,
  MEDIA_CONSUMPTION,
  TRANSPORTATION,
} from "@/lib/config/constants";

import { type Quantity, convert } from "./units";

export type PhysicalActivity = "running" | "walking";
export type EnergyProduction = "nuclear" | "wind";

export type EquivalentType =
  | "EV"
  | "SPORT"
  | "EPROD"
  | "ECONS"
  | "STREAMING"
  | "PLANE"
  | "THERMIC_VEHICLE"
  | "NVIDIA"
  | "POOL"
  | "DROP"
  | "IPHONE"
  | "PINTS";

type EquivalentKpi = {
  help: string;
  energy: EquivalentType;
  ghg: EquivalentType;
  wcf: EquivalentType;
  adpe: EquivalentType;
};

export const EQ_KPIS: Record<"at_scale" | "unit" | "company", EquivalentKpi> = {
  at_scale: {
    help: "1% of 8 billion people x 365 days",
    energy: "EPROD",
    ghg: "PLANE",
    wcf: "POOL",
    adpe: "IPHONE",
  },
  unit: {
    help: "Unit equivalents only for the selected usage",
    energy: "EV",
    ghg: "THERMIC_VEHICLE",
    wcf: "DROP",
    adpe: "IPHONE",
  },
  company: {
    help: "Unit equivalents only for the selected usage",
    energy: "EV",
    ghg: "THERMIC_VEHICLE",
    wcf: "PINTS",
    adpe: "IPHONE",
  },
};

export function formatEnergyEqPhysicalActivity(energy: Quantity): {
  activity: PhysicalActivity;
  distance: Quantity;
} {
  const energyKj = convert(energy.value, energy.unit, "kJ");
  const runningEq = energyKj / ENERGY_ACTIVITY.RUNNING_ENERGY_EQ;
  if (runningEq > 1) {
    return { activity: "running", distance: { value: runningEq, unit: "km" } };
  }

  const walkingEq = energyKj / ENERGY_ACTIVITY.WALKING_ENERGY_EQ;
  if (walkingEq < 1) {
    return {
      activity: "walking",
      distance: { value: convert(walkingEq, "km", "m"), unit: "m" },
    };
  }
  return { activity: "walking", distance: { value: walkingEq, unit: "km" } };
}

export function formatEnergyEqElectricVehicle(energy: Quantity): Quantity {
  const energyKwh = convert(energy.value, energy.unit, "kWh");
  const evEq = energyKwh / TRANSPORTATION.EV_ENERGY_EQ;
  if (evEq < 1) {
    return { value: convert(evEq, "km", "m"), unit: "m" };
  }
  return { value: evEq, unit: "km" };
}

export function formatGwpEqStreaming(gwp: Quantity): Quantity {
  const gwpKg = convert(gwp.value, gwp.unit, "kgCO2eq");
  const streamingEq = gwpKg * MEDIA_CONSUMPTION.STREAMING_GWP_EQ;
  if (streamingEq < 1) {
    const minutes = convert(streamingEq, "h", "min");
    if (minutes < 1) {
      return { value: convert(minutes, "min", "s"), unit: "s" };
    }
    return { value: minutes, unit: "min" };
  }
  return { value: streamingEq, unit: "h" };
}

export function formatGwpEqVehicle(gwp: Quantity): Quantity {
  const gwpG = convert(gwp.value, gwp.unit, "gCO2eq");
  const vehicleEq = gwpG / TRANSPORTATION.THERMIC_VEHICLE_GHG_EQ;
  if (vehicleEq < 1) {
    return { value: convert(vehicleEq, "km", "m"), unit: "m" };
  }
  return { value: vehicleEq, unit: "km" };
}

export function formatEnergyEqElectricityProduction(energy: Quantity): {
  source: EnergyProduction;
  count: number;
} {
  const atScale =
    energy.value *
    GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION *
    GLOBAL_STATS.DAYS_IN_YEAR;
  const terawattHours = convert(atScale, energy.unit, "TWh");
  if (terawattHours > ELECTRICITY_PRODUCTION.YEARLY_NUCLEAR_ENERGY_EQ) {
    return {
      source: "nuclear",
      count: terawattHours / ELECTRICITY_PRODUCTION.YEARLY_NUCLEAR_ENERGY_EQ,
    };
  }
  const gigawattHours = convert(terawattHours, "TWh", "GWh");
  return {
    source: "wind",
    count: gigawattHours / ELECTRICITY_PRODUCTION.YEARLY_WIND_ENERGY_EQ,
  };
}

export function formatEnergyEqElectricityConsumptionIreland(
  energy: Quantity,
): number {
  const atScale =
    energy.value *
    GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION *
    GLOBAL_STATS.DAYS_IN_YEAR;
  return (
    convert(atScale, energy.unit, "TWh") /
    ELECTRICITY_CONSUMPTION.YEARLY_IRELAND_ELECTRICITY_CONSUMPTION
  );
}

export function formatGwpEqAirplaneParisNyc(gwp: Quantity): number {
  const atScale =
    gwp.value * GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION * GLOBAL_STATS.DAYS_IN_YEAR;
  return (
    convert(atScale, gwp.unit, "kgCO2eq") /
    TRANSPORTATION.AIRPLANE_PARIS_NYC_GWP_EQ
  );
}

export function formatAdpeEqNvidia(adpe: Quantity): number {
  const atScale =
    adpe.value * GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION * GLOBAL_STATS.DAYS_IN_YEAR;
  return convert(atScale, adpe.unit, "gSbeq") / ENVIRONMENTAL_UNITS.NVIDIA_H100;
}

export function formatAdpeEqIphone(adpe: Quantity): number {
  const atScale =
    adpe.value * GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION * GLOBAL_STATS.DAYS_IN_YEAR;
  return convert(atScale, adpe.unit, "gSbeq") / ENVIRONMENTAL_UNITS.IPHONE;
}

export function formatWueEqPools(wcf: Quantity): number {
  const atScale =
    wcf.value * GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION * GLOBAL_STATS.DAYS_IN_YEAR;
  return convert(atScale, wcf.unit, "L") / ENVIRONMENTAL_UNITS.OLYMPIC_POOL;
}

export function formatWueEqDrops(wcf: Quantity): number {
  return convert(wcf.value, wcf.unit, "mL") / ENVIRONMENTAL_UNITS.WATER_DROP;
}

export function formatWueEqPints(wcf: Quantity): number {
  return convert(wcf.value, wcf.unit, "L") / ENVIRONMENTAL_UNITS.BEER_PINT;
}
