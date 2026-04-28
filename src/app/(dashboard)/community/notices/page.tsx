'use client';

import { useState } from 'react';
import { useSWRFetch } from '@/hooks/use-swr-fetch';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { CreateDialog } from '@/components/shared/create-dialog';
import { useProjectStore } from '@/stores/project-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatIST } from '@/utils/format-date';
import { Button } from '@/components/ui/button';
import { Plus, Bell, Pin } from 'lucide-react';

interface Notice {
  id: string;
  title: string;
  body: string;
  type: string;
  priority: string;
  isPinned: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApiResponse {
  data: Notice[];
  pagination: Pagination;
}

export default function NoticesPage() {
  const { currentProjectId } = useProjectStore();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);

  const url = currentProjectId
    ? `/api/community/notices?projectId=${currentProjectId}&page=${page}&limit=20`
    : null;
  const { data: response, isLoading: loading, error, mutate } = useSWRFetch<ApiResponse>(url);
  const notices = response?.data ?? [];
  const pagination = response?.pagination ?? null;

  const postNoticeAction = currentProjectId ? (
    <CreateDialog
      trigger={<Button><Plus className="mr-2 h-4 w-4" />Post Notice</Button>}
      title="Post Notice"
      description="Publish a community notice"
      submitLabel="Post notice"
      successMessage="Notice posted"
      endpoint="/api/community/notices"
      onSuccess={() => mutate()}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2, placeholder: 'Brief headline' },
        { name: 'type', label: 'Type', type: 'select', required: true, defaultValue: 'GENERAL', options: [
          { value: 'GENERAL', label: 'General' },
          { value: 'MAINTENANCE', label: 'Maintenance' },
          { value: 'EMERGENCY', label: 'Emergency' },
          { value: 'EVENT', label: 'Event' },
          { value: 'RULE', label: 'Rule' },
          { value: 'AGM', label: 'AGM' },
          { value: 'FINANCIAL', label: 'Financial' },
        ]},
        { name: 'priority', label: 'Priority', type: 'select', required: true, defaultValue: 'MEDIUM', options: [
          { value: 'LOW', label: 'Low' },
          { value: 'MEDIUM', label: 'Medium' },
          { value: 'HIGH', label: 'High' },
          { value: 'URGENT', label: 'Urgent' },
        ]},
        { name: 'body', label: 'Body', type: 'textarea', required: true, span: 2, rows: 5, placeholder: 'Notice details…' },
        { name: 'isPinned', label: 'Pin to top', type: 'checkbox', span: 2, placeholder: 'Pin this notice at the top of the list' },
      ]}
      buildPayload={(form) => ({
        projectId: currentProjectId,
        createdById: userId,
        title: form.title,
        body: form.body,
        type: form.type,
        priority: form.priority,
        isPinned: form.isPinned === 'true',
      })}
    />
  ) : null;

  if (loading) return <PageSkeleton />;

  if (!currentProjectId) {
    return (
      <div className="p-6 space-y-6">
        <PageHeader title="Notices" description="Publish and manage community notices" />
        <EmptyState
          icon={<Bell className="h-8 w-8 text-muted-foreground" />}
          message="No project selected"
          description="Select a project to view notices."
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Notices"
        description="Publish and manage community notices"
        action={postNoticeAction}
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error?.message ?? 'Something went wrong'}
          <button onClick={() => mutate()} className="ml-2 underline">Retry</button>
        </div>
      )}

      {!error && notices.length === 0 && (
        <EmptyState
          icon={<Bell className="h-8 w-8 text-muted-foreground" />}
          message="No notices posted"
          description="Post notices to keep residents informed about community updates."
          action={postNoticeAction ?? undefined}
        />
      )}

      {notices.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-gray-200 bg-white p-5 space-y-3 hover:shadow-sm transition-shadow dark:border-slate-700 dark:bg-slate-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {n.isPinned && <Pin className="inline-block h-3.5 w-3.5 mr-1 text-amber-500 -mt-0.5" />}
                    {n.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={n.type} />
                  <StatusBadge status={n.priority} />
                  {n.isPinned && (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      PINNED
                    </span>
                  )}
                </div>

                <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                  {n.body}
                </p>

                <p className="text-xs text-muted-foreground pt-1">
                  {formatIST(n.createdAt)}
                </p>
              </div>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages}
                  className="rounded-md border px-3 py-1.5 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
