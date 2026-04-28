'use client';

import { CheckCircle2, Circle, Clock, XCircle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApprovalStep {
  order: number;
  label: string;
  roleName: string;
  required: boolean;
  status: 'completed' | 'current' | 'pending';
  approvedBy?: string;
  approvedAt?: string;
  remarks?: string;
}

interface ApprovalTimelineProps {
  steps: ApprovalStep[];
  percentComplete: number;
  onApprove?: () => void;
  onReject?: () => void;
  onReturn?: () => void;
  canApprove?: boolean;
  className?: string;
}

export function ApprovalTimeline({
  steps,
  percentComplete,
  onApprove,
  onReject,
  onReturn,
  canApprove,
  className,
}: ApprovalTimelineProps) {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Approval Workflow</h3>
        <span className="text-xs font-medium text-slate-500">{percentComplete}% complete</span>
      </div>

      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
          style={{ width: `${percentComplete}%` }}
        />
      </div>

      <div className="space-y-0">
        {steps.map((step, i) => (
          <div key={step.order} className="flex gap-3">
            <div className="flex flex-col items-center">
              {step.status === 'completed' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : step.status === 'current' ? (
                <div className="relative">
                  <Circle className="h-5 w-5 text-indigo-500" />
                  <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400 opacity-25" />
                </div>
              ) : (
                <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600" />
              )}
              {i < steps.length - 1 && (
                <div className={cn(
                  'w-px flex-1 min-h-[24px]',
                  step.status === 'completed' ? 'bg-emerald-300' : 'bg-slate-200 dark:bg-slate-700'
                )} />
              )}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'text-sm font-medium',
                  step.status === 'completed' ? 'text-emerald-700 dark:text-emerald-400' :
                  step.status === 'current' ? 'text-indigo-700 dark:text-indigo-400' :
                  'text-slate-400'
                )}>
                  {step.label}
                </span>
                {!step.required && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800">Optional</span>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {step.roleName.replace(/_/g, ' ')}
                {step.approvedBy && ` · ${step.approvedBy}`}
                {step.approvedAt && ` · ${new Date(step.approvedAt).toLocaleDateString('en-IN')}`}
              </div>
              {step.remarks && (
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 italic">&ldquo;{step.remarks}&rdquo;</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {canApprove && onApprove && (
        <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
          <button
            onClick={onApprove}
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
          >
            Approve
          </button>
          {onReturn && (
            <button
              onClick={onReturn}
              className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-400 dark:hover:bg-amber-900/20 transition-colors"
            >
              Return
            </button>
          )}
          {onReject && (
            <button
              onClick={onReject}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-600 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
            >
              Reject
            </button>
          )}
        </div>
      )}
    </div>
  );
}
