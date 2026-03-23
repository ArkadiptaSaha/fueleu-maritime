import { ApiPort } from '../../core/ports/ApiPort';
import { Route, ComparisonResult, ComplianceBalance, AdjustedCB, BankingResult, PoolResult } from '../../core/domain/types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'API error');
  return json.data ?? json;
}

export class ApiClient implements ApiPort {
  async getRoutes(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]> {
    const params = new URLSearchParams();
    if (filters?.vesselType) params.set('vesselType', filters.vesselType);
    if (filters?.fuelType)   params.set('fuelType', filters.fuelType);
    if (filters?.year)       params.set('year', String(filters.year));
    const q = params.toString();
    const json = await request<{ data: Route[] }>(`/routes${q ? `?${q}` : ''}`);
    return (json as any).data ?? json;
  }

  async setBaseline(routeId: string): Promise<Route> {
    return request<Route>(`/routes/${routeId}/baseline`, { method: 'POST' });
  }

  async getComparison(): Promise<ComparisonResult[]> {
    const json = await request<{ data: ComparisonResult[] }>('/routes/comparison');
    return (json as any).data ?? json;
  }

  async getComplianceCB(shipId: string, year: number): Promise<ComplianceBalance> {
    return request<ComplianceBalance>(`/compliance/cb?shipId=${shipId}&year=${year}`);
  }

  async getAdjustedCB(shipId: string, year: number): Promise<AdjustedCB> {
    return request<AdjustedCB>(`/compliance/adjusted-cb?shipId=${shipId}&year=${year}`);
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<BankingResult> {
    return request<BankingResult>('/banking/bank', { method: 'POST', body: JSON.stringify({ shipId, year, amount }) });
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<BankingResult> {
    return request<BankingResult>('/banking/apply', { method: 'POST', body: JSON.stringify({ shipId, year, amount }) });
  }

  async createPool(year: number, members: { shipId: string; cbBefore: number }[]): Promise<PoolResult> {
    return request<PoolResult>('/pools', { method: 'POST', body: JSON.stringify({ year, members }) });
  }
}
