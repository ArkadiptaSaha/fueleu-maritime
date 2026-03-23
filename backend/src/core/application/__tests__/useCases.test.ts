import {
  computeComplianceBalance,
  computePercentDiff,
  isCompliant,
  computeEnergyInScope,
} from '../../domain/formulas';
import { CreatePool } from '../poolingUseCases';
import { Pool, PoolMember } from '../../domain/entities';
import { PoolRepository } from '../../ports/repositories';

// ─── Formula Tests ────────────────────────────────────────────────────────────

describe('computeEnergyInScope', () => {
  it('computes energy correctly', () => {
    expect(computeEnergyInScope(5000)).toBe(205_000_000);
  });
});

describe('computeComplianceBalance', () => {
  it('returns positive CB for compliant vessel (GHG below target)', () => {
    const cb = computeComplianceBalance(88.0, 4800);
    // (89.3368 - 88.0) * (4800 * 41000) = 1.3368 * 196800000
    expect(cb).toBeCloseTo(1.3368 * 196_800_000, 0);
  });

  it('returns negative CB for non-compliant vessel (GHG above target)', () => {
    const cb = computeComplianceBalance(93.5, 5100);
    expect(cb).toBeLessThan(0);
  });

  it('returns zero when GHG equals target exactly', () => {
    const cb = computeComplianceBalance(89.3368, 5000);
    expect(cb).toBeCloseTo(0, 1);
  });
});

describe('computePercentDiff', () => {
  it('returns 0 when baseline is 0', () => {
    expect(computePercentDiff(0, 88)).toBe(0);
  });

  it('returns negative when comparison is lower', () => {
    const diff = computePercentDiff(91.0, 88.0);
    expect(diff).toBeLessThan(0);
  });

  it('returns positive when comparison is higher', () => {
    const diff = computePercentDiff(88.0, 93.5);
    expect(diff).toBeGreaterThan(0);
  });
});

describe('isCompliant', () => {
  it('is compliant at or below target', () => {
    expect(isCompliant(89.3368)).toBe(true);
    expect(isCompliant(88.0)).toBe(true);
  });

  it('is not compliant above target', () => {
    expect(isCompliant(91.0)).toBe(false);
    expect(isCompliant(93.5)).toBe(false);
  });
});

// ─── Pooling Use Case Tests ────────────────────────────────────────────────────

const makeMockPoolRepo = (): PoolRepository => ({
  create: async (year, members): Promise<Pool> => ({
    id: 'pool-1',
    year,
    createdAt: new Date(),
    members: members.map((m) => ({ ...m, poolId: 'pool-1' })),
  }),
  findAll: async () => [],
});

describe('CreatePool', () => {
  it('creates a valid pool with greedy allocation', async () => {
    const repo = makeMockPoolRepo();
    const useCase = new CreatePool(repo);

    const pool = await useCase.execute(2025, [
      { shipId: 'S001', cbBefore: 500 },
      { shipId: 'S002', cbBefore: -200 },
    ]);

    const s001 = pool.members.find((m) => m.shipId === 'S001')!;
    const s002 = pool.members.find((m) => m.shipId === 'S002')!;

    expect(s002.cbAfter).toBeGreaterThanOrEqual(0);
    expect(s001.cbAfter).toBeGreaterThanOrEqual(0);
  });

  it('rejects pool where total CB < 0', async () => {
    const repo = makeMockPoolRepo();
    const useCase = new CreatePool(repo);

    await expect(
      useCase.execute(2025, [
        { shipId: 'S001', cbBefore: -300 },
        { shipId: 'S002', cbBefore: -200 },
      ])
    ).rejects.toThrow('Pool invalid');
  });

  it('rejects if surplus ship exits negative', async () => {
    const repo: PoolRepository = {
      create: async (year, members): Promise<Pool> => ({
        id: 'p1',
        year,
        createdAt: new Date(),
        members: members.map((m) => ({ ...m, poolId: 'p1' })),
      }),
      findAll: async () => [],
    };
    const useCase = new CreatePool(repo);

    // Surplus 100, but deficit is 500 — surplus exits negative → should throw
    await expect(
      useCase.execute(2025, [
        { shipId: 'SA', cbBefore: 100 },
        { shipId: 'SB', cbBefore: -500 },
      ])
    ).rejects.toThrow();
  });
});
