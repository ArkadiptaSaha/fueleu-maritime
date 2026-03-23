import { Pool as PgPool } from 'pg';
import { Pool, PoolMember, CreatePoolInput, PoolResult } from '../../../core/domain/Pool';
import { PoolRepository } from '../../../core/ports/PoolRepository';

export class PoolRepositoryPg implements PoolRepository {
  constructor(private readonly db: PgPool) {}

  async createPool(input: CreatePoolInput & { members: { shipId: string; cbBefore: number; cbAfter?: number }[] }): Promise<PoolResult> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      const { rows: [pool] } = await client.query(
        'INSERT INTO pools (year) VALUES ($1) RETURNING *',
        [input.year]
      );
      const members: PoolMember[] = [];
      for (const m of input.members) {
        const cbAfter = (m as any).cbAfter ?? m.cbBefore;
        await client.query(
          'INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after) VALUES ($1,$2,$3,$4)',
          [pool.id, m.shipId, m.cbBefore, cbAfter]
        );
        members.push({ poolId: pool.id, shipId: m.shipId, cbBefore: m.cbBefore, cbAfter });
      }
      await client.query('COMMIT');
      const poolSum = members.reduce((s, m) => s + m.cbAfter, 0);
      return { pool: { id: pool.id, year: pool.year, createdAt: pool.created_at }, members, poolSum, valid: poolSum >= 0 };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<Pool | null> {
    const { rows } = await this.db.query('SELECT * FROM pools WHERE id=$1', [id]);
    return rows[0] ? { id: rows[0].id, year: rows[0].year, createdAt: rows[0].created_at } : null;
  }

  async findMembersByPool(poolId: string): Promise<PoolMember[]> {
    const { rows } = await this.db.query('SELECT * FROM pool_members WHERE pool_id=$1', [poolId]);
    return rows.map(r => ({ poolId: r.pool_id, shipId: r.ship_id, cbBefore: parseFloat(r.cb_before), cbAfter: parseFloat(r.cb_after) }));
  }
}
