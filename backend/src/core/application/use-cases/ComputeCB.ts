import { ComplianceRepository } from '../../ports/ComplianceRepository';
import { RouteRepository } from '../../ports/RouteRepository';
import { ComplianceBalance, computeComplianceBalance } from '../../domain/Compliance';

export interface ComputeCBInput {
  shipId: string;
  year: number;
}

export class ComputeCB {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly routeRepo: RouteRepository
  ) {}

  async execute(input: ComputeCBInput): Promise<ComplianceBalance> {
    const { shipId, year } = input;

    // Find route matching this ship/year
    const routes = await this.routeRepo.findAll({ year });
    const route = routes.find(r => r.routeId === shipId);

    if (!route) {
      // Return CB of 0 if no route found
      return this.complianceRepo.saveCB({ shipId, year, cbGco2eq: 0 });
    }

    const cbValue = computeComplianceBalance(route.ghgIntensity, route.fuelConsumption);

    return this.complianceRepo.saveCB({ shipId, year, cbGco2eq: cbValue });
  }
}
