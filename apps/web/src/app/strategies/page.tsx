'use client';

import { useEffect, useMemo, useState } from 'react';
import { getJSON, postJSON } from '@/lib/api';
import { getToken, clearToken } from '@/lib/token';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

type Strategy = {
  id: string;
  name: string;
  symbol: string;
  method: 'LUMP_SUM'|'DCA';
  startDate: string;
  endDate: string;
  contribution: number;
  frequency?: 'WEEKLY'|'MONTHLY'|null;
};

type BacktestPoint = { date: string; value: number; shares: number };
type BacktestResult = {
  finalValue: number;
  returnsPct: number;
  totalInvested: number;
  equityCurve: BacktestPoint[];
};

export default function StrategiesPage() {
  const token = getToken();
  const [items, setItems] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string|null>(null);

  // form
  const [name, setName] = useState('AAPL LumpSum 2022');
  const [symbol, setSymbol] = useState('AAPL');
  const [method, setMethod] = useState<'LUMP_SUM'|'DCA'>('LUMP_SUM');
  const [startDate, setStartDate] = useState('2022-01-03');
  const [endDate, setEndDate] = useState('2022-12-30');
  const [contribution, setContribution] = useState(1000);

  // backtest
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bt, setBt] = useState<BacktestResult | null>(null);
  const chartData = useMemo(() =>
    bt?.equityCurve.map(p => ({ date: p.date, value: Number(p.value.toFixed(2)) })) ?? [], [bt]);

  useEffect(() => {
    if (!token) { window.location.href = '/'; return; }
    (async () => {
      try {
        setLoading(true);
        const res = await getJSON<Strategy[]>('/strategies', token);
        setItems(res);
      } catch (e: any) {
        setErr(e.message ?? 'Failed');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  async function createStrategy() {
    try {
      setErr(null);
      const payload = { name, symbol, method, startDate, endDate, contribution };
      const s = await postJSON<Strategy>('/strategies', payload, token!);
      setItems([s, ...items]);
    } catch (e: any) {
      setErr(e.message ?? 'Failed to create');
    }
  }

  async function runBacktest(id: string) {
    try {
      setSelectedId(id);
      setErr(null);
      const res = await postJSON<BacktestResult>(`/backtest/${id}`, {}, token!);
      setBt(res);
    } catch (e: any) {
      setErr(e.message ?? 'Backtest failed');
      setBt(null);
    }
  }

  return (
    <main className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Strategies</h1>
        <button className="text-sm underline" onClick={()=>{ clearToken(); window.location.href='/' }}>Log out</button>
      </div>

      {/* Create form */}
      <section className="mt-4 p-4 border rounded space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input className="border rounded p-2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
          <input className="border rounded p-2" placeholder="Symbol" value={symbol} onChange={e=>setSymbol(e.target.value)} />
          <select className="border rounded p-2" value={method} onChange={e=>setMethod(e.target.value as any)}>
            <option value="LUMP_SUM">Lump Sum</option>
            <option value="DCA">DCA (monthly)</option>
          </select>
          <input className="border rounded p-2" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
          <input className="border rounded p-2" type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
          <input className="border rounded p-2" type="number" min={1} value={contribution} onChange={e=>setContribution(Number(e.target.value))} />
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-2 bg-black text-white rounded" onClick={createStrategy}>Create</button>
          {err && <div className="text-red-600 text-sm">{err}</div>}
        </div>
      </section>

      {/* List */}
      <section className="mt-6">
        {loading ? <div>Loading…</div> : (
          <div className="space-y-2">
            {items.map(s => (
              <div key={s.id} className="p-3 border rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-gray-600">{s.symbol} • {s.method} • {s.startDate.slice(0,10)} → {s.endDate.slice(0,10)} • ${s.contribution}</div>
                </div>
                <button className="px-3 py-1 border rounded" onClick={()=>runBacktest(s.id)}>
                  Backtest
                </button>
              </div>
            ))}
            {items.length === 0 && <div className="text-gray-600 text-sm">No strategies yet.</div>}
          </div>
        )}
      </section>

      {/* Chart */}
      {bt && (
        <section className="mt-8 p-4 border rounded">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Backtest</h2>
            <div className="text-sm text-gray-700">
              Invested ${bt.totalInvested.toFixed(2)} → Final ${bt.finalValue.toFixed(2)} ({bt.returnsPct.toFixed(2)}%)
            </div>
          </div>
          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" hide />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </main>
  );
}
