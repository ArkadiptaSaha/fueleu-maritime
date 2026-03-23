import { BankingRepository } from '../../ports/BankingRepository';
import { ComplianceRepository } from '../../ports/ComplianceRepository';
import { BankingResult } from '../../domain/Banking';

export interface ApplyBankedInput {
  shipId: string;
  year: number;
  amount: number;
}

export class ApplyBanked {
  constructor(
    private readonly bankingRepo: BankingRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(input: ApplyBankedInput): Promise<BankingResult> {
    const { shipId, year, amount } = input;

    const totalBanked = await this.bankingRepo.getTotalBanked(shipId, year);
    const cb = await this.complianceRepo.getAdjustedCB(shipId, year);
    const cbBefore = cb?.adjustedCb ?? 0;

    if (amount <= 0) throw new Error('Amount must be positive');
    if (amount > totalBanked) {
      throw new Error(`Cannot apply more than banked amount (${totalBanked})`);
    }

    await this.bankingRepo.applyBanked(shipId, year, amount);
    const cbAfter = cbBefore + amount;

    return { cbBefore, applied: amount, cbAfter };
  }
}
