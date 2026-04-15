'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatIST } from '@/utils/format-date';

interface GardeningTask {
  id: string;
  zone: string;
  activity: string;
  frequency: string;
  assignedTo: string | null;
  nextDueDate: string | null;
}

interface ProjectOption { id: string; name: string; }

export default function GardeningPage() {
  const [tasks, setTasks] = useState<GardeningTask[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ zone: '', activity: '', frequency: 'WEEKLY', assignedTo: '', nextDueDate: '' });

  useEffect(() => {
    fetch('/api/sales/projects?limit=100').then((r) => r.json()).then((d) => {
      const list = d.data || [];
      setProjects(list);
      if (list.length > 0 && !projectId) setProjectId(list[0].id);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTasks = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/facilities/gardening?projectId=${projectId}&limit=100`);
      const d = await r.json();
      setTasks(d.data || []);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const addTask = async () => {
    if (!form.zone || !form.activity) return;
    await fetch('/api/facilities/gardening', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, projectId }),
    });
    setForm({ zone: '', activity: '', frequency: 'WEEKLY', assignedTo: '', nextDueDate: '' });
    setShowAdd(false);
    loadTasks();
  };

  const deleteTask = async (id: string) => {
    await fetch(`/api/facilities/gardening/${id}`, { method: 'DELETE' });
    loadTasks();
  };

  const grouped = tasks.reduce<Record<string, GardeningTask[]>>((acc, t) => {
    (acc[t.zone] = acc[t.zone] || []).push(t);
    return acc;
  }, {});

  const freqLabel: Record<string, string> = { DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly', SEASONAL: 'Seasonal' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gardening Schedule</h1>
        <div className="flex gap-3">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded border px-3 py-2 text-sm">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={() => setShowAdd(!showAdd)} className="rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700">Add Task</button>
        </div>
      </div>

      {showAdd && (
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <h3 className="mb-3 font-semibold">Add Gardening Task</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <input placeholder="Zone" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input placeholder="Activity" value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="rounded border px-3 py-2 text-sm">
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="SEASONAL">Seasonal</option>
            </select>
            <input placeholder="Assigned To" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input type="date" value={form.nextDueDate} onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })} className="rounded border px-3 py-2 text-sm" />
          </div>
          <button onClick={addTask} className="mt-3 rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700">Save</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />)}</div>
      ) : tasks.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center dark:bg-gray-800">
          <p className="text-gray-500">No gardening tasks configured. Click &quot;Add Task&quot; to get started.</p>
        </div>
      ) : (
        Object.entries(grouped).map(([zone, zoneTasks]) => (
          <div key={zone} className="rounded-lg border bg-white dark:bg-gray-800">
            <div className="border-b px-4 py-3">
              <h3 className="font-semibold text-green-700">{zone}</h3>
            </div>
            <div className="divide-y">
              {zoneTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="font-medium">{task.activity}</p>
                    <p className="text-sm text-gray-500">
                      {freqLabel[task.frequency] || task.frequency}
                      {task.assignedTo ? ` · ${task.assignedTo}` : ''}
                      {task.nextDueDate ? ` · Next: ${formatIST(task.nextDueDate)}` : ''}
                    </p>
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="text-sm text-red-500 hover:text-red-700">Remove</button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
