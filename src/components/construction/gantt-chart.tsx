'use client';

import { useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Cell, ResponsiveContainer, useXAxisScale, useYAxisScale,
} from 'recharts';

interface TaskData {
  id: string;
  title: string;
  status: string;
  plannedStart: string | null;
  plannedEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  percentComplete: number;
  dependsOnId: string | null;
  stage: string | null;
  assignedTo: { name: string } | null;
  dependsOn: { id: string; title: string } | null;
}

interface GanttBarData {
  id: string;
  name: string;
  offset: number;
  duration: number;
  status: string;
  percentComplete: number;
  dependsOnId: string | null;
  dependencyName: string;
  startLabel: string;
  endLabel: string;
}

type ZoomLevel = 'day' | 'week' | 'month';

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: '#22c55e',
  IN_PROGRESS: '#3b82f6',
  NOT_STARTED: '#9ca3af',
  DELAYED: '#ef4444',
  ON_HOLD: '#f59e0b',
};

const MS_PER_DAY = 86_400_000;

function daysBetween(a: Date, b: Date): number {
  return Math.max(Math.ceil((b.getTime() - a.getTime()) / MS_PER_DAY), 0);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function fmtDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function topoSort(tasks: TaskData[]): TaskData[] {
  const map = new Map(tasks.map(t => [t.id, t]));
  const visited = new Set<string>();
  const result: TaskData[] = [];

  function visit(t: TaskData) {
    if (visited.has(t.id)) return;
    visited.add(t.id);
    if (t.dependsOnId && map.has(t.dependsOnId)) {
      visit(map.get(t.dependsOnId)!);
    }
    result.push(t);
  }

  tasks.forEach(visit);
  return result;
}

function DependencyArrows({ chartData }: { chartData: GanttBarData[] }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();

  if (!xScale || !yScale || chartData.length === 0) return null;

  const idxMap = new Map(chartData.map(d => [d.id, d]));

  return (
    <g>
      <defs>
        <marker id="dep-arrow" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#94a3b8" />
        </marker>
      </defs>
      {chartData
        .filter(d => d.dependsOnId)
        .map(d => {
          const parent = idxMap.get(d.dependsOnId!);
          if (!parent) return null;

          const fromX = xScale(parent.offset + parent.duration);
          const fromY = yScale(parent.name, { position: 'middle' });
          const toX = xScale(d.offset);
          const toY = yScale(d.name, { position: 'middle' });

          if (fromX == null || fromY == null || toX == null || toY == null) return null;

          const midX = Math.min(fromX + 16, (fromX + toX) / 2);

          return (
            <g key={`dep-${d.id}`}>
              <path
                d={`M${fromX + 2},${fromY} L${midX},${fromY} L${midX},${toY} L${toX - 2},${toY}`}
                fill="none"
                stroke="#94a3b8"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                markerEnd="url(#dep-arrow)"
              />
              <circle cx={fromX + 2} cy={fromY} r={2.5} fill="#94a3b8" />
            </g>
          );
        })}
    </g>
  );
}

interface GanttChartProps {
  tasks: TaskData[];
}

export function GanttChart({ tasks }: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>('week');
  const router = useRouter();

  const { chartData, referenceDate, totalDays } = useMemo(() => {
    const withDates = tasks.filter(t => t.plannedStart && t.plannedEnd);
    if (withDates.length === 0) {
      return { chartData: [] as GanttBarData[], referenceDate: new Date(), totalDays: 30 };
    }

    const sorted = topoSort(withDates);
    const allDates = sorted.flatMap(t => [new Date(t.plannedStart!), new Date(t.plannedEnd!)]);
    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));
    const total = daysBetween(minDate, maxDate) + 1;

    const data: GanttBarData[] = sorted.map(t => {
      const start = new Date(t.actualStart || t.plannedStart!);
      const end = new Date(t.actualEnd || t.plannedEnd!);
      const trimmedTitle = t.title.length > 30 ? t.title.slice(0, 27) + '…' : t.title;
      return {
        id: t.id,
        name: t.dependsOn ? `↳ ${trimmedTitle}` : trimmedTitle,
        offset: daysBetween(minDate, start),
        duration: Math.max(daysBetween(start, end), 1),
        status: t.status,
        percentComplete: t.percentComplete,
        dependsOnId: t.dependsOnId,
        dependencyName: t.dependsOn?.title || '',
        startLabel: fmtDate(start),
        endLabel: fmtDate(end),
      };
    });

    return { chartData: data, referenceDate: minDate, totalDays: total };
  }, [tasks]);

  const ticks = useMemo(() => {
    const step = zoom === 'day' ? 1 : zoom === 'week' ? 7 : 30;
    const result: number[] = [];
    for (let i = 0; i <= totalDays; i += step) result.push(i);
    if (result.length > 0 && result[result.length - 1] !== totalDays) result.push(totalDays);
    return result;
  }, [zoom, totalDays]);

  const formatTick = useCallback(
    (dayNum: number) => fmtDate(addDays(referenceDate, dayNum)),
    [referenceDate],
  );

  if (chartData.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No tasks with scheduled dates to display.
      </div>
    );
  }

  const chartHeight = Math.max(chartData.length * 44 + 80, 300);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 items-center">
          <span className="text-sm font-medium text-muted-foreground">Zoom:</span>
          {(['day', 'week', 'month'] as ZoomLevel[]).map(z => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                zoom === z
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted border-input'
              }`}
            >
              {z.charAt(0).toUpperCase() + z.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: color }} />
              <span className="text-muted-foreground">{status.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-background p-2 overflow-x-auto">
        <div style={{ minWidth: 700 }}>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 10, right: 30, bottom: 10, left: 10 }}
              barCategoryGap="20%"
              onClick={(state) => {
                const idx = state?.activeTooltipIndex;
                if (typeof idx === 'number' && chartData[idx]) {
                  router.push(`/construction/tasks?taskId=${chartData[idx].id}`);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
              <XAxis
                type="number"
                domain={[0, totalDays]}
                ticks={ticks}
                tickFormatter={formatTick}
                tick={{ fontSize: 11 }}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={220}
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={({ active, payload: tooltipPayload }) => {
                  if (!active || !tooltipPayload || tooltipPayload.length < 2) return null;
                  const d = tooltipPayload[1]?.payload as GanttBarData | undefined;
                  if (!d) return null;
                  return (
                    <div className="bg-popover border rounded-lg shadow-lg p-3 text-sm space-y-1.5 max-w-xs">
                      <div className="font-semibold">{d.name}</div>
                      <div className="text-muted-foreground">
                        {d.startLabel} → {d.endLabel} ({d.duration}d)
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: STATUS_COLORS[d.status] || '#9ca3af' }}
                        />
                        <span>{d.status.replace(/_/g, ' ')}</span>
                        <span className="text-muted-foreground">• {d.percentComplete}%</span>
                      </div>
                      {d.dependencyName && (
                        <div className="text-xs text-muted-foreground border-t pt-1.5 mt-1">
                          ↳ Depends on: {d.dependencyName}
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              <Bar dataKey="offset" stackId="gantt" fillOpacity={0} isAnimationActive={false} />
              <Bar
                dataKey="duration"
                stackId="gantt"
                radius={[3, 3, 3, 3]}
                cursor="pointer"
                isAnimationActive={false}
              >
                {chartData.map(entry => (
                  <Cell key={entry.id} fill={STATUS_COLORS[entry.status] || '#9ca3af'} />
                ))}
              </Bar>
              <DependencyArrows chartData={chartData} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
