import React, { useState } from 'react';
import { ApiClient } from '../../infrastructure/ApiClient';
import { BankingResult } from '../../../core/domain/types';

const api = new ApiClient();
const SHIPS = ['R001','R002','R003','R004','R005'];

function KPICard({ label, value, unit = '', color = 'gray' }: { label: string; value: number | null; unit?: string; color?: string }) {
  const colors: Record<string, string> = { green: 'text-green-600 bg-green-50', red: 'text-red-600 bg-red-50', blue: 'text-ocean-700 bg-ocean-50', gray: 'text-gray-700 bg-gray-50' };
  return (
    <div className={`rounded-xl p-4 border ${colors[color] ?? colors.gray} border-gray-200`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-60">{label}</p>
      <p className="text-2xl font-bold mt-1">{value !== null ? value.toFixed(2) : '—'}<span className="text-sm font-normal ml-1">{unit}</span></p>
    </div>
  );
}

export function BankingTab() {
  const [shipId, setShipId] = useState('R001');
  const [year, setYear] = useState(2025);
  const [amount, setAmount] = useState('');
  const [cb, setCb] = useState<any>(null);
  const [result, setResult] = useState<BankingResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCB = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await api.getComplianceCB(shipId, year);
      setCb(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleBank = async () => {
    setError(''); setResult(null);
    try {
      const res = await api.bankSurplus(shipId, year, parseFloat(amount));
      setResult(res);
    } catch (e: any) { setError(e.message); }
  };

  const handleApply = async () => {
    setError(''); setResult(null);
    try {
      const res = await api.applyBanked(shipId, year, parseFloat(amount));
      setResult(res);
    } catch (e: any) { setError(e.message); }
  };

  const cbValue = cb?.cbGco2eq ?? null;
  const isPositive = cbValue !== null && cbValue > 0;

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>FuelEU Article 20 – Banking:</strong> Ships with surplus Compliance Balance (CB) may bank it for future use. Banked CB can be applied to cover deficits in later compliance periods.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Ship ID</label>
          <select value={shipId} onChange={e => setShipId(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ocean-400">
            {SHIPS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Year</label>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ocean-400">
            <option>2024</option><option>2025</option>
          </select>
        </div>
        <div className="flex items-end">
          <button onClick={loadCB} disabled={loading} className="w-full px-4 py-2 bg-ocean-600 text-white rounded-lg hover:bg-ocean-700 transition-colors text-sm font-semibold disabled:opacity-50">
            {loading ? 'Computing...' : '📊 Compute CB'}
          </button>
        </div>
      </div>

      {cb && (
        <div className="grid grid-cols-3 gap-4">
          <KPICard label="Compliance Balance" value={cbValue} unit="gCO₂e" color={isPositive ? 'green' : 'red'} />
          <KPICard label="Status" value={null} color={isPositive ? 'green' : 'red'} />
          <KPICard label="Ship / Year" value={null} />
        </div>
      )}

      {cb && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h3 className="font-semibold text-gray-800">Banking Actions</h3>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Amount (gCO₂e)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 500000"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ocean-400" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleBank} disabled={!isPositive || !amount}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-40 transition-colors text-sm font-semibold">
              🏦 Bank Surplus
            </button>
            <button onClick={handleApply} disabled={!amount}
              className="flex-1 px-4 py-2 bg-fuel-500 text-white rounded-lg hover:bg-fuel-600 disabled:opacity-40 transition-colors text-sm font-semibold">
              ↩️ Apply Banked
            </button>
          </div>
          {!isPositive && cb && <p className="text-xs text-red-500">⚠️ Cannot bank: CB is not positive ({cbValue?.toFixed(2)})</p>}
        </div>
      )}

      {result && (
        <div className="grid grid-cols-3 gap-4">
          <KPICard label="CB Before" value={result.cbBefore} unit="gCO₂e" color="blue" />
          <KPICard label="Amount Applied" value={result.applied} unit="gCO₂e" color="green" />
          <KPICard label="CB After" value={result.cbAfter} unit="gCO₂e" color={result.cbAfter >= 0 ? 'green' : 'red'} />
        </div>
      )}

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
    </div>
  );
}
