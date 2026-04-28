'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/format-currency';
import { Plus, FileStack, AlertTriangle } from 'lucide-react';
import { ExportButton } from '@/components/shared/export-button';
import type { ExportColumn } from '@/lib/export-utils';
import { CreateDialog } from '@/components/shared/create-dialog';

const rateContractExportColumns = [
  { header: 'Vendor', accessor: (r) => r.vendor.name },
  { header: 'Company', accessor: (r) => r.vendor.companyName ?? '' },
  { header: 'Material', accessor: 'materialName' },
  { header: 'Agreed Rate', accessor: 'agreedRate', format: 'currency' },
  { header: 'Valid From', accessor: 'validFrom', format: 'date' },
  { header: 'Valid To', accessor: 'validTo', format: 'date' },
  { header: 'Terms', accessor: (r) => r.terms ?? '' },
  { header: 'Status', accessor: 'status' },
] satisfies ExportColumn<RateContractItem>[];

interface RateContractItem {
  id: string;
  vendorId: string;
  materialName: string;
  agreedRate: string;
  validFrom: string;
  validTo: string;
  terms: string | null;
  status: string;
  vendor: { id: string; name: string; companyName: string | null };
}

interface VendorOption {
  id: string;
  name: string;
  companyName?: string | null;
}

interface VendorsResponse {
  data?: VendorOption[];
}

function daysUntilExpiry(validTo: string): number {
  const ms = new Date(validTo).getTime() - Date.now();
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}

export default function RateContractsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const contractsParams = new URLSearchParams();
  if (statusFilter) contractsParams.set('status', statusFilter);
  const contractsUrl = `/api/procurement/rate-contracts?${contractsParams.toString()}`;
  const { data: contractsResponse, isLoading: loading, mutate: mutateContracts } = useSWRFetch<RateContractItem[]>(contractsUrl);
  const contracts = contractsResponse ?? [];

  const { data: vendorsResponse } = useSWRFetch<VendorOption[] | VendorsResponse>('/api/procurement/vendors?limit=200');
  const vendors: VendorOption[] = vendorsResponse
    ? (Array.isArray(vendorsResponse)
        ? vendorsResponse
        : ((vendorsResponse as VendorsResponse).data ?? []))
    : [];

  const vendorOptions = vendors.map((v) => ({
    value: v.id,
    label: v.companyName ? `${v.companyName} (${v.name})` : v.name,
  }));

  const createContractAction = (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />New Contract</Button>}
      title="New Rate Contract"
      description="Lock in a vendor rate for a material over a validity period"
      submitLabel="Create contract"
      successMessage="Rate contract created"
      endpoint="/api/procurement/rate-contracts"
      onSuccess={() => mutateContracts()}
      size="lg"
      fields={[
        {
          name: 'vendorId',
          label: 'Vendor',
          type: 'select',
          required: true,
          options: vendorOptions,
          placeholder: vendorOptions.length === 0 ? 'No vendors available — add one first' : 'Select vendor…',
          span: 2,
        },
        { name: 'materialName', label: 'Material Name', type: 'text', required: true, placeholder: 'e.g. OPC 53 Grade Cement', span: 2 },
        { name: 'agreedRate', label: 'Agreed Rate (₹)', type: 'currency', required: true, placeholder: '350.00', helperText: 'Per unit, in rupees' },
        { name: 'validFrom', label: 'Valid From', type: 'date', required: true },
        { name: 'validTo', label: 'Valid To', type: 'date', required: true },
        { name: 'terms', label: 'Terms', type: 'textarea', span: 2, placeholder: 'Optional terms and conditions' },
      ]}
      validate={(form) => {
        if (form.validFrom && form.validTo && new Date(form.validTo) < new Date(form.validFrom)) {
          return 'Valid To must be on or after Valid From';
        }
        return null;
      }}
      buildPayload={(form) => ({
        vendorId: form.vendorId,
        materialName: form.materialName,
        agreedRate: Math.round(parseFloat(form.agreedRate || '0') * 100),
        validFrom: form.validFrom,
        validTo: form.validTo,
        terms: form.terms || null,
      })}
    />
  );

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Rate Contracts"
        description="Manage negotiated rate contracts with vendors"
        action={
          <div className="flex items-center gap-2">
            <ExportButton data={contracts} columns={rateContractExportColumns} filename="rate-contracts" />
            {createContractAction}
          </div>
        }
      />

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Filter:</span>
        {['', 'ACTIVE', 'EXPIRED', 'TERMINATED'].map((s) => (
          <Button
            key={s}
            size="sm"
            variant={statusFilter === s ? 'default' : 'outline'}
            onClick={() => setStatusFilter(s)}
          >
            {s || 'All'}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg border animate-pulse bg-muted" />
          ))}
        </div>
      ) : contracts.length === 0 ? (
        <EmptyState
          icon={<FileStack className="h-8 w-8 text-muted-foreground" />}
          message="No rate contracts"
          description="Create negotiated rate contracts to lock in pricing with vendors."
          action={createContractAction}
        />
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Vendor</th>
                <th className="text-left px-4 py-3 font-medium">Material</th>
                <th className="text-right px-4 py-3 font-medium">Rate</th>
                <th className="text-left px-4 py-3 font-medium">Valid From</th>
                <th className="text-left px-4 py-3 font-medium">Valid To</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {contracts.map((contract) => {
                const days = daysUntilExpiry(contract.validTo);
                const expiringSoon = contract.status === 'ACTIVE' && days <= 30 && days > 0;
                const expired = days <= 0;

                return (
                  <tr key={contract.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{contract.vendor.name}</div>
                      {contract.vendor.companyName && (
                        <div className="text-xs text-muted-foreground">{contract.vendor.companyName}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">{contract.materialName}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {formatINR(BigInt(contract.agreedRate))}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(contract.validFrom).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={expired ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                          {new Date(contract.validTo).toLocaleDateString('en-IN')}
                        </span>
                        {expiringSoon && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-xs font-medium">
                            <AlertTriangle className="h-3 w-3" />
                            {days}d left
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={contract.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
