import { TARGET_GHG_INTENSITY_2025, ENERGY_CONVERSION_MJ_PER_TONNE } from './entities';

/**
 * Energy in scope (MJ) = fuelConsumption (t) × 41,000 MJ/t
 */
export function computeEnergyInScope(fuelConsumptionTonnes: number): number {
  return fuelConsumptionTonnes * ENERGY_CONVERSION_MJ_PER_TONNE;
}

/**
 * Compliance Balance = (Target − Actual GHG) × Energy in scope
 * Positive = Surplus, Negative = Deficit
 */
export function computeComplianceBalance(
  actualGhgIntensity: number,
  fuelConsumptionTonnes: number
): number {
  const energyInScope = computeEnergyInScope(fuelConsumptionTonnes);
  return (TARGET_GHG_INTENSITY_2025 - actualGhgIntensity) * energyInScope;
}

/**
 * Percent difference between comparison and baseline GHG intensity
 * percentDiff = ((comparison / baseline) − 1) × 100
 */
export function computePercentDiff(baselineGhg: number, comparisonGhg: number): number {
  if (baselineGhg === 0) return 0;
  return ((comparisonGhg / baselineGhg) - 1) * 100;
}

/**
 * A route is compliant if its GHG intensity is at or below the target
 */
export function isCompliant(ghgIntensity: number): boolean {
  return ghgIntensity <= TARGET_GHG_INTENSITY_2025;
}
