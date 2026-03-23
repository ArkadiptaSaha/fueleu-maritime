import React, { useState } from 'react';
import { RoutesTab } from './RoutesTab';
import { CompareTab } from './CompareTab';
import { BankingTab } from './BankingTab';
import { PoolingTab } from './PoolingTab';

type Tab = 'routes' | 'compare' | 'banking' | 'pooling';

const TABS: { id: Tab; label: string; icon: string; desc: string }[] = [
  { id: 'routes',  label: 'Routes',  icon: '🚢', desc: 'All vessel routes & GHG data' },
  { id: 'compare', label: 'Compare', icon: '📊', desc: 'Baseline vs compliance target' },
  { id: 'banking', label: 'Banking', icon: '🏦', desc: 'Article 20 — Bank surplus CB' },
  { id: 'pooling', label: 'Pooling', icon: '🌊', desc: 'Article 21 — Pool compliance' },
];

export function Dashboard() {
  const [active, setActive] = useState<Tab>('routes');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-ocean-900 to-slate-800">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <div className="text-3xl">⚓</div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">FuelEU Maritime</h1>
            <p className="text-xs text-ocean-300">Compliance Dashboard — EU Regulation 2023/1805</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="px-3 py-1 bg-green-500/20 border border-green-500/40 text-green-400 text-xs rounded-full font-medium">
              ● Live
            </span>
            <span className="text-xs text-gray-400">Target: 89.3368 gCO₂e/MJ</span>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <div className="grid grid-cols-4 gap-3">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActive(tab.id)}
              className={`text-left p-4 rounded-xl border transition-all ${
                active === tab.id
                  ? 'bg-white border-white/20 shadow-xl shadow-black/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{tab.icon}</span>
                <span className={`font-semibold text-sm ${active === tab.id ? 'text-ocean-900' : 'text-white'}`}>{tab.label}</span>
              </div>
              <p className={`text-xs ${active === tab.id ? 'text-gray-500' : 'text-gray-400'}`}>{tab.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-white rounded-2xl shadow-2xl p-6 min-h-[500px]">
          <div className="mb-5 pb-4 border-b border-gray-100 flex items-center gap-2">
            <span className="text-xl">{TABS.find(t => t.id === active)?.icon}</span>
            <h2 className="text-lg font-bold text-gray-900">{TABS.find(t => t.id === active)?.label}</h2>
            <span className="text-sm text-gray-400 ml-1">— {TABS.find(t => t.id === active)?.desc}</span>
          </div>

          {active === 'routes'  && <RoutesTab />}
          {active === 'compare' && <CompareTab />}
          {active === 'banking' && <BankingTab />}
          {active === 'pooling' && <PoolingTab />}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-gray-500">
        FuelEU Maritime Compliance Platform · EU Reg. 2023/1805 · Annex IV, Articles 20–21
      </footer>
    </div>
  );
}
