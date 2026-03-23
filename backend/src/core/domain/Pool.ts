export interface Pool {
  id: string;
  year: number;
  createdAt: Date;
}

export interface PoolMember {
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface CreatePoolInput {
  year: number;
  members: { shipId: string; cbBefore: number }[];
}

export interface PoolResult {
  pool: Pool;
  members: PoolMember[];
  poolSum: number;
  valid: boolean;
}
