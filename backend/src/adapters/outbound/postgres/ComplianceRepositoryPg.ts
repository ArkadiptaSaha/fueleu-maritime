import { Pool } from 'pg';
import { ComplianceBalance, AdjustedComplianceBalance } from '../../../core/domain/Compliance';
import { ComplianceRepository } from '../../../core/ports/ComplianceRepository';

export class ComplianceRepositoryPg implements ComplianceRepository {
  constructor(private readonly db: Pool) {}

  async findCB(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const { rows } = await this.db.query(
      'SELECT * FROM ship_compliance WHERE ship_id=$1 AND year=$2 ORDER BY computed_at DESC LIMIT 1',
      [shipId, year]
    );
    if (!rows[0]) return null;
    return { id: rows[0].id, shipId: rows[0].ship_id, year: rows[0].year, cbGco2eq: parseFloat(rows[0].cb_gco2eq), computedAt: rows[0].computed_at };
  }

  async saveCB(cb: Omit<ComplianceBalance, 'id' | 'computedAt'>): Promise<ComplianceBalance> {
    const { rows } = await this.db.query(
      'INSERT INTO ship_compliance (ship_id, year, cb_gco2eq) VALUES ($1,$2,$3) RETURNING *',
      [cb.shipId, cb.year, cb.cbGco2eq]
    );
    return { id: rows[0].id, shipId: rows[0].ship_id, year: rows[0].year, cbGco2eq: parseFloat(rows[0].cb_gco2eq), computedAt: rows[0].computed_at };
  }

  async getAdjustedCB(shipId: string, year: number): Promise<AdjustedComplianceBalance | null> {
    const cb = await this.findCB(shipId, year);
    if (!cb) return null;
    const { rows } = await this.db.query(
      'SELECT COALESCE(SUM(amount_gco2eq),0) as banked FROM bank_entries WHERE ship_id=$1 AND year=$2 AND applied=FALSE',
      [shipId, year]
    );
    const banked = parseFloat(rows[0].banked);
    return { ...cb, bankedAmount: banked, adjustedCb: cb.cbGco2eq + banked };
  }
}
