'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';

interface WasteEntry {
  id: string;
  date: string;
  wasteType: string;
  quantity: number;
  unit: string;
  vendorName: string | null;
  vehicleNumber: string | null;
  cost: string;
  remarks: string | null;
}

interface ProjectOption { id: string; name: string; }

const WASTE_TYPES = ['DRY', 'WET', 'E_WASTE', 'CONSTRUCTION', 'BIOMEDICAL'];
const wasteLabel: Record<string, string> = { DRY: 'Dry', WET: 'Wet', E_WASTE: 'E-Waste', CONSTRUCTION: 'Construction', BIOMEDICAL: 'Biomedical' };
const wasteColor: Record<string, string> = {
  DRY: 'bg-yellow-100 text-yellow-800',
  WET: 'bg-green-100 text-green-800',
  E_WASTE: 'bg-purple-100 text-purple-800',
  CONSTRUCTION: 'bg-orange-100 text-orange-800',
  BIOMEDICAL: 'bg-red-100 text-red-800',
};

export default function WasteManagementPage() {
  const [entries, setEntries] = useState<WasteEntry[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    wasteType: 'DRY',
    quantity: '',
    vendorName: '',
    vehicleNumber: '',
    cost: '',
    remarks: '',
  });

  useEffect(() => {
    fetch('/api/sales/projects?limit=100').then((r) => r.json()).then((d) => {
      const list = d.data || [];
      setProjects(list);
      if (list.length > 0 && !projectId) setProjectId(list[0].id);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadEntries = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/facilities/waste?projectId=${projectId}&limit=50`);
      const d = await r.json();
      setEntries(d.data || []);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const addEntry = async () => {
    if (!form.quantity) return;
    await fetch('/api/facilities/waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId,
        ...form,
        cost: form.cost ? Math.round(parseFloat(form.cost) * 100) : 0,
      }),
    });
    setForm({ date: new Date().toISOString().split('T')[0], wasteType: 'DRY', quantity: '', vendorName: '', vehicleNumber: '', cost: '', remarks: '' });
    setShowAdd(false);
    loadEntries();
  };

  const totalDry = entries.filter((e) => e.wasteType === 'DRY').reduce((s, e) => s + e.quantity, 0);
  const totalWet = entries.filter((e) => e.wasteType === 'WET').reduce((s, e) => s + e.quantity, 0);
  const totalCost = entries.reduce((s, e) => s + Number(e.cost || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Waste Management</h1>
        <div className="flex gap-3">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded border px-3 py-2 text-sm">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={() => setShowAdd(!showAdd)} className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">Log Entry</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Dry Waste</p>
          <p className="text-xl font-bold">{totalDry.toFixed(1)} kg</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Wet Waste</p>
          <p className="text-xl font-bold">{totalWet.toFixed(1)} kg</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Total Disposal Cost</p>
          <p className="text-xl font-bold">{formatINR(totalCost)}</p>
        </div>
      </div>

      {showAdd && (
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <h3 className="mb-3 font-semibold">Log Waste Entry</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <select value={form.wasteType} onChange={(e) => setForm({ ...form, wasteType: e.target.value })} className="rounded border px-3 py-2 text-sm">
              {WASTE_TYPES.map((t) => <option key={t} value={t}>{wasteLabel[t]}</option>)}
            </select>
            <input type="number" placeholder="Quantity (kg)" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input placeholder="Vendor Name" value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input placeholder="Vehicle Number" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input type="number" placeholder="Cost (₹)" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input placeholder="Remarks" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} className="col-span-2 rounded border px-3 py-2 text-sm" />
          </div>
          <button onClick={addEntry} className="mt-3 rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700">Save</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />)}</div>
      ) : entries.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center dark:bg-gray-800">
          <p className="text-gray-500">No waste entries logged. Click &quot;Log Entry&quot; to start tracking.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white dark:bg-gray-800">
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-right font-medium">Quantity</th>
                <th className="px-4 py-3 text-left font-medium">Vendor</th>
                <th className="px-4 py-3 text-left font-medium">Vehicle</th>
                <th className="px-4 py-3 text-right font-medium">Cost</th>
                <th className="px-4 py-3 text-left font-medium">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-4 py-3">{formatIST(e.date)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${wasteColor[e.wasteType] || ''}`}>
                      {wasteLabel[e.wasteType] || e.wasteType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{e.quantity} {e.unit}</td>
                  <td className="px-4 py-3">{e.vendorName || '—'}</td>
                  <td className="px-4 py-3">{e.vehicleNumber || '—'}</td>
                  <td className="px-4 py-3 text-right">{formatINR(Number(e.cost))}</td>
                  <td className="px-4 py-3 text-gray-500">{e.remarks || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
