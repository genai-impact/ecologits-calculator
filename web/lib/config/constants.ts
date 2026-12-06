/**
 * Domain constants, ported from `src/config/constants.py`.
 *
 * pint quantities are gone; each constant is a bare number and its unit is in
 * the property name or the doc comment.
 */

export const TIME_HORIZONS = {
  Daily: 1,
  Weekly: 5,
  Monthly: 22,
  Yearly: 260,
} as const;

export type TimeHorizon = keyof typeof TIME_HORIZONS;

export const ENERGY_ACTIVITY = {
  /** kJ per km, running at 10 km/h with a 70 kg person. */
  RUNNING_ENERGY_EQ: 294,
  /** kJ per km, walking at 3 km/h with a 70 kg person. */
  WALKING_ENERGY_EQ: 196,
} as const;

export const TRANSPORTATION = {
  /** kWh per km driven by an electric vehicle. */
  EV_ENERGY_EQ: 0.17,
  /** gCO2eq per km driven by a thermic vehicle. */
  THERMIC_VEHICLE_GHG_EQ: 142,
  /** kgCO2eq for one passenger, Paris–NYC round trip. */
  AIRPLANE_PARIS_NYC_GWP_EQ: 177_000,
} as const;

export const MEDIA_CONSUMPTION = {
  /** Hours of video streaming per kgCO2eq. */
  STREAMING_GWP_EQ: 15.6,
} as const;

export const GLOBAL_STATS = {
  ONE_PERCENT_WORLD_POPULATION: 80_000_000,
  DAYS_IN_YEAR: 365,
} as const;

export const ELECTRICITY_PRODUCTION = {
  /** TWh produced yearly by a 900 MW nuclear plant. */
  YEARLY_NUCLEAR_ENERGY_EQ: 6,
  /** GWh produced yearly by a 2 MW wind turbine. */
  YEARLY_WIND_ENERGY_EQ: 4.2,
} as const;

export const ELECTRICITY_CONSUMPTION = {
  /** TWh, yearly electricity consumption of Ireland. */
  YEARLY_IRELAND_ELECTRICITY_CONSUMPTION: 33,
  IRELAND_POPULATION_MILLION: 5,
} as const;

export const ENVIRONMENTAL_UNITS = {
  /** gSbeq, ADPe of building one NVIDIA H100 80GB. */
  NVIDIA_H100: 8.95,
  /** L, an Olympic-size swimming pool. */
  OLYMPIC_POOL: 2_500_000,
  /** mL, one water drop. */
  WATER_DROP: 0.05,
  /** L, one beer pint. */
  BEER_PINT: 0.5,
  /** gSbeq, one iPhone. */
  IPHONE: 2,
} as const;

/** Electricity mix criterion keys and their display labels. */
export const CRITERIA = {
  gwp: "GHG Emission (kg CO2 eq)",
  adpe: "Abiotic Resources (kg Sb eq)",
  pe: "Primary Energy (MJ)",
  wue: "Water Usage Effectiveness (L/kWh)",
} as const;

export type Criterion = keyof typeof CRITERIA;
