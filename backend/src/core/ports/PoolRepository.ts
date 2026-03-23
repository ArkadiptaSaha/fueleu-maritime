import { Pool, PoolMember, CreatePoolInput, PoolResult } from '../domain/Pool';

export interface PoolRepository {
  createPool(input: CreatePoolInput): Promise<PoolResult>;
  findById(id: string): Promise<Pool | null>;
  findMembersByPool(poolId: string): Promise<PoolMember[]>;
}
