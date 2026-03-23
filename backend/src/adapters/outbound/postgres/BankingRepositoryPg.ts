import { Pool } from 'pg';
import { BankEntry } from '../../../core/domain/Banking';
import { BankingRepository } from '../../../core/ports/BankingRepository';

export class BankingRepositoryPg implements BankingRepository {
  constructor(private readonly db: Pool) {}

  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    const { rows } = await this.db.query(
      'SELECT * FROM bank_entries WHERE ship_id=$1 AND year=$2 ORDER BY created_at DESC',
      [shipId, year]
    );
    return rows.map(r => ({ id: r.id, shipId: r.ship_id, year: r.year, amountGco2eq: parseFloat(r.amount_gco2eq), createdAt: r.created_at }));
  }

  async getTotalBanked(shipId: string, year: number): Promise<number> {
    const { rows } = await this.db.query(
      'SELECT COALESCE(SUM(amount_gco2eq),0) as total FROM bank_entries WHERE ship_id=$1 AND year=$2 AND applied=FALSE',
      [shipId, year]
    );
    return parseFloat(rows[0].total);
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<BankEntry> {
    const { rows } = await this.db.query(
      'INSERT INTO bank_entries (ship_id, year, amount_gco2eq) VALUES ($1,$2,$3) RETURNING *',
      [shipId, year, amount]
    );
    return { id: rows[0].id, shipId: rows[0].ship_id, year: rows[0].year, amountGco2eq: parseFloat(rows[0].amount_gco2eq), createdAt: rows[0].created_at };
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<number> {
    // Mark oldest entries as applied up to amount
    const entries = await this.findByShipAndYear(shipId, year);
    let remaining = amount;
    for (const entry of entries) {
      if (remaining <= 0) break;
      if (entry.amountGco2eq <= remaining) {
        await this.db.query('UPDATE bank_entries SET applied=TRUE WHERE id=$1', [entry.id]);
        remaining -= entry.amountGco2eq;
      }
    }
    return remaining;
  }
}
