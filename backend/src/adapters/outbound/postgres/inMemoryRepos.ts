import {
  Route,
  ComplianceBalance,
  BankEntry,
  Pool,
  PoolMember,
} from '../../core/domain/entities';
import {
  RouteRepository,
  ComplianceRepository,
  BankRepository,
  PoolRepository,
} from '../../core/ports/repositories';
import { v4 as uuid } from 'uuid';

// Seed data
const SEED_ROUTES: Route[] = [
  { id: uuid(), routeId: 'R001', vesselType: 'Container',   fuelType: 'HFO', year: 2024, ghgIntensity: 91.0, fuelConsumption: 5000, distance: 12000, totalEmissions: 4500, isBaseline: true },
  { id: uuid(), routeId: 'R002', vesselType: 'BulkCarrier', fuelType: 'LNG', year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500, totalEmissions: 4200, isBaseline: false },
  { id: uuid(), routeId: 'R003', vesselType: 'Tanker',      fuelType: 'MGO', year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500, totalEmissions: 4700, isBaseline: false },
  { id: uuid(), routeId: 'R004', vesselType: 'RoRo',        fuelType: 'HFO', year: 2025, ghgIntensity: 89.2, fuelConsumption: 4900, distance: 11800, totalEmissions: 4300, isBaseline: false },
  { id: uuid(), routeId: 'R005', vesselType: 'Container',   fuelType: 'LNG', year: 2025, ghgIntensity: 90.5, fuelConsumption: 4950, distance: 11900, totalEmissions: 4400, isBaseline: false },
];

export class InMemoryRouteRepository implements RouteRepository {
  private routes: Route[] = [...SEED_ROUTES];

  async findAll(): Promise<Route[]> { return [...this.routes]; }

  async findById(id: string): Promise<Route | null> {
    return this.routes.find((r) => r.id === id || r.routeId === id) ?? null;
  }

  async findBaseline(): Promise<Route | null> {
    return this.routes.find((r) => r.isBaseline) ?? null;
  }

  async setBaseline(id: string): Promise<Route> {
    this.routes = this.routes.map((r) => ({ ...r, isBaseline: false }));
    const route = this.routes.find((r) => r.id === id || r.routeId === id);
    if (!route) throw new Error(`Route ${id} not found`);
    route.isBaseline = true;
    return route;
  }
}

export class InMemoryComplianceRepository implements ComplianceRepository {
  private records: ComplianceBalance[] = [];

  async findByShipAndYear(shipId: string, year: number): Promise<ComplianceBalance | null> {
    return this.records.find((r) => r.shipId === shipId && r.year === year) ?? null;
  }

  async upsert(cb: ComplianceBalance): Promise<ComplianceBalance> {
    const idx = this.records.findIndex((r) => r.shipId === cb.shipId && r.year === cb.year);
    if (idx >= 0) { this.records[idx] = cb; } else { this.records.push(cb); }
    return cb;
  }
}

export class InMemoryBankRepository implements BankRepository {
  private entries: BankEntry[] = [];

  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    return this.entries.filter((e) => e.shipId === shipId && e.year === year);
  }

  async getTotalBanked(shipId: string, year: number): Promise<number> {
    return this.entries
      .filter((e) => e.shipId === shipId && e.year === year)
      .reduce((sum, e) => sum + e.amountGco2eq, 0);
  }

  async create(entry: Omit<BankEntry, 'id'>): Promise<BankEntry> {
    const newEntry = { ...entry, id: uuid() };
    this.entries.push(newEntry);
    return newEntry;
  }

  async applyAmount(shipId: string, year: number, amount: number): Promise<void> {
    let remaining = amount;
    for (const e of this.entries.filter((e) => e.shipId === shipId && e.year === year)) {
      if (remaining <= 0) break;
      const deduct = Math.min(e.amountGco2eq, remaining);
      e.amountGco2eq -= deduct;
      remaining -= deduct;
    }
    this.entries = this.entries.filter((e) => e.amountGco2eq > 0);
  }
}

export class InMemoryPoolRepository implements PoolRepository {
  private pools: Pool[] = [];

  async create(year: number, members: Omit<PoolMember, 'poolId'>[]): Promise<Pool> {
    const pool: Pool = {
      id: uuid(),
      year,
      createdAt: new Date(),
      members: [],
    };
    pool.members = members.map((m) => ({ ...m, poolId: pool.id }));
    this.pools.push(pool);
    return pool;
  }

  async findAll(): Promise<Pool[]> { return [...this.pools]; }
}
