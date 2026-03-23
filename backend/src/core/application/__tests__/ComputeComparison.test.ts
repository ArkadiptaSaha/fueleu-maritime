import { ComputeComparison } from '../use-cases/ComputeComparison';
import { TARGET_GHG_INTENSITY } from '../../domain/Compliance';

describe('ComputeComparison', () => {
  it('calculates percent diff correctly', () => {
    const diff = ComputeComparison.calculatePercentDiff(91.0, 88.0);
    expect(diff).toBeCloseTo(((88.0 / 91.0) - 1) * 100, 4);
  });

  it('marks route as compliant if below target', () => {
    expect(ComputeComparison.isCompliant(88.0)).toBe(true);
    expect(ComputeComparison.isCompliant(TARGET_GHG_INTENSITY)).toBe(true);
  });

  it('marks route as non-compliant if above target', () => {
    expect(ComputeComparison.isCompliant(91.0)).toBe(false);
    expect(ComputeComparison.isCompliant(93.5)).toBe(false);
  });
});
