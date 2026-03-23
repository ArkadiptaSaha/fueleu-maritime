import { Pool } from 'pg';
import { Route, ComparisonResult, VesselType, FuelType } from '../../../core/domain/Route';
import { RouteRepository } from '../../../core/ports/RouteRepository';
import { TARGET_GHG_INTENSITY } from '../../../core/domain/Compliance';
import { ComputeComparison } from '../../../core/application/use-cases/ComputeComparison';

function mapRow(row: any): Route {
  return {
    id: row.id,
    routeId: row.route_id,
    vesselType: row.vessel_type as VesselType,
    fuelType: row.fuel_type as FuelType,
    year: row.year,
    ghgIntensity: parseFloat(row.ghg_intensity),
    fuelConsumption: parseFloat(row.fuel_consumption),
    distance: parseFloat(row.distance),
    totalEmissions: parseFloat(row.total_emissions),
    isBaseline: row.is_baseline,
    createdAt: row.created_at,
  };
}

export class RouteRepositoryPg implements RouteRepository {
  constructor(private readonly db: Pool) {}

  async findAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]> {
    let query = 'SELECT * FROM routes WHERE 1=1';
    const params: any[] = [];
    let idx = 1;
    if (filters?.vesselType) { query += ` AND vessel_type = $${idx++}`; params.push(filters.vesselType); }
    if (filters?.fuelType)   { query += ` AND fuel_type = $${idx++}`;   params.push(filters.fuelType); }
    if (filters?.year)       { query += ` AND year = $${idx++}`;         params.push(filters.year); }
    query += ' ORDER BY created_at ASC';
    const { rows } = await this.db.query(query, params);
    return rows.map(mapRow);
  }

  async findById(id: string): Promise<Route | null> {
    const { rows } = await this.db.query('SELECT * FROM routes WHERE id = $1', [id]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const { rows } = await this.db.query('SELECT * FROM routes WHERE route_id = $1', [routeId]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const { rows } = await this.db.query('SELECT * FROM routes WHERE is_baseline = TRUE LIMIT 1');
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async setBaseline(routeId: string): Promise<Route> {
    await this.db.query('UPDATE routes SET is_baseline = FALSE');
    const { rows } = await this.db.query(
      'UPDATE routes SET is_baseline = TRUE WHERE route_id = $1 RETURNING *',
      [routeId]
    );
    if (!rows[0]) throw new Error(`Route ${routeId} not found`);
    return mapRow(rows[0]);
  }

  async getComparison(): Promise<ComparisonResult[]> {
    const baseline = await this.findBaseline();
    if (!baseline) return [];
    const others = await this.findAll();
    return others
      .filter(r => r.routeId !== baseline.routeId)
      .map(r => ({
        baseline,
        comparison: r,
        percentDiff: ComputeComparison.calculatePercentDiff(baseline.ghgIntensity, r.ghgIntensity),
        compliant: ComputeComparison.isCompliant(r.ghgIntensity),
      }));
  }
}
