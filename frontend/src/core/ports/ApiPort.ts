import { Route, ComparisonResult, ComplianceBalance, AdjustedCB, BankingResult, PoolResult } from '../domain/types';

export interface ApiPort {
  // Routes
  getRoutes(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(): Promise<ComparisonResult[]>;
  // Compliance
  getComplianceCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<AdjustedCB>;
  // Banking
  bankSurplus(shipId: string, year: number, amount: number): Promise<BankingResult>;
  applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult>;
  // Pooling
  createPool(year: number, members: { shipId: string; cbBefore: number }[]): Promise<PoolResult>;
}
