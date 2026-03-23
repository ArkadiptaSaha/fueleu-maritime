import { Route, ComparisonResult } from '../domain/entities';
import { computePercentDiff, isCompliant } from '../domain/formulas';
import { RouteRepository } from '../ports/repositories';

export class GetAllRoutes {
  constructor(private readonly repo: RouteRepository) {}

  async execute(): Promise<Route[]> {
    return this.repo.findAll();
  }
}

export class SetBaseline {
  constructor(private readonly repo: RouteRepository) {}

  async execute(id: string): Promise<Route> {
    const route = await this.repo.findById(id);
    if (!route) throw new Error(`Route ${id} not found`);
    return this.repo.setBaseline(id);
  }
}

export class GetComparison {
  constructor(private readonly repo: RouteRepository) {}

  async execute(): Promise<ComparisonResult[]> {
    const baseline = await this.repo.findBaseline();
    if (!baseline) throw new Error('No baseline route set');

    const all = await this.repo.findAll();
    const others = all.filter((r) => !r.isBaseline);

    return others.map((r) => ({
      routeId: r.routeId,
      vesselType: r.vesselType,
      fuelType: r.fuelType,
      year: r.year,
      baselineGhg: baseline.ghgIntensity,
      comparisonGhg: r.ghgIntensity,
      percentDiff: computePercentDiff(baseline.ghgIntensity, r.ghgIntensity),
      compliant: isCompliant(r.ghgIntensity),
    }));
  }
}
