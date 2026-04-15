'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatIST } from '@/utils/format-date';

interface Completion {
  id: string;
  date: string;
  status: string;
  remarks: string | null;
  completedAt: string | null;
}

interface HousekeepingTask {
  id: string;
  area: string;
  taskName: string;
  frequency: string;
  shift: string | null;
  assignedTo: string | null;
  completions: Completion[];
}

interface ProjectOption {
  id: string;
  name: string;
}

export default function HousekeepingPage() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ area: '', taskName: '', frequency: 'DAILY', shift: '', assignedTo: '' });

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetch('/api/sales/projects?limit=100')
      .then((r) => r.json())
      .then((d) => {
        const list = d.data || [];
        setProjects(list);
        if (list.length > 0 && !projectId) setProjectId(list[0].id);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadTasks = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/facilities/housekeeping?projectId=${projectId}&date=${today}&limit=100`);
      const d = await r.json();
      setTasks(d.data || []);
    } finally {
      setLoading(false);
    }
  }, [projectId, today]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const markCompletion = async (taskId: string, status: string) => {
    await fetch(`/api/facilities/housekeeping/${taskId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, status }),
    });
    loadTasks();
  };

  const addTask = async () => {
    if (!form.area || !form.taskName) return;
    await fetch('/api/facilities/housekeeping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, projectId }),
    });
    setForm({ area: '', taskName: '', frequency: 'DAILY', shift: '', assignedTo: '' });
    setShowAdd(false);
    loadTasks();
  };

  const grouped = tasks.reduce<Record<string, HousekeepingTask[]>>((acc, t) => {
    (acc[t.area] = acc[t.area] || []).push(t);
    return acc;
  }, {});

  const completedCount = tasks.filter((t) => t.completions[0]?.status === 'COMPLETED').length;
  const compliance = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Housekeeping Checklist</h1>
        <div className="flex gap-3">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded border px-3 py-2 text-sm">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={() => setShowAdd(!showAdd)} className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
            Add Task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Today&apos;s Date</p>
          <p className="text-lg font-semibold">{formatIST(new Date())}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Tasks Completed</p>
          <p className="text-lg font-semibold">{completedCount} / {tasks.length}</p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <p className="text-sm text-gray-500">Compliance Score</p>
          <p className={`text-lg font-semibold ${compliance >= 95 ? 'text-green-600' : compliance >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>{compliance}%</p>
          <div className="mt-1 h-2 w-full rounded-full bg-gray-200">
            <div className={`h-2 rounded-full ${compliance >= 95 ? 'bg-green-500' : compliance >= 80 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${compliance}%` }} />
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="rounded-lg border bg-white p-4 dark:bg-gray-800">
          <h3 className="mb-3 font-semibold">Add Housekeeping Task</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <input placeholder="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <input placeholder="Task Name" value={form.taskName} onChange={(e) => setForm({ ...form, taskName: e.target.value })} className="rounded border px-3 py-2 text-sm" />
            <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="rounded border px-3 py-2 text-sm">
              <option value="DAILY">Daily</option>
              <option value="TWICE_DAILY">Twice Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
            <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className="rounded border px-3 py-2 text-sm">
              <option value="">Any Shift</option>
              <option value="MORNING">Morning</option>
              <option value="EVENING">Evening</option>
            </select>
            <input placeholder="Assigned To" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} className="rounded border px-3 py-2 text-sm" />
          </div>
          <button onClick={addTask} className="mt-3 rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700">Save</button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />)}</div>
      ) : tasks.length === 0 ? (
        <div className="rounded-lg border bg-white p-12 text-center dark:bg-gray-800">
          <p className="text-gray-500">No housekeeping tasks configured. Click &quot;Add Task&quot; to get started.</p>
        </div>
      ) : (
        Object.entries(grouped).map(([area, areaTasks]) => (
          <div key={area} className="rounded-lg border bg-white dark:bg-gray-800">
            <div className="border-b px-4 py-3">
              <h3 className="font-semibold">{area}</h3>
            </div>
            <div className="divide-y">
              {areaTasks.map((task) => {
                const completion = task.completions[0];
                const status = completion?.status || 'PENDING';
                return (
                  <div key={task.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="font-medium">{task.taskName}</p>
                      <p className="text-sm text-gray-500">
                        {task.frequency} {task.shift ? `· ${task.shift}` : ''} {task.assignedTo ? `· ${task.assignedTo}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {status === 'COMPLETED' ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">Completed</span>
                      ) : status === 'SKIPPED' ? (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">Skipped</span>
                      ) : status === 'ISSUE_FOUND' ? (
                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">Issue Found</span>
                      ) : (
                        <>
                          <button onClick={() => markCompletion(task.id, 'COMPLETED')} className="rounded bg-green-100 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-200">✓ Done</button>
                          <button onClick={() => markCompletion(task.id, 'SKIPPED')} className="rounded bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200">Skip</button>
                          <button onClick={() => markCompletion(task.id, 'ISSUE_FOUND')} className="rounded bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200">Issue</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
