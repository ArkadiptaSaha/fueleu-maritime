import { PoolRepository } from '../../ports/PoolRepository';
import { CreatePoolInput, PoolResult } from '../../domain/Pool';

export class CreatePool {
  constructor(private readonly poolRepo: PoolRepository) {}

  async execute(input: CreatePoolInput): Promise<PoolResult> {
    const poolSum = input.members.reduce((sum, m) => sum + m.cbBefore, 0);

    if (poolSum < 0) {
      throw new Error(`Pool sum is negative (${poolSum.toFixed(2)}). Pool is invalid under FuelEU rules.`);
    }

    // Greedy allocation: sort descending, transfer surplus to deficits
    const sorted = [...input.members].sort((a, b) => b.cbBefore - a.cbBefore);
    const allocated = this.greedyAllocate(sorted);

    // Validate individual constraints
    for (const m of allocated) {
      const orig = input.members.find(x => x.shipId === m.shipId)!;
      if (orig.cbBefore < 0 && m.cbAfter < orig.cbBefore) {
        throw new Error(`Deficit ship ${m.shipId} exits worse than it entered`);
      }
      if (orig.cbBefore >= 0 && m.cbAfter < 0) {
        throw new Error(`Surplus ship ${m.shipId} exits with negative CB`);
      }
    }

    return this.poolRepo.createPool({
      year: input.year,
      members: allocated.map(m => ({ shipId: m.shipId, cbBefore: m.cbBefore }))
    });
  }

  private greedyAllocate(members: { shipId: string; cbBefore: number }[]) {
    const result = members.map(m => ({ ...m, cbAfter: m.cbBefore }));
    for (let i = 0; i < result.length; i++) {
      for (let j = result.length - 1; j > i; j--) {
        if (result[i].cbAfter > 0 && result[j].cbAfter < 0) {
          const transfer = Math.min(result[i].cbAfter, -result[j].cbAfter);
          result[i].cbAfter -= transfer;
          result[j].cbAfter += transfer;
        }
      }
    }
    return result;
  }
}
