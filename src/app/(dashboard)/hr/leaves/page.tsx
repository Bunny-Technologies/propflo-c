'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { CreateDialog } from '@/components/shared/create-dialog';
import { Button } from '@/components/ui/button';
import { useProjectStore } from '@/stores/project-store';
import { formatIST } from '@/utils/format-date';
import { Calendar, Clock, CheckCircle2, XCircle, Plus, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';

interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: string;
  createdAt: string;
  employee: { id: string; name: string; designation: string; department: string; employeeId: string } | null;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  APPROVED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  REJECTED: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const exportCols: ExportColumn<LeaveRequest>[] = [
  { header: 'Employee', accessor: (r) => r.employee?.name || '' },
  { header: 'Emp ID', accessor: (r) => r.employee?.employeeId || '' },
  { header: 'Leave Type', accessor: 'leaveType' },
  { header: 'Start', accessor: 'startDate', format: 'date' },
  { header: 'End', accessor: 'endDate', format: 'date' },
  { header: 'Days', accessor: 'days', format: 'number' },
  { header: 'Status', accessor: 'status' },
  { header: 'Reason', accessor: (r) => r.reason || '' },
];

interface EmployeeOption {
  id: string;
  name: string;
  designation: string;
}

export default function LeaveRequestsPage() {
  const projectId = useProjectStore((s) => s.currentProjectId);
  const [filter, setFilter] = useState<string>('');

  const leavesUrl = (() => {
    const params = new URLSearchParams();
    if (projectId) params.set('projectId', projectId);
    if (filter) params.set('status', filter);
    return `/api/hr/leaves?${params}`;
  })();
  const { data: response, isLoading: loading, mutate } = useSWRFetch<{ data: LeaveRequest[] }>(leavesUrl);
  const data = response?.data || [];

  const employeesUrl = projectId ? `/api/hr/employees?projectId=${projectId}&limit=500` : null;
  const { data: employeesResponse } = useSWRFetch<{ data: EmployeeOption[] }>(employeesUrl);
  const employeeOptions = (employeesResponse?.data ?? []).map((e) => ({
    value: e.id,
    label: `${e.name} – ${e.designation}`,
  }));

  const applyLeaveAction = (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Apply Leave</Button>}
      title="Apply for Leave"
      description="Submit a new leave request"
      submitLabel="Submit request"
      successMessage="Leave request submitted"
      endpoint="/api/hr/leaves"
      onSuccess={() => mutate()}
      fields={[
        { name: 'employeeId', label: 'Employee', type: 'select', required: true, span: 2, options: employeeOptions, helperText: employeeOptions.length === 0 ? 'No employees found for this project' : undefined },
        { name: 'leaveType', label: 'Leave Type', type: 'select', required: true, options: [
          { value: 'CASUAL', label: 'Casual Leave' },
          { value: 'SICK', label: 'Sick Leave' },
          { value: 'EARNED', label: 'Earned Leave' },
          { value: 'MATERNITY', label: 'Maternity Leave' },
          { value: 'PATERNITY', label: 'Paternity Leave' },
          { value: 'UNPAID', label: 'Unpaid Leave' },
          { value: 'COMP_OFF', label: 'Comp Off' },
        ]},
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'days', label: 'Number of Days', type: 'number', required: true, step: '0.5', min: '0.5' },
        { name: 'reason', label: 'Reason', type: 'textarea', span: 2, rows: 3 },
      ]}
      validate={(form) => {
        if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
          return 'End date must be on or after the start date';
        }
        const days = parseFloat(form.days || '0');
        if (days <= 0) return 'Days must be greater than 0';
        return null;
      }}
      buildPayload={(form) => ({
        employeeId: form.employeeId,
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        days: parseFloat(form.days || '0'),
        reason: form.reason || null,
      })}
    />
  );

  const pending = data.filter((d) => d.status === 'PENDING').length;
  const approved = data.filter((d) => d.status === 'APPROVED').length;
  const rejected = data.filter((d) => d.status === 'REJECTED').length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Manage employee leave applications and balances"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={exportCols} filename="leave-requests" />
            {applyLeaveAction}
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Requests', value: data.length, icon: Calendar, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' },
          { label: 'Pending', value: pending, icon: Clock, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
          { label: 'Approved', value: approved, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Rejected', value: rejected, icon: XCircle, color: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-3">
              <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-slate-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {['', 'PENDING', 'APPROVED', 'REJECTED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'
            )}
          >
            {f || 'All'}
          </button>
        ))}
        <button onClick={() => mutate()} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" /></div>
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-700">
          <Calendar className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">No leave requests found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Employee</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Type</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Period</th>
                <th className="px-4 py-3 text-right font-medium text-slate-500">Days</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Reason</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {data.map((lr) => (
                <tr key={lr.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 dark:text-white">{lr.employee?.name || '-'}</div>
                    <div className="text-xs text-slate-500">{lr.employee?.designation || ''}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{lr.leaveType}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">
                    {formatIST(lr.startDate)} — {formatIST(lr.endDate)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-white">{lr.days}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-[200px] truncate">{lr.reason || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium', STATUS_STYLES[lr.status] || '')}>
                      {lr.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatIST(lr.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
