'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatINR } from '@/utils/format-currency';

interface OccupancyData {
  totalLeasableArea: number;
  occupiedArea: number;
  vacantArea: number;
  occupancyRate: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  monthlyRevenue: number;
  revenuePerSqft: number;
  activeLeases: { tenantName: string; unitNumber: string; area: number | null; rent: number }[];
  vacantUnitList: { unitNumber: string; area: number | null }[];
}

interface ProjectOption { id: string; name: string; }

export default function OccupancyDashboardPage() {
  const [data, setData] = useState<OccupancyData | null>(null);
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
      const r = await fetch(`/api/leasing/occupancy?projectId=${projectId}`);
      const d = await r.json();
      setData(d);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Occupancy Dashboard</h1>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />)}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Occupancy Dashboard</h1>
        <div className="rounded-lg border bg-white p-12 text-center dark:bg-gray-800">
          <p className="text-gray-500">No occupancy data available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Occupancy Dashboard</h1>
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded border px-3 py-2 text-sm">
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Occupancy Rate</p>
          <p className={`text-2xl font-bold ${data.occupancyRate >= 85 ? 'text-green-600' : data.occupancyRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {data.occupancyRate.toFixed(1)}%
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
            <div className="h-2 rounded-full bg-blue-500" style={{ width: `${data.occupancyRate}%` }} />
          </div>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Leasable Area</p>
          <p className="text-2xl font-bold">{data.totalLeasableArea.toLocaleString('en-IN')} sqft</p>
          <p className="text-sm text-green-600">{data.occupiedArea.toLocaleString('en-IN')} sqft occupied</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Monthly Revenue</p>
          <p className="text-2xl font-bold">{formatINR(data.monthlyRevenue)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Revenue per sqft</p>
          <p className="text-2xl font-bold">{formatINR(data.revenuePerSqft)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-lg border bg-white dark:bg-gray-800">
          <div className="border-b px-4 py-3">
            <h3 className="font-semibold">Active Tenants ({data.occupiedUnits})</h3>
          </div>
          <div className="divide-y">
            {data.activeLeases.length === 0 ? (
              <p className="px-4 py-6 text-center text-gray-500">No active leases</p>
            ) : (
              data.activeLeases.map((l, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="font-medium">{l.tenantName}</p>
                    <p className="text-sm text-gray-500">Unit {l.unitNumber} · {l.area || 0} sqft</p>
                  </div>
                  <p className="font-medium">{formatINR(l.rent)}/mo</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border bg-white dark:bg-gray-800">
          <div className="border-b px-4 py-3">
            <h3 className="font-semibold text-red-600">Vacant Units ({data.vacantUnits})</h3>
          </div>
          <div className="divide-y">
            {data.vacantUnitList.length === 0 ? (
              <p className="px-4 py-6 text-center text-gray-500">No vacant units — fully occupied!</p>
            ) : (
              data.vacantUnitList.map((u, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <p className="font-medium">Unit {u.unitNumber}</p>
                  <p className="text-sm text-gray-500">{u.area || 0} sqft</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
