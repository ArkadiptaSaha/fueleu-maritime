import React, { useEffect, useState } from 'react';
import { ApiClient } from '../../infrastructure/ApiClient';
import { Route, TARGET_GHG } from '../../../core/domain/types';

const api = new ApiClient();

export function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ vesselType: '', fuelType: '', year: '' });
  const [baselineMsg, setBaselineMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getRoutes({
        vesselType: filters.vesselType || undefined,
        fuelType: filters.fuelType || undefined,
        year: filters.year ? parseInt(filters.year) : undefined,
      });
      setRoutes(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters]);

  const handleSetBaseline = async (routeId: string) => {
    try {
      await api.setBaseline(routeId);
      setBaselineMsg(`✅ Route ${routeId} set as baseline`);
      load();
      setTimeout(() => setBaselineMsg(''), 3000);
    } catch (e: any) { setError(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {(['Container','BulkCarrier','Tanker','RoRo'] as const).map(v => (
          <button key={v}
            onClick={() => setFilters(f => ({ ...f, vesselType: f.vesselType === v ? '' : v }))}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${filters.vesselType === v ? 'bg-ocean-600 text-white' : 'bg-ocean-100 text-ocean-700 hover:bg-ocean-200'}`}>
            {v}
          </button>
        ))}
        {(['HFO','LNG','MGO'] as const).map(f => (
          <button key={f}
            onClick={() => setFilters(fi => ({ ...fi, fuelType: fi.fuelType === f ? '' : f }))}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${filters.fuelType === f ? 'bg-fuel-500 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'}`}>
            {f}
          </button>
        ))}
        {['2024','2025'].map(y => (
          <button key={y}
            onClick={() => setFilters(f => ({ ...f, year: f.year === y ? '' : y }))}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${filters.year === y ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {y}
          </button>
        ))}
        {(filters.vesselType || filters.fuelType || filters.year) && (
          <button onClick={() => setFilters({ vesselType:'', fuelType:'', year:'' })} className="px-3 py-1 rounded-full text-sm text-red-600 hover:bg-red-50">✕ Clear</button>
        )}
      </div>

      {baselineMsg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">{baselineMsg}</div>}
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-ocean-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-500 mr-3" />
          Loading routes...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-ocean-900 text-white">
              <tr>
                {['Route ID','Vessel Type','Fuel Type','Year','GHG Intensity','Fuel Consumption','Distance','Total Emissions','Baseline','Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {routes.map((r, i) => (
                <tr key={r.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-ocean-50 transition-colors`}>
                  <td className="px-4 py-3 font-mono font-semibold text-ocean-700">{r.routeId}</td>
                  <td className="px-4 py-3">{r.vesselType}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs font-medium">{r.fuelType}</span></td>
                  <td className="px-4 py-3">{r.year}</td>
                  <td className={`px-4 py-3 font-medium ${r.ghgIntensity <= TARGET_GHG ? 'text-green-600' : 'text-red-600'}`}>{r.ghgIntensity.toFixed(2)}</td>
                  <td className="px-4 py-3">{r.fuelConsumption.toLocaleString()} t</td>
                  <td className="px-4 py-3">{r.distance.toLocaleString()} km</td>
                  <td className="px-4 py-3">{r.totalEmissions.toLocaleString()} t</td>
                  <td className="px-4 py-3">{r.isBaseline ? <span className="px-2 py-0.5 bg-ocean-100 text-ocean-700 rounded text-xs font-bold">BASELINE</span> : '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleSetBaseline(r.routeId)}
                      className="px-3 py-1 bg-ocean-600 text-white text-xs rounded-lg hover:bg-ocean-700 transition-colors">
                      Set Baseline
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-gray-400">Target: {TARGET_GHG} gCO₂e/MJ (2% below 91.16 — FuelEU 2025)</p>
    </div>
  );
}
