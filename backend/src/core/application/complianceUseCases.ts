import { ComplianceBalance } from '../domain/entities';
import { computeComplianceBalance } from '../domain/formulas';
import {
  RouteRepository,
  ComplianceRepository,
  BankRepository,
} from '../ports/repositories';

export class ComputeCB {
  constructor(
    private readonly routeRepo: RouteRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(shipId: string, year: number): Promise<ComplianceBalance> {
    const routes = await this.routeRepo.findAll();
    const shipRoutes = routes.filter(
      (r) => r.routeId === shipId && r.year === year
    );

    if (shipRoutes.length === 0) {
      throw new Error(`No routes found for ship ${shipId} in year ${year}`);
    }

    // Aggregate CB across all routes for this ship/year
    const totalCb = shipRoutes.reduce((sum, route) => {
      return sum + computeComplianceBalance(route.ghgIntensity, route.fuelConsumption);
    }, 0);

    const cb: ComplianceBalance = { shipId, year, cbGco2eq: totalCb };
    return this.complianceRepo.upsert(cb);
  }
}

export class GetAdjustedCB {
  constructor(
    private readonly routeRepo: RouteRepository,
    private readonly complianceRepo: ComplianceRepository,
    private readonly bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number): Promise<ComplianceBalance & { bankedAmount: number; adjustedCb: number }> {
    const routes = await this.routeRepo.findAll();
    const shipRoutes = routes.filter(
      (r) => r.routeId === shipId && r.year === year
    );

    let cbGco2eq = 0;
    if (shipRoutes.length > 0) {
      cbGco2eq = shipRoutes.reduce((sum, route) => {
        return sum + computeComplianceBalance(route.ghgIntensity, route.fuelConsumption);
      }, 0);
    }

    const bankedAmount = await this.bankRepo.getTotalBanked(shipId, year);
    const adjustedCb = cbGco2eq + bankedAmount;

    return { shipId, year, cbGco2eq, bankedAmount, adjustedCb };
  }
}
