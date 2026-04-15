'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { Button } from '@/components/ui/button';
import { useCurrentProject } from '@/hooks/use-current-project';
import { formatIST } from '@/utils/format-date';
import { formatPhone } from '@/utils/format-phone';
import { Plus, Users, Phone, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { LEAD_SOURCE_LABELS } from '@/types/enums';

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  status: string;
  interestedBHK: string | null;
  score: number;
  assignedTo: { name: string } | null;
  createdAt: string;
}

const columns: ColumnDef<Lead, unknown>[] = [
  { accessorKey: 'name', header: 'Name', cell: ({ row }) => (
    <Link href={`/sales/leads/${row.original.id}`} className="font-medium text-blue-600 hover:underline">{row.original.name}</Link>
  )},
  { accessorKey: 'phone', header: 'Phone', cell: ({ row }) => formatPhone(row.original.phone) },
  { accessorKey: 'source', header: 'Source', cell: ({ row }) => LEAD_SOURCE_LABELS[row.original.source] || row.original.source },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'score', header: 'Score', cell: ({ row }) => (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-blue-500" style={{ width: `${row.original.score}%` }} />
      </div>
      <span className="text-xs">{row.original.score}</span>
    </div>
  )},
  { accessorKey: 'assignedTo', header: 'Assigned To', cell: ({ row }) => row.original.assignedTo?.name || '-' },
  { accessorKey: 'createdAt', header: 'Created', cell: ({ row }) => formatIST(row.original.createdAt) },
  { id: 'actions', header: '', cell: ({ row }) => {
    const phone = (row.original.phone || '').replace(/[^0-9]/g, '');
    const cleanPhone = phone.startsWith('91') ? phone : `91${phone}`;
    return (
      <div className="flex gap-0.5">
        <button onClick={() => window.open(`tel:${row.original.phone}`)} className="rounded-md p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30" title="Call">
          <Phone className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => window.open(`https://wa.me/${cleanPhone}`)} className="rounded-md p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/30" title="WhatsApp">
          <MessageSquare className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }},
];

export default function LeadsPage() {
  const { currentProject } = useCurrentProject();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeads() {
      try {
        const res = await fetch(`/api/sales/leads?projectId=${currentProject?.id || ''}`);
        if (res.ok) {
          const json = await res.json();
          setLeads(json.data || []);
        }
      } catch { /* empty */ }
      setLoading(false);
    }
    fetchLeads();
  }, [currentProject]);

  if (loading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Leads" description="Manage your sales pipeline"
        action={<Button><Plus className="mr-2 h-4 w-4" />Add Lead</Button>} />
      {leads.length === 0 ? (
        <EmptyState icon={<Users className="h-8 w-8 text-muted-foreground" />} message="No leads yet" description="Start by adding your first lead" action={<Button><Plus className="mr-2 h-4 w-4" />Add Lead</Button>} />
      ) : (
        <DataTable columns={columns} data={leads} searchKey="name" searchPlaceholder="Search leads..." />
      )}
    </div>
  );
}
