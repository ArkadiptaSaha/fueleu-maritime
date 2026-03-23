import {
  Route,
  ComplianceBalance,
  BankEntry,
  Pool,
  PoolMember,
} from '../domain/entities';

export interface RouteRepository {
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  findBaseline(): Promise<Route | null>;
  setBaseline(id: string): Promise<Route>;
}

export interface ComplianceRepository {
  findByShipAndYear(shipId: string, year: number): Promise<ComplianceBalance | null>;
  upsert(cb: ComplianceBalance): Promise<ComplianceBalance>;
}

export interface BankRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  getTotalBanked(shipId: string, year: number): Promise<number>;
  create(entry: Omit<BankEntry, 'id'>): Promise<BankEntry>;
  applyAmount(shipId: string, year: number, amount: number): Promise<void>;
}

export interface PoolRepository {
  create(year: number, members: Omit<PoolMember, 'poolId'>[]): Promise<Pool>;
  findAll(): Promise<Pool[]>;
}
