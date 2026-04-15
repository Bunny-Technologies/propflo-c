'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatINR } from '@/utils/format-currency';

interface MonthlyData {
  month: string;
  billed: number;
  collected: number;
  efficiency: number;
}

interface ProjectOption { id: string; name: string; }

export default function CollectionEfficiencyPage() {
  const [monthly, setMonthly] = useState<MonthlyData[]>([]);
  const [summary, setSummary] = useState({ totalBilled: 0, totalCollected: 0, overallEfficiency: 0 });
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/sales/projects?limit=100').then((r) => r.json()).then((d) => {
      const list = d.data || [];
      setProjects(list);
      if (list.length > 0 && !projectId) setProjectId(list[0].id);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/finance/collection-efficiency?projectId=${projectId}`);
      const d = await r.json();
      setMonthly(d.monthly || []);
      setSummary(d.summary || { totalBilled: 0, totalCollected: 0, overallEfficiency: 0 });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Collection Efficiency</h1>
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded border px-3 py-2 text-sm">
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Billed</p>
          <p className="text-xl font-bold">{formatINR(summary.totalBilled)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Collected</p>
          <p className="text-xl font-bold text-green-600">{formatINR(summary.totalCollected)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Overall Efficiency</p>
          <p className={`text-xl font-bold ${summary.overallEfficiency >= 90 ? 'text-green-600' : summary.overallEfficiency >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
            {summary.overallEfficiency.toFixed(1)}%
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
      ) : monthly.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center dark:bg-gray-800">
          <p className="text-gray-500">No billing data available for this project.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white dark:bg-gray-800">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Month</th>
                <th className="px-4 py-3 text-right font-medium">Billed</th>
                <th className="px-4 py-3 text-right font-medium">Collected</th>
                <th className="px-4 py-3 text-right font-medium">Outstanding</th>
                <th className="px-4 py-3 text-right font-medium">Efficiency</th>
                <th className="px-4 py-3 font-medium">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {monthly.map((m) => (
                <tr key={m.month} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-4 py-3 font-medium">{m.month}</td>
                  <td className="px-4 py-3 text-right">{formatINR(m.billed)}</td>
                  <td className="px-4 py-3 text-right text-green-600">{formatINR(m.collected)}</td>
                  <td className="px-4 py-3 text-right text-red-600">{formatINR(m.billed - m.collected)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-semibold ${m.efficiency >= 90 ? 'text-green-600' : m.efficiency >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {m.efficiency.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className={`h-2 rounded-full ${m.efficiency >= 90 ? 'bg-green-500' : m.efficiency >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(m.efficiency, 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
