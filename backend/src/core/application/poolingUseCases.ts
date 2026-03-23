import { Pool, PoolMember } from '../domain/entities';
import { PoolRepository } from '../ports/repositories';

export interface PoolMemberInput {
  shipId: string;
  cbBefore: number;
}

export class CreatePool {
  constructor(private readonly poolRepo: PoolRepository) {}

  async execute(year: number, memberInputs: PoolMemberInput[]): Promise<Pool> {
    // Validate: sum of CBs must be >= 0
    const totalCb = memberInputs.reduce((sum, m) => sum + m.cbBefore, 0);
    if (totalCb < 0) {
      throw new Error(
        `Pool invalid: total CB is ${totalCb.toFixed(2)} (must be ≥ 0)`
      );
    }

    // Greedy allocation: sort desc, transfer surplus to deficits
    const sorted = [...memberInputs].sort((a, b) => b.cbBefore - a.cbBefore);
    const cbAfterMap: Record<string, number> = {};
    sorted.forEach((m) => (cbAfterMap[m.shipId] = m.cbBefore));

    let i = 0; // surplus pointer (front)
    let j = sorted.length - 1; // deficit pointer (back)

    while (i < j) {
      const surplusShip = sorted[i];
      const deficitShip = sorted[j];
      const surplus = cbAfterMap[surplusShip.shipId];
      const deficit = cbAfterMap[deficitShip.shipId];

      if (surplus <= 0) break; // no more surplus
      if (deficit >= 0) { j--; continue; } // no more deficits

      const transfer = Math.min(surplus, Math.abs(deficit));
      cbAfterMap[surplusShip.shipId] -= transfer;
      cbAfterMap[deficitShip.shipId] += transfer;

      if (cbAfterMap[deficitShip.shipId] >= 0) j--;
      if (cbAfterMap[surplusShip.shipId] <= 0) i++;
    }

    // Validate post-allocation rules
    for (const m of memberInputs) {
      const after = cbAfterMap[m.shipId];
      if (m.cbBefore < 0 && after < m.cbBefore) {
        throw new Error(
          `Pool invalid: deficit ship ${m.shipId} exits worse (${after} < ${m.cbBefore})`
        );
      }
      if (m.cbBefore > 0 && after < 0) {
        throw new Error(
          `Pool invalid: surplus ship ${m.shipId} exits negative (${after})`
        );
      }
    }

    const members: Omit<PoolMember, 'poolId'>[] = memberInputs.map((m) => ({
      shipId: m.shipId,
      cbBefore: m.cbBefore,
      cbAfter: cbAfterMap[m.shipId],
    }));

    return this.poolRepo.create(year, members);
  }
}
