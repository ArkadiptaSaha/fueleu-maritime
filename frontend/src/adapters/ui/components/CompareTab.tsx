import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts';
import { ApiClient } from '../../infrastructure/ApiClient';
import { ComparisonResult, TARGET_GHG } from '../../../core/domain/types';

const api = new ApiClient();

export function CompareTab() {
  const [data, setData] = useState<ComparisonResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getComparison()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const chartData = data.map(d => ({
    name: d.comparison.routeId,
    baseline: d.baseline.ghgIntensity,
    comparison: d.comparison.ghgIntensity,
    target: TARGET_GHG,
    compliant: d.compliant,
  }));

  if (loading) return <div className="flex items-center justify-center py-16 text-ocean-500"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-500 mr-3" />Loading comparison...</div>;
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>;
  if (!data.length) return <div className="text-center py-16 text-gray-400">Set a baseline route first in the Routes tab.</div>;

  return (
    <div className="space-y-6">
      <div className="bg-ocean-50 border border-ocean-200 rounded-xl p-4">
        <p className="text-sm text-ocean-800">
          <strong>Baseline:</strong> {data[0]?.baseline.routeId} ({data[0]?.baseline.vesselType}, {data[0]?.baseline.fuelType})
          — GHG Intensity: <strong>{data[0]?.baseline.ghgIntensity} gCO₂e/MJ</strong>
          &nbsp;|&nbsp;<strong>2025 Target:</strong> {TARGET_GHG} gCO₂e/MJ
        </p>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis domain={[85, 96]} tick={{ fontSize: 12 }} label={{ value: 'gCO₂e/MJ', angle: -90, position: 'insideLeft', fontSize: 11 }} />
          <Tooltip formatter={(v: number) => v.toFixed(4)} />
          <Legend />
          <ReferenceLine y={TARGET_GHG} stroke="#ef4444" strokeDasharray="6 3" label={{ value: 'Target', fill: '#ef4444', fontSize: 11 }} />
          <Bar dataKey="baseline" name="Baseline GHG" fill="#0369a1" radius={[4,4,0,0]} />
          <Bar dataKey="comparison" name="Route GHG" fill="#f97316" radius={[4,4,0,0]}
            cell={(_, idx) => <rect fill={chartData[idx]?.compliant ? '#16a34a' : '#ef4444'} />} />
        </BarChart>
      </ResponsiveContainer>

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-ocean-900 text-white">
            <tr>
              {['Route ID','Vessel','Fuel','Year','GHG (Baseline)','GHG (Route)','% Difference','Compliant'].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((d, i) => (
              <tr key={d.comparison.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 font-mono font-semibold text-ocean-700">{d.comparison.routeId}</td>
                <td className="px-4 py-3">{d.comparison.vesselType}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">{d.comparison.fuelType}</span></td>
                <td className="px-4 py-3">{d.comparison.year}</td>
                <td className="px-4 py-3">{d.baseline.ghgIntensity.toFixed(4)}</td>
                <td className="px-4 py-3">{d.comparison.ghgIntensity.toFixed(4)}</td>
                <td className={`px-4 py-3 font-medium ${d.percentDiff < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {d.percentDiff > 0 ? '+' : ''}{d.percentDiff.toFixed(2)}%
                </td>
                <td className="px-4 py-3 text-xl">{d.compliant ? '✅' : '❌'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
