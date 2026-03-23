import { BankingRepository } from '../../ports/BankingRepository';
import { ComplianceRepository } from '../../ports/ComplianceRepository';
import { BankingResult } from '../../domain/Banking';

export interface BankSurplusInput {
  shipId: string;
  year: number;
  amount: number;
}

export class BankSurplus {
  constructor(
    private readonly bankingRepo: BankingRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(input: BankSurplusInput): Promise<BankingResult> {
    const { shipId, year, amount } = input;

    const cb = await this.complianceRepo.getAdjustedCB(shipId, year);
    const cbBefore = cb?.adjustedCb ?? 0;

    if (cbBefore <= 0) {
      throw new Error(`Ship ${shipId} has no surplus CB to bank (CB: ${cbBefore})`);
    }
    if (amount <= 0) {
      throw new Error('Amount to bank must be positive');
    }
    if (amount > cbBefore) {
      throw new Error(`Cannot bank more than available surplus (${cbBefore})`);
    }

    await this.bankingRepo.bankSurplus(shipId, year, amount);
    const cbAfter = cbBefore - amount;

    return { cbBefore, applied: amount, cbAfter };
  }
}
