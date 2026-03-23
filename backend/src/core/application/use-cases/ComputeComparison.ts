import { RouteRepository } from '../../ports/RouteRepository';
import { ComparisonResult } from '../../domain/Route';
import { TARGET_GHG_INTENSITY } from '../../domain/Compliance';

export class ComputeComparison {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(): Promise<ComparisonResult[]> {
    return this.routeRepo.getComparison();
  }

  static calculatePercentDiff(baseline: number, comparison: number): number {
    return ((comparison / baseline) - 1) * 100;
  }

  static isCompliant(ghgIntensity: number): boolean {
    return ghgIntensity <= TARGET_GHG_INTENSITY;
  }
}
