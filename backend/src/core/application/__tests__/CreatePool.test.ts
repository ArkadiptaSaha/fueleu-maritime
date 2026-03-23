import { CreatePool } from '../use-cases/CreatePool';
import { PoolRepository } from '../../ports/PoolRepository';
import { CreatePoolInput, PoolResult } from '../../domain/Pool';

const mockRepo: PoolRepository = {
  createPool: jest.fn().mockImplementation(async (input: any): Promise<PoolResult> => ({
    pool: { id: 'pool-1', year: input.year, createdAt: new Date() },
    members: input.members.map((m: any) => ({ poolId: 'pool-1', shipId: m.shipId, cbBefore: m.cbBefore, cbAfter: (m as any).cbAfter ?? m.cbBefore })),
    poolSum: input.members.reduce((s: number, m: any) => s + ((m as any).cbAfter ?? m.cbBefore), 0),
    valid: true,
  })),
  findById: jest.fn(),
  findMembersByPool: jest.fn(),
};

describe('CreatePool', () => {
  const useCase = new CreatePool(mockRepo);

  it('should reject pool with negative sum', async () => {
    const input: CreatePoolInput = {
      year: 2024,
      members: [
        { shipId: 'R001', cbBefore: -100 },
        { shipId: 'R002', cbBefore: -50 },
      ],
    };
    await expect(useCase.execute(input)).rejects.toThrow('Pool sum is negative');
  });

  it('should create pool with valid members', async () => {
    const input: CreatePoolInput = {
      year: 2024,
      members: [
        { shipId: 'R001', cbBefore: 100 },
        { shipId: 'R002', cbBefore: -50 },
      ],
    };
    const result = await useCase.execute(input);
    expect(result).toBeDefined();
  });
});
