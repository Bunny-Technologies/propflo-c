'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { UserCog, RefreshCw } from 'lucide-react';

const staffExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'Designation', accessor: 'designation' },
  { header: 'Department', accessor: (r: Employee) => r.department || '' },
  { header: 'Salary', accessor: 'salary', format: 'currency' },
  { header: 'Joining Date', accessor: 'joiningDate', format: 'date' },
  { header: 'Status', accessor: (r: Employee) => r.isActive ? 'ACTIVE' : 'INACTIVE' },
] satisfies ExportColumn<Employee>[];

const SECURITY_DESIGNATIONS = ['security guard', 'security supervisor', 'gate keeper', 'watchman', 'guard'];

interface Employee {
  id: string;
  name: string;
  phone: string;
  designation: string;
  department: string | null;
  salary: string;
  joiningDate: string | null;
  isActive: boolean;
}

interface EmployeeResponse {
  data: Employee[];
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export default function SecurityStaffPage() {
  const { currentProjectId } = useProjectStore();

  const url = currentProjectId ? `/api/hr/employees?projectId=${currentProjectId}&limit=100` : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<EmployeeResponse>(url);
  const data = (response?.data ?? []).filter((emp) =>
    SECURITY_DESIGNATIONS.some((d) => emp.designation.toLowerCase().includes(d)) ||
    emp.department?.toLowerCase().includes('security')
  );

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Security Staff" description="Manage security personnel and shift assignments" />
        <EmptyState
          icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view security staff."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Security Staff" description="Manage security personnel and shift assignments" />
        <EmptyState
          icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load security staff"
          description={error.message}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Security Staff" description="Manage security personnel and shift assignments" />
        <EmptyState
          icon={<UserCog className="h-8 w-8 text-muted-foreground" />}
          message="No security staff found"
          description="Security personnel are managed through the HR Employees module. Add employees with security-related designations to see them here."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Security Staff"
        description={`${data.length} security personnel in this project`}
        action={<ExportButton data={data} columns={staffExportColumns} filename="security-staff" />}
      />
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Phone</th>
              <th className="px-4 py-3 text-left font-medium">Designation</th>
              <th className="px-4 py-3 text-left font-medium">Department</th>
              <th className="px-4 py-3 text-right font-medium">Salary (Monthly)</th>
              <th className="px-4 py-3 text-left font-medium">Joined</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((emp) => (
              <tr key={emp.id} className="border-t hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{emp.name}</td>
                <td className="px-4 py-3">{emp.phone}</td>
                <td className="px-4 py-3">{emp.designation}</td>
                <td className="px-4 py-3">{emp.department ?? '—'}</td>
                <td className="px-4 py-3 text-right">{formatINR(Number(emp.salary))}</td>
                <td className="px-4 py-3">{formatIST(emp.joiningDate)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={emp.isActive ? 'ACTIVE' : 'DECOMMISSIONED'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
