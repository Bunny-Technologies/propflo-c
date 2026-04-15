'use client';

import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import {
  Plus,
  ClipboardList,
  CheckCircle,
  AlertTriangle,
  CreditCard,
} from 'lucide-react';

interface UnitReadiness {
  unitId: string;
  unitNumber: string;
  towerName: string | null;
  checklistId: string;
  checklistScore: number;
  snagScore: number;
  paymentScore: number;
  readiness: number;
  totalChecklistItems: number;
  completedChecklistItems: number;
  totalSnags: number;
  closedSnags: number;
  openSnags: number;
  overallStatus: string;
}

interface ReadinessSummary {
  ready: number;
  pendingSnags: number;
  pendingPayment: number;
  total: number;
}

function ProgressRing({
  score,
  size = 64,
  strokeWidth = 5,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let color = 'text-red-500';
  if (score >= 80) color = 'text-emerald-500';
  else if (score >= 50) color = 'text-amber-500';

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`fill-none stroke-current ${color} transition-all duration-500`}
        />
      </svg>
      <span className="absolute text-sm font-bold">{score}%</span>
    </div>
  );
}

function ScoreBar({
  label,
  score,
  detail,
}: {
  label: string;
  score: number;
  detail?: string;
}) {
  let barColor = 'bg-red-500';
  if (score >= 80) barColor = 'bg-emerald-500';
  else if (score >= 50) barColor = 'bg-amber-500';

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {score}%
          {detail && (
            <span className="text-muted-foreground ml-1">({detail})</span>
          )}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default function HandoverChecklistsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [units, setUnits] = useState<UnitReadiness[]>([]);
  const [summary, setSummary] = useState<ReadinessSummary>({
    ready: 0,
    pendingSnags: 0,
    pendingPayment: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchReadiness = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/handover/readiness?projectId=${projectId}`,
      );
      const json = await res.json();
      if (res.ok) {
        setUnits(json.units ?? []);
        setSummary(
          json.summary ?? {
            ready: 0,
            pendingSnags: 0,
            pendingPayment: 0,
            total: 0,
          },
        );
      }
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchReadiness();
  }, [fetchReadiness]);

  if (!projectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={
            <AlertTriangle className="h-8 w-8 text-muted-foreground" />
          }
          message="No project selected"
          description="Select a project from the top bar to view handover checklists."
        />
      </div>
    );
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Handover Checklists"
        description="Readiness scores for units approaching possession"
        action={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Checklist
          </Button>
        }
      />

      {units.length > 0 && (
        <>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm font-medium text-muted-foreground">
              <span className="text-foreground font-semibold">
                {summary.ready}
              </span>{' '}
              units ready,{' '}
              <span className="text-foreground font-semibold">
                {summary.pendingSnags}
              </span>{' '}
              pending snags,{' '}
              <span className="text-foreground font-semibold">
                {summary.pendingPayment}
              </span>{' '}
              pending payment
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border bg-emerald-50 dark:bg-emerald-950/40 p-4">
              <CheckCircle className="h-8 w-8 text-emerald-600 shrink-0" />
              <div>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {summary.ready}
                </p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  Units ready (&ge;80%)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border bg-amber-50 dark:bg-amber-950/40 p-4">
              <AlertTriangle className="h-8 w-8 text-amber-600 shrink-0" />
              <div>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {summary.pendingSnags}
                </p>
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  Pending snags
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border bg-blue-50 dark:bg-blue-950/40 p-4">
              <CreditCard className="h-8 w-8 text-blue-600 shrink-0" />
              <div>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {summary.pendingPayment}
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  Pending payment
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {units.length === 0 ? (
        <EmptyState
          icon={
            <ClipboardList className="h-8 w-8 text-muted-foreground" />
          }
          message="No handover checklists"
          description="Create handover checklists to ensure all items are verified before possession."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {units.map((unit) => (
            <div
              key={unit.unitId}
              className="rounded-xl border bg-card p-5 space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">
                    {unit.unitNumber}
                  </h3>
                  {unit.towerName && (
                    <p className="text-xs text-muted-foreground">
                      {unit.towerName}
                    </p>
                  )}
                </div>
                <ProgressRing score={unit.readiness} />
              </div>

              <div className="space-y-2">
                <ScoreBar
                  label="Checklist"
                  score={unit.checklistScore}
                  detail={`${unit.completedChecklistItems}/${unit.totalChecklistItems}`}
                />
                <ScoreBar
                  label="Snags"
                  score={unit.snagScore}
                  detail={`${unit.closedSnags}/${unit.totalSnags} closed`}
                />
                <ScoreBar label="Payment" score={unit.paymentScore} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
