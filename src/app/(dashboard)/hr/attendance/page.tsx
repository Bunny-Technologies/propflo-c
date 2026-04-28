'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useProjectStore } from '@/stores/project-store';
import { formatIST, formatISTWithTime } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Clock, Plus, RefreshCw } from 'lucide-react';

const attendanceExportColumns = [
  { header: 'Employee', accessor: (r: AttendanceRecord) => r.employee?.name || '' },
  { header: 'Designation', accessor: (r: AttendanceRecord) => r.employee?.designation || '' },
  { header: 'Date', accessor: 'date', format: 'date' },
  { header: 'Status', accessor: 'status' },
  { header: 'Check In', accessor: 'checkIn', format: 'date' },
  { header: 'Check Out', accessor: 'checkOut', format: 'date' },
  { header: 'OT Hours', accessor: (r: AttendanceRecord) => r.overtimeHours > 0 ? String(r.overtimeHours) : '' },
] satisfies ExportColumn<AttendanceRecord>[];

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  checkIn: string | null;
  checkOut: string | null;
  overtimeHours: number;
  employee: { name: string; designation: string };
}

interface AttendanceResponse {
  data: AttendanceRecord[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

interface EmployeeOption {
  id: string;
  name: string;
  designation: string;
}

export default function AttendancePage() {
  const { currentProjectId } = useProjectStore();
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<AttendanceResponse>('/api/hr/attendance?page=1&limit=50');
  const data = response?.data ?? [];

  const employeesUrl = currentProjectId ? `/api/hr/employees?projectId=${currentProjectId}&limit=500` : null;
  const { data: employeesResponse } = useSWRFetch<{ data: EmployeeOption[] }>(employeesUrl);
  const employeeOptions = (employeesResponse?.data ?? []).map((e) => ({
    value: e.id,
    label: `${e.name} – ${e.designation}`,
  }));

  const todayIso = new Date().toISOString().slice(0, 10);

  const markAttendanceAction = (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Mark Attendance</Button>}
      title="Mark Attendance"
      description="Record attendance for an employee on a given date"
      submitLabel="Save attendance"
      successMessage="Attendance saved"
      endpoint="/api/hr/attendance"
      onSuccess={() => mutate()}
      fields={[
        { name: 'employeeId', label: 'Employee', type: 'select', required: true, span: 2, options: employeeOptions, helperText: employeeOptions.length === 0 ? 'No employees found for this project' : undefined },
        { name: 'date', label: 'Date', type: 'date', required: true, defaultValue: todayIso },
        { name: 'status', label: 'Status', type: 'select', required: true, defaultValue: 'PRESENT', options: [
          { value: 'PRESENT', label: 'Present' },
          { value: 'ABSENT', label: 'Absent' },
          { value: 'HALF_DAY', label: 'Half Day' },
          { value: 'LEAVE', label: 'Leave' },
          { value: 'HOLIDAY', label: 'Holiday' },
          { value: 'WEEKEND', label: 'Weekend' },
        ]},
        { name: 'checkIn', label: 'Check In', type: 'datetime-local' },
        { name: 'checkOut', label: 'Check Out', type: 'datetime-local' },
        { name: 'overtimeHours', label: 'Overtime Hours', type: 'number', step: '0.25', min: '0' },
      ]}
      validate={(form) => {
        if (form.checkIn && form.checkOut && new Date(form.checkOut) < new Date(form.checkIn)) {
          return 'Check-out must be after check-in';
        }
        return null;
      }}
      buildPayload={(form) => ({
        employeeId: form.employeeId,
        date: form.date,
        status: form.status,
        checkIn: form.checkIn ? new Date(form.checkIn).toISOString() : null,
        checkOut: form.checkOut ? new Date(form.checkOut).toISOString() : null,
        overtimeHours: form.overtimeHours ? parseFloat(form.overtimeHours) : 0,
      })}
    />
  );

  if (loading) return <PageSkeleton />;

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Attendance" description="Track employee attendance and work hours" action={markAttendanceAction} />
        <EmptyState
          icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load attendance"
          description={error?.message ?? 'Unknown error'}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Attendance" description="Track employee attendance and work hours" action={markAttendanceAction} />
        <EmptyState
          icon={<Clock className="h-8 w-8 text-muted-foreground" />}
          message="No attendance records"
          description="Attendance records will appear here once employees start logging in."
          action={markAttendanceAction}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Attendance"
        description={`${data.length} attendance record${data.length !== 1 ? 's' : ''}`}
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={attendanceExportColumns} filename="attendance" />
            {markAttendanceAction}
          </div>
        }
      />
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Employee</th>
              <th className="px-4 py-3 text-left font-medium">Designation</th>
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Check In</th>
              <th className="px-4 py-3 text-left font-medium">Check Out</th>
              <th className="px-4 py-3 text-right font-medium">OT Hours</th>
            </tr>
          </thead>
          <tbody>
            {data.map((rec) => (
              <tr key={rec.id} className="border-t hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{rec.employee?.name ?? '—'}</td>
                <td className="px-4 py-3">{rec.employee?.designation ?? '—'}</td>
                <td className="px-4 py-3">{formatIST(rec.date)}</td>
                <td className="px-4 py-3"><StatusBadge status={rec.status} /></td>
                <td className="px-4 py-3">{formatISTWithTime(rec.checkIn)}</td>
                <td className="px-4 py-3">{formatISTWithTime(rec.checkOut)}</td>
                <td className="px-4 py-3 text-right">{rec.overtimeHours > 0 ? rec.overtimeHours : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
