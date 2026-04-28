'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, FileText, RefreshCw } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { CreateDialog } from '@/components/shared/create-dialog';

interface TenantOption {
  id: string;
  companyName: string;
}

interface UnitOption {
  id: string;
  unitNumber: string;
  status: string;
  tower: { name: string } | null;
}

const LEASE_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Active' },
];

export default function LeasesPage() {
  const currentProjectId = useProjectStore((s) => s.currentProjectId);

  const [escalating, setEscalating] = useState(false);
  const [escalationResult, setEscalationResult] = useState<string | null>(null);

  const tenantsUrl = currentProjectId ? `/api/leasing/tenants?projectId=${currentProjectId}&limit=200` : null;
  const { data: tenantsResponse } = useSWRFetch<{ data: TenantOption[] }>(tenantsUrl);
  const tenantOptions = (tenantsResponse?.data ?? []).map((t) => ({
    value: t.id,
    label: t.companyName,
  }));

  const unitsUrl = currentProjectId ? `/api/sales/units?projectId=${currentProjectId}&limit=200` : null;
  const { data: unitsResponse } = useSWRFetch<{ data: UnitOption[] }>(unitsUrl);
  const unitOptions = (unitsResponse?.data ?? [])
    .filter((u) => u.status === 'AVAILABLE' || u.status === 'BLOCKED' || u.status === 'LEASED')
    .map((u) => ({
      value: u.id,
      label: u.tower ? `${u.tower.name} • ${u.unitNumber} (${u.status})` : `${u.unitNumber} (${u.status})`,
    }));

  async function handleEscalation() {
    setEscalating(true);
    setEscalationResult(null);
    try {
      const res = await fetch('/api/leasing/leases/escalate', { method: 'POST' });
      const data = (await res.json()) as { escalated?: number; message?: string; error?: string };
      if (!res.ok) {
        setEscalationResult(data.error ?? 'Escalation failed');
        toast.error('Lease escalation failed');
      } else {
        setEscalationResult(data.message ?? `${data.escalated} lease(s) escalated`);
        toast.success(data.message ?? `${data.escalated} lease(s) escalated`);
      }
    } catch {
      setEscalationResult('Network error during escalation');
      toast.error('Failed to run escalation check');
    } finally {
      setEscalating(false);
    }
  }

  const createLeaseAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Lease</Button>}
      title="Create Lease"
      description="Set up a new lease agreement for a commercial unit"
      submitLabel="Create lease"
      successMessage="Lease created"
      endpoint="/api/leasing/leases"
      onSuccess={() => toast.success('Lease created — refresh to see it')}
      size="lg"
      fields={[
        tenantOptions.length > 0
          ? { name: 'tenantId', label: 'Tenant', type: 'select', required: true, options: tenantOptions, span: 2 }
          : { name: 'tenantId', label: 'Tenant ID', type: 'text', required: true, placeholder: 'Tenant cuid', helperText: 'TODO: no tenants found — paste a tenant ID', span: 2 },
        unitOptions.length > 0
          ? { name: 'unitId', label: 'Unit', type: 'select', required: true, options: unitOptions, span: 2 }
          : { name: 'unitId', label: 'Unit ID', type: 'text', required: true, placeholder: 'Unit cuid', helperText: 'TODO: no units found — paste a unit ID', span: 2 },
        { name: 'status', label: 'Status', type: 'select', defaultValue: 'DRAFT', options: LEASE_STATUS_OPTIONS },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'lockInMonths', label: 'Lock-in (months)', type: 'number', defaultValue: 12, min: '0' },
        { name: 'monthlyRent', label: 'Monthly Rent (₹)', type: 'currency', required: true },
        { name: 'camCharge', label: 'CAM Charge / mo (₹)', type: 'currency' },
        { name: 'securityDeposit', label: 'Security Deposit (₹)', type: 'currency' },
        { name: 'escalationPercent', label: 'Escalation %', type: 'number', defaultValue: 5, step: '0.1', min: '0' },
        { name: 'noticePeriodDays', label: 'Notice Period (days)', type: 'number', defaultValue: 90, min: '0' },
        { name: 'agreementUrl', label: 'Agreement URL', type: 'text', span: 2, placeholder: 'https://…' },
      ]}
      validate={(form) => {
        if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
          return 'End date must be after start date';
        }
        return null;
      }}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        tenantId: form.tenantId.trim(),
        unitId: form.unitId.trim(),
        status: form.status || 'DRAFT',
        startDate: form.startDate,
        endDate: form.endDate,
        lockInMonths: form.lockInMonths ? parseInt(form.lockInMonths, 10) : 12,
        monthlyRent: Math.round(parseFloat(form.monthlyRent || '0') * 100),
        camCharge: Math.round(parseFloat(form.camCharge || '0') * 100),
        securityDeposit: Math.round(parseFloat(form.securityDeposit || '0') * 100),
        escalationPercent: form.escalationPercent ? parseFloat(form.escalationPercent) : 5,
        noticePeriodDays: form.noticePeriodDays ? parseInt(form.noticePeriodDays, 10) : 90,
        agreementUrl: form.agreementUrl || null,
      })}
    />
  ) : null;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Leases"
        description="Manage lease agreements and renewals"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleEscalation} disabled={escalating}>
              <RefreshCw className={`mr-2 h-4 w-4 ${escalating ? 'animate-spin' : ''}`} />
              {escalating ? 'Running…' : 'Run Escalation Check'}
            </Button>
            {createLeaseAction}
          </div>
        }
      />
      {escalationResult && (
        <div className="rounded-md border px-4 py-3 text-sm bg-muted">
          {escalationResult}
        </div>
      )}
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        message="No leases created"
        description="Create lease agreements to track tenancy, rent, and renewal schedules."
        action={createLeaseAction ?? undefined}
      />
    </div>
  );
}
