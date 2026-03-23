import { computeComplianceBalance, TARGET_GHG_INTENSITY, computeEnergyInScope } from '../../domain/Compliance';

describe('ComputeCB - Domain Logic', () => {
  it('should compute positive CB for compliant ship (LNG, 88.0)', () => {
    const cb = computeComplianceBalance(88.0, 4800);
    const energy = computeEnergyInScope(4800);
    expect(energy).toBe(4800 * 41000);
    expect(cb).toBeGreaterThan(0); // 89.3368 - 88.0 = surplus
    expect(cb).toBeCloseTo((89.3368 - 88.0) * 4800 * 41000, 0);
  });

  it('should compute negative CB for non-compliant ship (HFO, 91.0)', () => {
    const cb = computeComplianceBalance(91.0, 5000);
    expect(cb).toBeLessThan(0); // 89.3368 - 91.0 = deficit
  });

  it('should compute near-zero CB for borderline ship', () => {
    const cb = computeComplianceBalance(TARGET_GHG_INTENSITY, 5000);
    expect(cb).toBeCloseTo(0, 4);
  });

  it('energy in scope = fuelConsumption * 41000', () => {
    expect(computeEnergyInScope(5000)).toBe(205_000_000);
  });
});
