'use client';

import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';

export default function EmployeesPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Employees"
        description="Manage employee directory and profiles"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Employee</Button>}
      />
      <EmptyState
        icon={<Users className="h-8 w-8 text-muted-foreground" />}
        message="No employees added"
        description="Add employees to manage profiles, attendance, and payroll."
      />
    </div>
  );
}
