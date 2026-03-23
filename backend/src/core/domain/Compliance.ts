export const TARGET_GHG_INTENSITY = 89.3368; // gCO2e/MJ (2025 target, 2% below 91.16)
export const ENERGY_CONVERSION_FACTOR = 41000; // MJ per tonne of fuel

export interface ComplianceBalance {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number;   // positive = surplus, negative = deficit
  computedAt: Date;
}

export interface AdjustedComplianceBalance extends ComplianceBalance {
  bankedAmount: number;
  adjustedCb: number;
}

export function computeEnergyInScope(fuelConsumption: number): number {
  return fuelConsumption * ENERGY_CONVERSION_FACTOR;
}

export function computeComplianceBalance(
  actualGhgIntensity: number,
  fuelConsumption: number,
  target: number = TARGET_GHG_INTENSITY
): number {
  const energyInScope = computeEnergyInScope(fuelConsumption);
  return (target - actualGhgIntensity) * energyInScope;
}
