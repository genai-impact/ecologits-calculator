/**
 * Static unit registry, replacing pint (`src/core/units.py`).
 *
 * Every unit belongs to a family and carries its factor to the family's base
 * unit. Conversions are plain multiplications; there is no parser.
 */

export const UNITS = {
  mWh: { family: "energy", factor: 1e-6 },
  Wh: { family: "energy", factor: 1e-3 },
  kWh: { family: "energy", factor: 1 },
  MWh: { family: "energy", factor: 1e3 },
  GWh: { family: "energy", factor: 1e6 },
  TWh: { family: "energy", factor: 1e9 },

  mgCO2eq: { family: "gwp", factor: 1e-6 },
  gCO2eq: { family: "gwp", factor: 1e-3 },
  kgCO2eq: { family: "gwp", factor: 1 },
  tCO2eq: { family: "gwp", factor: 1e3 },

  µgSbeq: { family: "adpe", factor: 1e-9 },
  mgSbeq: { family: "adpe", factor: 1e-6 },
  gSbeq: { family: "adpe", factor: 1e-3 },
  kgSbeq: { family: "adpe", factor: 1 },
  tSbeq: { family: "adpe", factor: 1e3 },

  kJ: { family: "energy", factor: 1 / 3600 },
  MJ: { family: "energy", factor: 1 / 3.6 },
  GJ: { family: "energy", factor: 1000 / 3.6 },

  mL: { family: "wcf", factor: 1e-3 },
  L: { family: "wcf", factor: 1 },
  kL: { family: "wcf", factor: 1e3 },

  m: { family: "distance", factor: 1 },
  km: { family: "distance", factor: 1e3 },

  s: { family: "duration", factor: 1 },
  min: { family: "duration", factor: 60 },
  h: { family: "duration", factor: 3600 },
} as const;

export type Unit = keyof typeof UNITS;
export type UnitFamily = (typeof UNITS)[Unit]["family"];

/** Base unit of each family, used to compare magnitudes across units. */
export const BASE_UNITS: Record<UnitFamily, Unit> = {
  energy: "kWh",
  gwp: "kgCO2eq",
  adpe: "kgSbeq",
  wcf: "L",
  distance: "m",
  duration: "s",
};

export type Quantity = {
  value: number;
  unit: Unit;
};

export function quantity(value: number, unit: Unit): Quantity {
  return { value, unit };
}

/** Convert a value between two units of the same family. */
export function convert(value: number, from: Unit, to: Unit): number {
  if (from === to) {
    return value;
  }
  if (UNITS[from].family !== UNITS[to].family) {
    throw new Error(`Cannot convert ${from} to ${to}: different unit families`);
  }
  return (value * UNITS[from].factor) / UNITS[to].factor;
}

/** Convert a quantity to the given unit, keeping the numeric value exact. */
export function toUnit(value: Quantity, unit: Unit): Quantity {
  return { value: convert(value.value, value.unit, unit), unit };
}

/** Numeric value of a quantity expressed in the given unit. */
export function inUnit(value: Quantity, unit: Unit): number {
  return convert(value.value, value.unit, unit);
}

/** Numeric value of a quantity in its family's base unit. */
export function baseMagnitude(value: number, unit: Unit): number {
  return convert(value, unit, BASE_UNITS[UNITS[unit].family]);
}
