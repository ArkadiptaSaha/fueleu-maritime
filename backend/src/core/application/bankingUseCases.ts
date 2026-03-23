import { BankEntry } from '../domain/entities';
import { computeComplianceBalance } from '../domain/formulas';
import { RouteRepository, BankRepository } from '../ports/repositories';

export class BankSurplus {
  constructor(
    private readonly routeRepo: RouteRepository,
    private readonly bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number): Promise<{ banked: number; entry: BankEntry }> {
    const routes = await this.routeRepo.findAll();
    const shipRoutes = routes.filter(
      (r) => r.routeId === shipId && r.year === year
    );

    if (shipRoutes.length === 0) {
      throw new Error(`No routes for ship ${shipId} year ${year}`);
    }

    const totalCb = shipRoutes.reduce(
      (sum, r) => sum + computeComplianceBalance(r.ghgIntensity, r.fuelConsumption),
      0
    );

    if (totalCb <= 0) {
      throw new Error(`Cannot bank: CB is ${totalCb.toFixed(2)} (deficit or zero)`);
    }

    const entry = await this.bankRepo.create({ shipId, year, amountGco2eq: totalCb });
    return { banked: totalCb, entry };
  }
}

export class ApplyBanked {
  constructor(private readonly bankRepo: BankRepository) {}

  async execute(
    shipId: string,
    year: number,
    amount: number
  ): Promise<{ applied: number; remaining: number }> {
    if (amount <= 0) throw new Error('Amount must be positive');

    const available = await this.bankRepo.getTotalBanked(shipId, year);
    if (amount > available) {
      throw new Error(
        `Cannot apply ${amount}: only ${available.toFixed(2)} banked`
      );
    }

    await this.bankRepo.applyAmount(shipId, year, amount);
    return { applied: amount, remaining: available - amount };
  }
}

export class GetBankRecords {
  constructor(private readonly bankRepo: BankRepository) {}

  async execute(shipId: string, year: number): Promise<{ records: BankEntry[]; total: number }> {
    const records = await this.bankRepo.findByShipAndYear(shipId, year);
    const total = await this.bankRepo.getTotalBanked(shipId, year);
    return { records, total };
  }
}
