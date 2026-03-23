import { ComplianceBalance, AdjustedComplianceBalance } from '../domain/Compliance';

export interface ComplianceRepository {
  findCB(shipId: string, year: number): Promise<ComplianceBalance | null>;
  saveCB(cb: Omit<ComplianceBalance, 'id' | 'computedAt'>): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<AdjustedComplianceBalance | null>;
}
