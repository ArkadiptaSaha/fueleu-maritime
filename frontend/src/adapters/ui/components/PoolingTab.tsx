import React, { useState } from 'react';
import { ApiClient } from '../../infrastructure/ApiClient';
import { PoolResult } from '../../../core/domain/types';

const api = new ApiClient();
const ALL_SHIPS = ['R001','R002','R003','R004','R005'];

export function PoolingTab() {
  const [year, setYear] = useState(2025);
  const [members, setMembers] = useState<{ shipId: string; cbBefore: number }[]>([
    { shipId: 'R001', cbBefore: 0 },
    { shipId: 'R002', cbBefore: 0 },
  ]);
  const [result, setResult] = useState<PoolResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const poolSum = members.reduce((s, m) => s + (m.cbBefore || 0), 0);
  const isValid = poolSum >= 0 && members.length >= 2;

  const addMember = () => {
    const used = members.map(m => m.shipId);
    const next = ALL_SHIPS.find(s => !used.includes(s));
    if (next) setMembers(prev => [...prev, { shipId: next, cbBefore: 0 }]);
  };

  const removeMember = (idx: number) => setMembers(prev => prev.filter((_, i) => i !== idx));

  const updateMember = (idx: number, field: 'shipId' | 'cbBefore', value: string) => {
    setMembers(prev => prev.map((m, i) => i === idx ? { ...m, [field]: field === 'cbBefore' ? parseFloat(value) || 0 : value } : m));
  };

  const handleCreate = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await api.createPool(year, members);
      setResult(res);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-sm text-purple-800">
        <strong>FuelEU Article 21 – Pooling:</strong> Ships may form compliance pools. The pool is valid only if the sum of all adjusted CBs ≥ 0. Surplus ships cannot exit with negative CB; deficit ships cannot exit worse than they entered.
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Compliance Year</label>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400">
            <option>2024</option><option>2025</option>
          </select>
        </div>
        <div className="flex items-end">
          <div className={`w-full rounded-xl p-3 text-center font-bold text-lg border-2 ${poolSum >= 0 ? 'bg-green-50 border-green-400 text-green-700' : 'bg-red-50 border-red-400 text-red-700'}`}>
            Pool Sum: {poolSum.toFixed(2)} gCO₂e {poolSum >= 0 ? '✅' : '❌'}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Pool Members</h3>
          <button onClick={addMember} disabled={members.length >= 5}
            className="px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 disabled:opacity-40 transition-colors">
            + Add Ship
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {members.map((m, i) => {
            const used = members.filter((_, j) => j !== i).map(x => x.shipId);
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                <select value={m.shipId} onChange={e => updateMember(i, 'shipId', e.target.value)}
                  className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-purple-400">
                  {ALL_SHIPS.filter(s => !used.includes(s) || s === m.shipId).map(s => <option key={s}>{s}</option>)}
                </select>
                <div className="flex items-center gap-2 flex-1">
                  <label className="text-xs text-gray-500 whitespace-nowrap">CB Before:</label>
                  <input type="number" value={m.cbBefore} onChange={e => updateMember(i, 'cbBefore', e.target.value)}
                    className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${m.cbBefore >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {m.cbBefore >= 0 ? 'Surplus' : 'Deficit'}
                </span>
                <button onClick={() => removeMember(i)} disabled={members.length <= 2}
                  className="text-red-400 hover:text-red-600 disabled:opacity-30 text-lg leading-none">✕</button>
              </div>
            );
          })}
        </div>
      </div>

      {!isValid && poolSum < 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
          ⚠️ Pool sum is negative ({poolSum.toFixed(2)} gCO₂e). Add more surplus ships or adjust CBs to make this pool valid.
        </div>
      )}

      <button onClick={handleCreate} disabled={!isValid || loading}
        className="w-full py-3 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 disabled:opacity-40 transition-colors">
        {loading ? 'Creating Pool...' : '🌊 Create Compliance Pool'}
      </button>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

      {result && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-purple-600 text-white">
            <h3 className="font-semibold">Pool Created ✅ — ID: {result.pool.id.slice(0, 8)}...</h3>
            <p className="text-xs text-purple-200 mt-0.5">Year: {result.pool.year} | Pool Sum (after allocation): {result.poolSum.toFixed(2)} gCO₂e</p>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Ship ID','CB Before','CB After','Change','Status'].map(h => (
                  <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {result.members.map(m => {
                const change = m.cbAfter - m.cbBefore;
                return (
                  <tr key={m.shipId} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-mono font-semibold text-purple-700">{m.shipId}</td>
                    <td className={`px-4 py-2 font-medium ${m.cbBefore >= 0 ? 'text-green-600' : 'text-red-600'}`}>{m.cbBefore.toFixed(2)}</td>
                    <td className={`px-4 py-2 font-medium ${m.cbAfter >= 0 ? 'text-green-600' : 'text-red-600'}`}>{m.cbAfter.toFixed(2)}</td>
                    <td className={`px-4 py-2 text-sm ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>{change >= 0 ? '+' : ''}{change.toFixed(2)}</td>
                    <td className="px-4 py-2">{m.cbAfter >= 0 ? '✅ Compliant' : '❌ Deficit'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
