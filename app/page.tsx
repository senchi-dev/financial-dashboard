"use client";

import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// ─── Mock data ────────────────────────────────────────────────────────────────

const PORTFOLIO = [
  { ticker: "AAPL", name: "Apple", shares: 15, price: 189.5, change: 1.24, changePercent: 0.66 },
  { ticker: "MSFT", name: "Microsoft", shares: 8, price: 415.2, change: -2.1, changePercent: -0.5 },
  { ticker: "NVDA", name: "NVIDIA", shares: 5, price: 880.0, change: 12.4, changePercent: 1.43 },
  { ticker: "AMZN", name: "Amazon", shares: 10, price: 185.3, change: 0.85, changePercent: 0.46 },
  { ticker: "GOOGL", name: "Alphabet", shares: 12, price: 175.6, change: -0.95, changePercent: -0.54 },
];

function generateHistory(base: number, days: number) {
  const data = [];
  let price = base * 0.85;
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    price = price * (1 + (Math.random() - 0.48) * 0.025);
    data.push({
      date: d.toLocaleDateString("fr-FR", { month: "short", day: "numeric" }),
      value: Math.round(price * 100) / 100,
    });
  }
  return data;
}

const TOTAL_VALUE = PORTFOLIO.reduce((s, h) => s + h.price * h.shares, 0);
const HISTORY = generateHistory(TOTAL_VALUE, 90);

const SECTOR_DATA = [
  { name: "Tech", value: 58 },
  { name: "Consumer", value: 17 },
  { name: "Comms", value: 15 },
  { name: "Other", value: 10 },
];

const MONTHLY_PNL = [
  { month: "Nov", pnl: 1200 },
  { month: "Déc", pnl: -430 },
  { month: "Jan", pnl: 2100 },
  { month: "Fév", pnl: 890 },
  { month: "Mar", pnl: -210 },
  { month: "Avr", pnl: 1540 },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [range, setRange] = useState<30 | 60 | 90>(90);

  const totalGain = PORTFOLIO.reduce((s, h) => s + h.change * h.shares, 0);
  const totalGainPct = (totalGain / (TOTAL_VALUE - totalGain)) * 100;
  const historySlice = HISTORY.slice(-range);
  const startVal = historySlice[0]?.value ?? TOTAL_VALUE;
  const periodReturn = ((TOTAL_VALUE - startVal) / startVal) * 100;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <span className="text-xs bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full font-medium border border-emerald-100">
          Live (Demo)
        </span>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Valeur totale", value: `$${TOTAL_VALUE.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, sub: `${periodReturn >= 0 ? "+" : ""}${periodReturn.toFixed(1)}% sur ${range}j`, pos: periodReturn >= 0 },
            { label: "P&L du jour", value: `${totalGain >= 0 ? "+" : ""}$${Math.abs(totalGain).toFixed(0)}`, sub: `${totalGainPct >= 0 ? "+" : ""}${totalGainPct.toFixed(2)}%`, pos: totalGain >= 0 },
            { label: "Positions", value: `${PORTFOLIO.length}`, sub: "actifs", pos: true },
            { label: "Best performer", value: "NVDA", sub: "+1.43% today", pos: true },
          ].map((c) => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{c.label}</p>
              <p className="text-2xl font-bold text-gray-900">{c.value}</p>
              <p className={`text-sm mt-1 font-medium ${c.pos ? "text-emerald-500" : "text-red-400"}`}>{c.sub}</p>
            </div>
          ))}
        </div>

        {/* Area chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Évolution du portefeuille</h2>
            <div className="flex gap-1">
              {([30, 60, 90] as const).map((r) => (
                <button key={r} onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${range === r ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                  {r}j
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={historySlice}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={Math.floor(range / 6)} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`$${Number(v).toLocaleString()}`, "Valeur"]} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Monthly P&L */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">P&L mensuel</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MONTHLY_PNL}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => [`$${Number(v)}`, "P&L"]} />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sector allocation */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Allocation sectorielle</h2>
            <div className="space-y-3 mt-2">
              {SECTOR_DATA.map((s) => (
                <div key={s.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{s.name}</span>
                    <span className="font-semibold text-gray-800">{s.value}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${s.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Holdings table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Positions</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Actif", "Prix", "Variation", "Quantité", "Valeur"].map((h, i) => (
                  <th key={h} className={`py-3 px-4 text-xs text-gray-400 uppercase tracking-wider ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PORTFOLIO.map((h) => {
                const pos = h.changePercent >= 0;
                return (
                  <tr key={h.ticker} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-mono font-semibold text-gray-800">{h.ticker}</span>
                      <span className="text-gray-400 text-sm ml-2">{h.name}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">${h.price.toFixed(2)}</td>
                    <td className={`py-3 px-4 text-right font-mono text-sm ${pos ? "text-emerald-500" : "text-red-400"}`}>
                      {pos ? "+" : ""}{h.changePercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right text-gray-500">{h.shares}</td>
                    <td className="py-3 px-4 text-right font-semibold">${(h.price * h.shares).toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
