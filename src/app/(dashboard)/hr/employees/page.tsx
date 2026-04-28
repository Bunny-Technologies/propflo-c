'use client';

import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { useProjectStore } from '@/stores/project-store';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { formatINR } from '@/utils/format-currency';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { Plus, Users, RefreshCw } from 'lucide-react';

const employeeExportColumns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'Designation', accessor: 'designation' },
  { header: 'Department', accessor: (r: Employee) => r.department || '' },
  { header: 'Salary', accessor: 'salary', format: 'currency' },
  { header: 'Joining Date', accessor: 'joiningDate', format: 'date' },
  { header: 'Status', accessor: (r: Employee) => r.isActive ? 'ACTIVE' : 'INACTIVE' },
] satisfies ExportColumn<Employee>[];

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

export default function EmployeesPage() {
  const { currentProjectId } = useProjectStore();

  const empUrl = currentProjectId ? `/api/hr/employees?projectId=${currentProjectId}&limit=50` : null;
  const { data: empResponse, isLoading: loading, error: swrError, mutate } = useSWRFetch<EmployeeResponse>(empUrl);
  const data = empResponse?.data ?? [];
  const error = swrError?.message ?? null;

  const addEmployeeAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Add Employee</Button>}
      title="Add Employee"
      description="Onboard a new employee"
      submitLabel="Add employee"
      successMessage="Employee added"
      endpoint="/api/hr/employees"
      onSuccess={() => mutate()}
      size="lg"
      fields={[
        { name: 'name', label: 'Full Name', type: 'text', required: true, span: 2 },
        { name: 'phone', label: 'Phone (10 digits)', type: 'tel', required: true, placeholder: '9876543210', helperText: 'Saved as +91XXXXXXXXXX' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'designation', label: 'Designation', type: 'text', required: true, placeholder: 'e.g. Site Engineer' },
        { name: 'department', label: 'Department', type: 'text', placeholder: 'e.g. Engineering' },
        { name: 'employeeType', label: 'Employment Type', type: 'select', defaultValue: 'CONTRACT', options: [
          { value: 'PERMANENT', label: 'Permanent' },
          { value: 'CONTRACT', label: 'Contract' },
          { value: 'CASUAL', label: 'Casual' },
          { value: 'INTERN', label: 'Intern' },
        ]},
        { name: 'salary', label: 'Monthly Salary (₹)', type: 'currency', helperText: 'Per month, in rupees' },
        { name: 'joiningDate', label: 'Joining Date', type: 'date' },
        { name: 'aadhaar', label: 'Aadhaar', type: 'text', placeholder: '12-digit Aadhaar' },
        { name: 'pan', label: 'PAN', type: 'text', placeholder: 'ABCDE1234F' },
        { name: 'bankAccount', label: 'Bank Account', type: 'text' },
        { name: 'bankIfsc', label: 'Bank IFSC', type: 'text' },
      ]}
      validate={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        if (digits.length !== 10) return 'Phone must be 10 digits';
        if (form.aadhaar) {
          const aadhaar = form.aadhaar.replace(/\D/g, '');
          if (aadhaar.length !== 12) return 'Aadhaar must be 12 digits';
        }
        return null;
      }}
      buildPayload={(form) => {
        const digits = form.phone.replace(/\D/g, '');
        const aadhaar = form.aadhaar?.replace(/\D/g, '') ?? '';
        const salaryRupees = parseFloat(form.salary || '0');
        return {
          projectId: currentProjectId,
          name: form.name,
          phone: `+91${digits}`,
          email: form.email || null,
          designation: form.designation,
          department: form.department || null,
          employeeType: form.employeeType || 'CONTRACT',
          salary: Math.round(salaryRupees * 100),
          joiningDate: form.joiningDate || null,
          aadhaar: aadhaar || null,
          pan: form.pan ? form.pan.toUpperCase() : null,
          bankAccount: form.bankAccount || null,
          bankIfsc: form.bankIfsc ? form.bankIfsc.toUpperCase() : null,
        };
      }}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Employees" description="Manage employee directory and profiles" />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project from the top bar to view employees."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Employees" description="Manage employee directory and profiles" action={addEmployeeAction} />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="Failed to load employees"
          description={error}
          action={<Button variant="outline" onClick={() => mutate()}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>}
        />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader
          title="Employees"
          description="Manage employee directory and profiles"
          action={addEmployeeAction}
        />
        <EmptyState
          icon={<Users className="h-8 w-8 text-muted-foreground" />}
          message="No employees added"
          description="Add employees to manage profiles, attendance, and payroll."
          action={addEmployeeAction ?? undefined}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Employees"
        description={`${data.length} employee${data.length !== 1 ? 's' : ''} in this project`}
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={data} columns={employeeExportColumns} filename="employees" />
            {addEmployeeAction}
          </div>
        }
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
